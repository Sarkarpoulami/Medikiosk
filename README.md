# Medikiosk - Digital Health Services Platform

A comprehensive medical kiosk web application with patient/doctor portals, voice guidance, document upload, and AI clinical intake assistant.

## 🌐 Multi-Language Support

Medikiosk supports multiple Indian languages with full voice guidance and UI translation:

### Supported Languages
- **English** (en) - English
- **Hindi** (hi) - हिन्दी  
- **Tamil** (ta) - தமிழ்
- **Telugu** (te) - తెలుగు
- **Bengali** (bn) - বাংলা
- **Marathi** (mr) - मराठी
- **Gujarati** (gu) - ગુજરાતી
- **Kannada** (kn) - ಕನ್ನಡ
- **Malayalam** (ml) - മലയാളം
- **Punjabi** (pa) - ਪੰਜਾਬੀ
- **Odia** (or) - ଓଡ଼ିଆ

### Language Features
- **Dynamic Language Switching**: Change language at any time using the language selector
- **Voice Guidance in Native Language**: Text-to-speech in selected language
- **Voice Recognition**: Speech input recognition in selected language
- **Complete UI Translation**: All interface elements translated
- **Persistent Selection**: Language preference saved across sessions
- **Automatic Font Support**: Native script rendering for all supported languages

### How to Use
1. Click the globe icon (🌐) in the header to open language selector
2. Select your preferred language from the dropdown
3. The entire interface will update immediately
4. Voice guidance will switch to the selected language
5. Your language preference is automatically saved

## 🏥 Overview

Medikiosk is a government-style medical web application designed to streamline healthcare delivery through digital services. The platform provides:

- **Patient Registration** with voice guidance
- **Document Upload** system for medical records
- **AI Clinical Intake Assistant** with adaptive questioning
- **Physician Review Dashboard** for healthcare providers
- **Voice Recognition** and text-to-speech throughout
- **Red Flag Detection** and triage system
- **Responsive Design** and accessibility features

## 🚀 Quick Start

1. **Start the Application**
   - Install Node.js 18 or newer
   - Set `LLM_API_KEY` in your terminal (never in a frontend file)
   - Run `npm start`
   - Open `http://127.0.0.1:8000`
   - Ensure microphone access for voice features
   - Use Chrome, Firefox, or Safari for best compatibility

### LLM Configuration

The clinical intake chat uses an optional server-side OpenAI-compatible LLM proxy. Copy `.env.example` as a reference, then set the environment variables before starting the server:

```powershell
$env:LLM_API_KEY = "your-api-key"
$env:LLM_MODEL = "gpt-4o-mini"
npm start
```

The API key is never sent to the browser. If the LLM is unavailable or not configured, the local clinical question flow continues. Red-flag detection remains local and is not delegated to the model. Do not send real patient data until your provider, privacy, retention, and clinical-governance requirements have been approved.

2. **Patient Flow**
   - Click "Get Started" on landing page
   - Select "Enter as Patient"
   - Complete registration form
   - Upload medical documents (optional)
   - Complete AI clinical assessment
   - Review results

3. **Doctor Flow**
   - Select "Enter as Healthcare Provider"
   - Login with demo credentials:
     - **License ID**: DR001234
     - **Password**: demo123
   - Review patient information
   - Complete clinical decision form
   - Finalize treatment plan

## 📱 Application Flow

### Patient Journey
1. **Landing Page** (`index.html`) - Welcome and service overview
2. **User Selection** (`selection.html`) - Choose patient or doctor
3. **Aadhar Verification** (`aadhar-verification.html`) - Verify Aadhar number against doctor's database
4. **Registration** (`patient-registration.html`) - Personal information with voice input (includes BP and weight)
5. **Document Upload** (`document-upload.html`) - Medical documents with OCR
6. **Clinical Assessment** (`clinical-assessment.html`) - AI-powered intake interview
7. **Completion** - Handoff to physician review or direct service access

### Healthcare Provider Journey
1. **Doctor Login** (`doctor-login.html`) - Secure authentication
2. **Physician Review** (`physician-review.html`) - Patient data dashboard
3. **Clinical Decision** - Diagnosis and treatment planning
4. **Review Complete** (`review-complete.html`) - Finalization and summary

## 🔧 Features

### Voice Guidance System
- **Speech Recognition**: Voice input for all form fields
- **Text-to-Speech**: Audio guidance and feedback
- **Voice Commands**: Navigation and interaction
- **Multi-language Support**: English, Hindi, Tamil, Telugu

### Aadhar Verification System
- **Database Lookup**: Checks Aadhar number against existing patient records
- **Existing Patient Flow**: Redirects verified patients directly to services
- **New Patient Flow**: Proceeds with registration for unregistered patients
- **Voice Input Support**: Digit-by-digit voice input for Aadhar number
- **Pre-filled Forms**: Verified Aadhar numbers are automatically filled in registration

### AI Clinical Intake Assistant
- **Adaptive Questioning**: Dynamic question flow based on responses
- **8 Clinical Sections**: Comprehensive medical history collection
  - Chief Complaint
  - History of Present Illness
  - Past Medical History
  - Current Medications
  - Allergies
  - Family History
  - Social History
  - Review of Systems
- **Red Flag Detection**: Real-time symptom analysis
- **Triage Alerts**: Priority case identification

### Document Management
- **File Upload**: Drag-and-drop or click to upload
- **Camera Capture**: Take photos of documents
- **OCR Processing**: Text extraction from images
- **Document Types**: Prescriptions, lab reports, discharge summaries
- **AI Analysis**: Automated document processing and insights

### Physician Dashboard
- **Patient Overview**: Demographics and visit information
- **Assessment Review**: Expandable clinical sections
- **Document Viewer**: Image preview with AI analysis
- **Clinical Decision Tools**: Diagnosis and treatment planning
- **Auto-save**: Draft preservation and recovery

### Accessibility & Responsive Design
- **Screen Reader Support**: ARIA labels and live regions
- **Keyboard Navigation**: Full keyboard accessibility
- **Mobile Responsive**: Optimized for all screen sizes
- **High Contrast Mode**: Enhanced visibility options
- **Print Support**: Formatted printing layouts

## 🛠️ Technical Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Styling**: Custom CSS with CSS Variables
- **Voice**: Web Speech API (SpeechRecognition, SpeechSynthesis)
- **Camera**: MediaDevices API for document capture
- **Storage**: LocalStorage for session management
- **Icons**: Font Awesome 6.0
- **Fonts**: Inter font family

## 🧪 Testing

### Voice System Testing

**Important**: Voice recognition requires HTTPS or localhost. If testing on a web server, make sure it's served over HTTPS.

#### Voice Test Pages
- **`voice-test.html`** - Comprehensive voice system diagnostic tool
  - Tests browser compatibility 
  - Checks microphone permissions
  - Tests speech recognition and synthesis
  - Lists available voices
  - Provides debug logging

- **`voice-input-demo.html`** - Interactive voice input demonstration
  - Try voice input on different field types
  - See real-time form data updates
  - Practice with phone numbers, emails, dates

#### Voice Troubleshooting
If voice input is not working:

1. **Check Browser Support**:
   - Chrome 25+ (recommended)
   - Edge 79+
   - Safari 14+
   - Firefox has limited support

2. **Verify Permissions**:
   - Enable microphone access when prompted
   - Check browser settings if blocked
   - Use `voice-test.html` to request permissions

3. **Environment Requirements**:
   - Must be HTTPS or localhost
   - Quiet environment for better recognition
   - Clear speech at normal pace

4. **Common Solutions**:
   - Refresh the page and allow permissions
   - Check browser console for error messages
   - Try different browsers (Chrome works best)
   - Ensure microphone is working in other apps

### Manual Testing Checklist

#### Patient Flow Testing
- [ ] Landing page loads correctly
- [ ] Voice guidance works on selection page
- [ ] Patient registration form accepts voice input
- [ ] Form validation works properly
- [ ] Document upload accepts files and camera input
- [ ] Clinical assessment conversation flows properly
- [ ] Red flag detection triggers alerts
- [ ] Progress tracking updates correctly

#### Doctor Flow Testing
- [ ] Doctor login authenticates correctly
- [ ] Patient data displays properly
- [ ] Clinical sections expand/collapse
- [ ] Document viewer shows uploaded files
- [ ] Form auto-save functionality works
- [ ] Review completion flow works

#### Accessibility Testing
- [ ] Tab navigation works throughout
- [ ] Screen reader announcements work
- [ ] Voice commands respond properly
- [ ] High contrast mode displays correctly
- [ ] Mobile responsive design functions

#### Cross-Browser Testing
- [ ] Chrome (recommended)
- [ ] Firefox
- [ ] Safari
- [ ] Edge

### Demo Data

The application includes demo data and mock functionality:
- **Patient Name**: Demo Patient (auto-filled)
- **Doctor Credentials**: DR001234 / demo123
- **Sample Documents**: Mock OCR and analysis results
- **Clinical Responses**: Pre-configured question flows

## 📁 File Structure

```
medikiosk/
├── index.html                    # Landing page
├── selection.html               # User type selection
├── aadhar-verification.html     # Aadhar number verification
├── patient-registration.html    # Patient registration form
├── document-upload.html         # Document upload system
├── clinical-assessment.html     # AI clinical intake
├── doctor-login.html           # Healthcare provider login
├── physician-review.html       # Doctor dashboard
├── review-complete.html        # Completion page
├── styles/
│   ├── main.css                # Global styles and utilities
│   ├── landing.css             # Landing page styles
│   ├── selection.css           # Selection page styles
│   ├── registration.css        # Registration form styles
│   ├── document-upload.css     # Document upload styles
│   ├── clinical-assessment.css # Assessment interface styles
│   └── physician-review.css    # Doctor dashboard styles
├── scripts/
│   ├── main.js                 # Global utilities and voice system
│   ├── landing.js              # Landing page functionality
│   ├── selection.js            # User selection logic
│   ├── aadhar-verification.js  # Aadhar verification system
│   ├── registration.js         # Registration form logic
│   ├── document-upload.js      # Document management
│   ├── clinical-assessment.js  # AI intake assistant
│   └── physician-review.js     # Doctor dashboard logic
└── README.md                   # This file
```

## 🔐 Security & Privacy

- **Data Encryption**: All sensitive data is handled securely
- **HIPAA Compliance**: Medical information protection standards
- **Local Storage**: Data stored locally for demo purposes
- **Session Management**: Secure authentication flow
- **Access Control**: Role-based permissions

## 🌐 Browser Requirements

- **Minimum Requirements**:
  - HTML5 support
  - CSS3 support
  - JavaScript ES6+
  - Web Speech API (for voice features)
  - MediaDevices API (for camera features)

- **Recommended Browsers**:
  - Chrome 90+ (best voice support)
  - Firefox 88+
  - Safari 14+
  - Edge 90+

## 🚨 Important Notes

1. **Voice Features**: Require HTTPS in production and microphone permissions
2. **Camera Features**: Require HTTPS in production and camera permissions
3. **Demo Mode**: This is a demonstration application with mock data
4. **Medical Disclaimer**: Not for actual medical use without proper validation
5. **Data Storage**: Uses browser localStorage for demo purposes

## 🔧 Development Setup

1. Clone or download the project files
2. Open `index.html` in a web browser
3. For local development, use a local server (e.g., Live Server extension)
4. Enable microphone and camera permissions when prompted

## 📞 Support

For technical issues or questions:
- Review the browser console for error messages
- Ensure microphone and camera permissions are granted
- Use demo credentials for healthcare provider access
- Check browser compatibility requirements

## 🎯 Future Enhancements

- Integration with real EMR systems
- Production-grade authentication
- Advanced AI models for clinical assessment
- Real-time physician notifications
- Multi-hospital deployment support
- Advanced analytics and reporting

---

**Medikiosk** - Transforming healthcare through digital innovation
*Government of India Digital Health Initiative*