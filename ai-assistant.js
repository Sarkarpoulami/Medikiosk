let queryHistory = [];
let currentProblemArea = null;
let questionsAsked = 0;
let maxQuestions = 6;
let patientResponses = {};
let assistantMessageQueue = Promise.resolve();
let assistantSpeaking = false;
let conversationBusy = false;
let voiceRestartTimer = null;
let voiceRecognitionShouldRetry = true;

const bengaliChat = {
    greeting: name => `স্বাগতম ${name}! আপনার স্বাস্থ্যসংক্রান্ত সমস্যায় আমি সাহায্য করতে এখানে আছি। আপনার প্রধান সমস্যা বা লক্ষণগুলো বলুন, যাতে আমি আপনার অবস্থা বুঝতে কয়েকটি নির্দিষ্ট প্রশ্ন করতে পারি।`,
    acknowledgments: {
        heart: 'আপনার হৃদ্‌যন্ত্র-সংক্রান্ত লক্ষণগুলোর কথা বুঝতে পারছি। বিষয়টি গুরুত্ব দিয়ে দেখা দরকার। আপনার অবস্থা ভালোভাবে বুঝতে আমি কয়েকটি নির্দিষ্ট প্রশ্ন করব।',
        stomach: 'আপনার পেট বা হজমের সমস্যা হচ্ছে বুঝতে পারছি। পরিস্থিতি বুঝতে আপনাকে কয়েকটি নির্দিষ্ট প্রশ্ন করব।',
        head: 'আপনার মাথাব্যথা বা মাথা-সংক্রান্ত সমস্যার কথা বুঝতে পারছি। লক্ষণগুলো ভালোভাবে বুঝতে কয়েকটি প্রশ্ন করব।',
        respiratory: 'আপনার শ্বাস-প্রশ্বাস বা ফুসফুস-সংক্রান্ত সমস্যা হচ্ছে বুঝতে পারছি। লক্ষণগুলো সম্পর্কে কয়েকটি নির্দিষ্ট প্রশ্ন করব।',
        musculoskeletal: 'আপনার পেশি, জয়েন্ট বা হাড়ে ব্যথা হচ্ছে বুঝতে পারছি। অবস্থা বুঝতে কয়েকটি নির্দিষ্ট প্রশ্ন করব।',
        general: 'আপনার উদ্বেগের কথা জানানোর জন্য ধন্যবাদ। আপনার লক্ষণ ও স্বাস্থ্যের অবস্থা বুঝতে কয়েকটি প্রশ্ন করব।'
    },
    questions: {
        heart: [
            'এই হৃদ্‌যন্ত্র-সংক্রান্ত লক্ষণগুলো কত দিন ধরে হচ্ছে?',
            'আপনার কি বুকে ব্যথা বা অস্বস্তি হয়? হলে ব্যথার ধরনটি বলুন—তীক্ষ্ণ, মৃদু, জ্বালাপোড়া, নাকি চাপ দেওয়ার মতো?',
            'শারীরিক কাজের সময় বা শুয়ে থাকলে কি আপনার শ্বাসকষ্ট হয়?',
            'হৃদ্‌স্পন্দন অনিয়মিত, বুক ধড়ফড়, বা দ্রুত হৃদ্‌স্পন্দন কি খেয়াল করেছেন?',
            'আপনার পা, গোড়ালি বা পায়ের পাতায় কি ফোলা আছে?',
            'আপনার পরিবারে কি হৃদ্‌রোগের ইতিহাস আছে, অথবা আপনার উচ্চ রক্তচাপ, ডায়াবেটিস বা উচ্চ কোলেস্টেরল ধরা পড়েছে?'
        ],
        stomach: [
            'পেটের এই সমস্যাগুলো কত দিন ধরে হচ্ছে?',
            'পেটের ঠিক কোথায় ব্যথা—ওপরের দিকে, নিচে, বাম পাশে, ডান পাশে, নাকি পুরো পেটে?',
            'ব্যথার ধরন কেমন—মোচড়ানো, তীক্ষ্ণ, মৃদু, জ্বালাপোড়া, নাকি একটানা?',
            'আপনার কি বমি বমি ভাব, বমি, বা ক্ষুধার পরিবর্তন হচ্ছে?',
            'মলত্যাগে কি কোনো পরিবর্তন হয়েছে—ডায়রিয়া, কোষ্ঠকাঠিন্য, বা মলে রক্ত?',
            'খাওয়ার পরে ব্যথা বাড়ে নাকি কমে? কোনো নির্দিষ্ট খাবারে কি সমস্যা বাড়ে?'
        ],
        head: [
            'মাথাব্যথা বা মাথা-সংক্রান্ত সমস্যা কত দিন ধরে হচ্ছে?',
            'ব্যথা কোথায়—কপালে, কানের পাশে, মাথার পেছনে, নাকি পুরো মাথায়?',
            'ব্যথার ধরন কেমন—স্পন্দিত, তীক্ষ্ণ, মৃদু, নাকি চাপের মতো?',
            'আপনার কি বমি বমি ভাব, বমি, বা আলো ও শব্দে সংবেদনশীলতা আছে?',
            'মাথা ঘোরা, ভারসাম্যের সমস্যা, বা দৃষ্টির পরিবর্তন হচ্ছে কি?',
            'চাপ, নির্দিষ্ট খাবার, বা ঘুমের অভাবের মতো কোনো কারণে কি মাথাব্যথা বাড়ে?'
        ],
        respiratory: [
            'শ্বাসকষ্ট বা কাশি কত দিন ধরে হচ্ছে?',
            'কাশির সঙ্গে কফ বা রক্ত বের হয় কি? হলে সেটির রং কেমন?',
            'বিশ্রামের সময় শ্বাস নিতে কষ্ট হয়, নাকি শুধু শারীরিক কাজের সময়?',
            'আপনার কি জ্বর, কাঁপুনি, বা রাতে ঘাম হয়?',
            'বুকে চাপ, শোঁ শোঁ শব্দ, বা শ্বাস নেওয়ার সময় বাঁশির মতো শব্দ হয় কি?',
            'শ্বাসতন্ত্রের সংক্রমণে আক্রান্ত কারও সংস্পর্শে এসেছেন, অথবা আগে হাঁপানি বা ফুসফুসের সমস্যা ছিল?'
        ],
        musculoskeletal: [
            'এই ব্যথা বা আঘাত কত দিন ধরে হচ্ছে?',
            'ঠিক কোথায় ব্যথা, এবং ব্যথা কি অন্য কোথাও ছড়িয়ে পড়ে?',
            'ব্যথার ধরন কেমন—তীক্ষ্ণ, মৃদু, যন্ত্রণাদায়ক, জ্বালাপোড়া, নাকি ছুরিকাঘাতের মতো?',
            'নির্দিষ্ট কোনো আঘাত, পড়ে যাওয়া, বা শারীরিক কাজের পরে কি ব্যথা শুরু হয়েছে?',
            'নড়াচড়া করলে ব্যথা বাড়ে, নাকি বিশ্রামেও একটানা থাকে?',
            'আক্রান্ত স্থানে ফোলা, শক্তভাব, বা নড়াচড়ার সীমাবদ্ধতা আছে কি?'
        ],
        general: [
            'এই লক্ষণগুলো কত দিন ধরে হচ্ছে?',
            'আপনার কি জ্বর আছে? থাকলে তাপমাত্রা কত উঠেছে?',
            '১ থেকে ১০-এর মধ্যে আপনার শক্তি ও ক্লান্তির মাত্রা কত বলবেন?',
            'ক্ষুধা, ওজন, বা ঘুমের অভ্যাসে কোনো পরিবর্তন হয়েছে?',
            'অস্বাভাবিক মানসিক চাপ, উদ্বেগ, বা মেজাজের পরিবর্তন হচ্ছে কি?',
            'আর কোনো লক্ষণ আছে যা আপনি বলেননি, কিন্তু সম্পর্কিত হতে পারে বলে মনে করেন?'
        ]
    },
    labels: {
        heart: '❤️ হৃদ্‌যন্ত্র ও রক্তসঞ্চালন',
        stomach: '🫃 হজম ও পাকস্থলী',
        head: '🧠 মাথা ও স্নায়ু',
        respiratory: '🫁 শ্বাসতন্ত্র ও শ্বাস-প্রশ্বাস',
        musculoskeletal: '🦴 পেশি, জয়েন্ট ও হাড়',
        general: '🩺 সাধারণ স্বাস্থ্য'
    },
    suggestions: [
        'আমার বুকে ব্যথা এবং শ্বাসকষ্ট হচ্ছে',
        'আমার পেটে ব্যথা এবং বমি বমি ভাব হচ্ছে',
        'আমার তীব্র মাথাব্যথা এবং মাথা ঘোরা হচ্ছে',
        'আমার কাশি এবং শ্বাস নিতে কষ্ট হচ্ছে',
        'আমার পিঠে ব্যথা এবং পেশিতে যন্ত্রণা হচ্ছে',
        'আমার জ্বর এবং ক্লান্তি হচ্ছে'
    ],
    recommendations: {
        heart: [
            'তীব্র বুকে ব্যথা বা শ্বাসকষ্ট হলে জরুরি চিকিৎসা নিন।',
            'রক্তচাপ, হৃদ্‌স্পন্দন, এবং লক্ষণগুলো প্রতিদিন লিখে রাখুন।',
            'চিকিৎসকের অনুমতি নিয়ে ধীরে ধীরে ব্যায়াম করুন এবং হৃদ্‌স্বাস্থ্যকর খাবার খান।',
            'সম্পূর্ণ মূল্যায়নের জন্য হৃদ্‌রোগ বিশেষজ্ঞের পরামর্শ নিন।'
        ],
        stomach: [
            'কোন খাবারের পরে সমস্যা বাড়ে তা খাবারের ডায়েরিতে লিখে রাখুন।',
            'পর্যাপ্ত পানি পান করুন এবং অল্প পরিমাণে বারবার খাবার খান।',
            'ঝাল, চর্বিযুক্ত, বা যেসব খাবারে সমস্যা বাড়ে সেগুলো এড়িয়ে চলুন।',
            'সমস্যা চলতে থাকলে চিকিৎসকের পরামর্শ নিন।'
        ],
        head: [
            'মাথাব্যথার সময়, তীব্রতা, এবং সম্ভাব্য কারণ লিখে রাখুন।',
            'নিয়মিত ঘুমান এবং পর্যাপ্ত পানি পান করুন।',
            'যেসব বিষয় মাথাব্যথা বাড়ায় সেগুলো এড়িয়ে চলুন।',
            'তীব্র, ঘন ঘন, বা পরিবর্তিত মাথাব্যথার জন্য চিকিৎসকের পরামর্শ নিন।'
        ],
        respiratory: [
            'গুরুতর শ্বাসকষ্ট হলে এখনই জরুরি চিকিৎসা নিন।',
            'ধোঁয়া, অ্যালার্জি, এবং বায়ুদূষণ এড়িয়ে চলুন।',
            'জ্বর, কাশি, এবং শ্বাসকষ্টের পরিবর্তন লক্ষ্য রাখুন।',
            'শ্বাসের সমস্যা চলতে থাকলে চিকিৎসকের পরামর্শ নিন।'
        ],
        musculoskeletal: [
            'ব্যথার অবস্থান, তীব্রতা, এবং কীসে বাড়ে তা লিখে রাখুন।',
            'যতটা সহনীয় ততটা নড়াচড়া করুন এবং প্রয়োজনমতো বিশ্রাম নিন।',
            'আঘাতের পরে ব্যথা বা ফোলা বাড়লে চিকিৎসকের পরামর্শ নিন।',
            'ব্যথা চলতে থাকলে চিকিৎসকের মূল্যায়ন করান।'
        ],
        general: [
            'লক্ষণ কখন হচ্ছে এবং কীসে পরিবর্তন হচ্ছে তা লিখে রাখুন।',
            'সুষম খাবার খান, পর্যাপ্ত পানি পান করুন, এবং নিয়মিত ঘুমান।',
            'মানসিক চাপ কমানোর জন্য বিশ্রাম ও শিথিলায়নের সময় রাখুন।',
            'লক্ষণ চলতে থাকলে স্বাস্থ্যকর্মীর সঙ্গে কথা বলুন।'
        ]
    },
    translationFailure: 'দুঃখিত, এই উত্তরটি এখন বাংলায় অনুবাদ করা যাচ্ছে না। অনুগ্রহ করে আবার বলুন।'
};

// Health problem categories and their targeted questions
const healthProblems = {
    heart: {
        keywords: ['heart', 'chest pain', 'cardiac', 'palpitation', 'shortness of breath', 'breathless', 'chest tightness', 'heart attack', 'angina'],
        questions: [
            "How long have you been experiencing these heart-related symptoms?",
            "Do you feel chest pain or discomfort? If yes, describe the type of pain (sharp, dull, burning, squeezing)?",
            "Do you experience shortness of breath, especially during physical activity or while lying down?",
            "Have you noticed any irregular heartbeat, palpitations, or rapid heart rate?",
            "Do you have any swelling in your legs, ankles, or feet?",
            "Do you have a family history of heart disease or have you been diagnosed with high blood pressure, diabetes, or high cholesterol?"
        ]
    },
    stomach: {
        keywords: ['stomach', 'abdominal pain', 'belly', 'nausea', 'vomiting', 'diarrhea', 'constipation', 'heartburn', 'acid reflux', 'indigestion', 'gastric'],
        questions: [
            "How long have you been experiencing these stomach problems?",
            "Where exactly is the pain located in your abdomen (upper, lower, left side, right side, or all over)?",
            "Describe the type of pain - is it cramping, sharp, dull, burning, or constant?",
            "Are you experiencing nausea, vomiting, or changes in appetite?",
            "Have you noticed any changes in your bowel movements (diarrhea, constipation, or blood in stool)?",
            "Does the pain get worse or better after eating, and are there any specific foods that trigger it?"
        ]
    },
    head: {
        keywords: ['headache', 'head pain', 'migraine', 'dizziness', 'dizzy', 'head injury', 'concussion', 'skull'],
        questions: [
            "How long have you been experiencing headaches or head-related problems?",
            "Where is the pain located - forehead, temples, back of head, or all over?",
            "Describe the type of pain - is it throbbing, sharp, dull, or pressure-like?",
            "Are you experiencing any nausea, vomiting, or sensitivity to light and sound?",
            "Do you have any dizziness, balance problems, or vision changes?",
            "Are there any triggers that make the headache worse, such as stress, certain foods, or lack of sleep?"
        ]
    },
    respiratory: {
        keywords: ['cough', 'breathing', 'lung', 'asthma', 'bronchitis', 'pneumonia', 'throat', 'fever', 'cold'],
        questions: [
            "How long have you been experiencing breathing problems or cough?",
            "Are you coughing up any phlegm or blood, and what color is it?",
            "Do you have difficulty breathing at rest or only during physical activity?",
            "Are you experiencing fever, chills, or night sweats?",
            "Do you have any chest tightness, wheezing, or whistling sounds when breathing?",
            "Have you been exposed to anyone with respiratory illness, or do you have a history of asthma or lung problems?"
        ]
    },
    musculoskeletal: {
        keywords: ['back pain', 'joint pain', 'muscle pain', 'arthritis', 'fracture', 'sprain', 'injury', 'bone'],
        questions: [
            "How long have you been experiencing this pain or injury?",
            "Where exactly is the pain located, and does it radiate to other areas?",
            "What type of pain is it - sharp, dull, aching, burning, or stabbing?",
            "Did the pain start after a specific injury, fall, or physical activity?",
            "Does the pain get worse with movement or is it constant even at rest?",
            "Are you experiencing any swelling, stiffness, or reduced range of motion in the affected area?"
        ]
    },
    general: {
        keywords: ['fever', 'fatigue', 'weakness', 'weight loss', 'weight gain', 'appetite', 'sleep', 'stress'],
        questions: [
            "How long have you been experiencing these symptoms?",
            "Are you having any fever, and if so, how high has your temperature been?",
            "How would you rate your energy levels and overall fatigue on a scale of 1-10?",
            "Have you noticed any changes in your appetite, weight, or sleep patterns?",
            "Are you experiencing any unusual stress, anxiety, or mood changes?",
            "Are there any other symptoms you haven't mentioned that you think might be related?"
        ]
    }
};

document.addEventListener('DOMContentLoaded', function() {
    const input = document.getElementById('chat-input');
    const sendButton = document.getElementById('send-btn');

    input.addEventListener('input', function() {
        sendButton.disabled = !input.value.trim();
    });

    input.addEventListener('keydown', function(event) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            if (!sendButton.disabled) sendQuery();
        }
    });

    document.querySelectorAll('[data-query]').forEach((button, index) => {
        button.addEventListener('click', () => {
            input.value = getAssistantLanguage() === 'bn'
                ? bengaliChat.suggestions[index] || button.dataset.query
                : button.dataset.query;
            sendButton.disabled = false;
            sendQuery();
        });
    });

    initializeVoiceToggle();
    Medikiosk.recognition?.addEventListener('start', updateChatVoiceStatus);
    Medikiosk.recognition?.addEventListener('error', event => {
        if (event.error !== 'no-speech') voiceRecognitionShouldRetry = false;
    });
    document.addEventListener('medikiosk-language-changed', () => {
        stopAssistantListening();
        document.documentElement.lang = getAssistantLanguage();
        updateChatVoiceStatus();
    });
    document.documentElement.lang = getAssistantLanguage();

    const patientName = getPatientName();
    const greeting = getAssistantLanguage() === 'bn'
        ? bengaliChat.greeting(patientName)
        : `Hello ${patientName}! I'm here to help you with your health concerns. Please describe your main health problem or symptoms, and I'll ask you some specific questions to better understand your condition.`;
    addAssistantMessage(greeting);
});

function getAssistantLanguage() {
    return window.LanguageManager?.getCurrentLanguage()
        || localStorage.getItem('medikiosk_language')
        || 'en';
}

function updateChatVoiceStatus() {
    const status = document.getElementById('chat-voice-status');
    if (!status) return;
    status.textContent = getAssistantLanguage() === 'bn'
        ? 'শুনছি... এখন বলুন'
        : 'Listening... Speak now';
}

function getPatientName() {
    const patientData = Medikiosk.utils.loadPatientData() || {};
    return (patientData.fullName || 'there').split(' ')[0];
}

function detectProblemArea(question) {
    const normalizedQuestion = question.toLowerCase();
    const bengaliKeywords = {
        heart: ['হৃদয়', 'হৃদযন্ত্র', 'বুকের ব্যথা', 'বুকে ব্যথা', 'বুক ধড়ফড়', 'শ্বাসকষ্ট'],
        stomach: ['পেট', 'বমি বমি', 'বমি', 'ডায়রিয়া', 'কোষ্ঠকাঠিন্য', 'অম্বল'],
        head: ['মাথাব্যথা', 'মাথা ব্যথা', 'মাথা ঘোরা', 'মাইগ্রেন'],
        respiratory: ['কাশি', 'শ্বাস', 'ফুসফুস', 'হাঁপানি', 'গলা ব্যথা'],
        musculoskeletal: ['পিঠে ব্যথা', 'জয়েন্ট', 'পেশিতে ব্যথা', 'আঘাত', 'হাড়ে ব্যথা'],
        general: ['জ্বর', 'ক্লান্তি', 'দুর্বলতা', 'ক্ষুধা', 'ওজন', 'ঘুম', 'মানসিক চাপ']
    };
    
    for (const [area, config] of Object.entries(healthProblems)) {
        if (config.keywords.some(keyword => normalizedQuestion.includes(keyword))
            || (bengaliKeywords[area] || []).some(keyword => normalizedQuestion.includes(keyword))) {
            return area;
        }
    }
    
    return 'general';
}

function getNextQuestion(problemArea) {
    if (!problemArea || questionsAsked > maxQuestions) {
        return null;
    }
    
    const questions = getAssistantLanguage() === 'bn'
        ? bengaliChat.questions[problemArea] || []
        : healthProblems[problemArea]?.questions || [];
    const questionIndex = questionsAsked - 1;
    if (questionIndex >= 0 && questionIndex < questions.length) {
        return questions[questionIndex];
    }
    
    return null;
}

function addMessage(type, message) {
    const messages = document.getElementById('chat-messages');
    const messageElement = document.createElement('div');
    messageElement.className = `chat-message ${type}-message`;
    messageElement.innerHTML = `<div class="message-avatar"><i class="fas fa-${type === 'ai' ? 'robot' : 'user'}"></i></div><div class="message-content"><div class="message-text"></div><div class="message-time"></div></div>`;
    messageElement.querySelector('.message-text').textContent = message;
    messageElement.querySelector('.message-time').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    messages.appendChild(messageElement);
    messages.scrollTop = messages.scrollHeight;
}

function addAssistantMessage(message) {
    assistantMessageQueue = assistantMessageQueue
        .then(() => renderAssistantMessage(message))
        .catch(error => {
            console.error('Could not display assistant response:', error);
            Medikiosk.utils.showNotification(
                getAssistantLanguage() === 'bn'
                    ? 'উত্তর দেখানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
                    : 'The response could not be displayed. Please try again.',
                'error'
            );
            conversationBusy = false;
            assistantSpeaking = false;
            startAssistantListening();
        });
    return assistantMessageQueue;
}

async function renderAssistantMessage(sourceMessage) {
    let message = sourceMessage;
    if (getAssistantLanguage() === 'bn' && !/[\u0980-\u09FF]/.test(message)) {
        try {
            const manager = window.LanguageManager;
            await manager?.requestTranslations([message], 'bn');
            message = manager?.runtimeTranslations?.bn?.[sourceMessage] || '';
            if (!message) throw new Error('The Bengali translation was empty or unavailable.');
        } catch (error) {
            console.error('Could not translate assistant response into Bengali:', error);
            message = bengaliChat.translationFailure;
        }
    }

    const messages = document.getElementById('chat-messages');
    const messageElement = document.createElement('div');
    messageElement.className = 'chat-message ai-message';

    const isSummary = isSummaryMessage(message);

    // Check if this is a summary message
    if (isSummary) {
        messageElement.classList.add('summary-message');
    }

    // Check if this is a standalone emergency message
    if (!isSummary && isEmergencyMessage(message)) {
        messageElement.classList.add('emergency-message');
    }
    
    messageElement.innerHTML = `
        <div class="message-avatar"><i class="fas fa-robot"></i></div>
        <div class="message-content">
            <div class="message-text"></div>
            <div class="message-time"></div>
            ${questionsAsked > 0 && questionsAsked <= maxQuestions ? `<div class="response-counter">${questionsAsked}</div>` : ''}
        </div>
    `;
    
    messageElement.querySelector('.message-text').innerHTML = formatAssistantText(message);
    messageElement.querySelector('.message-time').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    messages.appendChild(messageElement);
    messages.scrollTop = messages.scrollHeight;
    
    queryHistory.push({ role: 'assistant', content: message });

    await speakAssistantMessage(message, isSummary);
    
    // Update progress indicator
    updateProgressIndicator();
}

function speakAssistantMessage(message, isSummary) {
    if (!window.Medikiosk?.voiceEnabled || !window.Medikiosk?.utils?.speak) {
        assistantSpeaking = false;
        return Promise.resolve();
    }

    const language = getAssistantLanguage();
    const speechText = isSummary
        ? (language === 'bn'
            ? 'আপনার উত্তরগুলোর সারাংশ দেওয়া হয়েছে। গুরুতর লক্ষণ হলে জরুরি চিকিৎসা নিন।'
            : 'Your health assessment summary is ready. Seek urgent care for severe symptoms.')
        : message;
    const speechSegments = language === 'bn'
        ? splitBengaliSpeechText(speechText)
        : [speechText];

    assistantSpeaking = true;
    return new Promise(resolve => {
        let finished = false;
        let segmentIndex = 0;
        const finish = () => {
            if (finished) return;
            finished = true;
            finishAssistantSpeech();
            resolve();
        };
        const speakNextSegment = () => {
            if (segmentIndex >= speechSegments.length) {
                finish();
                return;
            }

            const segment = speechSegments[segmentIndex++];
            Medikiosk.utils.speak(segment, {
                rate: isSummary ? 0.9 : 0.95,
                remoteTts: language === 'bn' && segment.length <= 180,
                onEnd: speakNextSegment,
                onError: speakNextSegment
            });
        };
        speakNextSegment();
    });
}

function splitBengaliSpeechText(text, maxLength = 160) {
    const sentences = String(text).match(/[^।?!]+[।?!]?/g) || [String(text)];
    const segments = [];

    for (const sentence of sentences) {
        let remaining = sentence.trim();
        while (remaining.length > maxLength) {
            let splitAt = remaining.lastIndexOf(' ', maxLength);
            if (splitAt < Math.floor(maxLength * 0.6)) splitAt = maxLength;
            segments.push(remaining.slice(0, splitAt).trim());
            remaining = remaining.slice(splitAt).trim();
        }
        if (remaining) segments.push(remaining);
    }

    return segments.length ? segments : [String(text)];
}

function finishAssistantSpeech() {
    assistantSpeaking = false;
    startAssistantListening();
}

function startAssistantListening() {
    clearTimeout(voiceRestartTimer);
    if (!Medikiosk?.voiceEnabled || !Medikiosk?.recognition || Medikiosk.isListening || assistantSpeaking || conversationBusy) return;

    voiceRestartTimer = setTimeout(() => {
        if (!Medikiosk?.voiceEnabled || !Medikiosk?.recognition || Medikiosk.isListening || assistantSpeaking || conversationBusy) return;
        const recognition = Medikiosk.recognition;
        const previousEndHandler = recognition.onend;
        let receivedSpeech = false;
        voiceRecognitionShouldRetry = true;
        recognition.onend = function(event) {
            if (typeof previousEndHandler === 'function') previousEndHandler.call(this, event);
            if (!receivedSpeech && voiceRecognitionShouldRetry) startAssistantListening();
        };
        Medikiosk.utils.startListening((transcript) => {
            const input = document.getElementById('chat-input');
            if (!input || !transcript.trim()) return;
            receivedSpeech = true;
            input.value = transcript.trim();
            document.getElementById('send-btn').disabled = false;
            sendQuery();
        });
    }, 0);
}

function stopAssistantListening() {
    clearTimeout(voiceRestartTimer);
    if (Medikiosk?.isListening) Medikiosk.utils.stopListening();
}

function isSummaryMessage(message) {
    const lowerMessage = String(message || '').toLowerCase();
    return lowerMessage.includes('health assessment summary') ||
        lowerMessage.includes('personalized recommendations') ||
        lowerMessage.includes('ready for new assessment') ||
        lowerMessage.includes('based on our conversation') ||
        lowerMessage.includes('recommendations') ||
        lowerMessage.includes('স্বাস্থ্য মূল্যায়নের সারাংশ') ||
        lowerMessage.includes('পরবর্তী করণীয়') ||
        lowerMessage.includes('নতুন মূল্যায়ন');
}

function isEmergencyMessage(message) {
    const lowerMessage = String(message || '').toLowerCase();
    return lowerMessage.includes('emergency:') ||
        lowerMessage.includes('contact emergency services') ||
        lowerMessage.includes('go to the nearest emergency');
}

function escapeAssistantHtml(value) {
    return String(value || '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[char]));
}

function formatAssistantText(message) {
    const escaped = escapeAssistantHtml(message).trim();
    if (!escaped) return '';

    return escaped
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .split(/\n{2,}/)
        .map(block => {
            const lines = block.split('\n').map(line => line.trim()).filter(Boolean);
            if (!lines.length) return '';

            if (lines.every(line => line.startsWith('• '))) {
                return `<ul>${lines.map(line => `<li>${line.slice(2)}</li>`).join('')}</ul>`;
            }

            if (lines.every(line => /^\d+\.\s+/.test(line))) {
                return `<ol>${lines.map(line => `<li>${line.replace(/^\d+\.\s+/, '')}</li>`).join('')}</ol>`;
            }

            if (lines.length === 1) {
                return `<p>${lines[0]}</p>`;
            }

            return `<p>${lines.join('<br>')}</p>`;
        })
        .join('');
}

function addUserMessage(message) {
    addMessage('user', message);
    queryHistory.push({ role: 'user', content: message });
}

async function sendQuery() {
    const input = document.getElementById('chat-input');
    const sendButton = document.getElementById('send-btn');
    const question = input.value.trim();
    if (!question || conversationBusy) return;

    stopAssistantListening();
    conversationBusy = true;
    addUserMessage(question);
    input.value = '';
    sendButton.disabled = true;

    // Store the response
    patientResponses[`question_${questionsAsked}`] = question;

    // If this is the first question, detect the problem area
    if (!currentProblemArea) {
        currentProblemArea = detectProblemArea(question);
        console.log(`Detected problem area: ${currentProblemArea}`);
        
        // Add problem area badge
        addProblemAreaBadge(currentProblemArea);
        
        // Acknowledge the problem and provide initial guidance
        let acknowledgment = getInitialAcknowledment(currentProblemArea, question);
        questionsAsked++;
        
        addAssistantMessage(acknowledgment).then(askNextTargetedQuestion);
        
    } else {
        questionsAsked++;
        askNextTargetedQuestion();
    }
}

function getInitialAcknowledment(problemArea, userInput) {
    if (getAssistantLanguage() === 'bn') {
        return bengaliChat.acknowledgments[problemArea] || bengaliChat.acknowledgments.general;
    }

    const acknowledgments = {
        heart: "I understand you're experiencing heart-related symptoms. This is important to address properly. Let me ask you some specific questions to better understand your condition.",
        stomach: "I see you're having stomach or digestive issues. Let me gather some specific information to help assess your situation.",
        head: "I understand you're dealing with headaches or head-related problems. Let me ask some targeted questions to better understand your symptoms.",
        respiratory: "I see you're experiencing breathing or respiratory issues. Let me ask some specific questions about your symptoms.",
        musculoskeletal: "I understand you're having pain or issues with muscles, joints, or bones. Let me gather some specific details about your condition.",
        general: "Thank you for sharing your concerns. Let me ask some questions to better understand your symptoms and overall health situation."
    };
    
    return acknowledgments[problemArea] || acknowledgments.general;
}

function askNextTargetedQuestion() {
    if (questionsAsked > maxQuestions) {
        provideFinalSummaryAndRecommendations();
        return;
    }
    
    const nextQuestion = getNextQuestion(currentProblemArea);
    
    if (nextQuestion) {
        addAssistantMessage(nextQuestion).then(() => {
            conversationBusy = false;
            startAssistantListening();
        });
    } else {
        provideFinalSummaryAndRecommendations();
    }
}

function updateProgressIndicator() {
    let progressContainer = document.querySelector('.question-progress');
    
    if (!progressContainer && currentProblemArea && questionsAsked > 0 && questionsAsked <= maxQuestions) {
        progressContainer = document.createElement('div');
        progressContainer.className = 'question-progress';
        progressContainer.innerHTML = `
            <i class="fas fa-clipboard-list"></i>
            <span>${getAssistantLanguage() === 'bn' ? 'মূল্যায়নের অগ্রগতি' : 'Assessment Progress'}</span>
            <div class="progress-bar">
                <div class="progress-fill"></div>
            </div>
            <span class="progress-text">${getAssistantLanguage() === 'bn' ? `প্রশ্ন ${questionsAsked} / ${maxQuestions}` : `Question ${questionsAsked} of ${maxQuestions}`}</span>
        `;
        
        const chatContainer = document.querySelector('.chat-container');
        chatContainer.insertBefore(progressContainer, chatContainer.firstChild);
    }
    
    if (progressContainer && currentProblemArea) {
        const progressFill = progressContainer.querySelector('.progress-fill');
        const progressText = progressContainer.querySelector('.progress-text');
        
        if (progressFill) {
            const percentage = Math.min((questionsAsked / maxQuestions) * 100, 100);
            progressFill.style.width = `${percentage}%`;
        }
        
        if (progressText) {
            if (questionsAsked <= maxQuestions) {
                progressText.textContent = getAssistantLanguage() === 'bn'
                    ? `প্রশ্ন ${questionsAsked} / ${maxQuestions}`
                    : `Question ${questionsAsked} of ${maxQuestions}`;
            } else {
                progressText.textContent = getAssistantLanguage() === 'bn' ? 'মূল্যায়ন সম্পূর্ণ' : 'Assessment Complete';
            }
        }
    }
    
    // Remove progress indicator when assessment is complete or reset
    if (progressContainer && (questionsAsked > maxQuestions || !currentProblemArea)) {
        setTimeout(() => {
            if (progressContainer.parentNode) {
                progressContainer.parentNode.removeChild(progressContainer);
            }
        }, 2000);
    }
}

function addProblemAreaBadge(problemArea) {
    const chatMessages = document.getElementById('chat-messages');
    const existingBadge = chatMessages.querySelector('.problem-area-badge');
    
    if (existingBadge) return; // Don't add multiple badges
    
    const badge = document.createElement('div');
    badge.className = `problem-area-badge ${problemArea}`;
    
    const problemLabels = {
        heart: '❤️ Heart & Cardiovascular',
        stomach: '🫃 Digestive & Stomach',
        head: '🧠 Head & Neurological',
        respiratory: '🫁 Respiratory & Breathing',
        musculoskeletal: '🦴 Muscles, Joints & Bones',
        general: '🩺 General Health'
    };
    const label = getAssistantLanguage() === 'bn'
        ? bengaliChat.labels[problemArea] || bengaliChat.labels.general
        : problemLabels[problemArea] || problemLabels.general;

    badge.innerHTML = `
        <i class="fas fa-tag"></i>
        ${label}
    `;
    
    chatMessages.appendChild(badge);
}

function provideFinalSummaryAndRecommendations() {
    if (getAssistantLanguage() === 'bn') {
        const problemLabels = {
            heart: 'হৃদ্‌যন্ত্র-সংক্রান্ত সমস্যা',
            stomach: 'পাকস্থলী ও হজমের সমস্যা',
            head: 'মাথা-সংক্রান্ত সমস্যা',
            respiratory: 'শ্বাসতন্ত্র-সংক্রান্ত সমস্যা',
            musculoskeletal: 'পেশি, জয়েন্ট ও হাড়ের সমস্যা',
            general: 'সাধারণ স্বাস্থ্যসমস্যা'
        };
        let summary = `📋 **স্বাস্থ্য মূল্যায়নের সারাংশ**\n\n`;
        summary += `**সমস্যার ধরন:** ${problemLabels[currentProblemArea] || problemLabels.general}\n`;
        summary += `**উত্তর দেওয়া প্রশ্ন:** ${Math.min(questionsAsked, maxQuestions)}\n\n`;
        summary += `**🎯 পরবর্তী করণীয়:**\n\n`;
        (bengaliChat.recommendations[currentProblemArea] || bengaliChat.recommendations.general)
            .forEach(recommendation => {
                summary += `• ${recommendation}\n\n`;
            });
        summary += '• লক্ষণগুলো কখন শুরু হয়েছে, কতটা তীব্র, এবং কীসে বাড়ে বা কমে তা লিখে রাখুন।\n\n';
        summary += '• পর্যাপ্ত পানি পান করুন, বিশ্রাম নিন, এবং আপনার চিকিৎসকের পরামর্শ মেনে চলুন।\n\n';
        summary += '• লক্ষণ স্থায়ী হলে বা বাড়লে একজন স্বাস্থ্যকর্মীর সঙ্গে যোগাযোগ করুন।\n\n';
        summary += '**⚠️ গুরুত্বপূর্ণ:** এই তথ্য সাধারণ সহায়তার জন্য; এটি চিকিৎসকের পরীক্ষা বা রোগ নির্ণয়ের বিকল্প নয়। নিজে থেকে ওষুধ শুরু, বন্ধ, বা পরিবর্তন করবেন না।\n\n';
        summary += '**🆘 জরুরি লক্ষণ:** তীব্র বুকে ব্যথা, শ্বাস নিতে গুরুতর কষ্ট, অজ্ঞান হয়ে যাওয়া, স্ট্রোকের লক্ষণ, বা প্রচুর রক্তপাত হলে এখনই জরুরি চিকিৎসা নিন বা ১০৮ নম্বরে ফোন করুন।';

        conversationBusy = true;
        addAssistantMessage(summary)
            .then(() => addAssistantMessage('🔄 **নতুন মূল্যায়ন**\n\nআপনি কি অন্য কোনো স্বাস্থ্য সমস্যা নিয়ে কথা বলতে চান? নতুন সমস্যা জানাতে পারেন।'))
            .then(() => {
                resetAssessment();
                conversationBusy = false;
                startAssistantListening();
            });
        return;
    }

    let summary = `📋 **Health Assessment Summary**\n\n`;
    summary += `**Problem Area**: ${currentProblemArea === 'general' ? 'General Health Concerns' : currentProblemArea.charAt(0).toUpperCase() + currentProblemArea.slice(1) + '-related symptoms'}\n`;
    summary += `**Questions Answered**: ${Math.min(questionsAsked, maxQuestions)}\n\n`;
    
    summary += `**🎯 Personalized Recommendations:**\n\n`;
    
    const recommendations = {
        heart: [
            "🚨 **Immediate Action**: Seek emergency care for severe chest pain, difficulty breathing, or heart attack symptoms",
            "📊 **Monitoring**: Track blood pressure, heart rate, and symptoms daily",
            "🍎 **Lifestyle**: Adopt heart-healthy diet (low sodium, omega-3 rich foods)",
            "🏃 **Exercise**: Start gentle cardio with doctor's approval",
            "😌 **Stress**: Practice stress reduction techniques (meditation, yoga)",
            "👨‍⚕️ **Specialist**: Schedule cardiology consultation for comprehensive evaluation"
        ],
        stomach: [
            "📝 **Food Diary**: Track meals and symptoms to identify triggers",
            "💧 **Hydration**: Drink plenty of water, eat smaller frequent meals",
            "🚫 **Avoid**: Spicy, fatty, acidic foods and known irritants",
            "⏰ **Timing**: Don't eat 2-3 hours before bedtime",
            "💊 **Medications**: Take prescribed antacids as directed",
            "👨‍⚕️ **Specialist**: Consult gastroenterologist if symptoms persist >2 weeks"
        ],
        head: [
            "📝 **Headache Diary**: Record triggers, frequency, severity, and patterns",
            "😴 **Sleep**: Maintain regular sleep schedule (7-9 hours nightly)",
            "💧 **Hydration**: Stay well-hydrated throughout the day",
            "😌 **Stress**: Use relaxation techniques and manage stress levels",
            "🚫 **Triggers**: Avoid known triggers (certain foods, bright lights)",
            "👨‍⚕️ **Specialist**: See neurologist for severe, frequent, or changing headaches"
        ],
        respiratory: [
            "🚨 **Emergency**: Seek immediate care for severe breathing difficulty",
            "💧 **Hydration**: Drink warm fluids, use humidifier if helpful",
            "😷 **Protection**: Avoid smoke, allergens, and air pollution",
            "😴 **Rest**: Get adequate sleep to support immune system",
            "🌡️ **Monitor**: Track temperature and breathing symptoms",
            "👨‍⚕️ **Specialist**: Consult pulmonologist for persistent breathing issues"
        ],
        musculoskeletal: [
            "❄️ **Acute Care**: Apply ice for new injuries, heat for chronic pain",
            "🤸 **Movement**: Gentle stretching and movement as tolerated",
            "💊 **Pain Relief**: Use over-the-counter pain relievers as directed",
            "🛌 **Rest**: Balance activity with appropriate rest",
            "🏋️ **Physical Therapy**: Consider PT for ongoing issues",
            "👨‍⚕️ **Specialist**: See orthopedist for persistent joint/bone problems"
        ],
        general: [
            "📊 **Monitor**: Track symptoms, patterns, and changes over time",
            "🍎 **Nutrition**: Maintain balanced diet with plenty of fruits/vegetables",
            "😴 **Sleep**: Ensure 7-9 hours of quality sleep nightly",
            "💧 **Hydration**: Drink adequate water throughout the day",
            "😌 **Stress**: Practice stress management techniques",
            "👨‍⚕️ **Check-up**: Schedule comprehensive health assessment with PCP"
        ]
    };
    
    const currentRecommendations = recommendations[currentProblemArea] || recommendations.general;
    currentRecommendations.forEach(rec => {
        summary += `${rec}\n\n`;
    });
    
    summary += `⚠️ **Important Medical Disclaimer:**\n`;
    summary += `• This assessment is for informational purposes only\n`;
    summary += `• Cannot replace professional medical evaluation\n`;
    summary += `• Consult healthcare provider for proper diagnosis\n`;
    summary += `• Call emergency services for life-threatening symptoms\n\n`;
    
    summary += `🆘 **Emergency Warning Signs:**\n`;
    summary += `• Severe chest pain or difficulty breathing\n`;
    summary += `• Loss of consciousness or severe confusion\n`;
    summary += `• Severe bleeding or signs of stroke\n`;
    summary += `• Call 108 immediately for these symptoms\n\n`;
    
    summary += `📞 **Next Steps:**\n`;
    summary += `1. Save this summary for your healthcare provider\n`;
    summary += `2. Schedule appropriate medical consultation\n`;
    summary += `3. Monitor symptoms and seek care if they worsen`;
    
    conversationBusy = true;
    addAssistantMessage(summary)
        .then(() => addAssistantMessage("🔄 **Ready for New Assessment**\n\nWould you like to discuss another health concern or start a new assessment? I'm here to help with any other symptoms or questions you may have."))
        .then(() => {
            resetAssessment();
            conversationBusy = false;
            startAssistantListening();
        });
}

function resetAssessment() {
    currentProblemArea = null;
    questionsAsked = 0;
    patientResponses = {};
    conversationBusy = false;
    
    // Clean up UI elements
    const progressContainer = document.querySelector('.question-progress');
    if (progressContainer && progressContainer.parentNode) {
        progressContainer.parentNode.removeChild(progressContainer);
    }
    
    const badge = document.querySelector('.problem-area-badge');
    if (badge && badge.parentNode) {
        badge.parentNode.removeChild(badge);
    }
}

function getLocalAnswer(question) {
    const normalizedQuestion = question.toLowerCase();
    
    // Emergency symptoms - immediate response
    if (/chest pain.*severe|difficulty breathing.*severe|severe bleeding|unconscious|stroke|heart attack/.test(normalizedQuestion)) {
        return '🚨 **EMERGENCY**: Those symptoms may be life-threatening. Please contact emergency services (call 108) or go to the nearest emergency department immediately. Do not wait.';
    }
    
    // If we haven't started the assessment yet, treat as initial question
    if (!currentProblemArea) {
        return "Please describe your main health concern or symptoms in detail so I can ask you the most relevant questions.";
    }
    
    // General response for ongoing conversation
    if (/medicine|medication|tablet|dose|prescription/.test(normalizedQuestion)) {
        return 'I can explain general medicine information, but do not start, stop, or change a medicine without speaking with your doctor or pharmacist first.';
    }
    
    return 'Thank you for that information. Please provide more details so I can better assist you with your health concerns.';
}

function initializeVoiceToggle() {
    const voiceToggle = document.getElementById('voice-toggle');
    if (!voiceToggle) return;
    
    // Set initial state
    const voiceEnabled = localStorage.getItem('medikiosk_voice_enabled') !== 'false';
    Medikiosk.voiceEnabled = voiceEnabled;
    voiceToggle.classList.toggle('active', voiceEnabled);
    
    voiceToggle.addEventListener('click', function() {
        Medikiosk.voiceEnabled = !Medikiosk.voiceEnabled;
        localStorage.setItem('medikiosk_voice_enabled', Medikiosk.voiceEnabled);
        voiceToggle.classList.toggle('active', Medikiosk.voiceEnabled);
        
        if (Medikiosk.voiceEnabled) {
            assistantSpeaking = true;
            const message = getAssistantLanguage() === 'bn'
                ? 'কণ্ঠ নির্দেশনা চালু হয়েছে। এখন কথা বলুন।'
                : 'Voice guidance enabled. You can speak now.';
            Medikiosk.utils.speak(message, {
                onEnd: finishAssistantSpeech,
                onError: finishAssistantSpeech
            });
        } else {
            stopAssistantListening();
        }
    });
}
