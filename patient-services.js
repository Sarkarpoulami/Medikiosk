// Patient Services JavaScript

const patientServiceVoiceOptions = [
    {
        id: 'ai-assistant-option',
        command: 'ai assistant',
        names: ['ai health assistant', 'ai assistant', 'assistant', 'স্বাস্থ্য সহকারী', 'স্বাস্থ্য সহায়ক', 'স্বাস্থ্য সহায়তা', 'এআই সহকারী', 'এ আই সহকারী', 'এআই স্বাস্থ্য সহকারী', 'এ আই স্বাস্থ্য সহকারী', 'এআই ডাক্তার', 'এআই অ্যাসিস্ট্যান্ট', 'এ আই অ্যাসিস্ট্যান্ট', 'চ্যাটবট'],
        matchGroups: [['চ্যাটবট'], ['স্বাস্থ্য', 'সহকারী'], ['এআই'], ['এ আই'], ['এই আই', 'সহকারী']],
        say: 'AI Health Assistant',
        sayBn: 'এআই স্বাস্থ্য সহকারী',
        select: () => selectAIAssistant()
    },
    {
        id: 'clinical-option',
        command: 'clinical assessment',
        names: ['clinical assessment', 'health assessment', 'assessment', 'ক্লিনিক্যাল অ্যাসেসমেন্ট', 'ক্লিনিকাল অ্যাসেসমেন্ট', 'ক্লিনিক্যাল এসেসমেন্ট', 'ক্লিনিকাল এসেসমেন্ট', 'ক্লিনিক্যাল মূল্যায়ন', 'ক্লিনিক্যাল মূল্যায়ন', 'ক্লিনিকাল মূল্যায়ন', 'স্বাস্থ্য মূল্যায়ন', 'স্বাস্থ্য মূল্যায়ন', 'স্বাস্থ্য পরীক্ষা', 'স্বাস্থ্য চেকআপ', 'চিকিৎসা মূল্যায়ন', 'ডাক্তার মূল্যায়ন', 'ডাক্তারের পরীক্ষা', 'क्लिनिकल मूल्यांकन', 'डॉक्टर मूल्यांकन'],
        matchGroups: [['ক্লিনিক'], ['অ্যাসেসমেন্ট'], ['মূল্যায়ন'], ['মূল্যায়ন'], ['স্বাস্থ্য', 'পরীক্ষা'], ['চিকিৎসা', 'পরীক্ষা'], ['চেকআপ']],
        say: 'Clinical Assessment',
        sayBn: 'ক্লিনিক্যাল মূল্যায়ন',
        select: () => selectClinicalAssessment()
    },
    {
        id: 'document-option',
        command: 'documents',
        names: ['medical records', 'medical record', 'documents', 'document upload', 'upload documents', 'records', 'মেডিকেল রেকর্ড', 'মেডিক্যাল রেকর্ড', 'মেডিকেল রেকর্ডস', 'মেডিক্যাল রেকর্ডস', 'মেডিকেল রিপোর্ট', 'মেডিকেল হিস্ট্রি', 'মেডিক্যাল হিস্ট্রি', 'স্বাস্থ্য রেকর্ড', 'স্বাস্থ্য নথি', 'নথি', 'মেডিকেল নথি', 'ডকুমেন্ট', 'ডকুমেন্টস', 'ডকুমেন্ট আপলোড', 'রিপোর্ট দেখুন', 'মেডিকেল কাগজপত্র', 'স্বাস্থ্য রিপোর্ট', 'চিকিৎসক রেকর্ড', 'চিকিৎসকের রেকর্ড', 'চিকিত্সক রেকর্ড', 'চিকিত্সকের রেকর্ড', 'chikitsok record', 'chikitsak record', 'chikitsoker record'],
        matchGroups: [['মেডিকেল', 'রেকর্ড'], ['মেডিক্যাল', 'রেকর্ড'], ['স্বাস্থ্য', 'রেকর্ড'], ['চিকিৎসক', 'রেকর্ড'], ['চিকিৎসকের', 'রেকর্ড'], ['চিকিত্সক', 'রেকর্ড'], ['চিকিত্সকের', 'রেকর্ড'], ['মেডিকেল', 'রিপোর্ট'], ['মেডিক্যাল', 'রিপোর্ট'], ['স্বাস্থ্য', 'রিপোর্ট'], ['নথি'], ['ডকুমেন্ট'], ['কাগজপত্র']],
        say: 'Medical Records',
        sayBn: 'মেডিকেল রেকর্ড',
        select: () => selectDocumentUpload()
    },
    {
        id: 'dashboard-option',
        command: 'dashboard',
        names: ['patient dashboard', 'dashboard', 'health dashboard', 'ড্যাশবোর্ড', 'ড্যাশ বোর্ড', 'ড্যাসবোর্ড', 'রোগীর ড্যাশবোর্ড', 'রোগী ড্যাশবোর্ড'],
        say: 'Patient Dashboard',
        sayBn: 'রোগীর ড্যাশবোর্ড',
        select: () => selectDashboard()
    },
    {
        id: 'doctor-remarks-option',
        command: 'doctor remarks',
        names: ['doctor remarks', 'doctor responses', 'doctor comments', 'remarks', 'ডাক্তারের মন্তব্য', 'ডাক্তারের পরামর্শ', 'ডাক্তার মন্তব্য', 'ডাক্তারের কথা', 'ডাক্তারের সাথে কথা', 'ডাক্তারের উত্তর', 'চিকিৎসকের মন্তব্য', 'চিকিৎসকের পরামর্শ', 'চিকিৎসকের উত্তর', 'ডাক্তারি মন্তব্য', 'ডাক্তারের রিপ্লাই', 'ডাক্তার রিমার্কস', 'ডক্টর রিমার্কস', 'ডাক্তার কী বলেছেন', 'डॉक्टर की टिप्पणी', 'डॉक्टर की सलाह', 'மருத்துவர் கருத்து', 'వైద్యుని వ్యాఖ్యలు'],
        matchGroups: [['ডাক্তারের', 'মন্তব্য'], ['ডাক্তার', 'মন্তব্য'], ['ডাক্তারের', 'পরামর্শ'], ['ডাক্তার', 'পরামর্শ'], ['চিকিৎসকের', 'মন্তব্য'], ['চিকিৎসকের', 'পরামর্শ'], ['ডাক্তারের', 'উত্তর'], ['ডাক্তারের', 'রিপ্লাই'], ['ডাক্তারের', 'সাথে', 'কথা']],
        say: 'Doctor Remarks',
        sayBn: 'ডাক্তারের মন্তব্য',
        select: () => selectDoctorRemarks()
    },
    {
        id: 'ayush-mode-option',
        command: 'ayush mode',
        names: ['ayush mode', 'ayush services', 'ayush', 'আয়ুষ', 'আয়ুষ', 'আয়ুষ সেবা', 'আয়ুষ সেবা', 'আয়ুষ মোড', 'আয়ুষ মোড', 'আয়ুর্বেদ', 'আয়ুর্বেদ', 'আয়ুর্বেদ সেবা', 'আয়ুর্বেদ সেবা', 'आयुष सेवा', 'आयुष', 'ஆயுஷ்', 'ఆయుష్', 'આયુષ', 'ಆಯುಷ್', 'ആയുഷ്', 'ਆਯੁਸ਼', 'ଆୟୁଷ'],
        say: 'AYUSH Mode',
        sayBn: 'আয়ুষ সেবা',
        select: () => selectAyushMode()
    }
];

let serviceVoiceStartTimer = null;
let serviceVoiceStartAttempts = 0;
let serviceVoicePromptTimer = null;
let serviceVoicePromptActive = false;
let serviceVoiceNavigating = false;

document.addEventListener('DOMContentLoaded', function() {
    console.log('Patient Services DOM loaded, waiting for Medikiosk...');
    // Wait for Medikiosk to be ready
    if (typeof window.Medikiosk !== 'undefined' && window.Medikiosk.utils && window.Medikiosk.utils.speak) {
        console.log('Medikiosk already ready');
        initializePatientServices();
    } else {
        console.log('Waiting for medikiosk-ready event...');
        document.addEventListener('medikiosk-ready', function() {
            console.log('Received medikiosk-ready event in patient services');
            initializePatientServices();
        }, { once: true });
        
        // Fallback timeout
        setTimeout(() => {
            if (typeof window.Medikiosk !== 'undefined' && window.Medikiosk.utils) {
                console.log('Patient Services: Medikiosk loaded via fallback timeout');
                initializePatientServices();
            }
        }, 1500);
    }
});

function initializePatientServices() {
    console.log('Initializing Patient Services page...');
    
    // Load patient data and display
    loadPatientInfo();
    
    // Initialize voice guidance
    initializeServicesVoice();
    
    // Initialize card interactions
    initializeServiceCards();
    
    // Initialize voice toggle
    initializeVoiceToggle();
    
    // Initialize keyboard navigation
    initializeServicesKeyboard();
    
    // Initialize accessibility features
    initializeServicesAccessibility();
    
    console.log('Patient Services page initialized');
}

function loadPatientInfo() {
    try {
        // Get current patient data
        const currentPatientStr = localStorage.getItem('medikiosk_patient_data');
        
        if (currentPatientStr) {
            const patient = JSON.parse(currentPatientStr);
            console.log('Loaded patient data:', patient);
            
            // Update patient information display
            updatePatientDisplay(patient);
        } else {
            console.warn('No patient data found');
            // Set default values
            updatePatientDisplay({
                fullName: 'Patient',
                aadharNumber: '****-****-****',
                phoneNumber: '**********',
                age: '--',
                bloodGroup: '--'
            });
        }
    } catch (error) {
        console.error('Error loading patient info:', error);
    }
}

function getFamilyAccessData(patient) {
    if (patient.familyAccess?.memberName) {
        return patient.familyAccess;
    }

    try {
        return JSON.parse(localStorage.getItem('medikiosk_family_data') || 'null');
    } catch (error) {
        console.error('Error loading family access data:', error);
        return null;
    }
}

function updatePatientDisplay(patient) {
    const personalInfo = patient.personalInfo || {};
    const displayPatient = {
        fullName: patient.fullName || patient.name || personalInfo.fullName,
        aadharNumber: patient.aadharNumber || personalInfo.aadharNumber,
        phoneNumber: patient.phoneNumber || patient.phone || personalInfo.phoneNumber,
        age: patient.age || personalInfo.age,
        bloodGroup: patient.bloodGroup || personalInfo.bloodGroup
    };

    // Update name
    const nameElement = document.getElementById('patient-name');
    if (nameElement && displayPatient.fullName) {
        nameElement.textContent = displayPatient.fullName;
    }
    
    // Update Aadhar (masked)
    const aadharElement = document.getElementById('patient-aadhar');
    if (aadharElement && displayPatient.aadharNumber) {
        const aadhar = displayPatient.aadharNumber.replace(/\s/g, '');
        const masked = aadhar.slice(0, 4) + '-****-' + aadhar.slice(-4);
        aadharElement.textContent = masked;
    }
    
    // Update phone (masked)
    const phoneElement = document.getElementById('patient-phone');
    if (phoneElement && displayPatient.phoneNumber) {
        const phone = displayPatient.phoneNumber;
        const masked = phone.slice(0, 2) + '****' + phone.slice(-4);
        phoneElement.textContent = masked;
    }
    
    // Update age
    const ageElement = document.getElementById('patient-age');
    if (ageElement && displayPatient.age) {
        ageElement.textContent = displayPatient.age + ' years';
    }
    
    // Update blood group
    const bloodElement = document.getElementById('patient-blood');
    if (bloodElement && displayPatient.bloodGroup) {
        bloodElement.textContent = displayPatient.bloodGroup;
    }

    const familyAccess = getFamilyAccessData(patient);
    const familyNoteElement = document.getElementById('family-member-service-note');

    if (familyNoteElement && familyAccess?.familyMemberName) {
        familyNoteElement.textContent = `Family member: ${familyAccess.familyMemberName}`;
        familyNoteElement.hidden = false;
    } else if (familyNoteElement && familyAccess?.memberName) {
        familyNoteElement.textContent = `Family member: ${familyAccess.memberName}`;
        familyNoteElement.hidden = false;
    } else if (familyNoteElement) {
        familyNoteElement.hidden = true;
    }
}

function initializeServicesVoice() {
    updateServiceVoiceHint();
    document.addEventListener('medikiosk-language-changed', () => {
        updateServiceVoiceHint();
        speakServicesVoiceInstructions();
    });

    if (!Medikiosk?.recognition) {
        console.warn('Speech recognition is not available on this browser.');
    }

    if (Medikiosk?.recognition) {
        Medikiosk.recognition.onresult = event => {
            const transcript = event.results?.[0]?.[0]?.transcript?.trim();
            if (!transcript) return;
            console.log('Patient service voice command received:', transcript);
            serviceVoiceNavigating = handleServicesVoiceCommand(transcript);
        };
        Medikiosk.recognition.addEventListener('end', () => {
            if (Medikiosk.voiceEnabled && !serviceVoiceNavigating && !serviceVoicePromptActive) {
                setTimeout(startVoiceListening, 500);
            }
        });
    }

    speakServicesVoiceInstructions();
}

function updateServiceVoiceHint() {
    const hint = document.getElementById('service-voice-hint');
    if (!hint) return;

    const language = window.LanguageManager?.getCurrentLanguage()
        || localStorage.getItem('medikiosk_language')
        || 'en';
    hint.textContent = language === 'bn'
        ? `সেবা খুলতে বলুন: ${patientServiceVoiceOptions.map(option => option.sayBn).join(' • ')}`
        : `Say a service name to open it: ${patientServiceVoiceOptions.map(option => option.say).join(' • ')}`;
}

function speakServicesVoiceInstructions() {
    if (!Medikiosk?.recognition) {
        updateVoiceToggleUI();
        return;
    }
    Medikiosk.voiceEnabled = true;
    localStorage.setItem('medikiosk_voice_enabled', 'true');
    updateVoiceToggleUI();
    Medikiosk.utils.stopListening();
    clearTimeout(serviceVoicePromptTimer);
    serviceVoicePromptActive = true;

    const language = window.LanguageManager?.getCurrentLanguage()
        || localStorage.getItem('medikiosk_language')
        || 'en';
    const serviceNames = patientServiceVoiceOptions
        .map(option => language === 'bn' ? option.sayBn : option.say)
        .join(language === 'bn' ? ', ' : ', ');
    const welcome = language === 'bn'
        ? `একটি সেবা বলুন: ${serviceNames}।`
        : `Say the service you want: ${serviceNames}.`;

    const startListening = () => {
        clearTimeout(serviceVoicePromptTimer);
        serviceVoicePromptActive = false;
        serviceVoiceStartAttempts = 0;
        startVoiceListening();
    };
    serviceVoicePromptTimer = setTimeout(startListening, 15000);
    Medikiosk.utils.speak(welcome, {
        rate: 0.9,
        remoteTts: welcome.length <= 180,
        onEnd: startListening,
        onError: startListening
    });
}

function handleServicesVoiceCommand(command) {
    console.log('Services voice command received:', command);
    const normalize = value => String(value || '')
        .normalize('NFC')
        .toLocaleLowerCase()
        .replace(/[\u200B-\u200D\uFEFF]/g, '')
        .replace(/[।?!.,،]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    const normalizedCommand = normalize(command);
    const matchesCommand = window.Medikiosk?.utils?.voiceCommandIncludes
        || ((spoken, expected) => spoken.includes(expected));
    const option = patientServiceVoiceOptions
        .map(service => {
            const aliases = service.names.map(normalize).filter(Boolean);
            const directMatchLength = aliases
                .filter(alias => normalizedCommand.includes(alias))
                .reduce((longest, alias) => Math.max(longest, alias.length), 0);
            const groupMatchLength = (service.matchGroups || [])
                .filter(group => group.every(term => normalizedCommand.includes(normalize(term))))
                .reduce((longest, group) => Math.max(
                    longest,
                    group.reduce((length, term) => length + normalize(term).length, 0)
                ), 0);
            const canonicalMatch = matchesCommand(normalizedCommand, service.command);
            return {
                service,
                score: directMatchLength * 10 + groupMatchLength * 5 + (canonicalMatch ? 1 : 0)
            };
        })
        .filter(option => option.score > 0)
        .sort((first, second) => second.score - first.score)[0];

    if (option) {
        selectServiceByVoice(option.service);
        return true;
    }

    if (matchesCommand(normalizedCommand, 'logout')) {
        speakServiceMessage(
            'লগ আউট করা হচ্ছে।',
            'Logging out.',
            logout
        );
        return true;
    }

    const language = window.LanguageManager?.getCurrentLanguage()
        || localStorage.getItem('medikiosk_language')
        || 'en';
    if (matchesCommand(normalizedCommand, 'help') || matchesCommand(normalizedCommand, 'repeat')) {
        speakServicesVoiceInstructions();
        return false;
    }

    const message = language === 'bn'
        ? 'দুঃখিত, বুঝতে পারিনি। ছয়টি সেবার যেকোনো একটির নাম বলুন।'
        : "I didn't understand. Please say the name of one of the six services.";
    speakServiceMessage(message, message, startVoiceListening);
    return false;
}

function selectServiceByVoice(service) {
    serviceVoiceNavigating = true;
    highlightCard(service.id);
    Medikiosk.utils.stopListening();
    service.select();
}

function speakServiceMessage(bengaliText, fallbackText, onEnd) {
    Medikiosk.utils.stopListening();
    serviceVoicePromptActive = true;
    let completed = false;
    const finish = () => {
        if (completed) return;
        completed = true;
        serviceVoicePromptActive = false;
        onEnd();
    };
    Medikiosk.utils.speak(
        (window.LanguageManager?.getCurrentLanguage()
            || localStorage.getItem('medikiosk_language')) === 'bn'
            ? bengaliText
            : fallbackText,
        { remoteTts: bengaliText.length <= 180, onEnd: finish, onError: finish }
    );
    setTimeout(finish, 12000);
}

function startVoiceListening() {
    if (serviceVoiceStartTimer || !Medikiosk?.voiceEnabled || !Medikiosk?.recognition || Medikiosk.isListening) return;

    serviceVoiceStartTimer = setTimeout(() => {
        serviceVoiceStartTimer = null;
        if (!Medikiosk?.voiceEnabled || !Medikiosk?.recognition) return;
        Medikiosk.utils.configureRecognitionLanguage?.();
        const started = Medikiosk.utils.startListening();
        if (started) {
            serviceVoiceStartAttempts = 0;
            showVoiceIndicator(true);
            return;
        }

        serviceVoiceStartAttempts += 1;
        if (serviceVoiceStartAttempts <= 8 && Medikiosk.voiceEnabled) {
            serviceVoiceStartTimer = setTimeout(() => {
                serviceVoiceStartTimer = null;
                startVoiceListening();
            }, 250);
        } else {
            showVoiceIndicator(false);
            const language = window.LanguageManager?.getCurrentLanguage()
                || localStorage.getItem('medikiosk_language')
                || 'en';
            Medikiosk.utils.showNotification?.(
                language === 'bn'
                    ? 'ভয়েস ইনপুট চালু হয়নি। মাইক্রোফোনের অনুমতি পরীক্ষা করে আবার চেষ্টা করুন।'
                    : 'Voice input could not start. Check microphone permission and try again.',
                'warning',
                8000
            );
        }
    }, 150);
}

function showVoiceIndicator(show) {
    const indicator = document.getElementById('voice-indicator');
    if (indicator) {
        if (show) {
            indicator.classList.add('active');
        } else {
            indicator.classList.remove('active');
        }
    }
}

function initializeServiceCards() {
    const cards = document.querySelectorAll('.service-card');
    
    cards.forEach(card => {
        card.addEventListener('click', function() {
            const cardId = this.id;
            
            switch (cardId) {
                case 'ai-assistant-option':
                    selectAIAssistant();
                    break;
                case 'clinical-option':
                    selectClinicalAssessment();
                    break;
                case 'document-option':
                    selectDocumentUpload();
                    break;
                case 'dashboard-option':
                    selectDashboard();
                    break;
                case 'doctor-remarks-option':
                    selectDoctorRemarks();
                    break;
                case 'ayush-mode-option':
                    selectAyushMode();
                    break;
            }
        });
        
        card.addEventListener('mouseenter', function() {
            if (Medikiosk && Medikiosk.voiceEnabled) {
                const title = this.querySelector('h3').textContent;
                Medikiosk.utils.speak(title, { rate: 1.2 });
            }
        });
        
        // Add hover effects
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
}

function highlightCard(cardId) {
    // Remove existing highlights
    document.querySelectorAll('.service-card').forEach(card => {
        card.classList.remove('highlighted');
        card.style.transform = '';
        card.style.boxShadow = '';
    });
    
    // Add highlight to selected card
    const card = document.getElementById(cardId);
    if (card) {
        card.classList.add('highlighted');
        card.style.transform = 'translateY(-12px) scale(1.05)';
        card.style.boxShadow = '0 25px 50px rgba(59, 130, 246, 0.3)';
        
        // Remove highlight after animation
        setTimeout(() => {
            if (card) {
                card.classList.remove('highlighted');
                card.style.transform = '';
                card.style.boxShadow = '';
            }
        }, 2000);
    }
}

function initializeVoiceToggle() {
    const voiceToggle = document.getElementById('voice-toggle');
    
    if (voiceToggle) {
        // Set initial state
        updateVoiceToggleUI();
        
        voiceToggle.addEventListener('click', function() {
            if (Medikiosk) {
                Medikiosk.voiceEnabled = !Medikiosk.voiceEnabled;
                localStorage.setItem('medikiosk_voice_enabled', Medikiosk.voiceEnabled);
                
                updateVoiceToggleUI();
                
                if (Medikiosk.voiceEnabled) {
                    console.log('Voice enabled - reading service choices');
                    speakServicesVoiceInstructions();
                } else {
                    clearTimeout(serviceVoiceStartTimer);
                    clearTimeout(serviceVoicePromptTimer);
                    serviceVoiceStartTimer = null;
                    serviceVoicePromptTimer = null;
                    serviceVoiceStartAttempts = 0;
                    Medikiosk.utils.stopListening();
                    showVoiceIndicator(false);
                }
            }
        });
    }
}

function updateVoiceToggleUI() {
    const voiceToggle = document.getElementById('voice-toggle');
    if (voiceToggle && Medikiosk) {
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

function initializeServicesKeyboard() {
    // Keyboard navigation for cards
    const cards = document.querySelectorAll('.service-card');
    
    cards.forEach((card, index) => {
        card.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
            
            // Arrow navigation
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                e.preventDefault();
                const nextCard = cards[index + 1] || cards[0];
                nextCard.focus();
            }
            
            if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                e.preventDefault();
                const prevCard = cards[index - 1] || cards[cards.length - 1];
                prevCard.focus();
            }
        });
        
        card.addEventListener('focus', function() {
            this.style.transform = 'translateY(-8px)';
            this.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.15)';
        });
        
        card.addEventListener('blur', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = '';
        });
    });
    
    // Global keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Number keys for quick selection
        if (e.key === '1') {
            e.preventDefault();
            selectAIAssistant();
        }
        if (e.key === '2') {
            e.preventDefault();
            selectClinicalAssessment();
        }
        if (e.key === '3') {
            e.preventDefault();
            selectDocumentUpload();
        }
        if (e.key === '4') {
            e.preventDefault();
            selectDashboard();
        }
        
        // Escape to logout
        if (e.key === 'Escape') {
            if (confirm('Do you want to logout?')) {
                logout();
            }
        }
    });
}

function initializeServicesAccessibility() {
    // Add screen reader announcements
    if (Medikiosk && Medikiosk.utils) {
        Medikiosk.utils.announceToScreenReader("Patient services page loaded. Choose from available healthcare services.");
    }
    
    // Add keyboard shortcut announcements
    const shortcuts = document.createElement('div');
    shortcuts.className = 'sr-only';
    shortcuts.innerHTML = 'Keyboard shortcuts: 1 for AI Assistant, 2 for Clinical Assessment, 3 for Documents, 4 for Dashboard';
    document.body.appendChild(shortcuts);
}

// Service Selection Functions
function selectAIAssistant() {
    console.log('AI Assistant selected');
    
    if (Medikiosk && Medikiosk.utils) {
        Medikiosk.utils.announceToScreenReader("Navigating to AI Health Assistant");
    }
    
    // Navigate to AI Assistant
    setTimeout(() => {
        window.location.href = 'ai-assistant.html';
    }, 500);
}

function selectClinicalAssessment() {
    console.log('Clinical Assessment selected');
    
    if (Medikiosk && Medikiosk.utils) {
        Medikiosk.utils.announceToScreenReader("Navigating to Clinical Assessment");
    }
    
    // Navigate to Clinical Assessment
    setTimeout(() => {
        window.location.href = 'clinical-assessment.html';
    }, 500);
}

function selectDocumentUpload() {
    console.log('Document Upload selected');
    
    if (Medikiosk && Medikiosk.utils) {
        Medikiosk.utils.announceToScreenReader("Navigating to Document Upload");
    }
    
    // Navigate to Document Upload
    window.location.href = 'document-upload.html';
}

function selectDashboard() {
    console.log('Patient Dashboard selected');
    
    if (Medikiosk && Medikiosk.utils) {
        Medikiosk.utils.announceToScreenReader("Navigating to Patient Dashboard");
    }
    
    // Navigate to Patient Dashboard
    setTimeout(() => {
        window.location.href = 'patient-dashboard.html';
    }, 500);
}

function selectDoctorRemarks() {
    console.log('Doctor Remarks selected');

    if (Medikiosk && Medikiosk.utils) {
        const patient = Medikiosk.utils.loadPatientData() || {};
        const aadharNumber = (patient.aadharNumber || patient.personalInfo?.aadharNumber || '').replace(/\s/g, '');

        if (aadharNumber) {
            localStorage.setItem('medikiosk_patient_session', JSON.stringify({
                aadharNumber,
                patientName: patient.fullName || patient.personalInfo?.fullName || 'Patient',
                sessionStart: new Date().toISOString()
            }));
        }

        Medikiosk.utils.announceToScreenReader('Navigating to Doctor Remarks');
    }

    setTimeout(() => {
        window.location.href = 'doctor-remarks.html';
    }, 500);
}

function selectAyushMode() {
    if (Medikiosk?.utils) {
        Medikiosk.utils.announceToScreenReader('Navigating to AYUSH services');
    }
    window.location.href = 'ayush-services.html';
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        console.log('Logging out patient');
        
        // Clear current session data but keep patient queue for future logins
        localStorage.removeItem('medikiosk_patient_data');
        localStorage.removeItem('medikiosk_existing_patient');
        localStorage.removeItem('medikiosk_verified_aadhar');
        localStorage.removeItem('medikiosk_registration_temp');
        localStorage.removeItem('medikiosk_family_data');
        localStorage.removeItem('medikiosk_patient_aadhar');
        
        if (Medikiosk && Medikiosk.utils) {
            Medikiosk.utils.announceToScreenReader("Logged out successfully");
        }
        
        // Navigate to home
        window.location.href = 'index.html';
    }
}

// Emergency Functions
function showEmergencyInfo() {
    if (Medikiosk && Medikiosk.voiceEnabled && Medikiosk.utils) {
        Medikiosk.utils.speak("For medical emergencies, call 108 or visit the nearest emergency room immediately.");
    }
    
    if (Medikiosk && Medikiosk.utils && Medikiosk.utils.showNotification) {
        Medikiosk.utils.showNotification(
            'For medical emergencies, call 108 or visit the nearest emergency room immediately.',
            'error',
            10000
        );
    } else {
        alert('For medical emergencies, call 108 or visit the nearest emergency room immediately.');
    }
}

// Language Change Handler
function changeLanguage(lang, announce = true) {
    if (Medikiosk) {
        Medikiosk.language = lang;
    }

    if (window.LanguageManager) {
        window.LanguageManager.setLanguage(lang);
    }

    document.documentElement.lang = lang;
    
    // Update speech recognition language
    if (Medikiosk && Medikiosk.recognition) {
        Medikiosk.recognition.lang = window.LanguageManager
            ? window.LanguageManager.getVoiceLanguage()
            : 'en-US';
    }
    
    // Save preference
    localStorage.setItem('medikiosk_language', lang);
    
    // Voice announcement
    if (announce && Medikiosk && Medikiosk.voiceEnabled && Medikiosk.utils) {
        const messages = {
            'en': 'Language changed to English',
            'hi': 'भाषा अंग्रेजी में बदली गई',
            'ta': 'மொழி ஆங்கிலத்திற்கு மாற்றப்பட்டது',
            'te': 'భాష ఆంగ్లంలోకి మార్చబడింది'
        };
        
        setTimeout(() => {
            Medikiosk.utils.speak(messages[lang] || messages['en']);
        }, 500);
    }
}

// Initialize language selector
document.addEventListener('DOMContentLoaded', function() {
    const languageSelect = document.getElementById('language');
    if (languageSelect) {
        // Load saved language
        const savedLanguage = localStorage.getItem('medikiosk_language') || 'en';
        languageSelect.value = savedLanguage;
        changeLanguage(savedLanguage, false);
        
        // Add change listener when the shared handler is not already bound
        if (languageSelect.dataset.medikioskLanguageBound !== 'true') {
            languageSelect.addEventListener('change', function() {
                changeLanguage(this.value);
            });
        }
    }
});

// Make functions globally available
window.selectAIAssistant = selectAIAssistant;
window.selectClinicalAssessment = selectClinicalAssessment;
window.selectDocumentUpload = selectDocumentUpload;
window.selectDashboard = selectDashboard;
window.selectDoctorRemarks = selectDoctorRemarks;
window.selectAyushMode = selectAyushMode;
window.logout = logout;
window.showEmergencyInfo = showEmergencyInfo;

// Performance and Error Handling
window.addEventListener('error', function(event) {
    console.error('Patient Services page error:', event.error);
});

// Cleanup on page unload
window.addEventListener('beforeunload', function() {
    if (Medikiosk && Medikiosk.recognition && Medikiosk.isListening) {
        Medikiosk.utils.stopListening();
    }
});
