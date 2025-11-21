const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs').promises;

class AdvancedQuizService {
    constructor() {
        this.pythonScriptPath = path.join(__dirname, 'simple_quiz_generator.py');
        this.pythonEnvPath = path.join(__dirname, '..', 'venv', 'Scripts', 'python.exe'); // Windows
        this.fallbackPythonPath = 'python3'; // Unix-like systems
    }

    /**
     * Check if Python environment is available
     */
    async checkPythonEnvironment() {
        try {
            // Try Windows path first
            await fs.access(this.pythonEnvPath);
            return this.pythonEnvPath;
        } catch {
            // Try system python3
            return this.fallbackPythonPath;
        }
    }

    /**
     * Execute Python script with arguments
     */
    async executePythonScript(pythonPath, args) {
        return new Promise((resolve, reject) => {
            const pythonProcess = spawn(pythonPath, args, {
                stdio: ['pipe', 'pipe', 'pipe'],
                cwd: path.dirname(this.pythonScriptPath)
            });

            let stdout = '';
            let stderr = '';

            pythonProcess.stdout.on('data', (data) => {
                stdout += data.toString();
            });

            pythonProcess.stderr.on('data', (data) => {
                stderr += data.toString();
            });

            pythonProcess.on('close', (code) => {
                if (code === 0) {
                    resolve(stdout);
                } else {
                    reject(new Error(`Python script failed with code ${code}: ${stderr}`));
                }
            });

            pythonProcess.on('error', (error) => {
                reject(new Error(`Failed to start Python process: ${error.message}`));
            });
        });
    }

    /**
     * Generate cold-start quiz from topics
     */
    async generateColdStartQuiz(topics, perTopicQuestions = 8) {
        try {
            console.log('🔍 Generating cold-start quiz for topics:', topics);

            // Prefer ML-enhanced generator for higher quality questions
            const enhancedQuizService = require('./enhancedQuizService');

            let questions = [];
            for (const topic of topics) {
                try {
                    const mlQs = await enhancedQuizService.generateHighQualityQuestions([topic], 'medium', perTopicQuestions);
                    // Ensure fields match our schema expectations
                    const normalized = mlQs.map(q => ({
                        question: q.question,
                        options: q.options,
                        correctAnswer: q.correctAnswer || q.options?.[0],
                        difficulty: q.difficulty || 'medium',
                        topic: q.topic || topic,
                        subtopic: q.subtopic || topic,
                        skill: q.skill || q.bloom_level || 'understand',
                        source: q.source || 'ml_enhanced'
                    }));
                    questions = questions.concat(normalized);
                } catch (mlError) {
                    console.warn(`ML generation failed for ${topic}, using enhanced fallback:`, mlError.message);
                    // Enhanced fallback with better questions
                    const enhancedFallback = this._generateEnhancedQuestions(topic, perTopicQuestions);
                    questions = questions.concat(enhancedFallback);
                }
            }

            console.log(`✅ Generated ${questions.length} questions from ${topics.length} topics`);
            return questions;

        } catch (error) {
            console.error('❌ Error generating cold-start quiz:', error);
            console.warn('⚠️ Using fallback simple generator due to ML error');
            
            // Fallback: build very simple MCQs to avoid hard failures
            const fallback = [];
            for (const topic of topics) {
                for (let i = 0; i < perTopicQuestions; i++) {
                    fallback.push({
                        question: `${topic}: Which of the following is correct?`,
                        options: [
                            `${topic} key concept`,
                            `${topic} unrelated term`,
                            `${topic} misconception`,
                            `${topic} noise`
                        ],
                        correctAnswer: `${topic} key concept`,
                        difficulty: 'easy',
                        topic: topic,
                        subtopic: topic,
                        skill: 'remember',
                        source: 'fallback_simple'
                    });
                }
            }
            return fallback;
        }
    }

    /**
     * Generate enhanced fallback questions (better than simple fallback)
     */
    _generateEnhancedQuestions(topic, count) {
        const enhancedQuestions = [];
        
        // Comprehensive topic-specific question templates
        const templates = {
            'Artificial Intelligence': [
                {
                    question: `What is the primary goal of machine learning in artificial intelligence?`,
                    options: [
                        'To enable computers to learn from data without explicit programming',
                        'To replace human intelligence completely',
                        'To make computers faster than humans',
                        'To eliminate the need for data'
                    ],
                    correctAnswer: 'To enable computers to learn from data without explicit programming',
                    difficulty: 'medium',
                    skill: 'understand'
                },
                {
                    question: `Which algorithm is most commonly used for classification in machine learning?`,
                    options: [
                        'Support Vector Machine (SVM)',
                        'Bubble Sort',
                        'Binary Search',
                        'Quick Sort'
                    ],
                    correctAnswer: 'Support Vector Machine (SVM)',
                    difficulty: 'medium',
                    skill: 'remember'
                },
                {
                    question: `How does supervised learning differ from unsupervised learning?`,
                    options: [
                        'Supervised learning uses labeled data, unsupervised learning finds patterns in unlabeled data',
                        'Supervised learning is faster than unsupervised learning',
                        'Supervised learning requires more computational power',
                        'There is no difference between them'
                    ],
                    correctAnswer: 'Supervised learning uses labeled data, unsupervised learning finds patterns in unlabeled data',
                    difficulty: 'medium',
                    skill: 'analyze'
                },
                {
                    question: `What is the purpose of feature selection in machine learning?`,
                    options: [
                        'To reduce dimensionality and improve model performance',
                        'To increase the number of data points',
                        'To make the algorithm run faster',
                        'To reduce computational complexity'
                    ],
                    correctAnswer: 'To reduce dimensionality and improve model performance',
                    difficulty: 'medium',
                    skill: 'understand'
                },
                {
                    question: `Which neural network architecture is best for image recognition?`,
                    options: [
                        'Convolutional Neural Network (CNN)',
                        'Recurrent Neural Network (RNN)',
                        'Feedforward Neural Network',
                        'Radial Basis Function Network'
                    ],
                    correctAnswer: 'Convolutional Neural Network (CNN)',
                    difficulty: 'medium',
                    skill: 'apply'
                }
            ],
            'Data Structures': [
                {
                    question: `What is the time complexity of inserting an element in a binary search tree?`,
                    options: [
                        'O(log n)',
                        'O(n)',
                        'O(1)',
                        'O(n²)'
                    ],
                    correctAnswer: 'O(log n)',
                    difficulty: 'medium',
                    skill: 'understand'
                },
                {
                    question: `Which data structure is best for implementing a queue?`,
                    options: [
                        'Linked List',
                        'Array',
                        'Stack',
                        'Tree'
                    ],
                    correctAnswer: 'Linked List',
                    difficulty: 'medium',
                    skill: 'apply'
                },
                {
                    question: `What is the main advantage of using a hash table?`,
                    options: [
                        'Average O(1) time complexity for search, insert, and delete',
                        'Guaranteed sorted order',
                        'Memory efficiency',
                        'Easy to implement'
                    ],
                    correctAnswer: 'Average O(1) time complexity for search, insert, and delete',
                    difficulty: 'medium',
                    skill: 'understand'
                }
            ],
            'Computer Networks': [
                {
                    question: `What is the purpose of the OSI model in computer networking?`,
                    options: [
                        'To standardize network communication protocols',
                        'To increase network speed',
                        'To reduce network costs',
                        'To simplify network hardware'
                    ],
                    correctAnswer: 'To standardize network communication protocols',
                    difficulty: 'medium',
                    skill: 'understand'
                },
                {
                    question: `Which protocol is used for reliable data transmission over the internet?`,
                    options: [
                        'TCP (Transmission Control Protocol)',
                        'UDP (User Datagram Protocol)',
                        'HTTP (Hypertext Transfer Protocol)',
                        'FTP (File Transfer Protocol)'
                    ],
                    correctAnswer: 'TCP (Transmission Control Protocol)',
                    difficulty: 'medium',
                    skill: 'remember'
                }
            ],
            'Cybersecurity': [
                {
                    question: `What is the primary purpose of encryption in cybersecurity?`,
                    options: [
                        'To protect data confidentiality and integrity',
                        'To increase data transmission speed',
                        'To reduce storage requirements',
                        'To simplify data processing'
                    ],
                    correctAnswer: 'To protect data confidentiality and integrity',
                    difficulty: 'medium',
                    skill: 'understand'
                },
                {
                    question: `Which type of attack involves flooding a network with traffic?`,
                    options: [
                        'DDoS (Distributed Denial of Service)',
                        'Phishing',
                        'SQL Injection',
                        'Man-in-the-middle attack'
                    ],
                    correctAnswer: 'DDoS (Distributed Denial of Service)',
                    difficulty: 'medium',
                    skill: 'remember'
                }
            ]
        };

        const topicTemplates = templates[topic] || [
            {
                question: `What is a key concept in ${topic}?`,
                options: [
                    `${topic} fundamental principle`,
                    `${topic} advanced technique`,
                    `${topic} basic method`,
                    `${topic} complex algorithm`
                ],
                correctAnswer: `${topic} fundamental principle`,
                difficulty: 'medium',
                skill: 'understand'      }
        ];

        for (let i = 0; i < count; i++) {
            const template = topicTemplates[i % topicTemplates.length];
            enhancedQuestions.push({
                question: template.question,
                options: template.options,
                correctAnswer: template.correctAnswer,
                difficulty: template.difficulty,
                topic: topic,
                subtopic: topic,
                skill: template.skill,
                source: 'enhanced_fallback'
            });
        }

        return enhancedQuestions;
    }

    /**
     * Generate adaptive quiz based on student performance
     */
    async generateAdaptiveQuiz(mcqBank, studentPerformance, totalQuestions = 12, difficultyMix = [0.3, 0.5, 0.2]) {
        try {
            console.log('🧠 Generating adaptive quiz based on student performance');
            
            const pythonPath = await this.checkPythonEnvironment();
            
            // Create a temporary input file for complex data
            const inputData = {
                mcq_bank: mcqBank,
                student_perf: studentPerformance,
                total_q: totalQuestions,
                difficulty_mix: difficultyMix
            };
            
            const tempInputPath = path.join(__dirname, 'temp_adaptive_input.json');
            await fs.writeFile(tempInputPath, JSON.stringify(inputData));

            // Create a Python script for adaptive quiz generation
            const adaptiveScript = `
import sys
import json
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from simple_quiz_generator import SimpleQuizGenerator

def main():
    with open('${tempInputPath.replace(/\\/g, '\\\\')}', 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    generator = SimpleQuizGenerator()
    adaptive_quiz = generator.build_adaptive_quiz(
        data['mcq_bank'],
        data['student_perf'],
        data['total_q'],
        tuple(data['difficulty_mix'])
    )
    
    print(json.dumps(adaptive_quiz, indent=2, ensure_ascii=False))

if __name__ == "__main__":
    main()
`;

            const adaptiveScriptPath = path.join(__dirname, 'temp_adaptive_generator.py');
            await fs.writeFile(adaptiveScriptPath, adaptiveScript);

            process.env.PYTHONUTF8 = '1';
            process.env.PYTHONIOENCODING = 'utf-8';
            const result = await this.executePythonScript(pythonPath, [adaptiveScriptPath]);

            // Clean up temporary files
            await fs.unlink(tempInputPath).catch(() => {});
            await fs.unlink(adaptiveScriptPath).catch(() => {});

            const questions = JSON.parse(result.trim());
            console.log(`✅ Generated ${questions.length} adaptive questions`);
            return questions;

        } catch (error) {
            console.error('❌ Error generating adaptive quiz:', error);
            throw new Error(`Failed to generate adaptive quiz: ${error.message}`);
        }
    }

    /**
     * Generate study plan based on student performance
     */
    async generateStudyPlan(studentPerformance, hoursPerWeek = 8, blockMinutes = 40, horizonWeeks = 2) {
        try {
            console.log('📅 Generating study plan');
            
            // This is a simplified version - in a real implementation, you might want to call Python
            // For now, we'll implement the study plan logic in JavaScript
            const topics = Object.keys(studentPerformance.topic || {});
            if (!topics.length) return [];

            const blocksPerWeek = Math.max(1, Math.floor(hoursPerWeek * 60 / blockMinutes));
            const rankedTopics = topics.sort((a, b) => {
                const accA = studentPerformance.topic[a]?.accuracy || 0.5;
                const accB = studentPerformance.topic[b]?.accuracy || 0.5;
                return accA - accB; // Sort by accuracy (lowest first)
            });

            const plan = [];
            let day = 1;

            for (let w = 0; w < horizonWeeks; w++) {
                for (let b = 0; b < blocksPerWeek; b++) {
                    const topic = rankedTopics[(w * blocksPerWeek + b) % rankedTopics.length];
                    const acc = studentPerformance.topic[topic]?.accuracy || 0.5;
                    
                    let task;
                    if (acc < 0.5) {
                        task = `Learn ${topic}: watch/read + 6 easy MCQs`;
                    } else if (acc < 0.75) {
                        task = `Practice ${topic}: 8 mixed MCQs + error review`;
                    } else {
                        task = `Advance ${topic}: 6 medium/hard MCQs + summary notes`;
                    }

                    plan.push({
                        day: day,
                        topic: topic,
                        task: task,
                        priority: acc < 0.5 ? 'high' : acc < 0.75 ? 'medium' : 'low'
                    });

                    // Add spaced repetition reviews
                    [2, 5, 10].forEach(offset => {
                        if (day + offset <= horizonWeeks * 7) {
                            plan.push({
                                day: day + offset,
                                topic: topic,
                                task: `Review ${topic}: SRS 10 cards`,
                                priority: 'low'
                            });
                        }
                    });

                    day++;
                }
            }

            return plan.filter(item => item.day <= horizonWeeks * 7)
                      .sort((a, b) => a.day - b.day);

        } catch (error) {
            console.error('❌ Error generating study plan:', error);
            throw new Error(`Failed to generate study plan: ${error.message}`);
        }
    }

    /**
     * Validate and format questions for database storage
     */
    formatQuestionsForDatabase(questions) {
        return questions.map(q => ({
            question: q.question,
            options: q.options,
            correctAnswer: q.correctAnswer,
            difficulty: q.difficulty,
            topic: q.topic,
            subtopic: q.subtopic,
            skill: q.skill,
            source: q.source
        }));
    }

    /**
     * Get available topics for quiz generation
     */
    getAvailableTopics() {
        return [
            'Operating System',
            'Database Management System', 
            'Computer Network',
            'Data Structure',
            'Algorithm',
            'Software Engineering',
            'Computer Architecture',
            'Programming Languages',
            'Machine Learning',
            'Artificial Intelligence',
            'Web Development',
            'Mobile Development',
            'Cybersecurity',
            'Cloud Computing',
            'DevOps'
        ];
    }
}

module.exports = new AdvancedQuizService(); 