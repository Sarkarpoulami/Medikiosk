// Enhanced Language Manager with better translation support

// Add this to the end of language.js or include as a separate enhancement

if (window.LanguageManager) {
    console.log("Enhancing LanguageManager with better translation support...");
    
    // Enhance the updatePageText method
    const originalUpdatePageText = window.LanguageManager.updatePageText;
    
    window.LanguageManager.updatePageText = function() {
        console.log(`Updating page text to language: ${this.currentLanguage}`);
        
        // Call original method
        originalUpdatePageText.call(this);
        
        // Enhanced translation updates
        this.updateEnhancedTranslations();
    };
    
    window.LanguageManager.updateEnhancedTranslations = function() {
        // Update button text while preserving icons
        document.querySelectorAll('[data-translate-button]').forEach(element => {
            const key = element.getAttribute('data-translate-button');
            const translation = this.translate(key);
            if (translation !== key) {
                const icon = element.querySelector('i');
                if (icon) {
                    const iconHtml = icon.outerHTML;
                    element.innerHTML = `${iconHtml} ${translation}`;
                } else {
                    element.textContent = translation;
                }
            }
        });

        // Update HTML content
        document.querySelectorAll('[data-translate-html]').forEach(element => {
            const key = element.getAttribute('data-translate-html');
            const translation = this.translate(key);
            if (translation !== key) {
                element.innerHTML = translation;
            }
        });

        // Update aria labels
        document.querySelectorAll('[data-translate-aria]').forEach(element => {
            const key = element.getAttribute('data-translate-aria');
            const translation = this.translate(key);
            if (translation !== key) {
                element.setAttribute('aria-label', translation);
            }
        });

        // Update language dropdown native names
        const languageSelect = document.getElementById('language');
        if (languageSelect) {
            languageSelect.value = this.currentLanguage;
            
            // Update option text with native names
            Object.entries(this.supportedLanguages).forEach(([code, info]) => {
                const option = languageSelect.querySelector(`option[value="${code}"]`);
                if (option) {
                    option.textContent = info.nativeName;
                }
            });
        }

        // Update page-specific elements
        this.updatePageSpecificElements();
        
        console.log(`Language updated to: ${this.supportedLanguages[this.currentLanguage].nativeName}`);
    };
    
    window.LanguageManager.updatePageSpecificElements = function() {
        // Update progress indicators
        const progressTexts = document.querySelectorAll('#progress-text, .progress-text');
        progressTexts.forEach(element => {
            if (element.textContent.includes('Step')) {
                element.textContent = this.translate('step_4_of_10');
            }
        });

        // Update document counts
        const documentCounts = document.querySelectorAll('#documents-count, .documents-count');
        documentCounts.forEach(element => {
            if (element.textContent.includes('document')) {
                const count = element.textContent.match(/\d+/);
                const num = count ? count[0] : '0';
                element.textContent = `${num} ${this.translate('documents_uploaded')}`;
            }
        });

        // Update voice indicator
        const voiceIndicators = document.querySelectorAll('#voice-indicator span, .voice-indicator span');
        voiceIndicators.forEach(element => {
            element.textContent = this.translate('listening_for_voice_commands');
        });

        // Update page titles
        const titleElement = document.querySelector('title');
        if (titleElement && titleElement.hasAttribute('data-translate')) {
            const key = titleElement.getAttribute('data-translate');
            titleElement.textContent = this.translate(key) + ' - Medikiosk';
        }

        // Update common form elements without data attributes
        this.updateCommonElements();
    };
    
    window.LanguageManager.updateCommonElements = function() {
        // Update buttons by their text content (fallback)
        const buttonMappings = {
            'Continue': 'continue',
            'जारी रखें': 'continue',
            'தொடர்க': 'continue',
            'కొనసాగించండి': 'continue',
            'Back': 'back',
            'पीछे': 'back',
            'பின்செல்': 'back',
            'వెనుకకు': 'back',
            'Next': 'next',
            'आगे': 'next',
            'அடுத்து': 'next',
            'తరువాత': 'next',
            'Submit': 'submit',
            'जमा करें': 'submit',
            'சமர்ப்பிக்க': 'submit',
            'సమర్పించండి': 'submit',
            'Help': 'help',
            'सहायता': 'help',
            'உதவி': 'help',
            'సహాయం': 'help'
        };
        
        document.querySelectorAll('button:not([data-translate]):not([data-translate-button])').forEach(button => {
            const buttonText = button.textContent.trim();
            const key = buttonMappings[buttonText];
            if (key) {
                const translation = this.translate(key);
                const icon = button.querySelector('i');
                if (icon) {
                    button.innerHTML = `${icon.outerHTML} ${translation}`;
                } else {
                    button.textContent = translation;
                }
            }
        });
    };
    
    // Add method to translate text dynamically
    window.LanguageManager.translateElement = function(element, key, method = 'textContent') {
        const translation = this.translate(key);
        if (translation !== key) {
            if (method === 'innerHTML') {
                element.innerHTML = translation;
            } else if (method === 'placeholder') {
                element.placeholder = translation;
            } else if (method === 'title') {
                element.title = translation;
            } else {
                element.textContent = translation;
            }
        }
    };
    
    console.log("LanguageManager enhanced successfully");
}
