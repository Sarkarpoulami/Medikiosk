// Main JavaScript - Global Functions and Utilities

// Global State Management
window.Medikiosk = {
    currentUser: null,
    currentStep: 'landing',
    patientData: {},
    voiceEnabled: true,
    language: 'en',
    isListening: false,
    recognition: null,
    synthesis: window.speechSynthesis
};

let currentBengaliAudio = null;
let currentIndicAudio = null;
let bengaliVoiceModulePromise = null;
let hindiVoiceModulePromise = null;
let bengaliVocabularyPromise = null;
let hindiVocabularyPromise = null;
let bengaliAudioContext = null;
let bengaliSpeechRequestId = 0;
let speechRequestId = 0;
let pendingBengaliPlayback = null;
let indicAudioUnlockInstalled = false;

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    console.log('Initializing Medikiosk application...');

    // Load user preferences
    loadUserPreferences();

    // Ensure every page language selector supports the full language set
    document.querySelectorAll('select#language').forEach(populateLanguageSelect);
    initializeGlobalLanguageSelectors();

    // Initialize voice with the saved language preference
    initializeVoice();

    // Initialize language system
    if (window.LanguageManager) {
        window.LanguageManager.updatePageText();
        window.LanguageManager.updateVoiceLanguage();
    }
    
    // Initialize accessibility features
    initializeAccessibility();
    
    // Dispatch initialization complete event
    setTimeout(() => {
        document.dispatchEvent(new CustomEvent('medikiosk-ready'));
        console.log('Medikiosk Application Initialized and Ready');
    }, 100);
}

function getSelectedLanguageCode() {
    const pageLanguage = document.getElementById('language')?.value;
    const savedLanguage = pageLanguage || localStorage.getItem('medikiosk_language') || Medikiosk.language || 'en';
    return window.LanguageManager
        ? window.LanguageManager.normalizeLanguageCode(savedLanguage)
        : savedLanguage;
}

function initializeGlobalLanguageSelectors() {
    document.querySelectorAll('select#language').forEach(select => {
        if (select.dataset.medikioskLanguageBound === 'true') return;
        select.dataset.medikioskLanguageBound = 'true';
        select.addEventListener('change', function() {
            const language = window.LanguageManager
                ? window.LanguageManager.normalizeLanguageCode(this.value)
                : this.value;

            Medikiosk.language = language;
            localStorage.setItem('medikiosk_language', language);

            if (window.LanguageManager) {
                window.LanguageManager.setLanguage(language);
                window.LanguageManager.updatePageText();
            }

            configureRecognitionLanguage();
            document.dispatchEvent(new CustomEvent('medikiosk-language-changed', {
                detail: { language }
            }));

            if (Medikiosk.voiceEnabled) {
                speakKey('language_changed_to_selected', 'Language changed successfully');
            }
        });
    });
}

function configureRecognitionLanguage() {
    if (!Medikiosk.recognition) return;
    const language = getSelectedLanguageCode();
    const voiceLanguage = window.LanguageManager
        ? window.LanguageManager.supportedLanguages[language]?.voice
        : null;

    const recognitionLanguage = voiceLanguage || 'en-IN';
    console.log(`Configuring speech recognition for language: ${language} (${recognitionLanguage})`);
    
    Medikiosk.recognition.lang = recognitionLanguage;
    Medikiosk.recognition.interimResults = false;
    Medikiosk.recognition.maxAlternatives = 3;
}

// Voice Functions
function initializeVoice() {
    console.log('Initializing voice system...');
    installIndicAudioUnlock();
    
    // Check for speech recognition support
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        Medikiosk.recognition = new SpeechRecognition();
        
        Medikiosk.recognition.continuous = false;
        Medikiosk.recognition.interimResults = false;
        Medikiosk.recognition.maxAlternatives = 1;
        
        configureRecognitionLanguage();
        
        Medikiosk.recognition.onstart = function() {
            console.log('Voice recognition started');
            Medikiosk.isListening = true;
            updateVoiceIndicator(true);
        };
        
        Medikiosk.recognition.onend = function() {
            console.log('Voice recognition ended');
            Medikiosk.isListening = false;
            updateVoiceIndicator(false);
        };
        
        Medikiosk.recognition.onerror = function(event) {
            console.error('Speech recognition error:', event.error);
            Medikiosk.isListening = false;
            updateVoiceIndicator(false);
            
            if (event.error === 'not-allowed') {
                showNotification('Microphone access denied. Please enable microphone permissions.', 'error');
            } else if (event.error === 'no-speech'
                && !['/patient-services.html', '/ai-assistant.html'].includes(window.location.pathname)) {
                showNotification('No speech detected. Please try speaking clearly.', 'warning');
            } else if (event.error === 'network') {
                const message = window.LanguageManager?.translate(
                    'voice_recognition_network_error',
                    'Voice recognition could not connect. Check your internet connection or use the on-screen choices.'
                ) || 'Voice recognition could not connect. Check your internet connection or use the on-screen choices.';
                showNotification(message, 'warning', 8000);
            }
        };
        
        Medikiosk.recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript.trim();
            const confidence = event.results[0][0].confidence;
            console.log('Voice recognized:', transcript, 'Confidence:', confidence);
            
            // Dispatch event for other handlers
            document.dispatchEvent(new CustomEvent('voiceResult', {
                detail: { transcript, confidence }
            }));
        };
        
        console.log('Voice recognition initialized successfully');
    } else {
        console.warn('Speech recognition not supported in this browser');
    }
    
    // Initialize speech synthesis
    if ('speechSynthesis' in window) {
        if (speechSynthesis.getVoices().length === 0) {
            speechSynthesis.addEventListener('voiceschanged', function() {
                const voices = speechSynthesis.getVoices();
                console.log('Voices loaded:', voices.length, voices.map(voice => voice.lang));
            });
        } else {
            const voices = speechSynthesis.getVoices();
            console.log('Available speech voice locales:', voices.map(voice => voice.lang));
        }
        console.log('Speech synthesis initialized');
    }
}

function populateLanguageSelect(selectElement) {
    if (!selectElement || !window.LanguageManager) {
        return;
    }

    const currentValue = localStorage.getItem('medikiosk_language')
        || window.LanguageManager.getCurrentLanguage()
        || selectElement.value
        || 'en';
    const normalizedValue = window.LanguageManager.normalizeLanguageCode(currentValue);

    selectElement.innerHTML = '';

    Object.entries(window.LanguageManager.supportedLanguages).forEach(([code, language]) => {
        const option = document.createElement('option');
        option.value = code;
        option.textContent = language.nativeName || language.name;
        if (code === normalizedValue) {
            option.selected = true;
        }
        selectElement.appendChild(option);
    });

    if (!Object.keys(window.LanguageManager.supportedLanguages).includes(normalizedValue)) {
        selectElement.value = 'en';
    } else {
        selectElement.value = normalizedValue;
    }
}

function speak(text, options = {}) {
    if (!text || !text.trim()) return;
    const requestId = ++speechRequestId;

    // Force voice to be enabled for debugging
    console.log('Speak called with text:', text);
    console.log('Voice enabled:', Medikiosk.voiceEnabled);
    console.log('Synthesis available:', !!Medikiosk.synthesis);
    
    // Override voice enabled check for debugging
    if (!Medikiosk.synthesis) {
        console.error('Speech synthesis not available');
        options.onError?.(new Error('Speech synthesis is not available in this browser.'));
        return;
    }

    const savedLanguage = getSelectedLanguageCode();
    const voiceLanguageMap = {
        en: 'en-IN',
        hi: 'hi-IN',
        ta: 'ta-IN',
        te: 'te-IN',
        bn: 'bn-IN',
        mr: 'mr-IN',
        gu: 'gu-IN',
        kn: 'kn-IN',
        ml: 'ml-IN',
        pa: 'pa-IN',
        or: 'or-IN'
    };

    if (window.LanguageManager && savedLanguage !== window.LanguageManager.getCurrentLanguage()) {
        window.LanguageManager.setLanguage(savedLanguage);
    }

    const translatedSpeech = getTranslatedSpeechText(text, savedLanguage);
    const voiceLanguage = options.lang
        || (window.LanguageManager && window.LanguageManager.getVoiceLanguage())
        || voiceLanguageMap[savedLanguage]
        || 'en-IN';

    console.log('Using voice language:', voiceLanguage);
    if (requestId === speechRequestId) {
        speakWithVoice(translatedSpeech, voiceLanguage, options, requestId);
    }
}

function speakWithVoice(text, voiceLanguage, options = {}, requestId = speechRequestId) {
    if (currentIndicAudio) {
        currentIndicAudio.pause();
        currentIndicAudio.currentTime = 0;
        currentIndicAudio = null;
    }
    if (currentBengaliAudio) {
        currentBengaliAudio.onended = null;
        try { currentBengaliAudio.stop(); } catch (_) {}
        currentBengaliAudio = null;
    }
    bengaliSpeechRequestId++;
    Medikiosk.synthesis.cancel();

    if (voiceLanguage.toLowerCase().startsWith('bn')) {
        if (options.remoteTts && text.length <= 180) {
            speakIndicRemoteTts(text, 'bn', options);
            return;
        }

        speakBengaliWithTransformers(text, options);
        return;
    }

    if (voiceLanguage.toLowerCase().startsWith('hi')) {
        if (options.remoteTts && text.length <= 180) {
            speakIndicRemoteTts(text, 'hi', options);
            return;
        }
        speakHindiWithTransformers(text, options);
        return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voiceLanguage;
    
    utterance.rate = options.rate || 0.9;
    utterance.pitch = options.pitch || 1;
    utterance.volume = options.volume || 0.8;

    utterance.onend = function() {
        if (options.onEnd) options.onEnd();
    };
    
    utterance.onerror = function(event) {
        console.warn('Speech synthesis error:', event);
        if (options.onError) options.onError(event);
    };

    const speakNow = () => {
        if (requestId !== speechRequestId) return;
        const selectedVoice = getBestVoiceForLanguage(voiceLanguage);
        if (selectedVoice) {
            utterance.voice = selectedVoice;
            utterance.lang = selectedVoice.lang;
        }

        console.log('Speaking voice guidance:', JSON.stringify({
            requestedLanguage: voiceLanguage,
            actualLanguage: utterance.lang,
            voice: utterance.voice?.name || 'browser default',
            text: utterance.text
        }));

        Medikiosk.synthesis.speak(utterance);
    };

    if (Medikiosk.synthesis.getVoices().length > 0) {
        speakNow();
        return;
    }

    const voiceLoadTimeout = setTimeout(speakNow, 500);
    Medikiosk.synthesis.addEventListener('voiceschanged', function handleVoicesChanged() {
        clearTimeout(voiceLoadTimeout);
        Medikiosk.synthesis.removeEventListener('voiceschanged', handleVoicesChanged);
        speakNow();
    });
}

function stopSpeaking() {
    speechRequestId++;
    bengaliSpeechRequestId++;
    pendingBengaliPlayback = null;

    if (currentIndicAudio) {
        currentIndicAudio.pause();
        currentIndicAudio.currentTime = 0;
        currentIndicAudio = null;
    }
    if (currentBengaliAudio) {
        currentBengaliAudio.onended = null;
        try { currentBengaliAudio.stop(); } catch (_) {}
        currentBengaliAudio = null;
    }

    Medikiosk.synthesis?.cancel();
}

function getBestVoiceForLanguage(language) {
    const voices = Medikiosk.synthesis.getVoices();
    
    // First try to find exact language match
    let voice = findNativeVoiceForLanguage(language);
    if (voice) return voice;
    
    // Find any English voice as backup
    voice = voices.find(v => v.lang.toLowerCase().includes('en'));
    if (voice) return voice;
    
    // Return default or first available voice
    return voices.find(voice => voice.default) || voices[0];
}

function findNativeVoiceForLanguage(language) {
    const voices = Medikiosk.synthesis.getVoices();
    const preferredLang = language.toLowerCase();
    const languageCode = preferredLang.split('-')[0];

    return voices.find(voice => voice.lang.toLowerCase() === preferredLang)
        || voices.find(voice => voice.lang.toLowerCase().startsWith(`${languageCode}-`))
        || voices.find(voice => voice.name.toLowerCase().includes(languageCode));
}

async function loadIndicSpeechModel(AutoModel, modelId, options) {
    if (modelId.includes('mms-tts')) {
        console.info(`Loading ${modelId} with WASM`);
        return AutoModel.from_pretrained(modelId, options);
    }

    const adapter = navigator.gpu
        ? await navigator.gpu.requestAdapter().catch(() => null)
        : null;

    if (adapter) {
        try {
            const model = await AutoModel.from_pretrained(modelId, {
                ...options,
                device: 'webgpu',
                session_options: {
                    ...options.session_options,
                    executionProviders: ['webgpu', 'wasm']
                }
            });
            console.info(`Loaded ${modelId} on WebGPU`);
            return model;
        } catch (error) {
            console.warn(`WebGPU loading failed for ${modelId}; using WASM instead:`, error);
        }
    }

    console.info(`Loading ${modelId} with WASM`);
    return AutoModel.from_pretrained(modelId, options);
}

async function speakBengaliWithTransformers(text, options = {}) {
    const requestId = ++bengaliSpeechRequestId;
    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) throw new Error('Web Audio is unavailable in this browser');
        bengaliAudioContext ||= new AudioContextClass();
        installIndicAudioUnlock();
        bengaliAudioContext.resume().catch(() => {});

        console.info('Loading Bengali speech model');
        const { model, vocabulary, Tensor } = await loadBengaliVoiceModel();
        if (requestId !== bengaliSpeechRequestId) return;

        const tokenIds = tokenizeMmsText(text, vocabulary);
        if (tokenIds.length < 3) throw new Error('No Bengali characters found in speech text');
        const inputIds = new Tensor('int64', BigInt64Array.from(tokenIds, BigInt), [1, tokenIds.length]);
        const attentionMask = new Tensor('int64', BigInt64Array.from(tokenIds, () => 1n), [1, tokenIds.length]);
        console.info('Generating Bengali speech');
        const result = await model({ input_ids: inputIds, attention_mask: attentionMask });
        if (requestId !== bengaliSpeechRequestId) return;

        const samples = result.waveform?.data;
        const sampleRate = model.config.sampling_rate;
        if (!samples?.length || !sampleRate) throw new Error('Bengali model returned no audio');
        console.info(`Generated Bengali audio: ${samples.length} samples at ${sampleRate} Hz`);

        const buffer = bengaliAudioContext.createBuffer(1, samples.length, sampleRate);
        buffer.copyToChannel(samples, 0);
        playBengaliBuffer(buffer, options, requestId);
    } catch (error) {
        if (requestId !== bengaliSpeechRequestId) return;
        bengaliVoiceModulePromise = null;
        bengaliVocabularyPromise = null;
        console.warn('Bengali speech synthesis failed:', error);
        speakBengaliFallback(text, options, requestId, error);
    }
}

function loadBengaliVoiceModel() {
    bengaliVoiceModulePromise ||= import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1')
        .then(async ({ AutoModel, Tensor }) => {
            const modelId = 'naklitechie/mms-tts-bn-ONNX';
            let lastProgress = -1;
            const [model, vocabulary] = await Promise.all([
                loadIndicSpeechModel(AutoModel, modelId, {
                    model_file_name: 'model',
                    subfolder: '',
                    dtype: 'fp32',
                    progress_callback: info => {
                        if (info.status === 'progress') {
                            const progress = Math.round(info.progress);
                            if (progress !== lastProgress) {
                                lastProgress = progress;
                                console.info(`Bengali model download: ${progress}%`);
                            }
                        }
                    }
                }),
                bengaliVocabularyPromise ||= fetch(`https://huggingface.co/${modelId}/resolve/main/vocab.json`)
                    .then(response => {
                        if (!response.ok) throw new Error(`Bengali vocabulary request failed (${response.status})`);
                        return response.json();
                    })
            ]);
            console.info('Bengali model loaded');
            return { model, vocabulary, Tensor };
        });
    return bengaliVoiceModulePromise;
}

async function speakHindiWithTransformers(text, options = {}) {
    const requestId = ++bengaliSpeechRequestId;
    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) throw new Error('Web Audio is unavailable in this browser');
        bengaliAudioContext ||= new AudioContextClass();
        installIndicAudioUnlock();
        bengaliAudioContext.resume().catch(() => {});

        hindiVoiceModulePromise ||= import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1')
            .then(async ({ AutoModel, Tensor }) => {
                const modelId = 'Xenova/mms-tts-hin';
                const [model, vocabulary] = await Promise.all([
                    loadIndicSpeechModel(AutoModel, modelId, { dtype: 'q8' }),
                    hindiVocabularyPromise ||= fetch(`https://huggingface.co/${modelId}/resolve/main/vocab.json`)
                        .then(response => {
                            if (!response.ok) throw new Error(`Hindi vocabulary request failed (${response.status})`);
                            return response.json();
                        })
                ]);
                return { model, vocabulary, Tensor };
            });
        console.info('Loading Hindi speech model');
        const { model, vocabulary, Tensor } = await hindiVoiceModulePromise;
        if (requestId !== bengaliSpeechRequestId) return;

        const tokenIds = tokenizeMmsText(text, vocabulary);
        if (tokenIds.length < 3) throw new Error('No Hindi characters found in speech text');
        const inputIds = new Tensor('int64', BigInt64Array.from(tokenIds, BigInt), [1, tokenIds.length]);
        const attentionMask = new Tensor('int64', BigInt64Array.from(tokenIds, () => 1n), [1, tokenIds.length]);
        const result = await model({ input_ids: inputIds, attention_mask: attentionMask });
        if (requestId !== bengaliSpeechRequestId) return;

        const samples = result.waveform?.data;
        const sampleRate = model.config.sampling_rate;
        if (!samples?.length || !sampleRate) throw new Error('Hindi model returned no audio');
        const buffer = bengaliAudioContext.createBuffer(1, samples.length, sampleRate);
        buffer.copyToChannel(samples, 0);
        console.info(`Generated Hindi audio: ${samples.length} samples at ${sampleRate} Hz`);
        playBengaliBuffer(buffer, options, requestId);
    } catch (error) {
        if (requestId !== bengaliSpeechRequestId) return;
        hindiVoiceModulePromise = null;
        hindiVocabularyPromise = null;
        console.warn('Hindi speech synthesis failed:', error);
        speakIndicNativeFallback(text, 'hi-IN', options, requestId, error);
    }
}

function speakIndicRemoteTts(text, language, options) {
    const requestId = bengaliSpeechRequestId;
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${language}&q=${encodeURIComponent(text)}`;
    const audio = new Audio(url);
    let fallbackStarted = false;
    let fallbackTimer;
    currentIndicAudio = audio;
    audio.preload = 'auto';
    audio.playbackRate = options.rate ?? 0.95;
    audio.volume = options.volume ?? 0.8;

    const fallback = error => {
        if (fallbackStarted || requestId !== bengaliSpeechRequestId) return;
        fallbackStarted = true;
        clearTimeout(fallbackTimer);
        audio.pause();
        if (currentIndicAudio === audio) currentIndicAudio = null;
        console.warn(`${language} remote speech failed; using the installed browser voice:`, error);
        speakIndicNativeFallback(text, language === 'bn' ? 'bn-IN' : 'hi-IN', options, requestId, error);
    };

    audio.onplaying = () => clearTimeout(fallbackTimer);
    audio.onended = () => {
        clearTimeout(fallbackTimer);
        if (currentIndicAudio === audio) currentIndicAudio = null;
        if (requestId === bengaliSpeechRequestId) options.onEnd?.();
    };
    audio.onerror = () => fallback(new Error('Remote speech audio could not be loaded'));
    fallbackTimer = setTimeout(() => fallback(new Error('Remote speech audio did not start in time')), 8000);
    audio.play().catch(fallback);
}

function speakBengaliFallback(text, options, requestId, originalError) {
    speakIndicNativeFallback(text, 'bn-IN', options, requestId, originalError);
}

function speakIndicNativeFallback(text, language, options, requestId, originalError) {
    if (requestId !== bengaliSpeechRequestId) return;

    try {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = language;
        utterance.rate = options.rate || 0.9;
        utterance.pitch = options.pitch || 1;
        utterance.volume = options.volume ?? 0.8;

        const nativeVoice = findNativeVoiceForLanguage(language);
        if (!nativeVoice) throw new Error(`No installed native voice for ${language}`);
        utterance.voice = nativeVoice;
        utterance.onend = () => options.onEnd?.();
        utterance.onerror = event => options.onError?.(event);
        Medikiosk.synthesis.speak(utterance);
        console.info(`Using browser ${language} voice fallback`);
    } catch (fallbackError) {
        console.warn(`Browser ${language} voice fallback failed:`, fallbackError);
        options.onError?.(originalError);
    }
}

function tokenizeMmsText(text, vocabulary) {
    const tokenIds = [0];
    for (const character of text.normalize('NFC').toLowerCase()) {
        const tokenId = vocabulary[character];
        if (tokenId !== undefined) tokenIds.push(tokenId, 0);
    }
    return tokenIds;
}

function playBengaliBuffer(buffer, options, requestId) {
    if (requestId !== bengaliSpeechRequestId) return;
    if (bengaliAudioContext.state !== 'running') {
        pendingBengaliPlayback = { buffer, options, requestId };
        installIndicAudioUnlock();
        return;
    }

    pendingBengaliPlayback = null;
    const source = bengaliAudioContext.createBufferSource();
    const gain = bengaliAudioContext.createGain();
    source.buffer = buffer;
    source.playbackRate.value = options.rate || 1;
    gain.gain.value = options.volume ?? 0.8;
    source.connect(gain);
    gain.connect(bengaliAudioContext.destination);
    currentBengaliAudio = source;
    source.onended = () => {
        if (currentBengaliAudio === source) currentBengaliAudio = null;
        if (requestId === bengaliSpeechRequestId) options.onEnd?.();
    };
    source.start();
    console.info('Bengali audio playback started');
}

function installIndicAudioUnlock() {
    if (indicAudioUnlockInstalled) return;
    indicAudioUnlockInstalled = true;

    const unlock = () => {
        if (!bengaliAudioContext && !['bn', 'hi'].includes(getSelectedLanguageCode())) return;
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!bengaliAudioContext && AudioContextClass) {
            bengaliAudioContext = new AudioContextClass();
        }
        if (!bengaliAudioContext) return;

        const resume = bengaliAudioContext.state === 'running'
            ? Promise.resolve()
            : bengaliAudioContext.resume();
        resume.then(() => {
            const pending = pendingBengaliPlayback;
            if (bengaliAudioContext.state === 'running' && pending) {
                pendingBengaliPlayback = null;
                playBengaliBuffer(pending.buffer, pending.options, pending.requestId);
            }
        }).catch(error => console.warn('Could not resume Bengali audio:', error));
    };

    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('keydown', unlock, true);
}

function speakKey(key, fallback = key, replacements = {}, options = {}) {
    const requestId = ++speechRequestId;
    const translatedText = window.LanguageManager?.translatePhrase
        ? window.LanguageManager.translatePhrase(key, fallback)
        : Promise.resolve(window.LanguageManager ? window.LanguageManager.translate(key, fallback) : fallback);

    translatedText.then(text => {
        if (requestId !== speechRequestId) return;
        const finalText = Object.entries(replacements).reduce(
            (value, [name, replacement]) => value.replaceAll(`{${name}}`, replacement),
            text
        );
        const speechOptions = Object.keys(replacements).length === 0 && finalText.length <= 180
            ? { ...options, remoteTts: true }
            : options;
        speak(finalText, speechOptions);
    }).catch(error => {
        if (requestId !== speechRequestId) return;
        console.warn('Could not translate voice guidance:', error);
        speak(fallback, options);
    });
}

function getTranslatedSpeechText(text, languageCode) {
    if (!window.LanguageManager || !languageCode || languageCode === 'en') {
        return text;
    }

    const englishTranslations = window.LanguageManager.translations?.en || {};
    const currentTranslations = window.LanguageManager.translations?.[languageCode] || {};
    const matchingKey = Object.keys(englishTranslations).find(key => englishTranslations[key] === text);

    return matchingKey && currentTranslations[matchingKey]
        ? currentTranslations[matchingKey]
        : text;
}

function startListening(callback) {
    if (!Medikiosk.recognition) {
        console.error('Voice recognition not available');
        showNotification('Voice recognition not available in this browser', 'error');
        return false;
    }
    
    if (Medikiosk.isListening) {
        Medikiosk.recognition.stop();
        return false;
    }
    
    configureRecognitionLanguage();
    
    // Set up result handler
    if (callback) {
        const previousResultHandler = Medikiosk.recognition.onresult;
        const previousEndHandler = Medikiosk.recognition.onend;
        let handledResult = false;

        Medikiosk.recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript.trim();
            const confidence = event.results[0][0].confidence;
            handledResult = true;
            callback(transcript, confidence);
        };

        Medikiosk.recognition.onend = function(event) {
            Medikiosk.isListening = false;
            updateVoiceIndicator(false);
            Medikiosk.recognition.onresult = previousResultHandler;
            Medikiosk.recognition.onend = previousEndHandler;
            if (typeof previousEndHandler === 'function') {
                previousEndHandler.call(this, event);
            }
            if (!handledResult) {
                console.log('Voice input ended without a final result');
            }
        };
    }
    
    try {
        Medikiosk.recognition.start();
        return true;
    } catch (error) {
        console.error('Failed to start voice recognition:', error);
        return false;
    }
}

function stopListening() {
    if (Medikiosk.recognition && Medikiosk.isListening) {
        Medikiosk.recognition.stop();
    }
}

function updateVoiceIndicator(isActive) {
    const indicators = document.querySelectorAll('.voice-indicator');
    indicators.forEach(indicator => {
        if (isActive) {
            indicator.classList.add('active');
        } else {
            indicator.classList.remove('active');
        }
    });
}

// Navigation Functions
function navigateToSelection() {
    window.location.href = 'selection.html';
}

function navigateToPatientRegistration() {
    window.location.href = 'patient-registration.html';
}

function navigateToDoctorLogin() {
    window.location.href = 'doctor-login.html';
}

// Utility Functions
function showNotification(message, type = 'info', duration = 5000) {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.voice-notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `voice-notification ${type}`;
    const translatedMessage = getTranslatedSpeechText(message, getSelectedLanguageCode());
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px;">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
            <span>${translatedMessage}</span>
        </div>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto-remove after duration
    setTimeout(() => {
        if (notification && notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }
    }, duration);
}

function getNotificationIcon(type) {
    const icons = {
        'success': 'check-circle',
        'error': 'exclamation-triangle',
        'warning': 'exclamation-circle',
        'info': 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// Accessibility Functions
function initializeAccessibility() {
    // Create live region for announcements
    const liveRegion = document.createElement('div');
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.className = 'sr-only';
    liveRegion.id = 'live-region';
    document.body.appendChild(liveRegion);
}

function announceToScreenReader(message) {
    const liveRegion = document.getElementById('live-region');
    if (liveRegion) {
        liveRegion.textContent = message;
        setTimeout(() => {
            liveRegion.textContent = '';
        }, 1000);
    }
}

// Data Management
function savePatientData(data) {
    const getAadhar = (patient) => (
        patient?.aadharNumber
        || patient?.personalInfo?.aadharNumber
        || ''
    ).replace(/\s/g, '');

    // Merge with existing data in localStorage to prevent overwriting
    const savedData = localStorage.getItem('medikiosk_patient_data');
    if (savedData) {
        try {
            const parsed = JSON.parse(savedData);
            Medikiosk.patientData = { ...parsed, ...Medikiosk.patientData };
        } catch (e) {
            console.error('Error parsing existing patient data', e);
        }
    }
    Medikiosk.patientData = { ...Medikiosk.patientData, ...data };

    if (data.personalInfo) {
        Medikiosk.patientData.personalInfo = {
            ...(Medikiosk.patientData.personalInfo || {}),
            ...data.personalInfo
        };
    }

    const personalInfo = Medikiosk.patientData.personalInfo || {};
    Medikiosk.patientData.aadharNumber = getAadhar(Medikiosk.patientData) || Medikiosk.patientData.aadharNumber;
    Medikiosk.patientData.fullName = Medikiosk.patientData.fullName || personalInfo.fullName;
    Medikiosk.patientData.phoneNumber = Medikiosk.patientData.phoneNumber || personalInfo.phoneNumber;
    Medikiosk.patientData.age = Medikiosk.patientData.age || personalInfo.age;
    Medikiosk.patientData.bloodGroup = Medikiosk.patientData.bloodGroup || personalInfo.bloodGroup;
    
    // Assign an ID and timestamp if not present
    if (!Medikiosk.patientData.id) {
        Medikiosk.patientData.id = 'PT_' + Date.now();
    }
    Medikiosk.patientData.timestamp = new Date().toISOString();
    
    try {
        localStorage.setItem('medikiosk_patient_data', JSON.stringify(Medikiosk.patientData));
    } catch (error) {
        console.error('Could not save patient data to localStorage:', error);
        return;
    }
    
    // Also save to global queue
    let queue = [];
    try {
        const queueStr = localStorage.getItem('medikiosk_patient_queue');
        if (queueStr) queue = JSON.parse(queueStr);
    } catch(e) {}
    
    const currentAadhar = getAadhar(Medikiosk.patientData);
    const existingIndex = queue.findIndex(p => {
        const queuedAadhar = getAadhar(p);
        return (currentAadhar && queuedAadhar === currentAadhar) || p.id === Medikiosk.patientData.id;
    });

    Medikiosk.patientData.status = Medikiosk.patientData.status || 'registered';

    if (existingIndex >= 0) {
        queue[existingIndex] = { ...queue[existingIndex], ...Medikiosk.patientData };
    } else {
        queue.push(Medikiosk.patientData);
    }
    try {
        localStorage.setItem('medikiosk_patient_queue', JSON.stringify(queue));
        localStorage.setItem('medikiosk_patient_session', JSON.stringify({
            aadharNumber: currentAadhar || Medikiosk.patientData.aadharNumber,
            patientName: Medikiosk.patientData.fullName || personalInfo.fullName || 'Patient',
            sessionStart: new Date().toISOString()
        }));
    } catch (error) {
        console.error('Could not save patient queue to localStorage:', error);
    }
}

function loadPatientData() {
    const savedData = localStorage.getItem('medikiosk_patient_data');
    if (savedData) {
        Medikiosk.patientData = JSON.parse(savedData);
    }
    return Medikiosk.patientData;
}

function clearPatientData() {
    Medikiosk.patientData = {};
    localStorage.removeItem('medikiosk_patient_data');
}

function loadUserPreferences() {
    const savedLanguage = localStorage.getItem('medikiosk_language');
    if (savedLanguage) {
        Medikiosk.language = savedLanguage;
        if (window.LanguageManager) {
            window.LanguageManager.setLanguage(savedLanguage);
        }
    }
    
    const voiceEnabled = localStorage.getItem('medikiosk_voice_enabled');
    if (voiceEnabled !== null) {
        Medikiosk.voiceEnabled = voiceEnabled === 'true';
    }
}

// Progress Tracking
function updateProgress(step, total) {
    const progressBars = document.querySelectorAll('.progress-bar');
    const percentage = (step / total) * 100;
    
    progressBars.forEach(bar => {
        bar.style.width = `${percentage}%`;
    });
    
    announceToScreenReader(`Step ${step} of ${total} completed`);
}

// Export functions
window.Medikiosk.speak = speak;
window.Medikiosk.stopSpeaking = stopSpeaking;
window.Medikiosk.speakKey = speakKey;
window.Medikiosk.startListening = startListening;
window.Medikiosk.stopListening = stopListening;
window.Medikiosk.showNotification = showNotification;
window.Medikiosk.getSelectedLanguageCode = getSelectedLanguageCode;
window.Medikiosk.configureRecognitionLanguage = configureRecognitionLanguage;

window.Medikiosk.utils = {
    speak: speak,
    stopSpeaking: stopSpeaking,
    speakKey: speakKey,
    startListening: startListening,
    stopListening: stopListening,
    getSelectedLanguageCode: getSelectedLanguageCode,
    configureRecognitionLanguage: configureRecognitionLanguage,
    voiceCommandIncludes: voiceCommandIncludes,
    navigateToSelection: navigateToSelection,
    navigateToPatientRegistration: navigateToPatientRegistration,
    navigateToDoctorLogin: navigateToDoctorLogin,
    showNotification: showNotification,
    savePatientData: savePatientData,
    loadPatientData: loadPatientData,
    clearPatientData: clearPatientData,
    updateProgress: updateProgress,
    announceToScreenReader: announceToScreenReader,
    handleError: function(error, context = '') {
        console.error(`Error in ${context}:`, error);
        showNotification(`An error occurred: ${error.message || 'Unknown error'}`, 'error');
    }
};

function voiceCommandIncludes(command, canonicalCommand) {
    const normalizedCommand = String(command || '').toLowerCase();
    const aliases = getVoiceCommandAliases(canonicalCommand);
    return aliases.some(alias => normalizedCommand.includes(alias.toLowerCase()));
}

function getVoiceCommandAliases(canonicalCommand) {
    const aliases = {
        'continue': ['continue', 'next', 'proceed', 'जारी', 'आगे', 'தொடர', 'அடுத்து', 'కొనసాగ', 'తర్వాత', 'চালিয়ে', 'पुढे', 'ચાલુ', 'ಮುಂದುವರ', 'തുടര', 'ਜਾਰੀ', 'ଜାରି'],
        'next section': ['next section', 'continue', 'next', 'अगला अनुभाग', 'आगे', 'அடுத்த பகுதி', 'తదుపరి విభాగం', 'পরবর্তী অংশ', 'পরে', 'पुढील विभाग', 'આગળનો વિભાગ', 'ಮುಂದಿನ ವಿಭಾಗ', 'അടുത്ത ഭാഗം', 'ਅਗਲਾ ਭਾਗ', 'ପରବର୍ତ୍ତୀ ବିଭାଗ'],
        'back': ['back', 'previous', 'पीछे', 'वापस', 'பின்', 'వెనుక', 'পিছনে', 'मागे', 'પાછા', 'ಹಿಂದೆ', 'മടങ്ങ', 'ਪਿੱਛੇ', 'ପଛକୁ'],
        'previous section': ['previous section', 'back', 'previous', 'पिछला अनुभाग', 'वापस', 'முந்தைய பகுதி', 'మునుపటి విభాగం', 'আগের অংশ', 'পিছনে', 'मागील विभाग', 'પાછલો વિભાગ', 'ಹಿಂದಿನ ವಿಭಾಗ', 'മുൻ ഭാഗം', 'ਪਿਛਲਾ ਭਾਗ', 'ପୂର୍ବ ବିଭାଗ'],
        'help': ['help', 'सहायता', 'मदद', 'உதவி', 'సహాయం', 'সাহায্য', 'সহায়তা', 'সহায়তা', 'મદદ', 'ಸಹಾಯ', 'സഹായം', 'ਮਦਦ', 'ସାହାଯ୍ୟ'],
        'verify': ['verify', 'check', 'सत्यापित करें', 'जांचें', 'जाँचें', 'சரிபார்', 'ధృవీకరించు', 'যাচাই করুন', 'যাচাই', 'ચકાસો', 'ಪರಿಶೀಲಿಸಿ', 'പരിശോധിക്കുക', 'ਜਾਂਚੋ', 'ଯାଞ୍ଚ କରନ୍ତୁ'],
        'clear': ['clear', 'erase', 'साफ', 'मिटा', 'அழி', 'తొలగించు', 'క్లియర్', 'মুছুন', 'साफ', 'સાફ', 'ಅಳಿಸು', 'മായ്ക്കുക', 'ਸਾਫ', 'ସଫା'],
        'clear form': ['clear form', 'clear', 'ফর্ম মুছুন', 'ফর্ম পরিষ্কার করুন', 'फॉर्म साफ करें', 'ফর্ম মুছুন'],
        'next field': ['next field', 'next', 'अगला फ़ील्ड', 'आगे', 'அடுத்த புலம்', 'తదుపరి ఫీల్డ్', 'পরবর্তী ক্ষেত্র', 'पुढील फील्ड', 'આગળનું ક્ષેત્ર', 'ಮುಂದಿನ ಕ್ಷೇತ್ರ', 'അടുത്ത ഫീൽഡ്', 'ਅਗਲਾ ਖੇਤਰ', 'ପରବର୍ତ୍ତୀ ଫିଲ୍ଡ'],
        'repeat': ['repeat', 'again', 'दोहर', 'फिर', 'மீண்டும்', 'మళ్లీ', 'আবার', 'पुन्हा', 'ફરી', 'ಮತ್ತೆ', 'വീണ്ടും', 'ਦੁਬਾਰਾ', 'ପୁଣି'],
        'say again': ['say again', 'repeat', 'again', 'আবার বলুন', 'আবার', 'फिर से कहें', 'दोहराएं', 'மீண்டும் சொல்லுங்கள்', 'మళ్లీ చెప్పండి'],
        'next question': ['next question', 'next', 'পরবর্তী প্রশ্ন', 'পরের প্রশ্ন', 'अगला सवाल', 'अगला प्रश्न', 'அடுத்த கேள்வி', 'తదుపరి ప్రశ్న'],
        'patient': ['patient', 'रोगी', 'मरीज', 'நோயாளர்', 'రోగి', 'রোগী', 'દર્દી', 'ರೋಗಿ', 'രോഗി', 'ਮਰੀਜ਼', 'ରୋଗୀ'],
        'doctor': ['doctor', 'डॉक्टर', 'चिकित्सक', 'மருத்துவர்', 'డాక్టర్', 'ডাক্তার', 'ડૉક્ટર', 'ವೈದ್ಯ', 'ഡോക്ടർ', 'ਡਾਕਟਰ', 'ଡାକ୍ତର'],
        'family': ['family', 'family member', 'परिवार', 'परिजन', 'குடும்ப', 'కుటుంబం', 'পরিবার', 'પરિવાર', 'ಕುಟುಂಬ', 'കുടുംബം', 'ਪਰਿਵਾਰ', 'ପରିବାର'],
        'home': ['home', 'होम', 'घर', 'முகப்பு', 'హోమ్', 'বাড়ি', 'હોમ', 'ಮುಖಪುಟ', 'ഹോം', 'ਘਰ', 'ହୋମ'],
        'get started': ['get started', 'start', 'शुरू करें', 'शुरू', 'தொடங்குங்கள்', 'ప్రారంభించండి', 'শুরু করুন', 'শুরু', 'શરૂ કરો', 'ಪ್ರಾರಂಭಿಸಿ', 'ആരംഭിക്കുക', 'ਸ਼ੁਰੂ ਕਰੋ', 'ଆରମ୍ଭ କରନ୍ତୁ'],
        'learn more': ['learn more', 'और जानें', 'மேலும் அறிக', 'మరింత తెలుసుకోండి', 'আরও জানুন', 'વધુ જાણો', 'ಇನ್ನಷ್ಟು ತಿಳಿಯಿರಿ', 'കൂടുതൽ അറിയുക', 'ਹੋਰ ਜਾਣੋ', 'ଅଧିକ ଜାଣନ୍ତୁ'],
        'services': ['services', 'सेवाएं', 'सेवाएँ', 'சேவைகள்', 'సేవలు', 'পরিষেবা', 'সেবা', 'સેવાઓ', 'ಸೇವೆಗಳು', 'സേവനങ്ങൾ', 'ਸੇਵਾਵਾਂ', 'ସେବା'],
        'about': ['about', 'बारे में', 'பற்றி', 'గురించి', 'সম্পর্কে', 'વિશે', 'ಬಗ್ಗೆ', 'കുറിച്ച്', 'ਬਾਰੇ', 'ବିଷୟରେ'],
        'contact': ['contact', 'संपर्क', 'தொடர்பு', 'సంప్రదించండి', 'যোগাযোগ', 'સંપર્ક', 'ಸಂಪರ್ಕಿಸಿ', 'ബന്ധപ്പെടുക', 'ਸੰਪਰਕ', 'ଯୋଗାଯୋଗ'],
        'ai assistant': ['ai assistant', 'assistant', 'ai', 'ए आई', 'सहायक', 'உதவியாளர்', 'సహాయకుడు', 'সহকারী', 'સહાયક', 'ಸಹಾಯಕ', 'സഹായി', 'ਸਹਾਇਕ', 'ସହାୟକ'],
        'clinical assessment': ['clinical assessment', 'assessment', 'क्लिनिकल', 'मूल्यांकन', 'மருத்துவ மதிப்பீடு', 'மதிப்பீடு', 'క్లినికల్', 'అసెస్మెంట్', 'মূল্যায়ন', 'मूल्यांकन', 'મૂલ્યાંકન', 'ಮೌಲ್ಯಮಾಪನ', 'വിലയിരുത്തൽ', 'ਮੁਲਾਂਕਣ', 'ମୂଲ୍ୟାଙ୍କନ'],
        'documents': ['documents', 'upload', 'records', 'दस्तावेज', 'रिकॉर्ड', 'ஆவண', 'పత్ర', 'নথি', 'दस्तऐवज', 'દસ્તાવેજ', 'ದಾಖಲೆ', 'പ്രമാണം', 'ਦਸਤਾਵੇਜ਼', 'ଦସ୍ତାବିଜ'],
        'dashboard': ['dashboard', 'history', 'डैशबोर्ड', 'इतिहास', 'வரலாறு', 'డాష్‌బోర్డ్', 'చరిత్ర', 'ড্যাশবোর্ড', 'इतिहास', 'ડેશબોર્ડ', 'ಇತಿಹಾಸ', 'ഡാഷ്ബോർഡ്', 'ਡੈਸ਼ਬੋਰਡ', 'ଡ୍ୟାଶବୋର୍ଡ'],
        'logout': ['logout', 'log out', 'exit', 'लॉगआउट', 'बाहर', 'வெளியேறு', 'లాగౌట్', 'বের', 'লগ আউট', 'লগআউট', 'લૉગઆઉટ', 'ಲಾಗ್ ಔಟ್', 'ലോഗൗട്ട്', 'ਲੌਗਆਉਟ', 'ଲଗଆਉટ'],
        'upload prescription': ['upload prescription', 'prescription', 'प्रिस्क्रिप्शन', 'மருந்துச் சீட்டு', 'ప్రిస్క్రిప్షన్', 'প্রেসক্রিপশন', 'प्रिस्क्रिप्शन', 'પ્રિસ્ક્રિપ્શન', 'ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್', 'കുറിപ്പടി', 'ਪ੍ਰਿਸਕ੍ਰਿਪਸ਼ਨ', 'ପ୍ରେସକ୍ରିପ୍ସନ'],
        'upload lab report': ['upload lab report', 'lab report', 'lab', 'लैब रिपोर्ट', 'ஆய்வக', 'ల్యాబ్', 'ল্যাব', 'પ્રયોગશાળા', 'ಲ್ಯಾಬ್', 'ലാബ്', 'ਲੈਬ', 'ଲ୍ୟାବ'],
        'start camera': ['start camera', 'camera', 'कैमरा', 'கேமரா', 'కెమెరా', 'ক্যামেরা', 'કેમેરા', 'ಕ್ಯಾಮೆರಾ', 'ക്യാമറ', 'ਕੈਮਰਾ', 'କ୍ୟାମେରା'],
        'take photo': ['take photo', 'capture', 'photo', 'फोटो', 'புகைப்படம்', 'ఫోటో', 'ছবি', 'फोटो', 'ફોટો', 'ಫೋಟೋ', 'ഫോട്ടോ', 'ਫੋਟੋ', 'ଫଟୋ'],
        'skip': ['skip', 'छोड़', 'தவிர்', 'దాటవేయి', 'এড়িয়ে', 'वगळा', 'છોડો', 'ಬಿಟ್ಟು', 'ഒഴിവാക്കുക', 'ਛੱਡੋ', 'ଛାଡ଼']
    };

    return aliases[canonicalCommand] || [canonicalCommand];
}

// Voice Input Setup
function setupVoiceInput(inputElement, options = {}) {
    if (!inputElement) return;
    
    const voiceButton = document.createElement('button');
    voiceButton.type = 'button';
    voiceButton.className = 'voice-input-btn';
    voiceButton.innerHTML = '<i class="fas fa-microphone"></i>';
    voiceButton.title = 'Click to use voice input';
    voiceButton.setAttribute('aria-label', 'Voice input');
    
    voiceButton.style.cssText = `
        position: absolute;
        right: 10px;
        top: 50%;
        transform: translateY(-50%);
        background: var(--primary-color);
        color: white;
        border: none;
        border-radius: 50%;
        width: 30px;
        height: 30px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        transition: all 0.3s ease;
        z-index: 10;
    `;
    
    const container = inputElement.parentElement;
    if (container) {
        container.style.position = 'relative';
        container.appendChild(voiceButton);
    }
    
    voiceButton.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        
        if (Medikiosk.isListening) {
            stopListening();
            this.style.background = 'var(--primary-color)';
            this.innerHTML = '<i class="fas fa-microphone"></i>';
            return;
        }
        
        this.style.background = '#dc3545';
        this.innerHTML = '<i class="fas fa-stop"></i>';
        this.title = 'Listening... Click to stop';
        
        inputElement.placeholder = window.LanguageManager?.translate('listening_speak_now', 'Listening... Speak now') || 'Listening... Speak now';
        inputElement.style.borderColor = '#dc3545';
        
        const success = startListening(function(transcript, confidence) {
            console.log('Voice input received:', transcript);
            
            voiceButton.style.background = 'var(--primary-color)';
            voiceButton.innerHTML = '<i class="fas fa-microphone"></i>';
            voiceButton.title = 'Click to use voice input';
            inputElement.style.borderColor = '';
            
            if (transcript) {
                inputElement.value = transcript;
                inputElement.dispatchEvent(new Event('input', { bubbles: true }));
                inputElement.placeholder = options.originalPlaceholder || '';
                showNotification(window.LanguageManager?.translate('voice_input_successful', 'Voice input successful!') || 'Voice input successful!', 'success', 2000);
            } else {
                showNotification(window.LanguageManager?.translate('no_speech_try_again', 'No speech detected. Please try again.') || 'No speech detected. Please try again.', 'warning');
                inputElement.placeholder = options.originalPlaceholder || '';
            }
        });
        
        if (!success) {
            voiceButton.style.background = 'var(--primary-color)';
            voiceButton.innerHTML = '<i class="fas fa-microphone"></i>';
            voiceButton.title = 'Click to use voice input';
            inputElement.style.borderColor = '';
            inputElement.placeholder = options.originalPlaceholder || '';
        }
    });
    
    options.originalPlaceholder = inputElement.placeholder;
    return voiceButton;
}

function autoSetupVoiceInputs() {
    const inputs = document.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"], input[type="date"], textarea');
    
    inputs.forEach(input => {
        const options = {
            type: input.type || 'text',
            originalPlaceholder: input.placeholder
        };
        setupVoiceInput(input, options);
    });
}

// Initialize voice inputs when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        autoSetupVoiceInputs();
    }, 1000);
});

// Add voice toggle debugging
function debugVoiceToggle() {
    if (window.location.pathname.endsWith('/ai-assistant.html')
        || window.location.pathname.endsWith('/patient-services.html')) return;

    const voiceButton = document.getElementById('voice-toggle');
    if (voiceButton) {
        voiceButton.addEventListener('click', function() {
            console.log('Voice toggled. Enabled:', Medikiosk.voiceEnabled);
            // Test voice immediately after toggle
            if (Medikiosk.voiceEnabled) {
                setTimeout(() => {
                    speak("Voice guidance is now enabled");
                }, 500);
            }
        });
    }
}

// Initialize debugging when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', debugVoiceToggle);
} else {
    debugVoiceToggle();
}
