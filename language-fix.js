// Language Enhancement Script - Add to main.js
console.log("Loading language enhancement...");

document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        setupLanguageSwitching();
    }, 500);
});

function setupLanguageSwitching() {
    console.log("Setting up language switching...");
    
    // Find all language dropdowns on the page
    const languageSelects = document.querySelectorAll('#language, .language-selector select');
    
    languageSelects.forEach(languageSelect => {
        if (!languageSelect) return;
        
        console.log("Found language selector, adding event listener");
        
        // Set initial value from LanguageManager
        if (window.LanguageManager) {
            languageSelect.value = window.LanguageManager.getCurrentLanguage();
            console.log("Set initial language to:", window.LanguageManager.getCurrentLanguage());
        }
        
        // Remove any existing listeners to avoid duplicates
        languageSelect.removeEventListener('change', handleLanguageChange);
        
        // Add change event listener
        languageSelect.addEventListener('change', handleLanguageChange);
    });
}

function handleLanguageChange(event) {
    const selectedLanguage = event.target.value;
    console.log("Language selection changed to:", selectedLanguage);
    
    if (!window.LanguageManager) {
        console.error("LanguageManager not available");
        return;
    }
    
    // Change the language
    const success = window.LanguageManager.setLanguage(selectedLanguage);
    
    if (success) {
        console.log("Language successfully changed to:", selectedLanguage);
        
        // Update voice recognition language
        updateVoiceLanguage(selectedLanguage);
        
        // Announce language change
        announceLanguageChange(selectedLanguage);
        
        // Show visual notification
        showLanguageNotification(selectedLanguage);
        
        // Update all language dropdowns on the page
        updateAllLanguageDropdowns(selectedLanguage);
        
    } else {
        console.error("Failed to change language to:", selectedLanguage);
    }
}

function updateVoiceLanguage(languageCode) {
    if (window.Medikiosk && window.Medikiosk.recognition) {
        try {
            const voiceLang = window.LanguageManager.getVoiceLanguage();
            window.Medikiosk.recognition.lang = voiceLang;
            console.log("Voice recognition language updated to:", voiceLang);
        } catch (error) {
            console.warn("Could not update voice recognition language:", error);
        }
    }
}

function announceLanguageChange(languageCode) {
    if (window.Medikiosk && window.Medikiosk.voiceEnabled && window.Medikiosk.utils) {
        setTimeout(() => {
            const languageName = window.LanguageManager.supportedLanguages[languageCode].nativeName;
            const message = window.LanguageManager.translate('language_changed') + ' - ' + languageName;
            window.Medikiosk.utils.speak(message);
        }, 500);
    }
}

function updateAllLanguageDropdowns(selectedLanguage) {
    const allSelects = document.querySelectorAll('#language, .language-selector select');
    allSelects.forEach(select => {
        if (select.value !== selectedLanguage) {
            select.value = selectedLanguage;
        }
    });
}

function showLanguageNotification(languageCode) {
    // Remove any existing notifications
    const existingNotifications = document.querySelectorAll('.language-change-notification');
    existingNotifications.forEach(notification => notification.remove());
    
    const languageName = window.LanguageManager.supportedLanguages[languageCode].nativeName;
    const message = window.LanguageManager.translate('language_changed') + ' - ' + languageName;
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = 'language-change-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-language"></i>
            <span>${message}</span>
        </div>
    `;
    
    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #28a745;
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        display: flex;
        align-items: center;
        gap: 8px;
        animation: slideInRight 0.3s ease-out;
        font-family: Inter, sans-serif;
        font-size: 14px;
        font-weight: 500;
        max-width: 300px;
    `;
    
    // Add animation styles if not present
    if (!document.getElementById('language-notification-styles')) {
        const style = document.createElement('style');
        style.id = 'language-notification-styles';
        style.textContent = `
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOutRight {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 300);
    }, 3000);
}

// Also add translation attributes to elements dynamically
function addTranslationAttributes() {
    // Add translation attributes to common elements that might not have them
    const elementsToTranslate = [
        { selector: 'button:contains("Continue")', key: 'continue' },
        { selector: 'button:contains("Back")', key: 'back' },
        { selector: 'button:contains("Next")', key: 'next' },
        { selector: 'button:contains("Submit")', key: 'submit' },
        { selector: 'button:contains("Save")', key: 'save' },
        { selector: 'button:contains("Cancel")', key: 'cancel' },
        { selector: 'button:contains("Help")', key: 'help' },
    ];
    
    // This would need jQuery or custom implementation
}

console.log("Language enhancement script loaded");
