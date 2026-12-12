# Medikiosk Testing Guide

## 🧪 Comprehensive Testing Checklist

### Pre-Testing Setup
- [ ] Open application in supported browser (Chrome recommended)
- [ ] Grant microphone permissions for voice features
- [ ] Grant camera permissions for document capture
- [ ] Ensure stable internet connection
- [ ] Clear browser localStorage to start fresh

## 📱 Patient Flow Testing

### 1. Landing Page (`index.html`)
- [ ] Page loads without errors
- [ ] Navigation menu is functional
- [ ] "Get Started" button works
- [ ] Voice guidance announces welcome message
- [ ] Responsive design works on mobile
- [ ] All service cards are clickable
- [ ] Footer links are present

**Test Voice Commands:**
- Say "Get Started" → Should navigate to selection page
- Say "Help" → Should show available commands

### 2. User Selection (`selection.html`)
- [ ] Both user type cards are displayed
- [ ] "Enter as Patient" card is highlighted by default
- [ ] Voice guidance explains options
- [ ] Cards respond to hover/focus
- [ ] Progress indicator shows Step 1 of 10
- [ ] Help modal opens and closes properly
- [ ] Back navigation works

**Test Voice Commands:**
- Say "Patient" → Should select patient option
- Say "Doctor" → Should select doctor option
- Say "Help" → Should open help modal

### 3. Patient Registration (`patient-registration.html`)
- [ ] Form loads with empty fields
- [ ] Progress shows Step 2 of 10
- [ ] Voice guidance explains the process
- [ ] All form fields accept text input
- [ ] Aadhar number formatting works (XXXX XXXX XXXX)
- [ ] Phone number validation (10 digits)
- [ ] Email validation works
- [ ] Password strength indicator functions
- [ ] Form validation prevents submission with missing required fields
- [ ] Voice input buttons are present for each field

**Test Voice Input:**
- Click microphone button for "Full Name" → Say a name → Should populate field
- Test voice input for phone number → Should accept digits
- Test voice navigation commands → Should work

**Test Form Progression:**
- Complete personal information section → Should advance to password section
- Complete password section → Should navigate to document upload

### 4. Document Upload (`document-upload.html`)
- [ ] Progress shows Step 4 of 10
- [ ] Document type selection works (prescription selected by default)
- [ ] File drag-and-drop area responds to hover
- [ ] File selection dialog opens when clicking upload area
- [ ] Camera preview loads when "Start Camera" is clicked
- [ ] Photo capture works and processes uploaded files
- [ ] Document processing simulation shows progress
- [ ] Lab report types appear when "Lab Report" is selected
- [ ] Uploaded documents grid displays processed files
- [ ] Document preview modal works

**Test Document Types:**
- [ ] Select each document type (prescription, lab report, discharge summary, other)
- [ ] Upload different file formats (JPG, PNG, PDF)
- [ ] Test camera capture functionality
- [ ] Verify OCR text extraction simulation

**Test Voice Commands:**
- Say "Upload prescription" → Should select prescription type
- Say "Start camera" → Should activate camera
- Say "Take photo" → Should capture image

### 5. Clinical Assessment (`clinical-assessment.html`)
- [ ] Progress shows Step 6 of 10
- [ ] AI avatar and status indicator are visible
- [ ] Welcome message appears in chat
- [ ] Initial assessment question is asked
- [ ] Chat input field accepts text
- [ ] Voice input button works
- [ ] Quick response buttons appear for relevant questions
- [ ] Assessment progress indicators update as sections complete
- [ ] Red flag detection works (test with "chest pain" or "severe headache")
- [ ] Assessment summary appears after completion

**Test Conversation Flow:**
1. Answer initial question about chief complaint
2. Provide responses to follow-up questions
3. Progress through all 8 clinical sections
4. Test red flag detection with urgent symptoms
5. Complete full assessment and review summary

**Test Voice Interaction:**
- Use voice input for responses
- Test voice commands: "Yes", "No", "Skip", "Help", "Repeat"
- Verify voice recognition accuracy

**Test Red Flag Scenarios:**
- Say "chest pain" → Should trigger high-priority alert
- Say "difficulty breathing" → Should show emergency warning
- Say "severe headache" → Should flag for immediate review

## 👨‍⚕️ Healthcare Provider Flow Testing

### 1. Doctor Login (`doctor-login.html`)
- [ ] Login form is displayed
- [ ] Demo credentials are shown
- [ ] Form validation works
- [ ] Invalid credentials show error message
- [ ] Valid login (DR001234/demo123) proceeds to dashboard
- [ ] Loading animation appears during authentication

### 2. Physician Review Dashboard (`physician-review.html`)
- [ ] Patient information loads correctly
- [ ] Dashboard statistics are populated
- [ ] Clinical assessment sections are expandable
- [ ] Red flag alerts appear if present
- [ ] Uploaded documents are displayed
- [ ] Document viewer modal works
- [ ] Clinical decision form accepts input
- [ ] Auto-save functionality works
- [ ] Form validation prevents incomplete submissions

**Test Dashboard Sections:**
- [ ] Patient demographics display correctly
- [ ] Assessment sections expand/collapse properly
- [ ] Document thumbnails and analysis show
- [ ] Clinical notes form accepts input
- [ ] Diagnosis fields work
- [ ] Treatment plan textarea functions
- [ ] Checkboxes for additional actions work

**Test Review Completion:**
- Fill in required fields (clinical notes, diagnosis, treatment plan)
- Click "Complete Review" → Should show confirmation
- Confirm completion → Should navigate to completion page

### 3. Review Complete (`review-complete.html`)
- [ ] Success message displays
- [ ] Review summary shows correct information
- [ ] Patient name and completion time are populated
- [ ] Next steps are clearly outlined
- [ ] Action buttons work correctly

## 🔧 Technical Testing

### Multi-Language Testing
- [ ] Language selector appears in header on all pages
- [ ] All 11 supported Indian languages are available
- [ ] UI text updates immediately when language is changed
- [ ] Voice guidance speaks in selected language with appropriate accent
- [ ] Voice recognition works in selected language
- [ ] Language preference persists across page navigation and browser sessions
- [ ] Native scripts display correctly (Devanagari, Tamil, Telugu, Bengali scripts)
- [ ] Language demo page works correctly (`language-demo.html`)
- [ ] Form placeholders and error messages are translated
- [ ] Voice commands work in selected language

**Test Languages:**
- English, Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada, Malayalam, Punjabi, Odia

### Cross-Browser Compatibility
- [ ] **Chrome** (recommended) - Full functionality
- [ ] **Firefox** - All features work
- [ ] **Safari** - Voice features may have limitations
- [ ] **Edge** - Core functionality works

### Device Responsiveness
- [ ] **Desktop** (1920x1080) - Full layout
- [ ] **Tablet** (768x1024) - Adapted layout
- [ ] **Mobile** (375x667) - Mobile-optimized layout
- [ ] **Large Mobile** (414x896) - Proper scaling

### Accessibility Testing
- [ ] **Tab Navigation** - All interactive elements reachable
- [ ] **Screen Reader** - ARIA labels and announcements work
- [ ] **Keyboard Shortcuts** - Voice commands and hotkeys function
- [ ] **Focus Management** - Visible focus indicators
- [ ] **High Contrast** - Readable in high contrast mode

### Performance Testing
- [ ] **Page Load Times** - All pages load within 3 seconds
- [ ] **Memory Usage** - No significant memory leaks
- [ ] **Voice Processing** - Responsive voice recognition
- [ ] **File Upload** - Handles multiple file uploads efficiently

### Data Persistence Testing
- [ ] **Form Auto-save** - Data preserved on page refresh
- [ ] **Session Management** - User state maintained across pages
- [ ] **Progress Tracking** - Patient journey progress saved
- [ ] **Draft Recovery** - Physician notes recovered after browser close

## 🚨 Error Scenario Testing

### Voice Feature Errors
- [ ] Microphone permission denied → Graceful fallback to text input
- [ ] Voice recognition timeout → Clear error message
- [ ] Unsupported browser → Feature unavailable notification

### Camera Feature Errors
- [ ] Camera permission denied → Show permission instructions
- [ ] No camera available → Disable camera features appropriately
- [ ] Camera capture fails → Show retry option

### Network Errors
- [ ] Offline mode → Show offline notification
- [ ] Slow connection → Loading indicators work properly

### Form Validation Errors
- [ ] Invalid email format → Show specific error message
- [ ] Incomplete required fields → Highlight missing fields
- [ ] Password mismatch → Clear error indication

## 📊 Test Results Documentation

### Test Execution Log
```
Test Date: [DATE]
Browser: [BROWSER VERSION]
Tester: [NAME]

Patient Flow Tests:
✓ Landing Page - All tests passed
✓ User Selection - All tests passed
✓ Registration - All tests passed
✓ Document Upload - All tests passed
✓ Clinical Assessment - All tests passed

Doctor Flow Tests:
✓ Login - All tests passed
✓ Dashboard - All tests passed
✓ Review Complete - All tests passed

Technical Tests:
✓ Responsiveness - All breakpoints work
✓ Accessibility - WCAG AA compliance
✓ Performance - Load times acceptable
✓ Voice Features - Full functionality

Issues Found: [LIST ANY ISSUES]
```

## 🔍 Automated Testing Script

To run a basic automated test, open browser console and run:

```javascript
// Basic functionality test
function runBasicTests() {
    console.log('🧪 Starting Medikiosk Basic Tests...');
    
    // Test 1: Check if main utilities are loaded
    if (typeof Medikiosk !== 'undefined') {
        console.log('✅ Main utilities loaded');
    } else {
        console.error('❌ Main utilities not loaded');
    }
    
    // Test 2: Check language manager
    if (typeof LanguageManager !== 'undefined' && window.LanguageManager) {
        console.log('✅ Language manager loaded');
        console.log(`Current language: ${window.LanguageManager.getCurrentLanguage()}`);
        
        // Test language switching
        const originalLang = window.LanguageManager.getCurrentLanguage();
        window.LanguageManager.setLanguage('hi');
        if (window.LanguageManager.getCurrentLanguage() === 'hi') {
            console.log('✅ Language switching works');
            window.LanguageManager.setLanguage(originalLang); // Restore
        } else {
            console.error('❌ Language switching failed');
        }
    } else {
        console.error('❌ Language manager not loaded');
    }
    
    // Test 3: Check voice synthesis availability
    if ('speechSynthesis' in window) {
        console.log('✅ Speech synthesis available');
    } else {
        console.warn('⚠️ Speech synthesis not available');
    }
    
    // Test 4: Check voice recognition availability
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        console.log('✅ Speech recognition available');
    } else {
        console.warn('⚠️ Speech recognition not available');
    }
    
    // Test 5: Check localStorage functionality
    try {
        localStorage.setItem('test', 'value');
        localStorage.removeItem('test');
        console.log('✅ LocalStorage working');
    } catch (error) {
        console.error('❌ LocalStorage not working:', error);
    }
    
    console.log('🎉 Basic tests completed!');
}

runBasicTests();
```

## 📝 Test Report Template

Use this template to document test results:

```markdown
# Medikiosk Test Report

**Date:** [DATE]
**Tester:** [NAME]
**Browser:** [BROWSER & VERSION]
**Device:** [DEVICE TYPE]

## Test Summary
- Total Tests: [NUMBER]
- Passed: [NUMBER]
- Failed: [NUMBER]
- Skipped: [NUMBER]

## Detailed Results
### Patient Flow
- Landing Page: ✅/❌
- User Selection: ✅/❌
- Registration: ✅/❌
- Document Upload: ✅/❌
- Clinical Assessment: ✅/❌

### Doctor Flow
- Login: ✅/❌
- Dashboard: ✅/❌
- Review Complete: ✅/❌

### Technical
- Responsiveness: ✅/❌
- Accessibility: ✅/❌
- Performance: ✅/❌

## Issues Found
1. [Description of issue 1]
2. [Description of issue 2]

## Recommendations
- [Recommendation 1]
- [Recommendation 2]
```

---

**Note:** This is a demo application. In production, additional security, performance, and integration testing would be required.