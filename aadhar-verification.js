// Aadhar Verification JavaScript

let currentVoiceField = null;
let verificationInProgress = false;
let aadharSpeechActive = false;
let aadharFieldFocused = false;
let aadharSpeechRequestId = 0;
let aadharVoiceInputRequestId = 0;
let pendingAadharVoiceStart = null;
let activeAadharVoiceCapture = null;
let aadharDigitTranscript = '';

// Wait for Medikiosk to be available
function waitForMedikiosk(callback) {
    if (typeof window.Medikiosk !== 'undefined' && window.Medikiosk.utils && window.Medikiosk.utils.speak) {
        console.log('Medikiosk is ready');
        callback();
    } else {
        console.log('Waiting for Medikiosk to initialize...');
        // Listen for the ready event
        document.addEventListener('medikiosk-ready', function() {
            console.log('Received medikiosk-ready event');
            if (typeof window.Medikiosk !== 'undefined' && window.Medikiosk.utils && window.Medikiosk.utils.speak) {
                callback();
            } else {
                // Fallback with timeout
                setTimeout(() => waitForMedikiosk(callback), 200);
            }
        }, { once: true });
        
        // Additional fallback timeout
        setTimeout(() => {
            if (typeof window.Medikiosk !== 'undefined' && window.Medikiosk.utils) {
                console.log('Medikiosk loaded via fallback timeout');
                callback();
            }
        }, 1000);
    }
}

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, waiting for Medikiosk...');
    waitForMedikiosk(() => {
        console.log('Medikiosk object available:', !!window.Medikiosk);
        console.log('Medikiosk.utils available:', !!(window.Medikiosk && window.Medikiosk.utils));
        console.log('Voice enabled:', !!(window.Medikiosk && window.Medikiosk.voiceEnabled));
        console.log('Speech recognition available:', !!(window.Medikiosk && window.Medikiosk.recognition));
        
        initializeAadharVerificationPage();
    });
});

function initializeAadharVerificationPage() {
    console.log('Initializing Aadhar verification page...');
    
    try {
        // Initialize voice guidance
        initializeAadharVoice();
        
        // Initialize form interactions
        initializeAadharForm();
        
        // Initialize voice toggle
        initializeVoiceToggle();
        
        // Initialize accessibility features
        initializeAadharAccessibility();
        
        // Initialize keyboard navigation
        initializeAadharKeyboard();
        
        // Update progress
        if (Medikiosk && Medikiosk.utils && Medikiosk.utils.updateProgress) {
            Medikiosk.utils.updateProgress(1.5, 10);
        }
        
        console.log('Aadhar verification page initialized successfully');
    } catch (error) {
        console.error('Error initializing Aadhar verification page:', error);
        
        // Fallback: at least initialize the basic form
        try {
            initializeAadharForm();
        } catch (fallbackError) {
            console.error('Fallback initialization also failed:', fallbackError);
        }
    }
}

function translateAadhar(key, fallback = key) {
    return window.LanguageManager?.translate(key, fallback) || fallback;
}

function stopAadharGuidance() {
    aadharSpeechRequestId++;
    aadharSpeechActive = false;
    if (Medikiosk?.utils?.stopSpeaking) {
        Medikiosk.utils.stopSpeaking();
    } else {
        Medikiosk?.synthesis?.cancel();
    }
}

function speakAadhar(key, fallback = key, replacements = {}, options = {}) {
    if (aadharFieldFocused) return;
    if (!Medikiosk?.utils?.speakKey && !Medikiosk?.utils?.speak) return;

    const { autoResume = true, ...voiceOptions } = options;
    stopAadharGuidance();
    const requestId = ++aadharSpeechRequestId;
    if (Medikiosk.isListening) Medikiosk.utils.stopListening();
    aadharSpeechActive = true;
    let completed = false;
    const resumeListening = () => {
        if (completed || requestId !== aadharSpeechRequestId) return;
        completed = true;
        aadharSpeechActive = false;
        if (!Medikiosk.voiceEnabled || verificationInProgress) return;
        const beginListening = () => {
            if (!Medikiosk.voiceEnabled || aadharSpeechActive || verificationInProgress) return;
            if (currentVoiceField) {
                if (!Medikiosk.isListening) Medikiosk.utils.startListening();
            } else {
                startAadharCommandListening();
            }
        };
        if (Medikiosk.isListening) {
            Medikiosk.recognition?.addEventListener?.('end', () => {
                setTimeout(beginListening, 0);
            }, { once: true });
        } else {
            beginListening();
        }
    };
    const speechOptions = {
        ...voiceOptions,
        onEnd: () => {
            if (requestId !== aadharSpeechRequestId) return;
            aadharSpeechActive = false;
            try {
                voiceOptions.onEnd?.();
            } finally {
                if (autoResume) resumeListening();
            }
        },
        onError: error => {
            if (requestId !== aadharSpeechRequestId) return;
            aadharSpeechActive = false;
            try {
                voiceOptions.onError?.(error);
            } finally {
                if (autoResume) resumeListening();
            }
        }
    };

    try {
        if (Medikiosk?.utils?.speakKey) {
            Medikiosk.utils.speakKey(key, fallback, replacements, speechOptions);
        } else {
            const text = translateAadhar(key, fallback);
            const finalText = Object.entries(replacements).reduce(
                (value, [name, replacement]) => value.replaceAll(`{${name}}`, replacement),
                text
            );
            Medikiosk.utils.speak(finalText, speechOptions);
        }
    } catch (error) {
        if (requestId !== aadharSpeechRequestId) return;
        aadharSpeechActive = false;
        console.error('Error speaking Aadhaar guidance:', error);
        resumeListening();
    }
}

function matchesAadharCommand(transcript, command) {
    const sharedMatcher = window.Medikiosk?.utils?.voiceCommandIncludes;
    if (sharedMatcher?.(transcript, command)) return true;

    const language = window.LanguageManager?.getCurrentLanguage()
        || localStorage.getItem('medikiosk_language')
        || 'en';
    const aliases = {
        en: {
            verify: ['verify'], back: ['back'], help: ['help'], clear: ['clear'], repeat: ['repeat']
        },
        hi: {
            verify: ['सत्यापित करें', 'जांचें', 'जाँचें', 'सत्यापन'],
            back: ['वापस', 'पीछे'],
            help: ['सहायता', 'मदद'],
            clear: ['साफ करें', 'मिटाएं', 'मिटाएँ'],
            repeat: ['दोहराएं', 'दोहराएँ', 'फिर से']
        },
        bn: {
            verify: ['যাচাই করুন', 'যাচাই', 'পরীক্ষা করুন'],
            back: ['পিছনে যান', 'পেছনে যান', 'পিছনে'],
            help: ['সহায়তা', 'সহায়তা', 'সাহায্য'],
            clear: ['মুছুন', 'পরিষ্কার করুন', 'মুছে দিন'],
            repeat: ['আবার বলুন', 'আবার']
        }
    };
    const phrases = [...(aliases[language]?.[command] || []), ...(aliases.en[command] || [])];
    const normalizedTranscript = transcript.trim().toLocaleLowerCase();
    return phrases.some(phrase => normalizedTranscript.includes(phrase.toLocaleLowerCase()));
}

function normalizeLocalizedDigits(text) {
    const digitMap = {
        '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
        '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
        '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
        '५': '5', '६': '6', '७': '7', '८': '8', '९': '9'
    };
    return text.replace(/[০-৯०-९]/g, digit => digitMap[digit]);
}

function initializeAadharVoice() {
    // Setup voice recognition for commands
    try {
        if (typeof window.Medikiosk !== 'undefined' && Medikiosk && Medikiosk.recognition) {
            Medikiosk.recognition.onresult = function(event) {
                if (currentVoiceField) {
                    const results = event.results || [];
                    const firstNewResult = Number.isInteger(event.resultIndex) ? event.resultIndex : 0;
                    for (let index = firstNewResult; index < results.length; index += 1) {
                        const result = results[index];
                        if (!result?.isFinal) continue;

                        const alternatives = Array.from(result)
                            .map(alternative => alternative.transcript || '')
                            .filter(Boolean);
                        const fieldId = currentVoiceField;
                        const recognizedSegment = alternatives
                            .map(transcript => convertSpokenNumbers(transcript))
                            .find(digits => digits.length > 0);
                        if (!recognizedSegment) continue;

                        aadharDigitTranscript += recognizedSegment;
                        updateAadharVoiceField(aadharDigitTranscript, fieldId);

                        if (aadharDigitTranscript.length >= 12) {
                            const completeNumber = aadharDigitTranscript.slice(0, 12)
                                .replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3');
                            handleVoiceInput(completeNumber, fieldId, true);
                            return;
                        }
                    }
                } else {
                    const result = event.results?.[event.resultIndex || 0];
                    const transcript = result?.[0]?.transcript || '';
                    handleAadharVoiceCommand(transcript.toLowerCase());
                }
            };
            console.log('Voice recognition setup completed');
        } else {
            console.log('Voice recognition not available');
        }
    } catch (error) {
        console.error('Error setting up voice recognition:', error);
    }

    if (Medikiosk.recognition) {
        const previousEndHandler = Medikiosk.recognition.onend;
        const previousErrorHandler = Medikiosk.recognition.onerror;
        Medikiosk.recognition.onend = function(event) {
            if (typeof previousEndHandler === 'function') previousEndHandler.call(this, event);
            const hadPendingVoiceStart = Boolean(pendingAadharVoiceStart);
            if (hadPendingVoiceStart) {
                const startPendingVoiceInput = pendingAadharVoiceStart;
                pendingAadharVoiceStart = null;
                startPendingVoiceInput();
            }
            if (!hadPendingVoiceStart && currentVoiceField && !aadharSpeechActive && !aadharFieldFocused
                && !verificationInProgress && !Medikiosk.isListening && activeAadharVoiceCapture) {
                setTimeout(() => {
                    activeAadharVoiceCapture?.();
                }, 250);
            }
            if (Medikiosk.voiceEnabled && !aadharSpeechActive && !aadharFieldFocused
                && !currentVoiceField && !verificationInProgress) {
                setTimeout(() => {
                    if (!aadharSpeechActive && !aadharFieldFocused
                        && !currentVoiceField && !verificationInProgress) {
                        startAadharCommandListening();
                    }
                }, 2500);
            }
        };
        Medikiosk.recognition.onerror = function(event) {
            if (typeof previousErrorHandler === 'function') previousErrorHandler.call(this, event);
            if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
                stopVoiceInput();
            }
        };
    }

    if (Medikiosk.voiceEnabled && Medikiosk.utils) {
        speakAadhar(
            'aadhar_voice_welcome',
            "Please enter your Aadhar number for verification. If your number is found in our records, you'll proceed directly to services. Otherwise, you'll complete the registration process.",
            {},
            { rate: 0.9 }
        );
    }
}

function startAadharCommandListening() {
    if (!Medikiosk?.voiceEnabled || aadharSpeechActive || !Medikiosk.recognition || Medikiosk.isListening
        || aadharFieldFocused || currentVoiceField || verificationInProgress) return;
    Medikiosk.utils.startListening();
}

function handleAadharVoiceCommand(command) {
    console.log('Aadhar verification voice command:', command);
    
    const commands = {
        'verify': () => {
            verifyAadhar();
        },
        'back': () => {
            goBack();
        },
        'help': () => {
            showVoiceHelp();
        },
        'clear': () => {
            clearAadharField();
        },
        'repeat': () => {
            if (Medikiosk && Medikiosk.utils) {
                speakAadhar('aadhar_help_text', 'Please enter your 12-digit Aadhar number for verification.');
            }
        }
    };
    
    const matchedCommand = Object.keys(commands).find(cmd => matchesAadharCommand(command, cmd));
    
    if (matchedCommand) {
        commands[matchedCommand]();
    } else {
        if (Medikiosk && Medikiosk.utils) {
            speakAadhar('aadhar_voice_unknown_command', "Say verify to check your Aadhar number, or help for assistance.");
        }
    }
}

function handleVoiceInput(transcript, fieldId, isProcessedNumber = false) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    
    // Handle special voice commands
    if (matchesAadharCommand(transcript, 'clear')) {
        field.value = '';
        stopVoiceInput();
        speakAadhar('aadhar_field_cleared', 'Aadhar field cleared');
        return;
    }
    
    if (matchesAadharCommand(transcript, 'verify')) {
        stopVoiceInput();
        verifyAadhar();
        return;
    }
    
    // Process the Aadhar number input
    let processedValue = isProcessedNumber ? transcript : processAadharVoiceInput(transcript);
    
    if (processedValue !== null) {
        field.value = processedValue;
        field.classList.add('success');
        
        // Validate the field
        validateAadharField(field);
        
        // Confirm the input
        stopVoiceInput();
        const formattedNumber = processedValue.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3');
        speakAadhar('aadhar_number_confirmed', 'You entered: {number}. Say verify to continue or speak again to change.', { number: formattedNumber });
    } else {
        speakAadhar('speak_aadhar_digits', 'Please speak your 12-digit Aadhar number clearly, digit by digit.');
    }
}

function processAadharVoiceInput(transcript) {
    const numbers = convertSpokenNumbers(transcript);
    
    // Format and validate
    if (numbers.length === 12) {
        return numbers.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3');
    }
    
    return null;
}

function updateAadharVoiceField(digits, fieldId) {
    const field = document.getElementById(fieldId);
    const continueBtn = document.getElementById('continue-btn');
    if (!field || !continueBtn) return;

    const partialNumber = digits.slice(0, 12);
    field.value = partialNumber.match(/\d{1,4}/g)?.join(' ') || '';
    field.classList.remove('error', 'success');
    continueBtn.disabled = partialNumber.length !== 12;
    field.dispatchEvent(new Event('input', { bubbles: true }));
}

function convertSpokenNumbers(transcript) {
    const numberWords = {
        zero: '0', oh: '0', one: '1', two: '2', three: '3', four: '4',
        five: '5', six: '6', seven: '7', eight: '8', nine: '9',
        ohh: '0', ek: '1', ak: '1', dui: '2', dvi: '2', tin: '3', teen: '3',
        char: '4', chaar: '4', pach: '5', panch: '5', paanch: '5',
        choy: '6', chhoy: '6', sat: '7', shat: '7',
        aat: '8', aath: '8', noy: '9', noi: '9', shunno: '0', shunyo: '0',
        'শূন্য': '0', 'শুন্য': '0', 'জিরো': '0', 'এক': '1',
        'দুই': '2', 'দু': '2', 'তিন': '3', 'চার': '4', 'পাঁচ': '5',
        'ছয়': '6', 'ছয়': '6',
        'সাত': '7', 'আট': '8', 'নয়': '9', 'নয়': '9',
        'शून्य': '0', 'एक': '1', 'दो': '2', 'तीन': '3', 'चार': '4',
        'पांच': '5', 'पाँच': '5', 'छह': '6', 'छः': '6', 'सात': '7', 'आठ': '8', 'नौ': '9'
    };
    const tokens = normalizeLocalizedDigits(String(transcript || '').toLocaleLowerCase())
        .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
        .trim()
        .split(/\s+/)
        .filter(Boolean);
    let digits = '';

    for (let index = 0; index < tokens.length; index += 1) {
        if (['double', 'triple', 'দুবার', 'তিনবার'].includes(tokens[index])) {
            const repetitions = ['double', 'দুবার'].includes(tokens[index]) ? 2 : 3;
            const nextToken = tokens[index + 1];
            const digit = numberWords[nextToken] || (/^\d$/.test(nextToken) ? nextToken : '');
            if (digit) {
                digits += digit.repeat(repetitions);
                index += 1;
            }
            continue;
        }

        const token = tokens[index];
        const digit = numberWords[token] || token;
        digits += /^\d+$/.test(digit) ? digit : '';
    }

    return digits;
}

function initializeAadharForm() {
    const aadharInput = document.getElementById('aadharNumber');
    const continueBtn = document.getElementById('continue-btn');
    
    if (aadharInput) {
        // Format input as user types
        aadharInput.addEventListener('input', function() {
            let value = this.value.replace(/\D/g, '');
            if (value.length > 12) value = value.slice(0, 12);
            
            this.value = value.match(/\d{1,4}/g)?.join(' ') || '';
            
            // Validate and update button state
            const isValid = validateAadharField(this);
            continueBtn.disabled = !isValid;
            
            // Clear previous status
            clearVerificationStatus();
        });
        
        aadharInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && !continueBtn.disabled) {
                e.preventDefault();
                verifyAadhar();
            }
        });
        
        aadharInput.addEventListener('focus', function() {
            aadharFieldFocused = true;
            aadharVoiceInputRequestId++;
            stopAadharGuidance();
            stopVoiceInput();
        });

        aadharInput.addEventListener('blur', function() {
            aadharFieldFocused = false;
        });

        const voiceButton = aadharInput.parentElement?.querySelector('.btn-voice');
        voiceButton?.addEventListener('pointerdown', stopAadharGuidance, { capture: true });
    }
}

function validateAadharField(field) {
    const value = field.value.replace(/\s/g, '');
    
    // Clear previous validation state
    field.classList.remove('error', 'success');
    
    if (!value) {
        return false;
    }
    
    if (!/^\d{12}$/.test(value)) {
        field.classList.add('error');
        return false;
    }
    
    field.classList.add('success');
    return true;
}

function clearAadharField() {
    const aadharInput = document.getElementById('aadharNumber');
    const continueBtn = document.getElementById('continue-btn');
    
    if (aadharInput) {
        aadharInput.value = '';
        aadharInput.classList.remove('error', 'success');
        continueBtn.disabled = true;
        clearVerificationStatus();
        
        if (Medikiosk.voiceEnabled) {
            speakAadhar('aadhar_field_cleared', 'Aadhar field cleared');
        }
    }
}

function startVoiceInput(fieldId) {
    stopAadharGuidance();
    aadharFieldFocused = false;

    if (!Medikiosk.recognition || !Medikiosk.voiceEnabled) {
        Medikiosk.utils.showNotification(translateAadhar('voice_input_unavailable', 'Voice input is not available'), 'error');
        return;
    }
    
    const field = document.getElementById(fieldId);
    const button = field.parentElement.querySelector('.btn-voice');
    
    // Stop any existing voice input
    stopVoiceInput();
    
    // Set current field
    currentVoiceField = fieldId;
    aadharDigitTranscript = '';
    const requestId = ++aadharVoiceInputRequestId;
    
    // Update UI
    field.classList.add('voice-active');
    button.classList.add('active');
    showVoiceIndicator(true);
    
    const beginVoiceCapture = () => {
        if (requestId !== aadharVoiceInputRequestId || currentVoiceField !== fieldId
            || !Medikiosk.voiceEnabled || !Medikiosk.recognition) return;

        const startRecognition = () => {
            if (requestId !== aadharVoiceInputRequestId || currentVoiceField !== fieldId
                || aadharSpeechActive || !Medikiosk.voiceEnabled || !Medikiosk.recognition) return;
            try {
                Medikiosk.utils.configureRecognitionLanguage?.();
                const selectedLanguage = window.LanguageManager?.getCurrentLanguage()
                    || localStorage.getItem('medikiosk_language')
                    || 'en';
                const language = selectedLanguage === 'bn'
                    ? 'bn-IN'
                    : window.LanguageManager?.getVoiceLanguage();
                if (language) Medikiosk.recognition.lang = language;
                Medikiosk.recognition.continuous = true;
                Medikiosk.recognition.interimResults = false;
                Medikiosk.recognition.maxAlternatives = 5;
                if (Medikiosk.isListening) {
                    pendingAadharVoiceStart = startRecognition;
                    Medikiosk.recognition.stop();
                    return;
                }
                const started = Medikiosk.utils.startListening();
                if (started === false && !Medikiosk.isListening) {
                    console.error('Aadhaar voice recognition did not start');
                    stopVoiceInput();
                }
            } catch (error) {
                console.error('Could not start Aadhaar voice input:', error);
                Medikiosk.utils.showNotification(
                    translateAadhar('voice_input_unavailable', 'Voice input is not available'),
                    'error'
                );
                stopVoiceInput();
            }
        };
        activeAadharVoiceCapture = beginVoiceCapture;

        if (Medikiosk.isListening) {
            pendingAadharVoiceStart = startRecognition;
            Medikiosk.recognition.stop();
            return;
        }
        startRecognition();
    };

    speakAadhar(
        'speak_aadhar_digits',
        'Please speak your 12-digit Aadhar number clearly, digit by digit.',
        {},
        {
            autoResume: false,
            onEnd: beginVoiceCapture,
            onError: beginVoiceCapture
        }
    );
}

function stopVoiceInput() {
    aadharVoiceInputRequestId++;
    pendingAadharVoiceStart = null;
    activeAadharVoiceCapture = null;
    aadharDigitTranscript = '';
    if (Medikiosk?.recognition) {
        Medikiosk.recognition.continuous = false;
        Medikiosk.recognition.interimResults = false;
    }
    if (currentVoiceField) {
        const field = document.getElementById(currentVoiceField);
        const button = field.parentElement.querySelector('.btn-voice');
        
        if (field && button) {
            field.classList.remove('voice-active');
            button.classList.remove('active');
        }
        
        currentVoiceField = null;
    }
    
    showVoiceIndicator(false);
    Medikiosk.utils.stopListening();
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

function initializeVoiceToggle() {
    const voiceToggle = document.getElementById('voice-toggle');
    const voiceHelp = document.getElementById('voice-help');
    
    if (voiceToggle) {
        updateVoiceToggleUI();
        
        voiceToggle.addEventListener('click', function() {
            Medikiosk.voiceEnabled = !Medikiosk.voiceEnabled;
            localStorage.setItem('medikiosk_voice_enabled', Medikiosk.voiceEnabled);
            
            updateVoiceToggleUI();
            
            if (Medikiosk.voiceEnabled) {
                speakAadhar('voice_guidance_enabled', 'Voice guidance enabled');
            } else {
                stopVoiceInput();
            }
        });
    }
    
    if (voiceHelp) {
        voiceHelp.addEventListener('click', function() {
            showVoiceHelp();
        });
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

function initializeAadharAccessibility() {
    // Add screen reader announcements
    Medikiosk.utils.announceToScreenReader("Aadhar verification page loaded. Enter your 12-digit Aadhar number for verification.");
    
    // Add keyboard shortcuts info
    const shortcuts = document.createElement('div');
    shortcuts.className = 'sr-only';
    shortcuts.innerHTML = 'Press Enter to verify Aadhar number. Press Escape to stop voice input.';
    document.body.appendChild(shortcuts);
}

function initializeAadharKeyboard() {
    // Global keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Alt + V for verify
        if (e.altKey && e.key.toLowerCase() === 'v') {
            e.preventDefault();
            const continueBtn = document.getElementById('continue-btn');
            if (!continueBtn.disabled) {
                verifyAadhar();
            }
        }
        
        // Alt + B for back
        if (e.altKey && e.key.toLowerCase() === 'b') {
            e.preventDefault();
            goBack();
        }
        
        // F1 for Help
        if (e.key === 'F1') {
            e.preventDefault();
            showVoiceHelp();
        }
        
        // Escape to close modal or stop voice
        if (e.key === 'Escape') {
            closeVoiceHelp();
            stopVoiceInput();
        }
    });
}

// Verification Functions
function verifyAadhar() {
    console.log('verifyAadhar function called');
    
    if (verificationInProgress) return;
    
    const aadharInput = document.getElementById('aadharNumber');
    console.log('Aadhar input element:', aadharInput);
    
    if (!aadharInput) {
        console.error('Aadhar input element not found');
        return;
    }
    
    const aadharNumber = aadharInput.value.replace(/\s/g, '');
    console.log('Aadhar number from input:', aadharNumber);
    
    if (!validateAadharField(aadharInput)) {
        console.log('Aadhar validation failed');
        if (Medikiosk && Medikiosk.utils && Medikiosk.utils.speak) {
            speakAadhar('valid_aadhar_required', 'Please enter a valid 12-digit Aadhar number first.');
        }
        aadharInput.focus();
        return;
    }
    
    console.log('Starting verification process');
    verificationInProgress = true;
    showLoadingOverlay(translateAadhar('verifying_aadhar', 'Verifying Aadhar number...'));
    
    if (Medikiosk && Medikiosk.voiceEnabled && Medikiosk.utils) {
        speakAadhar('verifying_aadhar_wait', 'Verifying your Aadhar number. Please wait.');
    }
    
    // Simulate verification process
    setTimeout(() => {
        console.log('Running database check');
        const result = checkAadharInDatabase(aadharNumber);
        console.log('Database check result:', result);
        handleVerificationResult(result, aadharNumber);
    }, 2000);
}

function checkAadharInDatabase(aadharNumber) {
    // Check against real patient data stored in localStorage
    // This simulates checking against the doctor's actual database
    
    console.log('Checking Aadhar number:', aadharNumber);
    
    try {
        // Get the patient queue (all registered patients)
        const queueStr = localStorage.getItem('medikiosk_patient_queue');
        console.log('Patient queue from localStorage:', queueStr);
        
        if (queueStr) {
            const patientQueue = JSON.parse(queueStr);
            console.log('Parsed patient queue:', patientQueue);
            
            // Find patient by Aadhar number
            const patient = patientQueue.find(p => {
                const storedAadhar = p.aadharNumber ? p.aadharNumber.replace(/\s/g, '') : '';
                return storedAadhar === aadharNumber;
            });
            
            console.log('Found patient:', patient);
            
            if (patient) {
                return {
                    found: true,
                    patient: patient
                };
            }
        }
        
    } catch (error) {
        console.error('Error checking patient database:', error);
    }
    
    console.log('Patient not found in database');
    return {
        found: false,
        message: 'Aadhar number not found in existing records. You will proceed with new registration.'
    };
}

function handleVerificationResult(result, aadharNumber) {
    console.log('handleVerificationResult called with:', result, aadharNumber);
    
    verificationInProgress = false;
    hideLoadingOverlay();
    
    const statusContainer = document.getElementById('verification-status');
    console.log('Status container element:', statusContainer);
    
    if (result.found) {
        console.log('Patient found - redirecting to dashboard');
        // Patient found in database
        displayPatientFound(result.patient, statusContainer);
        
        if (Medikiosk && Medikiosk.voiceEnabled && Medikiosk.utils) {
            speakAadhar('patient_found_voice', 'Welcome back, {name}. Your information has been found. You will be taken to the patient services.', { name: result.patient.fullName });
        }
        
        // Save patient data and redirect to services
        setTimeout(() => {
            console.log('Saving patient data and redirecting to services');
            const normalizedPatient = {
                ...result.patient,
                aadharNumber,
                fullName: result.patient.fullName || result.patient.name || result.patient.personalInfo?.fullName || 'Patient',
                phoneNumber: result.patient.phoneNumber || result.patient.phone || result.patient.personalInfo?.phoneNumber || '',
                personalInfo: {
                    ...(result.patient.personalInfo || {}),
                    fullName: result.patient.personalInfo?.fullName || result.patient.fullName || result.patient.name || 'Patient',
                    aadharNumber,
                    phoneNumber: result.patient.personalInfo?.phoneNumber || result.patient.phoneNumber || result.patient.phone || ''
                }
            };
            if (Medikiosk && Medikiosk.utils) {
                Medikiosk.utils.savePatientData(normalizedPatient);
            }
            localStorage.setItem('medikiosk_patient_session', JSON.stringify({
                aadharNumber,
                patientName: normalizedPatient.fullName,
                existingPatient: true,
                sessionStart: new Date().toISOString()
            }));
            localStorage.setItem('medikiosk_existing_patient', 'true');
            console.log('Redirecting to patient-services.html');
            window.location.href = 'patient-services.html';
        }, 3000);
        
    } else {
        console.log('Patient not found - redirecting to registration');
        // Patient not found, proceed with registration
        displayPatientNotFound(statusContainer);
        
        if (Medikiosk && Medikiosk.voiceEnabled && Medikiosk.utils) {
            speakAadhar('aadhar_not_found_voice', 'Your Aadhar number is not in our existing records. You will proceed with the registration process.');
        }
        
        // Save Aadhar for registration and redirect
        setTimeout(() => {
            console.log('Saving Aadhar and redirecting to registration');
            localStorage.setItem('medikiosk_verified_aadhar', aadharNumber);
            localStorage.removeItem('medikiosk_existing_patient');
            console.log('Redirecting to patient-registration.html');
            window.location.href = 'patient-registration.html';
        }, 2500);
    }
}

function displayPatientFound(patient, container) {
    container.innerHTML = `
        <div class="status-message success">
            <i class="fas fa-check-circle"></i>
            <span>${translateAadhar('patient_found', 'Patient record found! Welcome back.')}</span>
        </div>
        <div class="patient-found-info">
            <h4>
                <i class="fas fa-user-check"></i>
                ${translateAadhar('patient_information', 'Patient Information')}
            </h4>
            <div class="patient-info-grid">
                <div class="patient-info-item">
                    <span class="patient-info-label">${translateAadhar('name', 'Name')}</span>
                    <span class="patient-info-value">${patient.fullName}</span>
                </div>
                <div class="patient-info-item">
                    <span class="patient-info-label">${translateAadhar('phone', 'Phone')}</span>
                    <span class="patient-info-value">${patient.phoneNumber}</span>
                </div>
                <div class="patient-info-item">
                    <span class="patient-info-label">${translateAadhar('age', 'Age')}</span>
                    <span class="patient-info-value">${patient.age} ${translateAadhar('years', 'years')}</span>
                </div>
                <div class="patient-info-item">
                    <span class="patient-info-label">${translateAadhar('blood_group', 'Blood Group')}</span>
                    <span class="patient-info-value">${patient.bloodGroup}</span>
                </div>
                <div class="patient-info-item">
                    <span class="patient-info-label">BP</span>
                    <span class="patient-info-value">${patient.bp} mmHg</span>
                </div>
                <div class="patient-info-item">
                    <span class="patient-info-label">${translateAadhar('weight', 'Weight')}</span>
                    <span class="patient-info-value">${patient.weight} kg</span>
                </div>
                <div class="patient-info-item">
                    <span class="patient-info-label">${translateAadhar('last_visit', 'Last Visit')}</span>
                    <span class="patient-info-value">${new Date(patient.lastVisit).toLocaleDateString()}</span>
                </div>
                <div class="patient-info-item">
                    <span class="patient-info-label">${translateAadhar('doctor', 'Doctor')}</span>
                    <span class="patient-info-value">${patient.doctorName}</span>
                </div>
            </div>
            <div style="margin-top: 1rem; padding: 1rem; background-color: #f8fafc; border-radius: 6px;">
                <p style="margin: 0; color: #15803d; font-weight: 500;">
                    <i class="fas fa-info-circle"></i>
                    ${translateAadhar('redirecting_to_patient_services', 'You will be redirected to the patient services in a few seconds...')}
                </p>
            </div>
        </div>
    `;
}

function displayPatientNotFound(container) {
    container.innerHTML = `
        <div class="status-message info">
            <i class="fas fa-info-circle"></i>
            <span>${translateAadhar('aadhar_not_found', 'Aadhar number not found in existing records.')}</span>
        </div>
        <div style="margin-top: 1rem; padding: 1.5rem; background-color: #f8fafc; border-radius: 8px; border: 1px solid #d1d5db;">
            <h4 style="margin: 0 0 0.75rem 0; color: #374151; display: flex; align-items: center; gap: 0.5rem;">
                <i class="fas fa-user-plus"></i>
                ${translateAadhar('new_patient_registration', 'New Patient Registration')}
            </h4>
            <p style="margin: 0 0 1rem 0; color: #6b7280; line-height: 1.5;">
                ${translateAadhar('first_visit_registration', 'Since this is your first visit, you will proceed with the complete registration process to create your medical record.')}
            </p>
            <p style="margin: 0; color: #059669; font-weight: 500;">
                <i class="fas fa-arrow-right"></i>
                ${translateAadhar('redirecting_to_registration', 'Redirecting to registration form...')}
            </p>
        </div>
    `;
}

function clearVerificationStatus() {
    const statusContainer = document.getElementById('verification-status');
    if (statusContainer) {
        statusContainer.innerHTML = '';
    }
}

// Navigation Functions
function goBack() {
    if (confirm(translateAadhar('confirm_go_back', 'Are you sure you want to go back to user selection?'))) {
        window.location.href = 'selection.html';
    }
}

// Modal Functions
function showVoiceHelp() {
    const modal = document.getElementById('voice-help-modal');
    if (modal) {
        modal.classList.add('active');
        
        // Stop voice input while modal is open
        stopVoiceInput();
        
        // Focus management
        const closeButton = modal.querySelector('.modal-close');
        if (closeButton) {
            setTimeout(() => closeButton.focus(), 100);
        }
        
        // Announce to screen reader
        Medikiosk.utils.announceToScreenReader("Voice help modal opened");
        
        // Voice guidance for modal
        if (Medikiosk.voiceEnabled) {
            setTimeout(() => {
                speakAadhar('voice_help_displayed', 'Voice help information is displayed. You can read about Aadhar number voice input and navigation commands.');
            }, 500);
        }
    }
}

function closeVoiceHelp() {
    const modal = document.getElementById('voice-help-modal');
    if (modal) {
        modal.classList.remove('active');
        
        // Return focus to help button
        const helpButton = document.getElementById('voice-help');
        if (helpButton) {
            helpButton.focus();
        }
        
        // Announce to screen reader
        Medikiosk.utils.announceToScreenReader("Voice help modal closed");
    }
}

// Loading Functions
function showLoadingOverlay(message = 'Loading...') {
    const overlay = document.getElementById('loading-overlay');
    const text = overlay ? overlay.querySelector('.loading-text') : null;
    
    if (overlay) {
        if (text) text.textContent = message;
        overlay.classList.add('active');
        
        // Stop voice listening during loading
        stopVoiceInput();
    } else {
        console.error('Loading overlay element not found');
    }
}

function hideLoadingOverlay() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.classList.remove('active');
    } else {
        console.error('Loading overlay element not found');
    }
}

// Emergency Functions
function showEmergencyInfo() {
    if (Medikiosk && Medikiosk.voiceEnabled) {
        speakAadhar('emergency_message', 'For medical emergencies, call 108 or visit the nearest emergency room immediately.');
    }
    
    if (Medikiosk && Medikiosk.utils && Medikiosk.utils.showNotification) {
        Medikiosk.utils.showNotification(
            translateAadhar('emergency_message', 'For medical emergencies, call 108 or visit the nearest emergency room immediately.'),
            'error',
            10000
        );
    } else {
        // Fallback notification
        alert(translateAadhar('emergency_message', 'For medical emergencies, call 108 or visit the nearest emergency room immediately.'));
    }
}

// Language Change Handler
function changeLanguage(lang, announce = true) {
    Medikiosk.language = lang;

    if (window.LanguageManager) {
        window.LanguageManager.setLanguage(lang);
    }

    document.documentElement.lang = lang;
    
    // Update speech recognition language
    if (Medikiosk.recognition) {
        Medikiosk.recognition.lang = window.LanguageManager
            ? window.LanguageManager.getVoiceLanguage()
            : 'en-US';
    }
    
    // Save preference
    localStorage.setItem('medikiosk_language', lang);
    
    // Voice announcement
    if (announce && Medikiosk.voiceEnabled) {
        setTimeout(() => {
            speakAadhar('language_changed_to_selected', 'Language changed successfully');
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
        
        // Add change listener
        languageSelect.addEventListener('change', function() {
            changeLanguage(this.value);
        });
    }
});

// Make functions globally available for HTML onclick handlers
window.verifyAadhar = verifyAadhar;
window.goBack = goBack;
window.startVoiceInput = startVoiceInput;
window.showVoiceHelp = showVoiceHelp;
window.closeVoiceHelp = closeVoiceHelp;
window.showEmergencyInfo = showEmergencyInfo;

// Performance and Error Handling
window.addEventListener('error', function(event) {
    console.error('Aadhar verification page error:', event.error);
    if (Medikiosk && Medikiosk.utils && Medikiosk.utils.handleError) {
        Medikiosk.utils.handleError(event.error, 'Aadhar Verification Page');
    }
});

// Cleanup on page unload
window.addEventListener('beforeunload', function() {
    if (Medikiosk && Medikiosk.recognition && Medikiosk.isListening) {
        Medikiosk.utils.stopListening();
    }
});
