// AI Clinical Intake Assistant JavaScript

// Clinical Assessment State
let assessmentState = {
    currentSection: 'chief-complaint',
    currentQuestion: null,
    responses: {},
    redFlags: [],
    isListening: false,
    conversationHistory: [],
    questionFlow: [],
    patientData: {}
};

// Clinical Question Database
const clinicalQuestions = {
    'chief-complaint': {
        initial: "Hello! I'm your AI Clinical Intake Assistant. I'll help collect your health information before you see the doctor. Let's start with your main concern today. What brings you to the clinic?",
        followUp: [
            "When did this problem first start?",
            "How would you rate the severity on a scale of 1-10?",
            "Is this problem getting better, worse, or staying the same?"
        ],
        redFlags: [
            "chest pain", "difficulty breathing", "severe headache", 
            "loss of consciousness", "severe bleeding", "stroke symptoms"
        ]
    },
    'history-present': {
        questions: [
            "Can you describe your symptoms in more detail?",
            "What makes your symptoms better or worse?",
            "Have you tried any treatments for this problem?",
            "Are there any other symptoms you're experiencing?"
        ]
    },
    'medical-history': {
        questions: [
            "Do you have any chronic medical conditions?",
            "Have you had any surgeries in the past?",
            "Have you been hospitalized recently?",
            "Do you have any ongoing health problems?"
        ]
    },
    'medications': {
        questions: [
            "What medications are you currently taking?",
            "Are you taking any over-the-counter medications?",
            "Do you take any supplements or herbal remedies?",
            "Have you had any adverse reactions to medications?"
        ]
    },
    'allergies': {
        questions: [
            "Do you have any known allergies to medications?",
            "Do you have any food allergies?",
            "Do you have any environmental allergies?",
            "Have you ever had a severe allergic reaction?"
        ]
    },
    'family-history': {
        questions: [
            "Does anyone in your family have heart disease?",
            "Is there a family history of diabetes?",
            "Does anyone in your family have cancer?",
            "Are there any other significant medical conditions in your family?"
        ]
    },
    'social-history': {
        questions: [
            "Do you smoke or use tobacco products?",
            "Do you drink alcohol? If so, how much?",
            "Do you use any recreational drugs?",
            "What is your occupation?",
            "Do you exercise regularly?"
        ]
    },
    'review-systems': {
        questions: [
            "Have you had any recent changes in your weight?",
            "Do you have any problems with sleep?",
            "Have you noticed any changes in your appetite?",
            "Do you have any problems with urination?",
            "Have you had any skin changes or rashes?"
        ]
    }
};

// Red Flag Symptoms Database
const redFlagSymptoms = {
    cardiovascular: [
        "chest pain", "chest pressure", "heart attack", "cardiac arrest",
        "severe chest tightness", "crushing chest pain"
    ],
    respiratory: [
        "difficulty breathing", "shortness of breath", "can't breathe",
        "choking", "severe asthma attack", "respiratory distress"
    ],
    neurological: [
        "stroke", "severe headache", "loss of consciousness", "seizure",
        "paralysis", "severe dizziness", "confusion", "slurred speech"
    ],
    trauma: [
        "severe bleeding", "heavy bleeding", "severe injury", "broken bone",
        "head injury", "severe pain", "unable to move"
    ],
    other: [
        "severe abdominal pain", "vomiting blood", "high fever",
        "severe allergic reaction", "poisoning", "overdose"
    ]
};

document.addEventListener('DOMContentLoaded', function() {
    initializeClinicalAssessment();
});

function initializeClinicalAssessment() {
    // Every visit starts a fresh chat session.
    localStorage.removeItem('medikiosk_assessment_progress');

    // Load patient data
    loadPatientData();
    
    // Initialize chat interface
    initializeChatInterface();
    
    // Initialize voice functionality
    initializeAssessmentVoice();
    
    // Initialize UI components
    initializeUIComponents();
    
    // Start the assessment
    startAssessment();
    
    // Update progress
    Medikiosk.utils.updateProgress(6, 10);
    
    console.log('Clinical Assessment initialized');
}

function loadPatientData() {
    assessmentState.patientData = Medikiosk.utils.loadPatientData() || {};
    console.log('Loaded patient data:', assessmentState.patientData);
}
function initializeChatInterface() {
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');
    
    // Input event listeners
    if (chatInput) {
        chatInput.addEventListener('input', function() {
            const hasText = this.value.trim().length > 0;
            sendBtn.disabled = !hasText;
        });
        
        chatInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (!sendBtn.disabled) {
                    sendMessage();
                }
            }
        });
        
        // Auto-resize textarea
        chatInput.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = Math.min(this.scrollHeight, 120) + 'px';
        });
    }
}

function initializeAssessmentVoice() {
    // Setup voice recognition for assessment
    if (Medikiosk.recognition) {
        Medikiosk.recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript;
            handleVoiceResponse(transcript);
        };
        
        Medikiosk.recognition.onerror = function(event) {
            console.error('Voice recognition error:', event.error);
            stopVoiceInput();
            
            if (event.error === 'no-speech') {
                addAIMessage("I didn't hear anything. You can type your response or try voice input again.");
            }
        };
    }
}

function initializeUIComponents() {
    // Voice toggle
    const voiceToggle = document.getElementById('voice-toggle');
    if (voiceToggle) {
        updateVoiceToggleUI();
        voiceToggle.addEventListener('click', toggleVoiceGuidance);
    }
    
    // Help toggle
    const helpToggle = document.getElementById('help-toggle');
    if (helpToggle) {
        helpToggle.addEventListener('click', showHelpModal);
    }
    
    // Quick response handlers will be added dynamically
}

function startAssessment() {
    // Clear chat and start fresh
    const chatMessages = document.getElementById('chat-messages');
    if (chatMessages) {
        chatMessages.innerHTML = '';
    }
    
    // Show welcome message
    setTimeout(() => {
        const welcomeMessage = getWelcomeMessage();
        addAIMessage(welcomeMessage);
        
        // Start with chief complaint
        setTimeout(() => {
            askQuestion('chief-complaint', 'initial');
        }, 2000);
        
    }, 1000);
}

function getWelcomeMessage() {
    const patientName = assessmentState.patientData.fullName || 'Patient';
    const firstName = patientName.split(' ')[0];
    
    return `Hello ${firstName}! I'm your AI Clinical Intake Assistant. I'll help collect your health information through a conversation before you see the doctor. This usually takes about 10-15 minutes.

Everything we discuss is confidential and will be reviewed by a healthcare professional. If you have any urgent symptoms, please let me know immediately.

Are you ready to begin?`;
}

function askQuestion(section, questionType, questionIndex = 0) {
    assessmentState.currentSection = section;
    updateProgressIndicator(section);
    
    let question;
    
    if (questionType === 'initial') {
        question = clinicalQuestions[section].initial;
    } else if (questionType === 'followUp') {
        question = clinicalQuestions[section].followUp[questionIndex];
    } else {
        question = clinicalQuestions[section].questions[questionIndex];
    }
    
    if (question) {
        assessmentState.currentQuestion = {
            section: section,
            type: questionType,
            index: questionIndex,
            text: question
        };
        
        // Add typing indicator
        addTypingIndicator();
        
        setTimeout(() => {
            removeTypingIndicator();
            addAIMessage(question);
            
            // Add quick responses for certain questions
            addQuickResponses(section, questionType);
            
            // Voice announcement
            if (Medikiosk.voiceEnabled) {
                setTimeout(() => {
                    Medikiosk.utils.speak(question, { rate: 0.9 });
                }, 500);
            }
            
        }, 1000 + Math.random() * 1000);
    }
}

function addAIMessage(message) {
    const chatMessages = document.getElementById('chat-messages');
    const messageElement = createMessageElement('ai', message);
    chatMessages.appendChild(messageElement);
    scrollToBottom();
    
    // Add to conversation history
    assessmentState.conversationHistory.push({
        type: 'ai',
        message: message,
        timestamp: new Date().toISOString()
    });
}
function addUserMessage(message) {
    const chatMessages = document.getElementById('chat-messages');
    const messageElement = createMessageElement('user', message);
    chatMessages.appendChild(messageElement);
    scrollToBottom();
    
    // Add to conversation history
    assessmentState.conversationHistory.push({
        type: 'user',
        message: message,
        timestamp: new Date().toISOString()
    });
    
    // Store response in assessment data
    storeResponse(assessmentState.currentQuestion, message);
}

function createMessageElement(type, message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${type}-message`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = type === 'ai' ? '<i class="fas fa-robot"></i>' : '<i class="fas fa-user"></i>';
    
    const content = document.createElement('div');
    content.className = 'message-content';
    
    const text = document.createElement('div');
    text.className = 'message-text';
    text.textContent = message;
    
    const time = document.createElement('div');
    time.className = 'message-time';
    time.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    content.appendChild(text);
    content.appendChild(time);
    
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);
    
    return messageDiv;
}

function addTypingIndicator() {
    const chatMessages = document.getElementById('chat-messages');
    
    const typingDiv = document.createElement('div');
    typingDiv.className = 'chat-message ai-message typing-message';
    typingDiv.id = 'typing-indicator';
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = '<i class="fas fa-robot"></i>';
    
    const content = document.createElement('div');
    content.className = 'message-content';
    
    const typing = document.createElement('div');
    typing.className = 'message-typing';
    typing.innerHTML = `
        <span>AI is thinking</span>
        <div class="typing-dots">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
        </div>
    `;
    
    content.appendChild(typing);
    typingDiv.appendChild(avatar);
    typingDiv.appendChild(content);
    
    chatMessages.appendChild(typingDiv);
    scrollToBottom();
}

function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typing-indicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

function scrollToBottom() {
    const chatMessages = document.getElementById('chat-messages');
    if (chatMessages) {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

function addQuickResponses(section, questionType) {
    const quickResponses = document.getElementById('quick-responses');
    const responsesContainer = document.createElement('div');
    responsesContainer.className = 'quick-response-grid';
    
    let responses = [];
    
    // Define quick responses based on question context
    if (section === 'chief-complaint') {
        responses = ['Yes', 'No', 'Not sure', 'Continue'];
    } else if (questionType === 'yes-no') {
        responses = ['Yes', 'No', 'Sometimes', 'I don\'t know'];
    } else {
        responses = ['Yes', 'No', 'Skip this question', 'Need help'];
    }
    
    responses.forEach(response => {
        const button = document.createElement('button');
        button.className = 'quick-response-btn';
        button.textContent = response;
        button.onclick = () => handleQuickResponse(response);
        responsesContainer.appendChild(button);
    });
    
    quickResponses.innerHTML = '';
    quickResponses.appendChild(responsesContainer);
    quickResponses.style.display = 'block';
    
    // Hide after 10 seconds
    setTimeout(() => {
        quickResponses.style.display = 'none';
    }, 10000);
}

function handleQuickResponse(response) {
    // Hide quick responses
    const quickResponses = document.getElementById('quick-responses');
    quickResponses.style.display = 'none';
    
    // Send as user message
    sendUserResponse(response);
}

function sendMessage() {
    const chatInput = document.getElementById('chat-input');
    const message = chatInput.value.trim();
    
    if (message) {
        sendUserResponse(message);
        chatInput.value = '';
        chatInput.style.height = 'auto';
        document.getElementById('send-btn').disabled = true;
    }
}
function sendUserResponse(message) {
    // Add user message to chat
    addUserMessage(message);
    
    // Check for red flags
    const redFlagDetected = checkForRedFlags(message);
    
    if (redFlagDetected) {
        handleRedFlag(redFlagDetected);
        return;
    }
    
    // Process the response
    processUserResponse(message);
}

async function requestLlmAcknowledgement() {
    const messages = assessmentState.conversationHistory
        .slice(-12)
        .map(entry => ({
            role: entry.type === 'ai' ? 'assistant' : 'user',
            content: entry.message
        }));

    const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            language: window.LanguageManager?.getCurrentLanguage() || 'en',
            messages
        })
    });

    if (!response.ok) {
        throw new Error(`LLM request failed with status ${response.status}`);
    }

    const result = await response.json();
    return typeof result.reply === 'string' ? result.reply : '';
}

async function processUserResponse(message) {
    // Show processing indicator
    addTypingIndicator();

    try {
        const llmReply = await requestLlmAcknowledgement();
        if (llmReply) {
            addAIMessage(llmReply);
        }
    } catch (error) {
        // The deterministic assessment continues when the optional API is unavailable.
        console.warn('LLM acknowledgement unavailable; using local assessment flow.', error.message);
    } finally {
        removeTypingIndicator();

        // Determine next question based on current context and response
        const nextAction = determineNextAction(message);

        if (nextAction.type === 'question') {
            askQuestion(nextAction.section, nextAction.questionType, nextAction.index);
        } else if (nextAction.type === 'followup') {
            askFollowUpQuestion(message);
        } else if (nextAction.type === 'complete') {
            completeSection();
        } else if (nextAction.type === 'summary') {
            showAssessmentSummary();
        }
    }
}

function determineNextAction(userResponse) {
    const currentQ = assessmentState.currentQuestion;
    const section = currentQ.section;
    
    // Simple logic for demonstration - in real implementation, this would be more sophisticated
    if (section === 'chief-complaint') {
        if (currentQ.type === 'initial') {
            return { type: 'followup' };
        } else if (currentQ.type === 'followUp' && currentQ.index < 2) {
            return { 
                type: 'question', 
                section: section, 
                questionType: 'followUp', 
                index: currentQ.index + 1 
            };
        } else {
            return { type: 'question', section: 'history-present', questionType: 'questions', index: 0 };
        }
    } else if (section === 'history-present') {
        const questions = clinicalQuestions[section].questions;
        if (currentQ.index < questions.length - 1) {
            return { 
                type: 'question', 
                section: section, 
                questionType: 'questions', 
                index: currentQ.index + 1 
            };
        } else {
            return { type: 'question', section: 'medical-history', questionType: 'questions', index: 0 };
        }
    } else if (section === 'medical-history') {
        const questions = clinicalQuestions[section].questions;
        if (currentQ.index < questions.length - 1) {
            return { 
                type: 'question', 
                section: section, 
                questionType: 'questions', 
                index: currentQ.index + 1 
            };
        } else {
            return { type: 'question', section: 'medications', questionType: 'questions', index: 0 };
        }
    } else if (section === 'medications') {
        const questions = clinicalQuestions[section].questions;
        if (currentQ.index < questions.length - 1) {
            return { 
                type: 'question', 
                section: section, 
                questionType: 'questions', 
                index: currentQ.index + 1 
            };
        } else {
            return { type: 'question', section: 'allergies', questionType: 'questions', index: 0 };
        }
    } else if (section === 'allergies') {
        const questions = clinicalQuestions[section].questions;
        if (currentQ.index < questions.length - 1) {
            return { 
                type: 'question', 
                section: section, 
                questionType: 'questions', 
                index: currentQ.index + 1 
            };
        } else {
            return { type: 'question', section: 'family-history', questionType: 'questions', index: 0 };
        }
    } else if (section === 'family-history') {
        const questions = clinicalQuestions[section].questions;
        if (currentQ.index < questions.length - 1) {
            return { 
                type: 'question', 
                section: section, 
                questionType: 'questions', 
                index: currentQ.index + 1 
            };
        } else {
            return { type: 'question', section: 'social-history', questionType: 'questions', index: 0 };
        }
    } else if (section === 'social-history') {
        const questions = clinicalQuestions[section].questions;
        if (currentQ.index < questions.length - 1) {
            return { 
                type: 'question', 
                section: section, 
                questionType: 'questions', 
                index: currentQ.index + 1 
            };
        } else {
            return { type: 'question', section: 'review-systems', questionType: 'questions', index: 0 };
        }
    } else if (section === 'review-systems') {
        const questions = clinicalQuestions[section].questions;
        if (currentQ.index < questions.length - 1) {
            return { 
                type: 'question', 
                section: section, 
                questionType: 'questions', 
                index: currentQ.index + 1 
            };
        } else {
            return { type: 'summary' };
        }
    }
    
    return { type: 'summary' };
}

function askFollowUpQuestion(userResponse) {
    // Generate contextual follow-up based on user response
    const followUps = [
        "Can you tell me more about that?",
        "How long has this been going on?",
        "What makes it better or worse?",
        "Have you noticed any patterns?",
        "Is there anything else about this that concerns you?"
    ];
    
    // Select appropriate follow-up (simplified logic)
    let followUpIndex = 0;
    if (userResponse.toLowerCase().includes('pain')) {
        followUpIndex = 1; // Ask about duration
    } else if (userResponse.toLowerCase().includes('symptom')) {
        followUpIndex = 2; // Ask about triggers
    }
    
    const followUp = followUps[followUpIndex];
    
    assessmentState.currentQuestion = {
        ...assessmentState.currentQuestion,
        type: 'followUp',
        text: followUp
    };
    
    addAIMessage(followUp);
    
    if (Medikiosk.voiceEnabled) {
        setTimeout(() => {
            Medikiosk.utils.speak(followUp);
        }, 500);
    }
}
function storeResponse(question, response) {
    if (!question) return;
    
    const section = question.section;
    
    if (!assessmentState.responses[section]) {
        assessmentState.responses[section] = [];
    }
    
    assessmentState.responses[section].push({
        question: question.text,
        response: response,
        timestamp: new Date().toISOString(),
        questionType: question.type,
        questionIndex: question.index
    });
}

function checkForRedFlags(message) {
    const lowerMessage = message.toLowerCase();
    
    // Check each category of red flag symptoms
    for (const [category, symptoms] of Object.entries(redFlagSymptoms)) {
        for (const symptom of symptoms) {
            if (lowerMessage.includes(symptom.toLowerCase())) {
                return {
                    category: category,
                    symptom: symptom,
                    userMessage: message,
                    severity: 'high'
                };
            }
        }
    }
    
    // Check for severity indicators
    const severityKeywords = ['severe', 'unbearable', 'worst', 'emergency', 'urgent', 'help'];
    for (const keyword of severityKeywords) {
        if (lowerMessage.includes(keyword)) {
            return {
                category: 'severity',
                symptom: keyword,
                userMessage: message,
                severity: 'medium'
            };
        }
    }
    
    return null;
}

function handleRedFlag(redFlag) {
    // Add to red flags array
    assessmentState.redFlags.push({
        ...redFlag,
        timestamp: new Date().toISOString(),
        acknowledged: false
    });
    
    // Show red flag alert
    showRedFlagAlert(redFlag);
    
    // Voice alert
    if (Medikiosk.voiceEnabled) {
        Medikiosk.utils.speak(
            "I've identified potentially urgent symptoms. Please review the priority assessment notice.",
            { rate: 1.1, volume: 0.9 }
        );
    }
}

function showRedFlagAlert(redFlag) {
    const alertContainer = document.getElementById('red-flag-alert');
    const contentContainer = document.getElementById('red-flag-content');
    
    let alertMessage = '';
    
    if (redFlag.severity === 'high') {
        alertMessage = `You mentioned "${redFlag.symptom}" which may require immediate medical attention. `;
        alertMessage += `Based on your symptoms, I recommend seeking urgent medical evaluation. `;
        alertMessage += `Please consider requesting immediate assessment or visiting the emergency department.`;
    } else {
        alertMessage = `You mentioned symptoms that may need prompt medical attention. `;
        alertMessage += `I will flag this for priority review by the healthcare team.`;
    }
    
    contentContainer.innerHTML = `
        <p><strong>Reported symptom:</strong> ${redFlag.symptom}</p>
        <p><strong>Assessment:</strong> ${alertMessage}</p>
        <p><strong>Recommendation:</strong> ${redFlag.severity === 'high' ? 'Immediate medical evaluation recommended' : 'Priority clinical review required'}</p>
    `;
    
    alertContainer.style.display = 'block';
    
    // Scroll to alert
    alertContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function acknowledgeRedFlag() {
    const alertContainer = document.getElementById('red-flag-alert');
    alertContainer.style.display = 'none';
    
    // Mark as acknowledged
    if (assessmentState.redFlags.length > 0) {
        assessmentState.redFlags[assessmentState.redFlags.length - 1].acknowledged = true;
    }
    
    // Continue with assessment
    addAIMessage("Thank you for acknowledging this. I've noted this information for the healthcare team. Let's continue with the assessment.");
    
    // Continue with next question
    setTimeout(() => {
        const nextAction = determineNextAction('acknowledged red flag');
        if (nextAction.type === 'question') {
            askQuestion(nextAction.section, nextAction.questionType, nextAction.index);
        }
    }, 2000);
}

function requestImmediateAssessment() {
    // Save all current data
    saveAssessmentData({
        patientData: assessmentState.patientData,
        responses: assessmentState.responses,
        conversationHistory: assessmentState.conversationHistory,
        redFlags: assessmentState.redFlags,
        summary: generateAssessmentSummary(),
        completedAt: new Date().toISOString(),
        assessmentId: generateAssessmentId(),
        immediateAssessmentRequested: true
    });
    
    // Show loading
    showLoadingOverlay('Requesting immediate medical assessment...');
    
    if (Medikiosk.voiceEnabled) {
        Medikiosk.utils.speak("Requesting immediate medical assessment. Please wait.");
    }
    
    // Simulate request processing
    setTimeout(() => {
        window.location.href = 'patient-services.html';
    }, 3000);
}

function requestImmedateAssessment() {
    requestImmediateAssessment();
}

function updateProgressIndicator(currentSection) {
    // Update visual progress
    document.querySelectorAll('.progress-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Mark completed sections
    const sectionOrder = [
        'chief-complaint', 'history-present', 'medical-history', 
        'medications', 'allergies', 'family-history', 
        'social-history', 'review-systems'
    ];
    
    const currentIndex = sectionOrder.indexOf(currentSection);
    
    sectionOrder.forEach((section, index) => {
        const sectionElement = document.querySelector(`[data-section="${section}"]`);
        if (sectionElement) {
            if (index < currentIndex) {
                sectionElement.classList.add('completed');
                sectionElement.classList.remove('active');
            } else if (index === currentIndex) {
                sectionElement.classList.add('active');
                sectionElement.classList.remove('completed');
            } else {
                sectionElement.classList.remove('active', 'completed');
            }
        }
    });
}

// Voice Functions
function toggleVoiceInput() {
    if (assessmentState.isListening) {
        stopVoiceInput();
    } else {
        startVoiceInput();
    }
}

function startVoiceInput() {
    if (!Medikiosk.recognition || !Medikiosk.voiceEnabled) {
        Medikiosk.utils.showNotification('Voice input is not available', 'error');
        return;
    }
    
    try {
        assessmentState.isListening = true;
        
        // Update UI
        const voiceBtn = document.getElementById('voice-input-btn');
        const voiceIndicator = document.getElementById('voice-indicator');
        
        voiceBtn.classList.add('active');
        voiceIndicator.classList.add('active');
        
        // Start listening
        Medikiosk.utils.startListening();
        
        // Auto-stop after 10 seconds
        setTimeout(() => {
            if (assessmentState.isListening) {
                stopVoiceInput();
            }
        }, 10000);
        
    } catch (error) {
        console.error('Error starting voice input:', error);
        stopVoiceInput();
    }
}
function stopVoiceInput() {
    assessmentState.isListening = false;
    
    // Update UI
    const voiceBtn = document.getElementById('voice-input-btn');
    const voiceIndicator = document.getElementById('voice-indicator');
    
    voiceBtn.classList.remove('active');
    voiceIndicator.classList.remove('active');
    
    // Stop listening
    Medikiosk.utils.stopListening();
}

function handleVoiceResponse(transcript) {
    stopVoiceInput();
    
    // Handle voice commands
    const lowerTranscript = transcript.toLowerCase();
    const matchesCommand = window.Medikiosk?.utils?.voiceCommandIncludes
        || ((spoken, expected) => spoken.includes(expected));
    
    if (matchesCommand(lowerTranscript, 'repeat') || matchesCommand(lowerTranscript, 'say again')) {
        if (assessmentState.currentQuestion) {
            if (Medikiosk.voiceEnabled) {
                Medikiosk.utils.speak(assessmentState.currentQuestion.text);
            }
            addAIMessage("Let me repeat the question: " + assessmentState.currentQuestion.text);
        }
        return;
    }
    
    if (matchesCommand(lowerTranscript, 'skip') || matchesCommand(lowerTranscript, 'next question')) {
        sendUserResponse("I prefer to skip this question");
        return;
    }
    
    if (matchesCommand(lowerTranscript, 'help') || lowerTranscript.includes('assistance')) {
        showHelpModal();
        return;
    }
    
    // Process as normal response
    sendUserResponse(transcript);
}

// Assessment Summary Functions
function showAssessmentSummary() {
    // Generate summary
    const summary = generateAssessmentSummary();
    
    // Display summary
    displayAssessmentSummary(summary);
    
    // Voice announcement
    if (Medikiosk.voiceEnabled) {
        Medikiosk.utils.speak(
            "We've completed the clinical intake assessment. Please review the summary of information collected.",
            { rate: 0.9 }
        );
    }
}

function generateAssessmentSummary() {
    const summary = {
        chiefComplaint: extractSectionSummary('chief-complaint'),
        historyPresentIllness: extractSectionSummary('history-present'),
        pastMedicalHistory: extractSectionSummary('medical-history'),
        medications: extractSectionSummary('medications'),
        allergies: extractSectionSummary('allergies'),
        familyHistory: extractSectionSummary('family-history'),
        socialHistory: extractSectionSummary('social-history'),
        reviewOfSystems: extractSectionSummary('review-systems'),
        redFlags: assessmentState.redFlags,
        completionTime: new Date().toISOString(),
        totalQuestions: assessmentState.conversationHistory.filter(h => h.type === 'ai').length,
        totalResponses: assessmentState.conversationHistory.filter(h => h.type === 'user').length
    };
    
    return summary;
}

function extractSectionSummary(section) {
    const responses = assessmentState.responses[section] || [];
    
    if (responses.length === 0) {
        return 'No information provided';
    }
    
    // Combine responses into a coherent summary
    const summaryText = responses.map(r => r.response).join('. ');
    return summaryText;
}

function displayAssessmentSummary(summary) {
    const summaryContainer = document.getElementById('assessment-summary');
    const summaryContent = document.getElementById('summary-content');
    
    summaryContent.innerHTML = `
        <div class="summary-section">
            <h4><i class="fas fa-exclamation-circle"></i> Chief Complaint</h4>
            <p>${summary.chiefComplaint}</p>
        </div>
        
        <div class="summary-section">
            <h4><i class="fas fa-history"></i> History of Present Illness</h4>
            <p>${summary.historyPresentIllness}</p>
        </div>
        
        <div class="summary-section">
            <h4><i class="fas fa-file-medical"></i> Past Medical History</h4>
            <p>${summary.pastMedicalHistory}</p>
        </div>
        
        <div class="summary-section">
            <h4><i class="fas fa-pills"></i> Current Medications</h4>
            <p>${summary.medications}</p>
        </div>
        
        <div class="summary-section">
            <h4><i class="fas fa-allergies"></i> Allergies</h4>
            <p>${summary.allergies}</p>
        </div>
        
        <div class="summary-section">
            <h4><i class="fas fa-users"></i> Family History</h4>
            <p>${summary.familyHistory}</p>
        </div>
        
        <div class="summary-section">
            <h4><i class="fas fa-user-friends"></i> Social History</h4>
            <p>${summary.socialHistory}</p>
        </div>
        
        <div class="summary-section">
            <h4><i class="fas fa-clipboard-check"></i> Review of Systems</h4>
            <p>${summary.reviewOfSystems}</p>
        </div>
        
        ${summary.redFlags.length > 0 ? `
        <div class="summary-section" style="border: 2px solid var(--secondary-color); background: rgba(220, 38, 38, 0.05);">
            <h4><i class="fas fa-flag" style="color: var(--secondary-color);"></i> Important Alerts</h4>
            <p style="color: var(--secondary-color); font-weight: 600;">
                ${summary.redFlags.length} priority symptom${summary.redFlags.length > 1 ? 's' : ''} identified for immediate physician review.
            </p>
        </div>
        ` : ''}
        
        <div class="summary-section">
            <h4><i class="fas fa-info-circle"></i> Assessment Statistics</h4>
            <p>Total questions asked: ${summary.totalQuestions}<br>
               Total responses provided: ${summary.totalResponses}<br>
               Assessment completed: ${new Date(summary.completionTime).toLocaleString()}</p>
        </div>
    `;
    
    summaryContainer.style.display = 'block';
    
    // Scroll to summary
    summaryContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function editAssessment() {
    const summaryContainer = document.getElementById('assessment-summary');
    summaryContainer.style.display = 'none';
    
    addAIMessage("Which section would you like to review or edit? Please let me know and I'll ask you the relevant questions again.");
    
    if (Medikiosk.voiceEnabled) {
        Medikiosk.utils.speak("You can now edit any section of the assessment. Which part would you like to review?");
    }
}
function completeAssessment() {
    // Save all assessment data
    const finalAssessment = {
        patientData: assessmentState.patientData,
        responses: assessmentState.responses,
        conversationHistory: assessmentState.conversationHistory,
        redFlags: assessmentState.redFlags,
        summary: generateAssessmentSummary(),
        completedAt: new Date().toISOString(),
        assessmentId: generateAssessmentId()
    };
    
    // Save to patient data
    saveAssessmentData(finalAssessment);
    
    // Show completion message
    showLoadingOverlay('Completing assessment and preparing clinical summary...');
    
    if (Medikiosk.voiceEnabled) {
        Medikiosk.utils.speak(
            "Assessment completed successfully. Your information has been compiled for the healthcare team. Thank you for your thorough responses.",
            { rate: 0.9 }
        );
    }
    
    // Navigate to next step
    setTimeout(() => {
        window.location.href = 'patient-services.html';
    }, 4000);
}

function generateAssessmentId() {
    return 'assess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function saveAssessmentData(assessmentData) {
    // Save to local storage
    localStorage.setItem('medikiosk_clinical_assessment', JSON.stringify(assessmentData));
    
    // Also save to main patient data
    Medikiosk.utils.savePatientData({
        clinicalAssessment: assessmentData,
        assessmentCompleted: true,
        status: 'completed',
        assessmentDate: assessmentData.completedAt
    });
    
    console.log('Assessment data saved:', assessmentData);
}

// UI Helper Functions
function toggleVoiceGuidance() {
    Medikiosk.voiceEnabled = !Medikiosk.voiceEnabled;
    localStorage.setItem('medikiosk_voice_enabled', Medikiosk.voiceEnabled);
    
    updateVoiceToggleUI();
    
    if (Medikiosk.voiceEnabled) {
        Medikiosk.utils.speak("Voice guidance enabled for clinical assessment");
    }
}

function updateVoiceToggleUI() {
    const voiceToggle = document.getElementById('voice-toggle');
    if (voiceToggle) {
        const icon = voiceToggle.querySelector('i');
        if (Medikiosk.voiceEnabled) {
            icon.className = 'fas fa-volume-up';
            voiceToggle.classList.add('active');
            voiceToggle.title = 'Disable Voice Guidance';
        } else {
            icon.className = 'fas fa-volume-mute';
            voiceToggle.classList.remove('active');
            voiceToggle.title = 'Enable Voice Guidance';
        }
    }
}

function showHelpModal() {
    const modal = document.getElementById('help-modal');
    if (modal) {
        modal.classList.add('active');
        
        // Stop voice input while modal is open
        stopVoiceInput();
        
        // Focus management
        const closeButton = modal.querySelector('.modal-close');
        if (closeButton) {
            setTimeout(() => closeButton.focus(), 100);
        }
    }
}

function closeHelpModal() {
    const modal = document.getElementById('help-modal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Loading Functions
function showLoadingOverlay(message = 'Processing...') {
    const overlay = document.getElementById('loading-overlay');
    const text = document.getElementById('loading-text');
    
    if (overlay) {
        if (text) text.textContent = message;
        overlay.classList.add('active');
        
        // Stop all interactions
        stopVoiceInput();
    }
}

function hideLoadingOverlay() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.classList.remove('active');
    }
}

// Emergency Functions
function showEmergencyInfo() {
    if (Medikiosk.voiceEnabled) {
        Medikiosk.utils.speak("For medical emergencies, call 108 or visit the nearest emergency room immediately.");
    }
    
    Medikiosk.utils.showNotification(
        'For medical emergencies, call 108 or visit the nearest emergency room immediately.',
        'error',
        10000
    );
    
    // Also add emergency message to chat
    addAIMessage("🚨 EMERGENCY: If you're experiencing a medical emergency, please call 108 or visit the nearest emergency room immediately. Do not wait for this assessment to complete.");
}

// Error Handling and Cleanup
window.addEventListener('error', function(event) {
    console.error('Clinical assessment error:', event.error);
    
    // Add error message to chat
    addAIMessage("I'm sorry, there seems to be a technical issue. Please try refreshing the page or contact support if the problem persists.");
    
    Medikiosk.utils.handleError(event.error, 'Clinical Assessment');
});

window.addEventListener('beforeunload', function() {
    // Stop voice recognition
    if (Medikiosk.recognition && Medikiosk.isListening) {
        stopVoiceInput();
    }
});
