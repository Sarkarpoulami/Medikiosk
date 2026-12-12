// Landing Page Specific JavaScript

document.addEventListener('DOMContentLoaded', function() {
    initializeLandingPage();
});

function initializeLandingPage() {
    // Initialize smooth scrolling
    initializeSmoothScrolling();
    
    // Initialize animations
    initializeAnimations();
    
    // Initialize hover effects
    initializeHoverEffects();
    
    // Initialize intersection observer for animations
    initializeScrollAnimations();
    
    // Initialize accessibility enhancements
    initializeLandingAccessibility();
    
    console.log('Landing page initialized');
}

function initializeSmoothScrolling() {
    // Enhanced smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = target.offsetTop - headerHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                // Announce navigation to screen readers
                Medikiosk.utils.announceToScreenReader(`Navigating to ${target.getAttribute('id')} section`);
            }
        });
    });
}

function initializeAnimations() {
    // Animate hero elements on load
    animateHeroElements();
    
    // Animate statistics counter
    animateStats();
    
    // Add loading states
    addLoadingStates();
}

function animateHeroElements() {
    const heroTitle = document.querySelector('.hero-title');
    const heroDescription = document.querySelector('.hero-description');
    const heroButtons = document.querySelector('.hero-buttons');
    const heroImage = document.querySelector('.hero-image');
    
    // Stagger animations
    if (heroTitle) {
        setTimeout(() => {
            heroTitle.style.opacity = '1';
            heroTitle.style.transform = 'translateY(0)';
        }, 200);
    }
    
    if (heroDescription) {
        setTimeout(() => {
            heroDescription.style.opacity = '1';
            heroDescription.style.transform = 'translateY(0)';
        }, 400);
    }
    
    if (heroButtons) {
        setTimeout(() => {
            heroButtons.style.opacity = '1';
            heroButtons.style.transform = 'translateY(0)';
        }, 600);
    }
    
    if (heroImage) {
        setTimeout(() => {
            heroImage.style.opacity = '1';
            heroImage.style.transform = 'scale(1)';
        }, 800);
    }
}

function animateStats() {
    const stats = document.querySelectorAll('.stat-item h3');
    
    stats.forEach(stat => {
        const finalValue = parseInt(stat.textContent.replace(/,|\+/g, ''));
        const isPercentage = stat.textContent.includes('%');
        const hasPlus = stat.textContent.includes('+');
        
        let currentValue = 0;
        const increment = finalValue / 60; // Animate over 1 second (60fps)
        
        const animate = () => {
            currentValue += increment;
            
            if (currentValue < finalValue) {
                let displayValue = Math.floor(currentValue);
                
                if (isPercentage) {
                    stat.textContent = displayValue + '%';
                } else if (hasPlus) {
                    stat.textContent = displayValue.toLocaleString() + '+';
                } else {
                    stat.textContent = displayValue.toLocaleString();
                }
                
                requestAnimationFrame(animate);
            } else {
                // Set final value
                if (isPercentage) {
                    stat.textContent = finalValue + '%';
                } else if (hasPlus) {
                    stat.textContent = finalValue.toLocaleString() + '+';
                } else {
                    stat.textContent = finalValue.toLocaleString();
                }
            }
        };
        
        // Start animation when stats come into view
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animate();
                    observer.unobserve(entry.target);
                }
            });
        });
        
        observer.observe(stat.closest('.stat-item'));
    });
}

function addLoadingStates() {
    // Add loading animation to buttons on click
    document.querySelectorAll('.btn').forEach(button => {
        button.addEventListener('click', function() {
            if (!this.disabled) {
                this.classList.add('loading');
                
                // Remove loading state after a short delay (simulating navigation)
                setTimeout(() => {
                    this.classList.remove('loading');
                }, 2000);
            }
        });
    });
}

function initializeHoverEffects() {
    // Service cards hover effects
    const serviceCards = document.querySelectorAll('.service-card');
    
    serviceCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Tech circles hover effects
    const techCircles = document.querySelectorAll('.tech-circle');
    
    techCircles.forEach(circle => {
        circle.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.15) rotate(5deg)';
        });
        
        circle.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1) rotate(0deg)';
        });
    });
}

function initializeScrollAnimations() {
    // Intersection Observer for scroll-triggered animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                
                // Stagger child animations
                const children = entry.target.querySelectorAll('.service-card, .feature-item, .tech-item');
                children.forEach((child, index) => {
                    setTimeout(() => {
                        child.classList.add('animate-in');
                    }, index * 100);
                });
            }
        });
    }, observerOptions);
    
    // Observe sections for animations
    const animatedSections = document.querySelectorAll('.services, .features, .about');
    animatedSections.forEach(section => {
        observer.observe(section);
    });
}

function initializeLandingAccessibility() {
    // Skip to content link
    addSkipToContentLink();
    
    // Keyboard navigation for interactive elements
    enhanceKeyboardNavigation();
    
    // Focus management for sections
    initializeSectionFocus();
    
    // Screen reader enhancements
    enhanceScreenReaderExperience();
}

function addSkipToContentLink() {
    const skipLink = document.createElement('a');
    skipLink.href = '#main-content';
    skipLink.textContent = 'Skip to main content';
    skipLink.className = 'skip-link sr-only';
    skipLink.style.cssText = `
        position: absolute;
        top: -40px;
        left: 6px;
        background: var(--primary-color);
        color: white;
        padding: 8px;
        text-decoration: none;
        border-radius: 4px;
        z-index: 1000;
        transition: top 0.3s;
    `;
    
    skipLink.addEventListener('focus', function() {
        this.style.top = '6px';
        this.classList.remove('sr-only');
    });
    
    skipLink.addEventListener('blur', function() {
        this.style.top = '-40px';
        this.classList.add('sr-only');
    });
    
    document.body.insertBefore(skipLink, document.body.firstChild);
}

function enhanceKeyboardNavigation() {
    // Add keyboard navigation to service cards
    const serviceCards = document.querySelectorAll('.service-card');
    
    serviceCards.forEach(card => {
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        
        card.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                // Trigger card interaction
                this.click();
            }
        });
    });
    
    // Enhance button keyboard interaction
    const buttons = document.querySelectorAll('.btn');
    
    buttons.forEach(button => {
        button.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.click();
            }
        });
    });
}

function initializeSectionFocus() {
    // Add focus indicators for sections
    const sections = document.querySelectorAll('section[id]');
    
    sections.forEach(section => {
        section.setAttribute('tabindex', '-1');
        
        // Focus section when navigated to via anchor link
        window.addEventListener('hashchange', function() {
            const hash = window.location.hash.substring(1);
            if (section.id === hash) {
                section.focus();
                Medikiosk.utils.announceToScreenReader(`Navigated to ${section.id} section`);
            }
        });
    });
}

function enhanceScreenReaderExperience() {
    // Add descriptive labels to interactive elements
    const heroButtons = document.querySelectorAll('.hero-buttons .btn');
    heroButtons.forEach((button, index) => {
        if (index === 0) {
            button.setAttribute('aria-label', 'Get started with Medikiosk services');
        } else {
            button.setAttribute('aria-label', 'Learn more about our services');
        }
    });
    
    // Add live region for dynamic content updates
    const liveRegion = document.createElement('div');
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.className = 'sr-only';
    liveRegion.id = 'landing-live-region';
    document.body.appendChild(liveRegion);
    
    // Announce section visibility
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const sectionName = entry.target.querySelector('h2')?.textContent || 
                                 entry.target.querySelector('h1')?.textContent || 
                                 'Section';
                Medikiosk.utils.announceToScreenReader(`Now viewing ${sectionName}`);
            }
        });
    }, { threshold: 0.5 });
    
    document.querySelectorAll('section').forEach(section => {
        sectionObserver.observe(section);
    });
}

// Voice Guidance for Landing Page
function initializeLandingVoiceGuidance() {
    // Welcome message
    setTimeout(() => {
        Medikiosk.utils.speak(
            "Welcome to Medikiosk, your digital healthcare assistant. You can navigate using voice commands or touch. Say 'help' for assistance or 'get started' to begin.",
            { rate: 0.9 }
        );
    }, 2000);
    
    // Voice command recognition
    if (Medikiosk.recognition) {
        Medikiosk.recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript.toLowerCase();
            handleLandingVoiceCommand(transcript);
        };
        
        // Start listening for voice commands
        document.addEventListener('click', function() {
            if (Medikiosk.voiceEnabled) {
                setTimeout(() => {
                    Medikiosk.utils.startListening();
                }, 1000);
            }
        }, { once: true });
    }
}

function handleLandingVoiceCommand(command) {
    const matchesCommand = window.Medikiosk?.utils?.voiceCommandIncludes || ((spoken, expected) => spoken.includes(expected));
    const commands = {
        'get started': () => {
            Medikiosk.utils.speakKey('landing_get_started_voice', 'Taking you to user selection.');
            setTimeout(() => navigateToSelection(), 1000);
        },
        'learn more': () => {
            Medikiosk.utils.speakKey('landing_services_voice', 'Scrolling to the services section.');
            scrollToServices();
        },
        'services': () => {
            scrollToServices();
        },
        'about': () => {
            document.getElementById('about').scrollIntoView({ behavior: 'smooth' });
        },
        'contact': () => {
            document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
        },
        'help': () => {
            Medikiosk.utils.speakKey('landing_help_voice', 'Say get started, learn more, services, about, or contact to navigate this page.');
        }
    };
    
    // Find matching command
    const matchedCommand = Object.keys(commands).find(cmd => 
        matchesCommand(command, cmd)
    );
    
    if (matchedCommand) {
        commands[matchedCommand]();
    } else {
        Medikiosk.utils.speakKey('landing_unknown_voice', "Sorry, I didn't understand. Say help for available commands.");
    }
}

// Initialize voice guidance when page loads
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        initializeLandingVoiceGuidance();
    }, 1000);
});

// Performance optimization
function optimizeLandingPerformance() {
    // Lazy load non-critical images
    const images = document.querySelectorAll('img[data-src]');
    
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        images.forEach(img => imageObserver.observe(img));
    } else {
        // Fallback for browsers without IntersectionObserver
        images.forEach(img => {
            img.src = img.dataset.src;
        });
    }
    
    // Preload critical resources
    preloadCriticalResources();
}

function preloadCriticalResources() {
    const criticalPages = [
        'selection.html',
        'patient-registration.html'
    ];
    
    criticalPages.forEach(page => {
        const link = document.createElement('link');
        link.rel = 'prefetch';
        link.href = page;
        document.head.appendChild(link);
    });
}

// Initialize performance optimizations
document.addEventListener('DOMContentLoaded', function() {
    optimizeLandingPerformance();
});

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    .hero-title,
    .hero-description,
    .hero-buttons,
    .hero-image {
        opacity: 0;
        transform: translateY(20px);
        transition: all 0.6s ease-out;
    }
    
    .hero-image {
        transform: scale(0.9);
    }
    
    .service-card,
    .feature-item,
    .tech-item {
        opacity: 0;
        transform: translateY(30px);
        transition: all 0.6s ease-out;
    }
    
    .animate-in .service-card,
    .animate-in .feature-item,
    .animate-in .tech-item,
    .animate-in {
        opacity: 1;
        transform: translateY(0);
    }
    
    .btn.loading {
        position: relative;
        color: transparent;
    }
    
    .btn.loading::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 20px;
        height: 20px;
        border: 2px solid transparent;
        border-top: 2px solid currentColor;
        border-radius: 50%;
        animation: spin 1s linear infinite;
    }
    
    .skip-link:focus {
        position: absolute !important;
        width: auto !important;
        height: auto !important;
        margin: 0 !important;
        padding: 8px !important;
        overflow: visible !important;
        clip: auto !important;
        white-space: normal !important;
    }
    
    @keyframes spin {
        0% { transform: translate(-50%, -50%) rotate(0deg); }
        100% { transform: translate(-50%, -50%) rotate(360deg); }
    }
`;

document.head.appendChild(style);