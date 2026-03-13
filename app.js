/**
 * AI Interview Trainer - Core Logic
 */

// --- Question Bank ---
const QUESTION_BANK = {
    'Digital Marketing': [
        { id: 1, category: 'Basic', text: "What is Digital Marketing?", difficulty: 1, difficultyLevel: 'simple' },
        { id: 2, category: 'Basic', text: "What are the core channels of digital marketing?", difficulty: 1, difficultyLevel: 'simple' },
        { id: 3, category: 'Basic', text: "What is the difference between traditional marketing and digital marketing?", difficulty: 2, difficultyLevel: 'medium' },
        { id: 4, category: 'SEO', text: "What is SEO?", difficulty: 1, difficultyLevel: 'simple' },
        { id: 5, category: 'SEO', text: "What are the common types of SEO?", difficulty: 2, difficultyLevel: 'medium' },
        { id: 6, category: 'SEO', text: "How do search engines rank pages?", difficulty: 2, difficultyLevel: 'medium' },
        { id: 7, category: 'SEO', text: "What is the difference between On-page and Off-page SEO?", difficulty: 3, difficultyLevel: 'complex' },
        { id: 8, category: 'SEO', text: "What are backlinks and why do they matter?", difficulty: 2, difficultyLevel: 'medium' },
        { id: 9, category: 'SEO', text: "What is keyword research?", difficulty: 1, difficultyLevel: 'simple' },
        { id: 10, category: 'Social Media', text: "What is social media marketing?", difficulty: 1, difficultyLevel: 'simple' },
        { id: 11, category: 'Social Media', text: "What is the difference between organic and paid social media marketing?", difficulty: 2, difficultyLevel: 'medium' },
        { id: 12, category: 'Google Ads', text: "What is PPC (Pay-Per-Click)?", difficulty: 1, difficultyLevel: 'simple' },
        { id: 13, category: 'Google Ads', text: "What is Quality Score in Google Ads?", difficulty: 3, difficultyLevel: 'complex' },
        { id: 14, category: 'Google Ads', text: "What is CTR (Click-Through Rate)?", difficulty: 2, difficultyLevel: 'medium' },
        { id: 15, category: 'Content Marketing', text: "What is content marketing?", difficulty: 1, difficultyLevel: 'simple' },
        { id: 16, category: 'Content Marketing', text: "What are the common types of content produced for digital marketing?", difficulty: 2, difficultyLevel: 'medium' },
        { id: 17, category: 'Social Media', text: "What is influencer marketing?", difficulty: 2, difficultyLevel: 'medium' },
        { id: 18, category: 'Content Marketing', text: "What is a buyer persona?", difficulty: 1, difficultyLevel: 'simple' },
        { id: 19, category: 'Google Ads', text: "What is the difference between CPM and CPC?", difficulty: 2, difficultyLevel: 'medium' },
        { id: 20, category: 'SEO', text: "What are the key factors of Technical SEO?", difficulty: 3, difficultyLevel: 'complex' },
        // Practical Questions
        { id: 31, category: 'Practical Questions', text: "A client's website traffic dropped by 50% overnight. What's the first thing you would check?", difficulty: 3, difficultyLevel: 'complex' },
        { id: 32, category: 'Practical Questions', text: "How would you structure a content calendar for a new fitness brand?", difficulty: 2, difficultyLevel: 'medium' },
        { id: 33, category: 'Practical Questions', text: "Describe a scenario where you would use a 'no-follow' link.", difficulty: 2, difficultyLevel: 'medium' },
        { id: 34, category: 'Practical Questions', text: "If a competitor is outranking you for a high-value keyword, what strategy would you propose?", difficulty: 3, difficultyLevel: 'complex' },
        { id: 35, category: 'Practical Questions', text: "How do you measure the ROI of a social media campaign?", difficulty: 2, difficultyLevel: 'medium' }
    ]
};

// --- App State ---
const state = {
    screen: 'welcome',
    interview: {
        active: false,
        topic: 'All', // New field
        questionCount: 0,
        maxQuestions: 10,
        currentQuestion: null,
        history: [], // { question, answer, evaluation }
        totalScore: 0,
        startTime: null,
        timerInterval: null
    },
    voice: {
        isRecording: false,
        recognition: null,
        synth: window.speechSynthesis,
        voices: []
    }
};

// --- DOM Elements ---
const screens = {
    welcome: document.getElementById('welcome-screen'),
    topic: document.getElementById('topic-screen'), // New screen
    interview: document.getElementById('interview-screen'),
    report: document.getElementById('report-screen')
};

const btns = {
    start: document.getElementById('start-btn'),
    backToWelcome: document.getElementById('back-to-welcome'),
    exit: document.getElementById('exit-btn'),
    record: document.getElementById('record-btn'),
    submit: document.getElementById('submit-answer'),
    restart: document.getElementById('restart-btn'),
    download: document.getElementById('download-report'),
    topicCards: document.querySelectorAll('.topic-card')
};

const elements = {
    questionCounter: document.getElementById('question-counter'),
    timer: document.getElementById('timer'),
    currentQuestion: document.getElementById('current-question'),
    transcript: document.getElementById('transcript-content'),
    textInput: document.getElementById('text-answer'),
    avatar: document.getElementById('ai-avatar'),
    status: document.getElementById('ai-status'),
    overallScoreText: document.getElementById('overall-score-text'),
    overallScoreProgress: document.getElementById('overall-score-progress'),
    knowledgeBar: document.getElementById('knowledge-bar'),
    commBar: document.getElementById('comm-bar'),
    confidenceBar: document.getElementById('confidence-bar'),
    knowledgeScore: document.getElementById('knowledge-score'),
    commScore: document.getElementById('comm-score'),
    confidenceScore: document.getElementById('confidence-score'),
    strengthsList: document.getElementById('strengths-list'),
    weaknessesList: document.getElementById('weaknesses-list'),
    qaResults: document.getElementById('qa-results-container')
};

// --- Initialization ---
function init() {
    setupVoice();
    attachListeners();
    console.log("AI Interview Trainer Initialized");
}

function setupVoice() {
    // Check for speech recognition
    const SpeedRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeedRecognition) {
        state.voice.recognition = new SpeedRecognition();
        state.voice.recognition.continuous = false;
        state.voice.recognition.lang = 'en-US';
        state.voice.recognition.interimResults = false;

        state.voice.recognition.onstart = () => {
            state.voice.isRecording = true;
            btns.record.classList.add('recording');
            elements.status.innerText = "Listening...";
        };

        state.voice.recognition.onend = () => {
            state.voice.isRecording = false;
            btns.record.classList.remove('recording');
            elements.status.innerText = "Processing...";
        };

        state.voice.recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            elements.textInput.value = transcript;
            processAnswer(transcript);
        };

        state.voice.recognition.onerror = (event) => {
            console.error("Speech recognition error", event.error);
            elements.status.innerText = "Error. Try again.";
            state.voice.isRecording = false;
            btns.record.classList.remove('recording');
        };
    } else {
        console.warn("Speech recognition not supported");
        btns.record.disabled = true;
        btns.record.title = "Speech recognition not supported in this browser";
    }

    // Load voices
    state.voice.synth.onvoiceschanged = () => {
        state.voice.voices = state.voice.synth.getVoices();
    };
}

function speak(text) {
    if (state.voice.synth.speaking) state.voice.synth.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    // Find a good English voice
    const voice = state.voice.voices.find(v => v.name.includes('Google') && v.lang.startsWith('en')) 
                || state.voice.voices.find(v => v.lang.startsWith('en'))
                || state.voice.voices[0];
    
    if (voice) utterance.voice = voice;
    utterance.pitch = 1;
    utterance.rate = 1;
    
    utterance.onstart = () => elements.avatar.classList.add('speaking');
    utterance.onend = () => elements.avatar.classList.remove('speaking');
    
    state.voice.synth.speak(utterance);
}

// --- Navigation ---
function switchScreen(screenName) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    screens[screenName].classList.add('active');
    state.screen = screenName;
}

function attachListeners() {
    btns.start.onclick = () => switchScreen('topic');
    btns.backToWelcome.onclick = () => switchScreen('welcome');
    
    btns.topicCards.forEach(card => {
        card.onclick = () => {
            const topic = card.getAttribute('data-topic');
            startInterview(topic);
        };
    });

    btns.exit.onclick = () => {
        if (confirm("Are you sure you want to end the session? Progress will be lost.")) {
            location.reload();
        }
    };
    btns.record.onclick = toggleRecording;
    btns.submit.onclick = () => {
        const text = elements.textInput.value.trim();
        if (text) processAnswer(text);
    };
    btns.download.onclick = () => window.print();
    btns.restart.onclick = () => location.reload();
}

// --- Interview Logic ---
function startInterview(topic) {
    switchScreen('interview');
    state.interview.active = true;
    state.interview.topic = topic;
    state.interview.questionCount = 0;
    state.interview.history = [];
    state.interview.startTime = Date.now();
    
    startTimer();
    
    // Initial greeting
    const greeting = "Hello! I will be your digital marketing interviewer today. I will ask you several questions. Please answer them as you would in a real interview. Let's begin!";
    addTranscriptEntry('AI', greeting);
    speak(greeting);
    
    setTimeout(nextQuestion, 4000);
}

function startTimer() {
    let seconds = 0;
    state.interview.timerInterval = setInterval(() => {
        seconds++;
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        elements.timer.innerText = `${mins}:${secs}`;
    }, 1000);
}

function nextQuestion() {
    state.interview.questionCount++;
    if (state.interview.questionCount > state.interview.maxQuestions) {
        endInterview();
        return;
    }

    elements.questionCounter.innerText = `Question ${state.interview.questionCount} of ${state.interview.maxQuestions}`;
    
    // Adaptive logic: select question based on previous score
    let targetDifficulty = 2; // Medium by default
    if (state.interview.history.length > 0) {
        const lastEval = state.interview.history[state.interview.history.length - 1].evaluation;
        const lastScore = lastEval.overall;
        if (lastScore > 80) targetDifficulty = 3; // Complex
        else if (lastScore < 50) targetDifficulty = 1; // Simple
    }

    // Filter questions based on topic and not already asked
    const available = QUESTION_BANK['Digital Marketing'].filter(q => {
        const matchesTopic = state.interview.topic === 'All' || q.category === state.interview.topic;
        const notAsked = !state.interview.history.some(h => h.question.id === q.id);
        return matchesTopic && notAsked;
    });

    // Pick one near target difficulty
    let question;
    const sameDiff = available.filter(q => q.difficulty === targetDifficulty);
    if (sameDiff.length > 0) {
        question = sameDiff[Math.floor(Math.random() * sameDiff.length)];
    } else {
        question = available[0];
    }

    state.interview.currentQuestion = question;
    elements.currentQuestion.innerText = question.text;
    elements.status.innerText = "AI is waiting for your answer...";
    elements.textInput.value = "";
    
    addTranscriptEntry('AI', question.text);
    speak(question.text);
}

async function processAnswer(text) {
    if (!state.interview.active || !state.interview.currentQuestion) return;
    
    addTranscriptEntry('Student', text);
    
    // Simulate AI Evaluation
    elements.status.innerText = "Evaluating...";
    const evaluation = await simulateEvaluation(state.interview.currentQuestion, text);
    
    state.interview.history.push({
        question: state.interview.currentQuestion,
        answer: text,
        evaluation: evaluation
    });

    const feedback = evaluation.overall > 70 ? "Good answer. " : evaluation.overall > 40 ? "Interesting point. " : "I see. ";
    elements.currentQuestion.innerText = feedback + "Let's move to the next one.";
    
    setTimeout(nextQuestion, 2000);
}

function toggleRecording() {
    if (state.voice.isRecording) {
        state.voice.recognition.stop();
    } else {
        state.voice.recognition.start();
    }
}

function addTranscriptEntry(speaker, text) {
    const entry = document.createElement('div');
    entry.className = `transcript-entry ${speaker.toLowerCase()}`;
    entry.innerHTML = `<strong>${speaker}:</strong> ${text}`;
    elements.transcript.appendChild(entry);
    elements.transcript.scrollTop = elements.transcript.scrollHeight;
}

// --- Mock AI Services ---
async function simulateEvaluation(question, answer) {
    // Artificial delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Heuristic-based scoring for demo purposes
    const wordCount = answer.split(' ').length;
    const keywords = ['optimization', 'search', 'marketing', 'content', 'strategy', 'target', 'audience', 'rank', 'user', 'engagement'];
    const matchedKeywords = keywords.filter(kw => answer.toLowerCase().includes(kw));
    
    // Basic scoring logic
    let knowledge = Math.min(10, (wordCount / 10) + (matchedKeywords.length * 2));
    let comms = Math.min(10, 5 + (wordCount / 15));
    let confidence = Math.min(10, 6 + (matchedKeywords.length));
    
    if (answer.length < 5) knowledge = comms = confidence = 2;

    const overall = ((knowledge + comms + confidence) / 30) * 100;

    return {
        knowledge: knowledge.toFixed(1),
        communication: comms.toFixed(1),
        confidence: confidence.toFixed(1),
        overall: overall,
        suggestion: getSuggestedAnswer(question)
    };
}

function getSuggestedAnswer(question) {
    const suggestions = {
        1: "Digital marketing is the use of digital channels—like search engines, social media, email, and websites—to connect with current and prospective customers.",
        4: "SEO stands for Search Engine Optimization. It's the practice of increasing the quantity and quality of traffic to your website through organic search engine results.",
        9: "Keyword research is the process of finding and analyzing search terms that people enter into search engines with the goal of using that data for SEO or general marketing.",
        12: "PPC or Pay-Per-Click is a model of internet marketing where advertisers pay a fee each time one of their ads is clicked. Essentially, it's a way of buying visits to your site.",
        17: "Influencer marketing involves collaborating with popular social media users or 'influencers' to promote products or services, leveraging their reach and trust with their audience.",
        18: "A buyer persona is a semi-fictional representation of your ideal customer based on market research and real data about your existing customers (demographics, behavior, goals).",
        19: "CPM (Cost Per Mille) charges for every 1,000 impressions regardless of clicks, while CPC (Cost Per Click) only charges when a user actually clicks on the advertisement.",
        20: "Technical SEO involves optimizing the backend structure of a website, including site speed, mobile-friendliness, XML sitemaps, indexing, and SSL/HTTPS.",
        31: "First, check for manual actions in Google Search Console, then check for technical issues like server downtime or crawling errors (robots.txt), and finally, review recent algorithm updates.",
        32: "I'd start by defining our goals and target audience. Then, I'd brainstorm content pillars (workouts, nutrition, motivation), choose platforms (Instagram, TikTok), and schedule a mix of high-frequency posts and high-value long-form content.",
        33: "A 'no-follow' link should be used for paid advertisements, sponsored content, or user-generated content (like comments) to tell search engines not to pass authority (link juice) to that page.",
        34: "I'd perform a detailed content gap analysis, improve our page's technical performance (speed/mobile), and execute a targeted backlink acquisition strategy while refreshing our content for higher relevance.",
        35: "I use social media ROI by tracking conversions (sales, leads) back to specific social sources using UTM parameters, then subtracting the total costs (ads, tools, labor) from the total revenue generated."
    };
    return suggestions[question.id] || "Focus on explaining the core concept clearly and mention key metrics or benefits associated with this topic.";
}

// --- Report Generation ---
function endInterview() {
    state.interview.active = false;
    clearInterval(state.interview.timerInterval);
    switchScreen('report');
    
    const history = state.interview.history;
    const avgScore = history.reduce((acc, h) => acc + h.evaluation.overall, 0) / history.length;
    const avgKnowledge = history.reduce((acc, h) => acc + parseFloat(h.evaluation.knowledge), 0) / history.length;
    const avgComms = history.reduce((acc, h) => acc + parseFloat(h.evaluation.communication), 0) / history.length;
    const avgConfidence = history.reduce((acc, h) => acc + parseFloat(h.evaluation.confidence), 0) / history.length;

    // UI Updates
    elements.overallScoreText.innerText = `${Math.round(avgScore)}%`;
    elements.overallScoreProgress.style.background = `conic-gradient(var(--primary) ${avgScore * 3.6}deg, rgba(255, 255, 255, 0.1) 0deg)`;
    
    elements.knowledgeBar.style.width = `${avgKnowledge * 10}%`;
    elements.knowledgeScore.innerText = `${avgKnowledge.toFixed(1)}/10`;
    
    elements.commBar.style.width = `${avgComms * 10}%`;
    elements.commScore.innerText = `${avgComms.toFixed(1)}/10`;
    
    elements.confidenceBar.style.width = `${avgConfidence * 10}%`;
    elements.confidenceScore.innerText = `${avgConfidence.toFixed(1)}/10`;

    // Strengths & Weaknesses
    elements.strengthsList.innerHTML = avgKnowledge > 7 ? '<li>Strong grasp of digital marketing fundamentals</li>' : '<li>Clear articulation of ideas</li>';
    elements.strengthsList.innerHTML += avgConfidence > 7 ? '<li>Confident presentation style</li>' : '<li>Professional tone</li>';
    
    elements.weaknessesList.innerHTML = avgKnowledge < 6 ? '<li>Need deeper technical understanding of SEO</li>' : '<li>Could expand more on complex concepts</li>';
    elements.weaknessesList.innerHTML += avgComms < 6 ? '<li>Answers could be more concise</li>' : '<li>Maintain consistent eye contact simulated through focus</li>';

    // Detailed Results
    elements.qaResults.innerHTML = '';
    history.forEach((h, i) => {
        const card = document.createElement('div');
        card.className = 'qa-card';
        card.innerHTML = `
            <p class="qa-question">Q${i+1}: ${h.question.text}</p>
            <p class="qa-answer"><strong>Your Answer:</strong> ${h.answer}</p>
            <div class="qa-suggestion">
                <strong>Suggested Answer:</strong>
                ${h.evaluation.suggestion}
            </div>
        `;
        elements.qaResults.appendChild(card);
    });
}

// Launch
window.onload = init;
