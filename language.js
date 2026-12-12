// Medikiosk Multi-Language Support System
class LanguageManager {
    constructor() {
        this.supportedLanguages = {
            'en': { name: 'English', nativeName: 'English', voice: 'en-IN' },
            'hi': { name: 'Hindi', nativeName: 'हिन्दी', voice: 'hi-IN' },
            'ta': { name: 'Tamil', nativeName: 'தமிழ்', voice: 'ta-IN' },
            'te': { name: 'Telugu', nativeName: 'తెలుగు', voice: 'te-IN' },
            'bn': { name: 'Bengali', nativeName: 'বাংলা', voice: 'bn-IN' },
            'mr': { name: 'Marathi', nativeName: 'मराठी', voice: 'mr-IN' },
            'gu': { name: 'Gujarati', nativeName: 'ગુજરાતી', voice: 'gu-IN' },
            'kn': { name: 'Kannada', nativeName: 'ಕನ್ನಡ', voice: 'kn-IN' },
            'ml': { name: 'Malayalam', nativeName: 'മലയാളം', voice: 'ml-IN' },
            'pa': { name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', voice: 'pa-IN' },
            'or': { name: 'Odia', nativeName: 'ଓଡ଼ିଆ', voice: 'or-IN' }
        };
        this.translations = {};
        this.currentLanguage = this.normalizeLanguageCode(localStorage.getItem('medikiosk_language'));
        this.loadTranslations();
        this.loadCommonFlowTranslations();
        this.textTranslationKeys = new WeakMap();
        this.originalTextByNode = new WeakMap();
        this.staticTextNodes = new WeakSet();
        this.staticAttributes = new WeakMap();
        this.translationKeysByEnglishText = new Map();
        this.translationPromises = new Map();
        this.translationRetryAfter = new Map();
        this.runtimeTranslations = this.loadRuntimeTranslations();
        this.translationFallbacks = new Map();
        this.captureStaticContent();
        this.rebuildTranslationIndex();
        this.observePageChanges();
    }

    loadCommonFlowTranslations() {
        const common = {
            en: {
                'patient_services': 'Patient Services',
                'logout': 'Logout',
                'welcome_back': 'Welcome back',
                'phone': 'Phone',
                'age': 'Age',
                'blood_group': 'Blood Group',
                'choose_service_continue': 'Choose a service to continue with your healthcare journey',
                'available_services': 'Available Services',
                'select_service_today': 'Select the service you need today',
                'ai_health_assistant': 'AI Health Assistant',
                'ai_health_assistant_description': 'Get instant answers to your health questions and symptoms from our AI-powered assistant',
                'start_consultation': 'Start Consultation',
                'start_assessment': 'Start Assessment',
                'clinical_assessment_description': 'Complete a comprehensive health assessment to prepare for your doctor visit',
                'medical_records': 'Medical Records',
                'medical_records_description': 'Upload and manage your medical documents, prescriptions, and test reports',
                'upload_documents': 'Upload Documents',
                'patient_dashboard': 'Patient Dashboard',
                'patient_dashboard_description': 'View your complete medical history, appointments, and health trends',
                'view_dashboard': 'View Dashboard',
                'doctor_remarks': 'Doctor Remarks',
                'doctor_remarks_description': 'View doctor responses, remarks, and recommendations from your medical consultations',
                'view_remarks': 'View Remarks',
                'ayush_mode': 'AYUSH Mode',
                'ayush_mode_description': 'Access traditional medicine systems - Ayurveda, Yoga, Unani, Siddha, and Homeopathy',
                'explore_ayush': 'Explore AYUSH',
                'most_popular': 'Most Popular',
                'recommended': 'Recommended',
                'professional': 'Professional',
                'traditional': 'Traditional',
                'listening': 'Listening...',
                'listening_speak_now': 'Listening... Speak now',
                'voice_input_successful': 'Voice input successful!',
                'no_speech_try_again': 'No speech detected. Please try again.',
                'voice_recognition_network_error': 'Voice recognition could not connect. Check your internet connection or use the on-screen choices.',
                'ai_queries_title': 'AI Assistant for Queries',
                'ai_queries_description': "Describe your health problem and I'll ask up to 6 targeted questions based on your specific condition - heart, stomach, head, breathing, or other concerns.",
                'patient_questions': 'Patient questions',
                'query_assistant_active': 'Query Assistant Active',
                'query_assistant_note': 'This conversation is separate from the clinical assessment.',
                'type_your_question': 'Type your question...',
                'heart_problems': 'Heart Problems',
                'stomach_issues': 'Stomach Issues',
                'head_problems': 'Head Problems',
                'breathing_issues': 'Breathing Issues',
                'pain_injury': 'Pain & Injury',
                'general_symptoms': 'General Symptoms',
                'assistant_disclaimer': 'This assistant provides general information and does not replace a doctor. For emergencies, contact local emergency services.',
                'clinical_assessment': 'Clinical Assessment',
                'clinical_document_subtitle': 'Timeline and summary from uploaded documents',
                'uploaded_document_timeline': 'Uploaded Document Timeline',
                'clinical_findings': 'Clinical Findings',
                'medicines_with_date': 'Medicines With Date',
                'summary': 'Summary',
                'back_to_upload': 'Back to Upload',
                'no_uploaded_documents_found': 'No uploaded documents found',
                'please_upload_documents_first': 'Please upload one or more medical documents first.'
                ,
                'enter_aadhar_number': 'Enter your Aadhar Number:',
                'back_to_selection': 'Back to Selection',
                'home': 'Home',
                'patient_found': 'Patient Found!',
                'name': 'Name',
                'status': 'Status',
                'in_doctor_queue': 'In Doctor Queue',
                'redirecting_patient_services': 'Redirecting to Patient Services...',
                'new_patient': 'New Patient',
                'proceeding_registration': 'Proceeding with registration...'
                ,
                'step_2_of_10': 'Step 2 of 10',
                'registration_description': 'Please provide your information to complete the registration process',
                'personal_information': 'Personal Information',
                'basic_details_prompt': 'Please provide your basic details',
                'full_name': 'Full Name',
                'enter_full_name': 'Enter your full name',
                'government_id_name_help': 'Enter your name as it appears on your government ID',
                'phone_number': 'Phone Number',
                'phone_help_text': '10-digit mobile number without country code',
                'enter_age': 'Enter age',
                'patient_services_voice_welcome': 'Welcome back, {name}. Please choose from the available services. Say AI Assistant, Clinical Assessment, Documents, or Dashboard.',
                'ai_assistant_selected_voice': 'AI Health Assistant selected. Starting consultation.',
                'clinical_selected_voice': 'Clinical Assessment selected. Starting health evaluation.',
                'documents_selected_voice': 'Medical Records selected. Opening document manager.',
                'dashboard_selected_voice': 'Patient Dashboard selected. Opening your medical history.',
                'logging_out_voice': 'Logging out.',
                'patient_services_help_voice': 'Available services: AI Assistant, Clinical Assessment, Documents, or Dashboard. You can also say logout to exit.',
                'patient_services_repeat_voice': 'Choose from AI Assistant, Clinical Assessment, Documents, or Dashboard. Say help for more information.',
                'patient_services_unknown_voice': 'I did not understand. Please say AI Assistant, Clinical Assessment, Documents, Dashboard, or Help.'
                ,
                'prescription_selected_voice': 'Prescription document type selected',
                'lab_report_selected_voice': 'Lab report document type selected',
                'discharge_summary_selected_voice': 'Discharge summary document type selected',
                'starting_camera_voice': 'Starting camera for document capture',
                'photo_captured_voice': 'Photo captured',
                'start_camera_first_voice': 'Please start the camera first',
                'camera_stopped_voice': 'Camera stopped',
                'skipping_documents_voice': 'Skipping document upload',
                'document_unknown_voice': 'Sorry, I did not understand. Say help for available commands.',
                'documents_sent_to_doctor_voice': 'The documents have been sent to the doctor.'
            },
            hi: {
                'patient_services': 'रोगी सेवाएं',
                'logout': 'लॉग आउट',
                'welcome_back': 'वापसी पर स्वागत है',
                'phone': 'फोन',
                'age': 'उम्र',
                'blood_group': 'ब्लड ग्रुप',
                'choose_service_continue': 'अपनी स्वास्थ्य यात्रा जारी रखने के लिए सेवा चुनें',
                'available_services': 'उपलब्ध सेवाएं',
                'select_service_today': 'आज आपको जिस सेवा की आवश्यकता है उसे चुनें',
                'ai_health_assistant': 'AI स्वास्थ्य सहायक',
                'ai_health_assistant_description': 'हमारे AI सहायक से अपने स्वास्थ्य प्रश्नों और लक्षणों के तुरंत उत्तर पाएं',
                'start_consultation': 'परामर्श शुरू करें',
                'start_assessment': 'मूल्यांकन शुरू करें',
                'clinical_assessment_description': 'डॉक्टर से मिलने की तैयारी के लिए संपूर्ण स्वास्थ्य मूल्यांकन पूरा करें',
                'medical_records': 'चिकित्सा रिकॉर्ड',
                'medical_records_description': 'अपने चिकित्सा दस्तावेज़, प्रिस्क्रिप्शन और जांच रिपोर्ट अपलोड और प्रबंधित करें',
                'upload_documents': 'दस्तावेज़ अपलोड करें',
                'patient_dashboard': 'रोगी डैशबोर्ड',
                'patient_dashboard_description': 'अपना पूरा चिकित्सा इतिहास, अपॉइंटमेंट और स्वास्थ्य रुझान देखें',
                'view_dashboard': 'डैशबोर्ड देखें',
                'doctor_remarks': 'डॉक्टर की टिप्पणियां',
                'doctor_remarks_description': 'अपनी चिकित्सा परामर्शों से डॉक्टर के उत्तर, टिप्पणियां और सुझाव देखें',
                'view_remarks': 'टिप्पणियां देखें',
                'ayush_mode': 'आयुष मोड',
                'ayush_mode_description': 'आयुर्वेद, योग, यूनानी, सिद्ध और होम्योपैथी जैसी पारंपरिक चिकित्सा प्रणालियों तक पहुंचें',
                'explore_ayush': 'आयुष देखें',
                'most_popular': 'सबसे लोकप्रिय',
                'recommended': 'अनुशंसित',
                'professional': 'पेशेवर',
                'traditional': 'पारंपरिक',
                'listening': 'सुन रहे हैं...',
                'listening_speak_now': 'सुन रहे हैं... अब बोलें',
                'voice_input_successful': 'आवाज़ इनपुट सफल!',
                'no_speech_try_again': 'कोई आवाज़ नहीं मिली। कृपया फिर कोशिश करें।',
                'voice_recognition_network_error': 'आवाज़ पहचान सेवा से कनेक्ट नहीं हो पाया। इंटरनेट जाँचें या स्क्रीन पर दिए विकल्प चुनें।',
                'ai_queries_title': 'प्रश्नों के लिए AI सहायक',
                'ai_queries_description': 'अपनी स्वास्थ्य समस्या बताएं। मैं आपकी स्थिति के अनुसार अधिकतम 6 लक्षित प्रश्न पूछूंगा - हृदय, पेट, सिर, सांस या अन्य चिंताएं।',
                'patient_questions': 'रोगी प्रश्न',
                'query_assistant_active': 'प्रश्न सहायक सक्रिय',
                'query_assistant_note': 'यह बातचीत क्लिनिकल मूल्यांकन से अलग है।',
                'type_your_question': 'अपना प्रश्न लिखें...',
                'heart_problems': 'हृदय समस्याएं',
                'stomach_issues': 'पेट की समस्या',
                'head_problems': 'सिर की समस्या',
                'breathing_issues': 'सांस की समस्या',
                'pain_injury': 'दर्द और चोट',
                'general_symptoms': 'सामान्य लक्षण',
                'assistant_disclaimer': 'यह सहायक सामान्य जानकारी देता है और डॉक्टर का विकल्प नहीं है। आपातकाल में स्थानीय आपातकालीन सेवाओं से संपर्क करें।',
                'clinical_assessment': 'क्लिनिकल मूल्यांकन',
                'clinical_document_subtitle': 'अपलोड किए गए दस्तावेज़ों की टाइमलाइन और सारांश',
                'uploaded_document_timeline': 'अपलोड दस्तावेज़ टाइमलाइन',
                'clinical_findings': 'क्लिनिकल निष्कर्ष',
                'medicines_with_date': 'तारीख सहित दवाएं',
                'summary': 'सारांश',
                'back_to_upload': 'अपलोड पर वापस जाएं',
                'no_uploaded_documents_found': 'कोई अपलोड दस्तावेज़ नहीं मिला',
                'please_upload_documents_first': 'कृपया पहले एक या अधिक चिकित्सा दस्तावेज़ अपलोड करें।'
                ,
                'enter_aadhar_number': 'अपना आधार नंबर दर्ज करें:',
                'back_to_selection': 'चयन पर वापस जाएं',
                'home': 'होम',
                'patient_found': 'रोगी मिला!',
                'name': 'नाम',
                'status': 'स्थिति',
                'in_doctor_queue': 'डॉक्टर कतार में',
                'redirecting_patient_services': 'रोगी सेवाओं पर भेजा जा रहा है...',
                'new_patient': 'नया रोगी',
                'proceeding_registration': 'पंजीकरण जारी है...'
                ,
                'step_2_of_10': 'चरण 2 में से 10',
                'registration_description': 'पंजीकरण पूरा करने के लिए कृपया अपनी जानकारी दें',
                'personal_information': 'व्यक्तिगत जानकारी',
                'basic_details_prompt': 'कृपया अपनी मूल जानकारी दें',
                'full_name': 'पूरा नाम',
                'enter_full_name': 'अपना पूरा नाम दर्ज करें',
                'government_id_name_help': 'अपना नाम सरकारी पहचान पत्र के अनुसार दर्ज करें',
                'phone_number': 'फोन नंबर',
                'phone_help_text': 'देश कोड के बिना 10 अंकों का मोबाइल नंबर',
                'enter_age': 'उम्र दर्ज करें',
                'patient_services_voice_welcome': 'वापसी पर स्वागत है, {name}। कृपया उपलब्ध सेवाओं में से चुनें। AI Assistant, Clinical Assessment, Documents, या Dashboard कहें।',
                'ai_assistant_selected_voice': 'AI स्वास्थ्य सहायक चुना गया। परामर्श शुरू हो रहा है।',
                'clinical_selected_voice': 'क्लिनिकल मूल्यांकन चुना गया। स्वास्थ्य मूल्यांकन शुरू हो रहा है।',
                'documents_selected_voice': 'चिकित्सा रिकॉर्ड चुने गए। दस्तावेज़ मैनेजर खुल रहा है।',
                'dashboard_selected_voice': 'रोगी डैशबोर्ड चुना गया। आपका चिकित्सा इतिहास खुल रहा है।',
                'logging_out_voice': 'लॉग आउट हो रहा है।',
                'patient_services_help_voice': 'उपलब्ध सेवाएं हैं AI Assistant, Clinical Assessment, Documents, या Dashboard। बाहर जाने के लिए logout भी कह सकते हैं।',
                'patient_services_repeat_voice': 'AI Assistant, Clinical Assessment, Documents, या Dashboard में से चुनें। अधिक जानकारी के लिए help कहें।',
                'patient_services_unknown_voice': 'मैं समझ नहीं पाया। कृपया AI Assistant, Clinical Assessment, Documents, Dashboard, या Help कहें।'
                ,
                'prescription_selected_voice': 'प्रिस्क्रिप्शन दस्तावेज़ प्रकार चुना गया',
                'lab_report_selected_voice': 'लैब रिपोर्ट दस्तावेज़ प्रकार चुना गया',
                'discharge_summary_selected_voice': 'डिस्चार्ज सारांश दस्तावेज़ प्रकार चुना गया',
                'starting_camera_voice': 'दस्तावेज़ कैप्चर के लिए कैमरा शुरू हो रहा है',
                'photo_captured_voice': 'फोटो ली गई',
                'start_camera_first_voice': 'कृपया पहले कैमरा शुरू करें',
                'camera_stopped_voice': 'कैमरा बंद हो गया',
                'skipping_documents_voice': 'दस्तावेज़ अपलोड छोड़ा जा रहा है',
                'document_unknown_voice': 'माफ़ करें, मैं समझ नहीं पाया। उपलब्ध आदेशों के लिए help कहें।'
            },
            ta: {
                'patient_services': 'நோயாளர் சேவைகள்',
                'logout': 'வெளியேறு',
                'welcome_back': 'மீண்டும் வரவேற்கிறோம்',
                'phone': 'தொலைபேசி',
                'age': 'வயது',
                'blood_group': 'இரத்த வகை',
                'choose_service_continue': 'உங்கள் சுகாதார பயணத்தை தொடர ஒரு சேவையைத் தேர்ந்தெடுக்கவும்',
                'available_services': 'கிடைக்கும் சேவைகள்',
                'select_service_today': 'இன்று தேவையான சேவையைத் தேர்ந்தெடுக்கவும்',
                'ai_health_assistant': 'AI சுகாதார உதவியாளர்',
                'ai_health_assistant_description': 'உங்கள் சுகாதார கேள்விகள் மற்றும் அறிகுறிகளுக்கு AI உதவியாளரிடமிருந்து உடனடி பதில்கள் பெறுங்கள்',
                'start_consultation': 'ஆலோசனையைத் தொடங்கவும்',
                'start_assessment': 'மதிப்பீட்டைத் தொடங்கவும்',
                'clinical_assessment_description': 'மருத்துவர் சந்திப்பிற்கு தயாராக முழுமையான சுகாதார மதிப்பீட்டை முடிக்கவும்',
                'medical_records': 'மருத்துவ பதிவுகள்',
                'medical_records_description': 'உங்கள் மருத்துவ ஆவணங்கள், மருந்துச் சீட்டுகள் மற்றும் பரிசோதனை அறிக்கைகளை பதிவேற்றி நிர்வகிக்கவும்',
                'upload_documents': 'ஆவணங்களை பதிவேற்றவும்',
                'patient_dashboard': 'நோயாளர் டாஷ்போர்டு',
                'patient_dashboard_description': 'உங்கள் முழு மருத்துவ வரலாறு, நேரங்கள் மற்றும் உடல்நல மாற்றங்களை காண்க',
                'view_dashboard': 'டாஷ்போர்டைக் காண்க',
                'doctor_remarks': 'மருத்துவர் குறிப்புகள்',
                'doctor_remarks_description': 'உங்கள் மருத்துவ ஆலோசனைகளில் இருந்து மருத்துவர் பதில்கள், குறிப்புகள் மற்றும் பரிந்துரைகளை காண்க',
                'view_remarks': 'குறிப்புகளைக் காண்க',
                'ayush_mode': 'ஆயுஷ் முறை',
                'ayush_mode_description': 'ஆயுர்வேதம், யோகா, யுனானி, சித்தா மற்றும் ஹோமியோபதி போன்ற பாரம்பரிய மருத்துவ முறைகளை அணுகவும்',
                'explore_ayush': 'ஆயுஷ் பார்க்கவும்',
                'most_popular': 'மிகவும் பிரபலமானது',
                'recommended': 'பரிந்துரைக்கப்படுகிறது',
                'professional': 'தொழில்முறை',
                'traditional': 'பாரம்பரியம்',
                'listening': 'கேட்கிறது...',
                'listening_speak_now': 'கேட்கிறது... இப்போது பேசுங்கள்',
                'voice_input_successful': 'குரல் உள்ளீடு வெற்றிகரமாக முடிந்தது!',
                'no_speech_try_again': 'பேச்சு கண்டறியப்படவில்லை. மீண்டும் முயற்சிக்கவும்.',
                'ai_queries_title': 'கேள்விகளுக்கான AI உதவியாளர்',
                'ai_queries_description': 'உங்கள் உடல்நலப் பிரச்சினையை விவரிக்கவும். இதயம், வயிறு, தலை, சுவாசம் அல்லது பிற கவலைகள் போன்ற உங்கள் நிலைக்கு ஏற்ப அதிகபட்சம் 6 கேள்விகளை கேட்பேன்.',
                'patient_questions': 'நோயாளர் கேள்விகள்',
                'query_assistant_active': 'கேள்வி உதவியாளர் செயலில் உள்ளது',
                'query_assistant_note': 'இந்த உரையாடல் மருத்துவ மதிப்பீட்டிலிருந்து தனியானது.',
                'type_your_question': 'உங்கள் கேள்வியைத் தட்டச்சு செய்யுங்கள்...',
                'heart_problems': 'இதய பிரச்சினைகள்',
                'stomach_issues': 'வயிற்று பிரச்சினைகள்',
                'head_problems': 'தலை பிரச்சினைகள்',
                'breathing_issues': 'சுவாச பிரச்சினைகள்',
                'pain_injury': 'வலி மற்றும் காயம்',
                'general_symptoms': 'பொது அறிகுறிகள்',
                'assistant_disclaimer': 'இந்த உதவியாளர் பொதுவான தகவலை வழங்குகிறது; மருத்துவருக்கு மாற்றாகாது. அவசரநிலையில் உள்ளூர் அவசர சேவையை தொடர்பு கொள்ளுங்கள்.',
                'clinical_assessment': 'மருத்துவ மதிப்பீடு',
                'clinical_document_subtitle': 'பதிவேற்றிய ஆவணங்களின் காலவரிசை மற்றும் சுருக்கம்',
                'uploaded_document_timeline': 'பதிவேற்றிய ஆவண காலவரிசை',
                'clinical_findings': 'மருத்துவ கண்டறிதல்கள்',
                'medicines_with_date': 'தேதியுடன் மருந்துகள்',
                'summary': 'சுருக்கம்',
                'back_to_upload': 'பதிவேற்றத்துக்கு திரும்பு',
                'no_uploaded_documents_found': 'பதிவேற்றிய ஆவணங்கள் இல்லை',
                'please_upload_documents_first': 'முதலில் ஒரு அல்லது அதற்கு மேற்பட்ட மருத்துவ ஆவணங்களை பதிவேற்றவும்.'
                ,
                'enter_aadhar_number': 'உங்கள் ஆதார் எண்ணை உள்ளிடவும்:',
                'back_to_selection': 'தேர்வுக்கு திரும்பு',
                'home': 'முகப்பு',
                'patient_found': 'நோயாளர் கண்டறியப்பட்டார்!',
                'name': 'பெயர்',
                'status': 'நிலை',
                'in_doctor_queue': 'மருத்துவர் வரிசையில்',
                'redirecting_patient_services': 'நோயாளர் சேவைகளுக்கு செல்கிறது...',
                'new_patient': 'புதிய நோயாளர்',
                'proceeding_registration': 'பதிவு தொடர்கிறது...'
                ,
                'step_2_of_10': 'படி 2 / 10',
                'registration_description': 'பதிவை முடிக்க உங்கள் தகவலை வழங்கவும்',
                'personal_information': 'தனிப்பட்ட தகவல்',
                'basic_details_prompt': 'உங்கள் அடிப்படை விவரங்களை வழங்கவும்',
                'full_name': 'முழு பெயர்',
                'enter_full_name': 'உங்கள் முழு பெயரை உள்ளிடவும்',
                'government_id_name_help': 'உங்கள் அரசு அடையாள அட்டையில் உள்ளபடி பெயரை உள்ளிடவும்',
                'phone_number': 'தொலைபேசி எண்',
                'phone_help_text': 'நாட்டு குறியீடு இல்லாத 10 இலக்க மொபைல் எண்',
                'enter_age': 'வயதை உள்ளிடவும்',
                'patient_services_voice_welcome': 'மீண்டும் வரவேற்கிறோம், {name}. கிடைக்கும் சேவைகளில் ஒன்றைத் தேர்ந்தெடுக்கவும். AI Assistant, Clinical Assessment, Documents, அல்லது Dashboard என்று சொல்லுங்கள்.',
                'ai_assistant_selected_voice': 'AI சுகாதார உதவியாளர் தேர்ந்தெடுக்கப்பட்டது. ஆலோசனை தொடங்குகிறது.',
                'clinical_selected_voice': 'மருத்துவ மதிப்பீடு தேர்ந்தெடுக்கப்பட்டது. சுகாதார மதிப்பீடு தொடங்குகிறது.',
                'documents_selected_voice': 'மருத்துவ பதிவுகள் தேர்ந்தெடுக்கப்பட்டது. ஆவண மேலாளர் திறக்கப்படுகிறது.',
                'dashboard_selected_voice': 'நோயாளர் டாஷ்போர்டு தேர்ந்தெடுக்கப்பட்டது. உங்கள் மருத்துவ வரலாறு திறக்கப்படுகிறது.',
                'logging_out_voice': 'வெளியேறுகிறது.',
                'patient_services_help_voice': 'கிடைக்கும் சேவைகள்: AI Assistant, Clinical Assessment, Documents, அல்லது Dashboard. வெளியேற logout என்றும் சொல்லலாம்.',
                'patient_services_repeat_voice': 'AI Assistant, Clinical Assessment, Documents, அல்லது Dashboard இல் ஒன்றைத் தேர்ந்தெடுக்கவும். மேலும் அறிய help என்று சொல்லுங்கள்.',
                'patient_services_unknown_voice': 'எனக்கு புரியவில்லை. AI Assistant, Clinical Assessment, Documents, Dashboard, அல்லது Help என்று சொல்லுங்கள்.'
                ,
                'prescription_selected_voice': 'மருந்துச் சீட்டு ஆவண வகை தேர்ந்தெடுக்கப்பட்டது',
                'lab_report_selected_voice': 'ஆய்வக அறிக்கை ஆவண வகை தேர்ந்தெடுக்கப்பட்டது',
                'discharge_summary_selected_voice': 'விடுவிப்பு சுருக்க ஆவண வகை தேர்ந்தெடுக்கப்பட்டது',
                'starting_camera_voice': 'ஆவணத்தை படம் எடுக்க கேமரா தொடங்குகிறது',
                'photo_captured_voice': 'புகைப்படம் எடுக்கப்பட்டது',
                'start_camera_first_voice': 'முதலில் கேமராவை தொடங்கவும்',
                'camera_stopped_voice': 'கேமரா நிறுத்தப்பட்டது',
                'skipping_documents_voice': 'ஆவண பதிவேற்றம் தவிர்க்கப்படுகிறது',
                'document_unknown_voice': 'மன்னிக்கவும், புரியவில்லை. கிடைக்கும் கட்டளைகளுக்கு help என்று சொல்லுங்கள்.'
            },
            te: {
                'patient_services': 'రోగి సేవలు',
                'logout': 'లాగ్ అవుట్',
                'welcome_back': 'తిరిగి స్వాగతం',
                'phone': 'ఫోన్',
                'age': 'వయస్సు',
                'blood_group': 'బ్లడ్ గ్రూప్',
                'choose_service_continue': 'మీ ఆరోగ్య ప్రయాణాన్ని కొనసాగించడానికి సేవను ఎంచుకోండి',
                'available_services': 'అందుబాటులో ఉన్న సేవలు',
                'select_service_today': 'ఈరోజు మీకు అవసరమైన సేవను ఎంచుకోండి',
                'ai_health_assistant': 'AI ఆరోగ్య సహాయకుడు',
                'ai_health_assistant_description': 'మీ ఆరోగ్య ప్రశ్నలు మరియు లక్షణాలకు మా AI సహాయకుడి నుండి వెంటనే సమాధానాలు పొందండి',
                'start_consultation': 'సలహా ప్రారంభించండి',
                'start_assessment': 'మూల్యాంకనం ప్రారంభించండి',
                'clinical_assessment_description': 'డాక్టర్ సందర్శనకు సిద్ధం కావడానికి పూర్తి ఆరోగ్య మూల్యాంకనం పూర్తి చేయండి',
                'medical_records': 'వైద్య రికార్డులు',
                'medical_records_description': 'మీ వైద్య పత్రాలు, ప్రిస్క్రిప్షన్లు మరియు పరీక్ష రిపోర్టులను అప్లోడ్ చేసి నిర్వహించండి',
                'upload_documents': 'పత్రాలను అప్లోడ్ చేయండి',
                'patient_dashboard': 'రోగి డాష్‌బోర్డ్',
                'patient_dashboard_description': 'మీ పూర్తి వైద్య చరిత్ర, అపాయింట్‌మెంట్లు మరియు ఆరోగ్య ధోరణులను చూడండి',
                'view_dashboard': 'డాష్‌బోర్డ్ చూడండి',
                'doctor_remarks': 'డాక్టర్ వ్యాఖ్యలు',
                'doctor_remarks_description': 'మీ వైద్య సలహాల నుండి డాక్టర్ స్పందనలు, వ్యాఖ్యలు మరియు సిఫార్సులను చూడండి',
                'view_remarks': 'వ్యాఖ్యలు చూడండి',
                'ayush_mode': 'ఆయుష్ మోడ్',
                'ayush_mode_description': 'ఆయుర్వేదం, యోగా, యునాని, సిద్ధ, హోమియోపతి వంటి సంప్రదాయ వైద్య విధానాలను పొందండి',
                'explore_ayush': 'ఆయుష్ చూడండి',
                'most_popular': 'అత్యంత ప్రజాదరణ',
                'recommended': 'సిఫార్సు చేయబడింది',
                'professional': 'ప్రొఫెషనల్',
                'traditional': 'సంప్రదాయ',
                'listening': 'వింటోంది...',
                'listening_speak_now': 'వింటోంది... ఇప్పుడు మాట్లాడండి',
                'voice_input_successful': 'వాయిస్ ఇన్‌పుట్ విజయవంతం!',
                'no_speech_try_again': 'మాట వినిపించలేదు. మళ్లీ ప్రయత్నించండి.',
                'ai_queries_title': 'ప్రశ్నల కోసం AI సహాయకుడు',
                'ai_queries_description': 'మీ ఆరోగ్య సమస్యను వివరించండి. మీ పరిస్థితిని బట్టి గుండె, కడుపు, తల, శ్వాస లేదా ఇతర సమస్యలపై గరిష్టంగా 6 ప్రశ్నలు అడుగుతాను.',
                'patient_questions': 'రోగి ప్రశ్నలు',
                'query_assistant_active': 'ప్రశ్న సహాయకుడు సక్రియం',
                'query_assistant_note': 'ఈ సంభాషణ క్లినికల్ మూల్యాంకనం నుండి వేరు.',
                'type_your_question': 'మీ ప్రశ్నను టైప్ చేయండి...',
                'heart_problems': 'గుండె సమస్యలు',
                'stomach_issues': 'కడుపు సమస్యలు',
                'head_problems': 'తల సమస్యలు',
                'breathing_issues': 'శ్వాస సమస్యలు',
                'pain_injury': 'నొప్పి మరియు గాయం',
                'general_symptoms': 'సాధారణ లక్షణాలు',
                'assistant_disclaimer': 'ఈ సహాయకుడు సాధారణ సమాచారాన్ని మాత్రమే అందిస్తుంది; వైద్యుడికి ప్రత్యామ్నాయం కాదు. అత్యవసర పరిస్థితుల్లో స్థానిక అత్యవసర సేవలను సంప్రదించండి.',
                'clinical_assessment': 'క్లినికల్ మూల్యాంకనం',
                'clinical_document_subtitle': 'అప్లోడ్ చేసిన పత్రాల టైమ్‌లైన్ మరియు సారాంశం',
                'uploaded_document_timeline': 'అప్లోడ్ చేసిన పత్రాల టైమ్‌లైన్',
                'clinical_findings': 'క్లినికల్ ఫైండింగ్స్',
                'medicines_with_date': 'తేదీతో మందులు',
                'summary': 'సారాంశం',
                'back_to_upload': 'అప్లోడ్‌కు తిరిగి వెళ్లండి',
                'no_uploaded_documents_found': 'అప్లోడ్ చేసిన పత్రాలు కనబడలేదు',
                'please_upload_documents_first': 'దయచేసి ముందుగా ఒకటి లేదా ఎక్కువ వైద్య పత్రాలను అప్లోడ్ చేయండి.'
                ,
                'enter_aadhar_number': 'మీ ఆధార్ నంబర్ నమోదు చేయండి:',
                'back_to_selection': 'ఎంపికకు తిరిగి వెళ్లండి',
                'home': 'హోమ్',
                'patient_found': 'రోగి కనుగొనబడ్డారు!',
                'name': 'పేరు',
                'status': 'స్థితి',
                'in_doctor_queue': 'డాక్టర్ క్యూలో',
                'redirecting_patient_services': 'రోగి సేవలకు మళ్లిస్తోంది...',
                'new_patient': 'కొత్త రోగి',
                'proceeding_registration': 'నమోదుకు కొనసాగుతోంది...'
                ,
                'step_2_of_10': 'దశ 2 / 10',
                'registration_description': 'నమోదును పూర్తి చేయడానికి మీ సమాచారాన్ని ఇవ్వండి',
                'personal_information': 'వ్యక్తిగత సమాచారం',
                'basic_details_prompt': 'దయచేసి మీ ప్రాథమిక వివరాలను ఇవ్వండి',
                'full_name': 'పూర్తి పేరు',
                'enter_full_name': 'మీ పూర్తి పేరు నమోదు చేయండి',
                'government_id_name_help': 'మీ ప్రభుత్వ గుర్తింపు కార్డులో ఉన్నట్లుగా పేరు నమోదు చేయండి',
                'phone_number': 'ఫోన్ నంబర్',
                'phone_help_text': 'దేశ కోడ్ లేకుండా 10 అంకెల మొబైల్ నంబర్',
                'enter_age': 'వయస్సు నమోదు చేయండి',
                'patient_services_voice_welcome': 'తిరిగి స్వాగతం, {name}. అందుబాటులో ఉన్న సేవలలో ఒకటి ఎంచుకోండి. AI Assistant, Clinical Assessment, Documents, లేదా Dashboard అని చెప్పండి.',
                'ai_assistant_selected_voice': 'AI ఆరోగ్య సహాయకుడు ఎంచుకున్నారు. సలహా ప్రారంభమవుతోంది.',
                'clinical_selected_voice': 'క్లినికల్ మూల్యాంకనం ఎంచుకున్నారు. ఆరోగ్య మూల్యాంకనం ప్రారంభమవుతోంది.',
                'documents_selected_voice': 'వైద్య రికార్డులు ఎంచుకున్నారు. పత్రాల మేనేజర్ తెరుచుకుంటోంది.',
                'dashboard_selected_voice': 'రోగి డాష్‌బోర్డ్ ఎంచుకున్నారు. మీ వైద్య చరిత్ర తెరుచుకుంటోంది.',
                'logging_out_voice': 'లాగ్ అవుట్ అవుతోంది.',
                'patient_services_help_voice': 'అందుబాటులో ఉన్న సేవలు: AI Assistant, Clinical Assessment, Documents, లేదా Dashboard. బయటకు వెళ్లడానికి logout కూడా చెప్పవచ్చు.',
                'patient_services_repeat_voice': 'AI Assistant, Clinical Assessment, Documents, లేదా Dashboard లో ఒకటి ఎంచుకోండి. మరింత సమాచారం కోసం help అని చెప్పండి.',
                'patient_services_unknown_voice': 'నాకు అర్థం కాలేదు. దయచేసి AI Assistant, Clinical Assessment, Documents, Dashboard, లేదా Help అని చెప్పండి.'
                ,
                'prescription_selected_voice': 'ప్రిస్క్రిప్షన్ పత్రం రకం ఎంచుకున్నారు',
                'lab_report_selected_voice': 'ల్యాబ్ రిపోర్ట్ పత్రం రకం ఎంచుకున్నారు',
                'discharge_summary_selected_voice': 'డిశ్చార్జ్ సారాంశం పత్రం రకం ఎంచుకున్నారు',
                'starting_camera_voice': 'పత్రం క్యాప్చర్ కోసం కెమెరా ప్రారంభమవుతోంది',
                'photo_captured_voice': 'ఫోటో తీసారు',
                'start_camera_first_voice': 'దయచేసి ముందుగా కెమెరాను ప్రారంభించండి',
                'camera_stopped_voice': 'కెమెరా ఆపబడింది',
                'skipping_documents_voice': 'పత్రాల అప్లోడ్ దాటవేయబడుతోంది',
                'document_unknown_voice': 'క్షమించండి, నాకు అర్థం కాలేదు. అందుబాటులో ఉన్న కమాండ్ల కోసం help అని చెప్పండి.'
            }
        };

        Object.entries(common).forEach(([language, translations]) => {
            this.translations[language] = {
                ...(this.translations[language] || {}),
                ...translations
            };
        });

        const selectionCommon = {
            en: {
                'digital_health_services': 'Digital Health Services',
                'step_progress': 'Step 1 of 10',
                'page_title': 'Select User Type',
                'page_description': 'Choose your role to access the appropriate services and features',
                'doctor_registration': 'Doctor Registration',
                'family_title': 'Family Member',
                'continue_patient': 'Continue',
                'continue_doctor': 'Continue',
                'continue_family': 'Enter as Family',
                'patient_card_description': 'Register for consultation, upload medical documents, and complete your health assessment',
                'doctor_card_description': 'Access patient records, review clinical summaries, and manage consultations',
                'family_card_description': 'Register on behalf of a family member, manage appointments, and access their health records',
                'quick_registration_process': 'Quick registration process',
                'voice_guided_assistance': 'Voice-guided assistance',
                'document_upload_support': 'Document upload support',
                'multi_language_support': 'Multi-language support',
                'ai_health_assessment': 'AI health assessment',
                'secure_authentication': 'Secure authentication',
                'patient_dashboard_access': 'Patient dashboard access',
                'clinical_summary_review': 'Clinical summary review',
                'red_flag_notifications': 'Red flag notifications',
                'treatment_planning_tools': 'Treatment planning tools',
                'family_registration_process': 'Family registration process',
                'multiple_patient_management': 'Multiple patient management',
                'appointment_booking': 'Appointment booking',
                'health_record_access': 'Health record access',
                'emergency_contact_setup': 'Emergency contact setup',
                'family_care': 'Family Care',
                'voice_commands': 'Voice Commands:',
                'selection_voice_commands_help': 'Say "Patient", "Family Member", or "Doctor" to make your selection',
                'how_to_use_medikiosk': 'How to Use Medikiosk',
                'redirecting': 'Redirecting...',
                'selection_voice_welcome': 'Select a user type. Say Patient, Doctor, or Family Member.',
                'repeat_voice_instructions': 'Hear voice instructions again',
                'patient_selected_voice': 'Patient selected. Taking you to personal information.',
                'doctor_selected_voice': 'Healthcare provider selected. Taking you to doctor login.',
                'family_selected_voice': 'Family member selected. Opening registration form.',
                'opening_help_voice': 'Opening help information.',
                'home_selected_voice': 'Taking you back to the home page.',
                'selection_repeat_voice': 'Please choose your role. Say Patient, Doctor, or Family Member.',
                'selection_unknown_voice': 'Sorry, I did not understand. Please say Patient, Doctor, Family Member, or Help.',
                'patient_option_voice': 'Patient registration option',
                'doctor_option_voice': 'Healthcare provider login option',
                'family_option_voice': 'Family member registration option',
                'registration_help_voice_input': 'Voice Input',
                'registration_help_voice_intro': 'Click the microphone button next to any field to use voice input:',
                'registration_help_speak_clearly': 'Speak clearly and naturally',
                'registration_help_pause': 'Pause briefly before speaking',
                'registration_help_clear': 'Say "clear" to clear the current field',
                'registration_help_next': 'Say "next" to move to the next field',
                'registration_help_next_section': 'Say "next section" to continue',
                'registration_help_previous_section': 'Say "previous section" to go back',
                'registration_help_help': 'Say "help" for assistance',
                'registration_help_repeat': 'Say "repeat" to hear instructions again',
                'registration_help_language': 'Language Support',
                'registration_help_language_intro': 'Voice recognition follows the language selected above:',
                'registration_help_english': 'English: My name is...',
                'registration_help_hindi': 'Hindi: मेरा नाम...',
                'registration_help_bengali': 'Bengali: আমার নাম...',
                'processing_registration': 'Processing registration...',
                'registration_services_title': 'Choose a Patient Service',
                'registration_services_description': 'Your personal information has been saved. Choose how you would like to continue.',
                'registration_maintain_report': 'Maintain Medical Report',
                'registration_maintain_report_description': 'Continue registration, upload documents, and prepare your report for the doctor.',
                'registration_maintain_report_action': 'Maintain report',
                'registration_ai_title': 'AI Assistant for Queries',
                'registration_ai_description': 'Ask questions about your symptoms and health concerns.',
                'registration_ai_action': 'Ask the AI assistant',
                'registration_security_title': 'Security Setup',
                'registration_security_description': 'Create a secure password for your account',
                'password': 'Password',
                'enter_secure_password': 'Enter a secure password',
                'password_help': 'Password must be at least 8 characters long',
                'confirm_password': 'Confirm Password',
                'reenter_password': 'Re-enter your password',
                'password_strength': 'Password strength:',
                'weak': 'Weak',
                'fair': 'Fair',
                'good': 'Good',
                'strong': 'Strong',
                'show_hide_password': 'Show/Hide Password',
                'show_password': 'Show Password',
                'hide_password': 'Hide Password',
                'voice_guidance_enable': 'Enable Voice Guidance',
                'voice_guidance_disable': 'Disable Voice Guidance',
                'registration_welcome_voice': "Welcome to patient registration. I'll guide you through the process step by step. Let's start with your personal information. You can use voice input for any field by clicking its microphone button.",
                'registration_personal_saved_voice': 'Your personal information is saved. Choose whether to maintain your medical report or ask the AI assistant a question.',
                'registration_previous_section_voice': 'Going back to the previous section.',
                'registration_password_setup_voice': "Let's set up your password so you can maintain your medical report.",
                'registration_required_fields_voice': 'Please fill in all required fields correctly before continuing.',
                'registration_next_field_voice': 'Next field: {label}',
                'registration_section_voice': 'Current section: {section}. Please fill in the required information.',
                'registration_completed_voice': 'Registration completed successfully. Taking you to the next step.',
                'registration_back_confirmation': 'Are you sure you want to go back? Your progress will be saved.',
                'registration_aadhar_verified_voice': 'Your Aadhar number has been verified. Please complete the remaining information.'
            },
            hi: {
                'digital_health_services': 'डिजिटल स्वास्थ्य सेवाएं',
                'step_progress': 'चरण 1 में से 10',
                'page_title': 'उपयोगकर्ता प्रकार चुनें',
                'page_description': 'उचित सेवाओं और सुविधाओं तक पहुंचने के लिए अपनी भूमिका चुनें',
                'doctor_registration': 'डॉक्टर पंजीकरण',
                'family_title': 'परिवार सदस्य',
                'continue_patient': 'जारी रखें',
                'continue_doctor': 'जारी रखें',
                'continue_family': 'परिवार के रूप में प्रवेश करें',
                'patient_card_description': 'परामर्श के लिए पंजीकरण करें, चिकित्सा दस्तावेज़ अपलोड करें और अपना स्वास्थ्य मूल्यांकन पूरा करें',
                'doctor_card_description': 'रोगी रिकॉर्ड देखें, क्लिनिकल सारांश की समीक्षा करें और परामर्श प्रबंधित करें',
                'family_card_description': 'परिवार सदस्य की ओर से पंजीकरण करें, अपॉइंटमेंट प्रबंधित करें और उनके स्वास्थ्य रिकॉर्ड देखें',
                'quick_registration_process': 'त्वरित पंजीकरण प्रक्रिया',
                'voice_guided_assistance': 'आवाज़ मार्गदर्शित सहायता',
                'document_upload_support': 'दस्तावेज़ अपलोड सहायता',
                'multi_language_support': 'बहुभाषी सहायता',
                'ai_health_assessment': 'AI स्वास्थ्य मूल्यांकन',
                'secure_authentication': 'सुरक्षित प्रमाणीकरण',
                'patient_dashboard_access': 'रोगी डैशबोर्ड पहुंच',
                'clinical_summary_review': 'क्लिनिकल सारांश समीक्षा',
                'red_flag_notifications': 'रेड फ्लैग सूचनाएं',
                'treatment_planning_tools': 'उपचार योजना उपकरण',
                'family_registration_process': 'परिवार पंजीकरण प्रक्रिया',
                'multiple_patient_management': 'कई रोगियों का प्रबंधन',
                'appointment_booking': 'अपॉइंटमेंट बुकिंग',
                'health_record_access': 'स्वास्थ्य रिकॉर्ड पहुंच',
                'emergency_contact_setup': 'आपातकालीन संपर्क सेटअप',
                'family_care': 'परिवार देखभाल',
                'voice_commands': 'आवाज़ आदेश:',
                'selection_voice_commands_help': 'चयन करने के लिए "रोगी", "परिवार सदस्य", या "डॉक्टर" कहें',
                'how_to_use_medikiosk': 'मेडिकिऑस्क का उपयोग कैसे करें',
                'redirecting': 'रीडायरेक्ट हो रहा है...',
                'selection_voice_welcome': 'उपयोगकर्ता का प्रकार चुनें। रोगी, डॉक्टर या परिवार के सदस्य कहें।',
                'repeat_voice_instructions': 'आवाज़ में निर्देश फिर से सुनें',
                'patient_selected_voice': 'रोगी चुना गया। आपको व्यक्तिगत जानकारी पर ले जाया जा रहा है।',
                'doctor_selected_voice': 'स्वास्थ्य प्रदाता चुना गया। आपको डॉक्टर लॉगिन पर ले जाया जा रहा है।',
                'family_selected_voice': 'परिवार सदस्य चुना गया। पंजीकरण फॉर्म खुल रहा है।',
                'opening_help_voice': 'सहायता जानकारी खुल रही है।',
                'home_selected_voice': 'आपको होम पेज पर वापस ले जाया जा रहा है।',
                'selection_repeat_voice': 'कृपया अपनी भूमिका चुनें। रोगी, डॉक्टर, या परिवार सदस्य कहें।',
                'selection_unknown_voice': 'माफ़ करें, मैं समझ नहीं पाया। कृपया रोगी, डॉक्टर, परिवार सदस्य, या सहायता कहें।',
                'patient_option_voice': 'रोगी पंजीकरण विकल्प',
                'doctor_option_voice': 'स्वास्थ्य प्रदाता लॉगिन विकल्प',
                'family_option_voice': 'परिवार सदस्य पंजीकरण विकल्प',
                'registration_help_voice_input': 'आवाज़ इनपुट',
                'registration_help_voice_intro': 'आवाज़ इनपुट के लिए किसी भी फ़ील्ड के पास माइक्रोफ़ोन बटन दबाएँ:',
                'registration_help_speak_clearly': 'स्पष्ट और स्वाभाविक रूप से बोलें',
                'registration_help_pause': 'बोलने से पहले थोड़ी देर रुकें',
                'registration_help_clear': 'मौजूदा फ़ील्ड साफ़ करने के लिए "साफ़ करें" कहें',
                'registration_help_next': 'अगली फ़ील्ड पर जाने के लिए "आगे" कहें',
                'registration_help_next_section': 'जारी रखने के लिए "अगला अनुभाग" कहें',
                'registration_help_previous_section': 'वापस जाने के लिए "पिछला अनुभाग" कहें',
                'registration_help_help': 'सहायता के लिए "मदद" कहें',
                'registration_help_repeat': 'निर्देश फिर सुनने के लिए "दोहराएँ" कहें',
                'registration_help_language': 'भाषा सहायता',
                'registration_help_language_intro': 'वॉइस पहचान ऊपर चुनी गई भाषा का उपयोग करती है:',
                'registration_help_english': 'अंग्रेज़ी: My name is...',
                'registration_help_hindi': 'हिंदी: मेरा नाम...',
                'registration_help_bengali': 'बंगाली: আমার নাম...',
                'processing_registration': 'पंजीकरण संसाधित हो रहा है...',
                'registration_services_title': 'रोगी सेवा चुनें',
                'registration_services_description': 'आपकी व्यक्तिगत जानकारी सहेज ली गई है। चुनें कि आप आगे कैसे बढ़ना चाहते हैं।',
                'registration_maintain_report': 'चिकित्सा रिपोर्ट बनाए रखें',
                'registration_maintain_report_description': 'पंजीकरण जारी रखें, दस्तावेज़ अपलोड करें और डॉक्टर के लिए रिपोर्ट तैयार करें।',
                'registration_maintain_report_action': 'रिपोर्ट बनाए रखें',
                'registration_ai_title': 'प्रश्नों के लिए AI सहायक',
                'registration_ai_description': 'अपने लक्षणों और स्वास्थ्य संबंधी चिंताओं के बारे में प्रश्न पूछें।',
                'registration_ai_action': 'AI सहायक से पूछें',
                'registration_security_title': 'सुरक्षा सेटअप',
                'registration_security_description': 'अपने खाते के लिए सुरक्षित पासवर्ड बनाएं।',
                'password': 'पासवर्ड',
                'enter_secure_password': 'सुरक्षित पासवर्ड दर्ज करें',
                'password_help': 'पासवर्ड कम से कम 8 अक्षरों का होना चाहिए',
                'confirm_password': 'पासवर्ड की पुष्टि करें',
                'reenter_password': 'अपना पासवर्ड फिर दर्ज करें',
                'password_strength': 'पासवर्ड की मजबूती:',
                'weak': 'कमज़ोर',
                'fair': 'ठीक-ठाक',
                'good': 'अच्छा',
                'strong': 'मज़बूत',
                'show_hide_password': 'पासवर्ड दिखाएँ/छिपाएँ',
                'show_password': 'पासवर्ड दिखाएँ',
                'hide_password': 'पासवर्ड छिपाएँ',
                'voice_guidance_enable': 'आवाज़ मार्गदर्शन चालू करें',
                'voice_guidance_disable': 'आवाज़ मार्गदर्शन बंद करें',
                'registration_welcome_voice': 'रोगी पंजीकरण में आपका स्वागत है। मैं चरण-दर-चरण आपका मार्गदर्शन करूँगा। पहले अपनी व्यक्तिगत जानकारी भरें। किसी भी फ़ील्ड के माइक्रोफ़ोन बटन से आवाज़ द्वारा जानकारी दे सकते हैं।',
                'registration_personal_saved_voice': 'आपकी व्यक्तिगत जानकारी सहेज ली गई है। चिकित्सा रिपोर्ट बनाए रखने या AI सहायक से प्रश्न पूछने का विकल्प चुनें।',
                'registration_previous_section_voice': 'पिछले अनुभाग पर वापस जा रहे हैं।',
                'registration_password_setup_voice': 'चिकित्सा रिपोर्ट बनाए रखने के लिए अपना पासवर्ड सेट करें।',
                'registration_required_fields_voice': 'आगे बढ़ने से पहले सभी आवश्यक जानकारी सही ढंग से भरें।',
                'registration_next_field_voice': 'अगला फ़ील्ड: {label}',
                'registration_section_voice': 'वर्तमान अनुभाग: {section}। आवश्यक जानकारी भरें।',
                'registration_completed_voice': 'पंजीकरण सफलतापूर्वक पूरा हुआ। अगले चरण पर ले जाया जा रहा है।',
                'registration_back_confirmation': 'क्या आप वापस जाना चाहते हैं? आपकी प्रगति सहेजी जाएगी।',
                'registration_aadhar_verified_voice': 'आपका आधार नंबर सत्यापित हो गया है। कृपया बाकी जानकारी भरें।'
            },
            bn: {
                'digital_health_services': 'ডিজিটাল স্বাস্থ্য সেবা',
                'step_progress': 'ধাপ ১ / ১০',
                'page_title': 'ব্যবহারকারীর ধরন নির্বাচন করুন',
                'page_description': 'সঠিক সেবা ও সুবিধা পেতে আপনার ভূমিকা নির্বাচন করুন',
                'home': 'হোম',
                'patient_title': 'রোগী নিবন্ধন',
                'doctor_title': 'ডাক্তার নিবন্ধন',
                'help_button': 'সহায়তা প্রয়োজন?',
                'ai_health_assessment': 'AI স্বাস্থ্য মূল্যায়ন',
                'doctor_registration': 'ডাক্তার নিবন্ধন',
                'family_title': 'পরিবারের সদস্য',
                'continue_patient': 'চালিয়ে যান',
                'continue_doctor': 'চালিয়ে যান',
                'continue_family': 'পরিবার হিসেবে প্রবেশ করুন',
                'patient_card_description': 'পরামর্শের জন্য নিবন্ধন করুন, চিকিৎসা নথি আপলোড করুন এবং স্বাস্থ্য মূল্যায়ন সম্পূর্ণ করুন',
                'doctor_card_description': 'রোগীর রেকর্ড দেখুন, ক্লিনিক্যাল সারাংশ পর্যালোচনা করুন এবং পরামর্শ পরিচালনা করুন',
                'family_card_description': 'পরিবারের সদস্যের পক্ষ থেকে নিবন্ধন করুন, অ্যাপয়েন্টমেন্ট পরিচালনা করুন এবং স্বাস্থ্য রেকর্ড দেখুন',
                'quick_registration_process': 'দ্রুত নিবন্ধন প্রক্রিয়া',
                'voice_guided_assistance': 'ভয়েস নির্দেশিত সহায়তা',
                'document_upload_support': 'নথি আপলোড সহায়তা',
                'multi_language_support': 'বহুভাষা সহায়তা',
                'ai_health_assessment': 'AI স্বাস্থ্য মূল্যায়ন',
                'secure_authentication': 'নিরাপদ প্রমাণীকরণ',
                'patient_dashboard_access': 'রোগী ড্যাশবোর্ড অ্যাক্সেস',
                'clinical_summary_review': 'ক্লিনিক্যাল সারাংশ পর্যালোচনা',
                'red_flag_notifications': 'রেড ফ্ল্যাগ বিজ্ঞপ্তি',
                'treatment_planning_tools': 'চিকিৎসা পরিকল্পনা সরঞ্জাম',
                'family_registration_process': 'পরিবার নিবন্ধন প্রক্রিয়া',
                'multiple_patient_management': 'একাধিক রোগী পরিচালনা',
                'appointment_booking': 'অ্যাপয়েন্টমেন্ট বুকিং',
                'health_record_access': 'স্বাস্থ্য রেকর্ড অ্যাক্সেস',
                'emergency_contact_setup': 'জরুরি যোগাযোগ সেটআপ',
                'family_care': 'পরিবার যত্ন',
                'selection_help_patients': 'রোগীদের জন্য',
                'selection_help_patient_intro': 'চিকিৎসা পরামর্শ বা চিকিৎসার জন্য এলে:',
                'selection_help_patient_1': 'রোগী নিবন্ধন নির্বাচন করুন',
                'selection_help_patient_2': 'নিবন্ধন প্রক্রিয়া সম্পূর্ণ করুন',
                'selection_help_patient_3': 'আগের চিকিৎসা সংক্রান্ত নথি আপলোড করুন',
                'selection_help_patient_4': 'স্বাস্থ্য মূল্যায়ন সম্পূর্ণ করুন',
                'selection_help_providers': 'স্বাস্থ্যসেবা প্রদানকারীদের জন্য',
                'selection_help_provider_intro': 'আপনি ডাক্তার, নার্স বা চিকিৎসাকর্মী হলে:',
                'selection_help_provider_1': 'স্বাস্থ্যসেবা প্রদানকারী নির্বাচন করুন',
                'selection_help_provider_2': 'পেশাগত পরিচয়পত্র দিয়ে লগ ইন করুন',
                'selection_help_provider_3': 'রোগীর রেকর্ড ও ক্লিনিক্যাল সারাংশ দেখুন',
                'selection_help_provider_4': 'চিকিৎসা পরিকল্পনা পর্যালোচনা ও অনুমোদন করুন',
                'selection_help_family': 'পরিবারের সদস্যদের জন্য',
                'selection_help_family_intro': 'পরিবারের কারও হয়ে নিবন্ধন করলে:',
                'selection_help_family_1': 'পরিবারের সদস্য নির্বাচন করুন',
                'selection_help_family_2': 'আপনার তথ্য ও আধার নম্বর দিন',
                'selection_help_family_3': 'রোগীর আধার নম্বর লিখুন',
                'selection_help_family_4': 'রোগীর সঙ্গে আপনার সম্পর্ক নির্বাচন করুন',
                'selection_help_family_5': 'রোগীর নিবন্ধন সম্পূর্ণ করুন',
                'selection_help_voice': 'ভয়েস সহায়তা',
                'selection_help_voice_intro': 'পাতায় চলাচল করতে ভয়েস কমান্ড ব্যবহার করুন:',
                'selection_help_voice_patient': 'রোগী নির্বাচন করতে "রোগী" বলুন',
                'selection_help_voice_doctor': 'ডাক্তার নির্বাচন করতে "ডাক্তার" বলুন',
                'selection_help_voice_family': 'পরিবার নির্বাচন করতে "পরিবার" বলুন',
                'selection_help_voice_help': 'যেকোনো সময় সহায়তার জন্য "সহায়তা" বলুন',
                'selection_help_voice_toggle': 'ভয়েস নির্দেশনা চালু বা বন্ধ করতে মাইক্রোফোন বোতাম ব্যবহার করুন',
                'voice_commands': 'ভয়েস কমান্ড:',
                'selection_voice_commands_help': 'নির্বাচনের জন্য "রোগী", "পরিবারের সদস্য", বা "ডাক্তার" বলুন',
                'how_to_use_medikiosk': 'মেডিকিয়স্ক কীভাবে ব্যবহার করবেন',
                'redirecting': 'রিডাইরেক্ট হচ্ছে...',
                'language_changed_to_selected': 'ভাষা বাংলায় পরিবর্তন করা হয়েছে',
                'listening': 'শোনা হচ্ছে...',
                'listening_speak_now': 'শোনা হচ্ছে... এখন বলুন',
                'voice_input_successful': 'ভয়েস ইনপুট সফল হয়েছে!',
                'no_speech_try_again': 'কোনো কথা শোনা যায়নি। আবার চেষ্টা করুন।',
                'voice_recognition_network_error': 'ভয়েস শনাক্তকরণে সংযোগ করা যায়নি। ইন্টারনেট পরীক্ষা করুন অথবা পর্দার বিকল্প ব্যবহার করুন।',
                'selection_voice_welcome': 'ব্যবহারকারীর ধরন নির্বাচন করুন। রোগী, ডাক্তার বা পরিবারের সদস্য বলুন।',
                'repeat_voice_instructions': 'ভয়েস নির্দেশনা আবার শুনুন',
                'patient_selected_voice': 'রোগী নির্বাচন করা হয়েছে। আপনাকে ব্যক্তিগত তথ্য পাতায় নেওয়া হচ্ছে।',
                'doctor_selected_voice': 'স্বাস্থ্যসেবা প্রদানকারী নির্বাচন করা হয়েছে। আপনাকে ডাক্তার লগইনে নেওয়া হচ্ছে।',
                'family_selected_voice': 'পরিবারের সদস্য নির্বাচন করা হয়েছে। নিবন্ধন ফর্ম খোলা হচ্ছে।',
                'opening_help_voice': 'সহায়তার তথ্য খোলা হচ্ছে।',
                'home_selected_voice': 'আপনাকে হোম পেজে ফিরিয়ে নেওয়া হচ্ছে।',
                'selection_repeat_voice': 'অনুগ্রহ করে আপনার ভূমিকা নির্বাচন করুন। রোগী, ডাক্তার, অথবা পরিবারের সদস্য বলুন।',
                'selection_unknown_voice': 'দুঃখিত, আমি বুঝতে পারিনি। অনুগ্রহ করে রোগী, ডাক্তার, পরিবারের সদস্য, বা সাহায্য বলুন।',
                'patient_option_voice': 'রোগী নিবন্ধন বিকল্প',
                'doctor_option_voice': 'স্বাস্থ্যসেবা প্রদানকারী লগইন বিকল্প',
                'family_option_voice': 'পরিবারের সদস্য নিবন্ধন বিকল্প',
                'registration_help_voice_input': 'ভয়েস ইনপুট',
                'registration_help_voice_intro': 'ভয়েস ইনপুট ব্যবহার করতে যেকোনো ঘরের পাশের মাইক্রোফোন বোতামে চাপ দিন:',
                'registration_help_speak_clearly': 'স্পষ্ট ও স্বাভাবিকভাবে বলুন',
                'registration_help_pause': 'কথা বলার আগে একটু থামুন',
                'registration_help_clear': 'বর্তমান ঘর মুছতে "মুছুন" বলুন',
                'registration_help_next': 'পরের ঘরে যেতে "পরবর্তী" বলুন',
                'registration_help_next_section': 'এগোতে "পরবর্তী অংশ" বলুন',
                'registration_help_previous_section': 'পিছনে যেতে "আগের অংশ" বলুন',
                'registration_help_help': 'সহায়তার জন্য "সহায়তা" বলুন',
                'registration_help_repeat': 'নির্দেশ আবার শুনতে "আবার" বলুন',
                'registration_help_language': 'ভাষা সহায়তা',
                'registration_help_language_intro': 'ভয়েস শনাক্তকরণ উপরে নির্বাচিত ভাষা অনুসরণ করে:',
                'registration_help_english': 'ইংরেজি: My name is...',
                'registration_help_hindi': 'হিন্দি: मेरा नाम...',
                'registration_help_bengali': 'বাংলা: আমার নাম...',
                'processing_registration': 'নিবন্ধন প্রক্রিয়া চলছে...',
                'registration_services_title': 'রোগীর পরিষেবা নির্বাচন করুন',
                'registration_services_description': 'আপনার ব্যক্তিগত তথ্য সংরক্ষণ করা হয়েছে। কীভাবে এগোতে চান তা নির্বাচন করুন।',
                'registration_maintain_report': 'চিকিৎসা প্রতিবেদন সংরক্ষণ করুন',
                'registration_maintain_report_description': 'নিবন্ধন চালিয়ে যান, নথি আপলোড করুন এবং চিকিৎসকের জন্য প্রতিবেদন প্রস্তুত করুন।',
                'registration_maintain_report_action': 'প্রতিবেদন সংরক্ষণ করুন',
                'registration_ai_title': 'প্রশ্নের জন্য AI সহকারী',
                'registration_ai_description': 'আপনার উপসর্গ ও স্বাস্থ্য সমস্যা সম্পর্কে প্রশ্ন করুন।',
                'registration_ai_action': 'AI সহকারীকে জিজ্ঞাসা করুন',
                'registration_security_title': 'নিরাপত্তা সেটআপ',
                'registration_security_description': 'আপনার অ্যাকাউন্টের জন্য একটি নিরাপদ পাসওয়ার্ড তৈরি করুন।',
                'password': 'পাসওয়ার্ড',
                'enter_secure_password': 'একটি নিরাপদ পাসওয়ার্ড লিখুন',
                'password_help': 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে',
                'confirm_password': 'পাসওয়ার্ড নিশ্চিত করুন',
                'reenter_password': 'পাসওয়ার্ড আবার লিখুন',
                'password_strength': 'পাসওয়ার্ডের শক্তি:',
                'weak': 'দুর্বল',
                'fair': 'মোটামুটি',
                'good': 'ভালো',
                'strong': 'শক্তিশালী',
                'show_hide_password': 'পাসওয়ার্ড দেখান/লুকান',
                'show_password': 'পাসওয়ার্ড দেখান',
                'hide_password': 'পাসওয়ার্ড লুকান',
                'voice_guidance_enable': 'ভয়েস নির্দেশনা চালু করুন',
                'voice_guidance_disable': 'ভয়েস নির্দেশনা বন্ধ করুন',
                'registration_welcome_voice': 'রোগী নিবন্ধনে স্বাগতম। আমি ধাপে ধাপে আপনাকে সাহায্য করব। প্রথমে আপনার ব্যক্তিগত তথ্য দিন। যেকোনো ঘরের মাইক্রোফোন বোতাম চাপ দিয়ে ভয়েসে তথ্য দিতে পারেন।',
                'registration_personal_saved_voice': 'আপনার ব্যক্তিগত তথ্য সংরক্ষণ করা হয়েছে। চিকিৎসা প্রতিবেদন চালিয়ে যাওয়া অথবা AI সহকারীকে প্রশ্ন করার বিকল্প বেছে নিন।',
                'registration_previous_section_voice': 'আগের অংশে ফিরে যাওয়া হচ্ছে।',
                'registration_password_setup_voice': 'চিকিৎসা প্রতিবেদন চালিয়ে যেতে একটি পাসওয়ার্ড তৈরি করুন।',
                'registration_required_fields_voice': 'এগোনোর আগে সব প্রয়োজনীয় তথ্য সঠিকভাবে পূরণ করুন।',
                'registration_next_field_voice': 'পরবর্তী ঘর: {label}',
                'registration_section_voice': 'বর্তমান অংশ: {section}। প্রয়োজনীয় তথ্য পূরণ করুন।',
                'registration_completed_voice': 'নিবন্ধন সফলভাবে সম্পন্ন হয়েছে। পরবর্তী ধাপে নিয়ে যাওয়া হচ্ছে।',
                'registration_back_confirmation': 'আপনি কি ফিরে যেতে চান? আপনার অগ্রগতি সংরক্ষণ করা হবে।',
                'registration_aadhar_verified_voice': 'আপনার আধার নম্বর যাচাই হয়েছে। অনুগ্রহ করে বাকি তথ্য পূরণ করুন।',
                'patient_services': 'রোগী সেবা',
                'logout': 'লগ আউট',
                'phone': 'ফোন',
                'age': 'বয়স',
                'blood_group': 'রক্তের গ্রুপ',
                'weight': 'ওজন',
                'choose_service_continue': 'আপনার স্বাস্থ্য যাত্রা চালিয়ে যেতে একটি সেবা নির্বাচন করুন',
                'available_services': 'উপলব্ধ সেবা',
                'select_service_today': 'আজ আপনার প্রয়োজনীয় সেবা নির্বাচন করুন',
                'ai_health_assistant': 'AI স্বাস্থ্য সহকারী',
                'ai_health_assistant_description': 'আমাদের AI সহকারীর কাছ থেকে আপনার স্বাস্থ্য প্রশ্ন ও লক্ষণ সম্পর্কে দ্রুত উত্তর পান',
                'start_consultation': 'পরামর্শ শুরু করুন',
                'clinical_assessment': 'ক্লিনিক্যাল মূল্যায়ন',
                'clinical_assessment_description': 'ডাক্তার দেখানোর প্রস্তুতির জন্য সম্পূর্ণ স্বাস্থ্য মূল্যায়ন করুন',
                'start_assessment': 'মূল্যায়ন শুরু করুন',
                'medical_records': 'চিকিৎসা রেকর্ড',
                'medical_records_description': 'আপনার চিকিৎসা নথি, প্রেসক্রিপশন এবং টেস্ট রিপোর্ট আপলোড ও পরিচালনা করুন',
                'upload_documents': 'নথি আপলোড করুন',
                'patient_dashboard': 'রোগী ড্যাশবোর্ড',
                'patient_dashboard_description': 'আপনার সম্পূর্ণ চিকিৎসা ইতিহাস, অ্যাপয়েন্টমেন্ট এবং স্বাস্থ্য প্রবণতা দেখুন',
                'view_dashboard': 'ড্যাশবোর্ড দেখুন',
                'doctor_remarks': 'ডাক্তারের মন্তব্য',
                'doctor_remarks_description': 'আপনার চিকিৎসা পরামর্শ থেকে ডাক্তারের উত্তর, মন্তব্য এবং সুপারিশ দেখুন',
                'view_remarks': 'মন্তব্য দেখুন',
                'ayush_mode': 'আয়ুষ মোড',
                'ayush_mode_description': 'আয়ুর্বেদ, যোগ, ইউনানি, সিদ্ধ এবং হোমিওপ্যাথির মতো ঐতিহ্যবাহী চিকিৎসা পদ্ধতিতে প্রবেশ করুন',
                'explore_ayush': 'আয়ুষ দেখুন',
                'most_popular': 'সবচেয়ে জনপ্রিয়',
                'recommended': 'প্রস্তাবিত',
                'professional': 'পেশাদার',
                'traditional': 'ঐতিহ্যবাহী',
                'patient_services_voice_welcome': 'আবার স্বাগতম, {name}। স্বাস্থ্য সহকারী, ক্লিনিক্যাল মূল্যায়ন, নথি, অথবা ড্যাশবোর্ড বলুন।',
                'ai_assistant_selected_voice': 'AI স্বাস্থ্য সহকারী নির্বাচন করা হয়েছে। পরামর্শ শুরু হচ্ছে।',
                'clinical_selected_voice': 'ক্লিনিক্যাল মূল্যায়ন নির্বাচন করা হয়েছে। স্বাস্থ্য মূল্যায়ন শুরু হচ্ছে।',
                'documents_selected_voice': 'চিকিৎসা রেকর্ড নির্বাচন করা হয়েছে। নথি ব্যবস্থাপক খোলা হচ্ছে।',
                'dashboard_selected_voice': 'রোগী ড্যাশবোর্ড নির্বাচন করা হয়েছে। আপনার চিকিৎসা ইতিহাস খোলা হচ্ছে।',
                'logging_out_voice': 'লগ আউট হচ্ছে।',
                'patient_services_help_voice': 'উপলব্ধ সেবা: স্বাস্থ্য সহকারী, ক্লিনিক্যাল মূল্যায়ন, নথি, অথবা ড্যাশবোর্ড। বের হতে "লগ আউট" বলুন।',
                'patient_services_repeat_voice': 'স্বাস্থ্য সহকারী, ক্লিনিক্যাল মূল্যায়ন, নথি, অথবা ড্যাশবোর্ড থেকে নির্বাচন করুন। আরও তথ্যের জন্য "সহায়তা" বলুন।',
                'patient_services_unknown_voice': 'আমি বুঝতে পারিনি। অনুগ্রহ করে স্বাস্থ্য সহকারী, ক্লিনিক্যাল মূল্যায়ন, নথি, ড্যাশবোর্ড, অথবা সহায়তা বলুন।',
                'upload_methods': 'নথি জমা দেওয়ার পদ্ধতি',
                'upload_files': 'ফাইল আপলোড করুন',
                'drag_drop_or_browse': 'ফাইল এখানে টেনে আনুন, অথবা ব্রাউজ করতে ক্লিক করুন',
                'choose_files': 'ফাইল বাছুন',
                'camera_capture': 'ছবি তুলুন',
                'camera_capture_description': 'ক্যামেরা দিয়ে নথির ছবি তুলুন',
                'start_camera': 'ক্যামেরা চালু করুন',
                'capture_photo': 'ছবি তুলুন',
                'stop_camera': 'ক্যামেরা বন্ধ করুন',
                'document_upload_welcome': 'নথি আপলোড করুন বা ছবি তুলুন। ফাইল বাছতে “ফাইল বাছুন” বলুন।',
                'prescription_selected_voice': 'প্রেসক্রিপশন নথির ধরন নির্বাচন করা হয়েছে',
                'lab_report_selected_voice': 'ল্যাব রিপোর্ট নথির ধরন নির্বাচন করা হয়েছে',
                'discharge_summary_selected_voice': 'ডিসচার্জ সারাংশ নথির ধরন নির্বাচন করা হয়েছে',
                'starting_camera_voice': 'নথি ক্যাপচারের জন্য ক্যামেরা শুরু হচ্ছে',
                'photo_captured_voice': 'ছবি তোলা হয়েছে',
                'start_camera_first_voice': 'অনুগ্রহ করে আগে ক্যামেরা শুরু করুন',
                'camera_stopped_voice': 'ক্যামেরা বন্ধ হয়েছে',
                'skipping_documents_voice': 'নথি আপলোড এড়িয়ে যাওয়া হচ্ছে',
                'document_unknown_voice': 'দুঃখিত, আমি বুঝতে পারিনি। উপলব্ধ কমান্ডের জন্য help বলুন।',
                'documents_sent_to_doctor_voice': 'নথিগুলি ডাক্তারের কাছে পাঠিয়ে দেওয়া হয়েছে।'
            }
        };

        Object.entries(selectionCommon).forEach(([language, translations]) => {
            this.translations[language] = {
                ...(this.translations[language] || {}),
                ...translations
            };
        });

        const registrationVoiceTranslations = {
            ta: {
                registration_voice_full_name: 'உங்கள் முழுப் பெயரைத் தெளிவாகச் சொல்லுங்கள்.',
                registration_voice_phone: 'உங்கள் 10 இலக்க தொலைபேசி எண்ணை ஒவ்வொரு இலக்கமாகச் சொல்லுங்கள்.',
                registration_voice_age: 'உங்கள் வயதைச் சொல்லுங்கள்.',
                registration_voice_email: 'உங்கள் மின்னஞ்சல் முகவரியைச் சொல்லுங்கள். @ குறியீட்டிற்கு at என்றும் புள்ளிக்கு dot என்றும் சொல்லுங்கள்.',
                registration_voice_aadhar: 'உங்கள் 12 இலக்க ஆதார் எண்ணை ஒவ்வொரு இலக்கமாகச் சொல்லுங்கள்.',
                registration_voice_bp: 'உங்கள் இரத்த அழுத்தத்தைச் சொல்லுங்கள்; எடுத்துக்காட்டாக 120/80.',
                registration_voice_weight: 'உங்கள் எடையை கிலோகிராமில் சொல்லுங்கள்.',
                registration_you_said: 'நீங்கள் சொன்னது: {value}. இது சரியா?',
                registration_voice_retry: 'புரியவில்லை. மீண்டும் முயற்சிக்கவும் அல்லது தெளிவாகப் பேசவும்.'
            },
            te: {
                registration_voice_full_name: 'దయచేసి మీ పూర్తి పేరు స్పష్టంగా చెప్పండి.',
                registration_voice_phone: 'మీ 10 అంకెల ఫోన్ నంబర్‌ను ఒక్కో అంకెగా చెప్పండి.',
                registration_voice_age: 'మీ వయస్సు చెప్పండి.',
                registration_voice_email: 'మీ ఇమెయిల్ చిరునామా చెప్పండి. @ కోసం at అని, చుక్క కోసం dot అని చెప్పండి.',
                registration_voice_aadhar: 'మీ 12 అంకెల ఆధార్ నంబర్‌ను ఒక్కో అంకెగా చెప్పండి.',
                registration_voice_bp: 'మీ రక్తపోటు చెప్పండి; ఉదాహరణకు 120/80.',
                registration_voice_weight: 'మీ బరువును కిలోగ్రాముల్లో చెప్పండి.',
                registration_you_said: 'మీరు చెప్పింది: {value}. ఇది సరైనదేనా?',
                registration_voice_retry: 'అర్థం కాలేదు. మళ్లీ ప్రయత్నించండి లేదా స్పష్టంగా చెప్పండి.'
            },
            mr: {
                registration_voice_full_name: 'कृपया आपले पूर्ण नाव स्पष्टपणे सांगा.',
                registration_voice_phone: 'आपला 10 अंकी फोन नंबर प्रत्येक अंक वेगळा सांगून द्या.',
                registration_voice_age: 'कृपया आपले वय सांगा.',
                registration_voice_email: 'आपला ईमेल पत्ता सांगा. @ साठी at आणि पूर्णविरामासाठी dot सांगा.',
                registration_voice_aadhar: 'आपला 12 अंकी आधार क्रमांक प्रत्येक अंक वेगळा सांगून द्या.',
                registration_voice_bp: 'आपला रक्तदाब सांगा; उदाहरणार्थ 120/80.',
                registration_voice_weight: 'आपले वजन किलोग्रॅममध्ये सांगा.',
                registration_you_said: 'तुम्ही सांगितले: {value}. हे बरोबर आहे का?',
                registration_voice_retry: 'समजले नाही. पुन्हा प्रयत्न करा किंवा स्पष्ट बोला.'
            },
            gu: {
                registration_voice_full_name: 'કૃપા કરીને તમારું પૂરું નામ સ્પષ્ટ રીતે કહો.',
                registration_voice_phone: 'તમારો 10 અંકનો ફોન નંબર એક-એક અંક કરીને કહો.',
                registration_voice_age: 'કૃપા કરીને તમારી ઉંમર કહો.',
                registration_voice_email: 'તમારું ઇમેઇલ સરનામું કહો. @ માટે at અને પૂર્ણવિરામ માટે dot કહો.',
                registration_voice_aadhar: 'તમારો 12 અંકનો આધાર નંબર એક-એક અંક કરીને કહો.',
                registration_voice_bp: 'તમારું બ્લડ પ્રેશર કહો; ઉદાહરણ તરીકે 120/80.',
                registration_voice_weight: 'તમારું વજન કિલોગ્રામમાં કહો.',
                registration_you_said: 'તમે કહ્યું: {value}. શું આ સાચું છે?',
                registration_voice_retry: 'સમજાયું નથી. ફરી પ્રયાસ કરો અથવા સ્પષ્ટ રીતે બોલો.'
            },
            kn: {
                registration_voice_full_name: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಹೇಳಿ.',
                registration_voice_phone: 'ನಿಮ್ಮ 10 ಅಂಕಿಯ ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ಒಂದೊಂದು ಅಂಕಿಯಾಗಿ ಹೇಳಿ.',
                registration_voice_age: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ವಯಸ್ಸನ್ನು ಹೇಳಿ.',
                registration_voice_email: 'ನಿಮ್ಮ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ಹೇಳಿ. @ ಗಾಗಿ at ಮತ್ತು ಚುಕ್ಕೆಗಾಗಿ dot ಎಂದು ಹೇಳಿ.',
                registration_voice_aadhar: 'ನಿಮ್ಮ 12 ಅಂಕಿಯ ಆಧಾರ್ ಸಂಖ್ಯೆಯನ್ನು ಒಂದೊಂದು ಅಂಕಿಯಾಗಿ ಹೇಳಿ.',
                registration_voice_bp: 'ನಿಮ್ಮ ರಕ್ತದೊತ್ತಡವನ್ನು ಹೇಳಿ; ಉದಾಹರಣೆಗೆ 120/80.',
                registration_voice_weight: 'ನಿಮ್ಮ ತೂಕವನ್ನು ಕಿಲೋಗ್ರಾಂಗಳಲ್ಲಿ ಹೇಳಿ.',
                registration_you_said: 'ನೀವು ಹೇಳಿದ್ದು: {value}. ಇದು ಸರಿಯೇ?',
                registration_voice_retry: 'ಅರ್ಥವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಸ್ಪಷ್ಟವಾಗಿ ಹೇಳಿ.'
            },
            ml: {
                registration_voice_full_name: 'ദയവായി നിങ്ങളുടെ മുഴുവൻ പേര് വ്യക്തമായി പറയുക.',
                registration_voice_phone: 'നിങ്ങളുടെ 10 അക്ക ഫോൺ നമ്പർ ഓരോ അക്കമായും പറയുക.',
                registration_voice_age: 'ദയവായി നിങ്ങളുടെ പ്രായം പറയുക.',
                registration_voice_email: 'നിങ്ങളുടെ ഇമെയിൽ വിലാസം പറയുക. @ ന് at എന്നും പുള്ളിക്ക് dot എന്നും പറയുക.',
                registration_voice_aadhar: 'നിങ്ങളുടെ 12 അക്ക ആധാർ നമ്പർ ഓരോ അക്കമായും പറയുക.',
                registration_voice_bp: 'നിങ്ങളുടെ രക്തസമ്മർദ്ദം പറയുക; ഉദാഹരണത്തിന് 120/80.',
                registration_voice_weight: 'നിങ്ങളുടെ ഭാരം കിലോഗ്രാമിൽ പറയുക.',
                registration_you_said: 'നിങ്ങൾ പറഞ്ഞത്: {value}. ഇത് ശരിയാണോ?',
                registration_voice_retry: 'മനസ്സിലായില്ല. വീണ്ടും ശ്രമിക്കുക അല്ലെങ്കിൽ വ്യക്തമായി പറയുക.'
            },
            pa: {
                registration_voice_full_name: 'ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਪੂਰਾ ਨਾਮ ਸਾਫ਼ ਬੋਲੋ।',
                registration_voice_phone: 'ਆਪਣਾ 10 ਅੰਕਾਂ ਦਾ ਫ਼ੋਨ ਨੰਬਰ ਇੱਕ-ਇੱਕ ਅੰਕ ਕਰਕੇ ਬੋਲੋ।',
                registration_voice_age: 'ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੀ ਉਮਰ ਦੱਸੋ।',
                registration_voice_email: 'ਆਪਣਾ ਈਮੇਲ ਪਤਾ ਬੋਲੋ। @ ਲਈ at ਅਤੇ ਬਿੰਦੀ ਲਈ dot ਬੋਲੋ।',
                registration_voice_aadhar: 'ਆਪਣਾ 12 ਅੰਕਾਂ ਦਾ ਆਧਾਰ ਨੰਬਰ ਇੱਕ-ਇੱਕ ਅੰਕ ਕਰਕੇ ਬੋਲੋ।',
                registration_voice_bp: 'ਆਪਣਾ ਬਲੱਡ ਪ੍ਰੈਸ਼ਰ ਦੱਸੋ; ਉਦਾਹਰਨ ਲਈ 120/80।',
                registration_voice_weight: 'ਆਪਣਾ ਭਾਰ ਕਿਲੋਗ੍ਰਾਮ ਵਿੱਚ ਦੱਸੋ।',
                registration_you_said: 'ਤੁਸੀਂ ਕਿਹਾ: {value}। ਕੀ ਇਹ ਸਹੀ ਹੈ?',
                registration_voice_retry: 'ਸਮਝ ਨਹੀਂ ਆਇਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ ਜਾਂ ਸਾਫ਼ ਬੋਲੋ।'
            },
            or: {
                registration_voice_full_name: 'ଦୟାକରି ଆପଣଙ୍କର ପୂରା ନାମ ସ୍ପଷ୍ଟ ଭାବେ କୁହନ୍ତୁ।',
                registration_voice_phone: 'ଆପଣଙ୍କର 10 ଅଙ୍କର ଫୋନ୍ ନମ୍ବରକୁ ଗୋଟିଏ ଗୋଟିଏ ଅଙ୍କ କରି କୁହନ୍ତୁ।',
                registration_voice_age: 'ଦୟାକରି ଆପଣଙ୍କର ବୟସ କୁହନ୍ତୁ।',
                registration_voice_email: 'ଆପଣଙ୍କର ଇମେଲ୍ ଠିକଣା କୁହନ୍ତୁ। @ ପାଇଁ at ଏବଂ ବିନ୍ଦୁ ପାଇଁ dot କୁହନ୍ତୁ।',
                registration_voice_aadhar: 'ଆପଣଙ୍କର 12 ଅଙ୍କର ଆଧାର ନମ୍ବରକୁ ଗୋଟିଏ ଗୋଟିଏ ଅଙ୍କ କରି କୁହନ୍ତୁ।',
                registration_voice_bp: 'ଆପଣଙ୍କର ରକ୍ତଚାପ କୁହନ୍ତୁ; ଉଦାହରଣ ସ୍ୱରୂପ 120/80।',
                registration_voice_weight: 'ଆପଣଙ୍କର ଓଜନ କିଲୋଗ୍ରାମରେ କୁହନ୍ତୁ।',
                registration_you_said: 'ଆପଣ କହିଲେ: {value}। ଏହା ଠିକ୍ କି?',
                registration_voice_retry: 'ବୁଝିପାରିଲି ନାହିଁ। ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ କିମ୍ବା ସ୍ପଷ୍ଟ ଭାବେ କୁହନ୍ତୁ।'
            }
        };
        Object.entries(registrationVoiceTranslations).forEach(([language, translations]) => {
            this.translations[language] = {
                ...(this.translations[language] || {}),
                ...translations
            };
        });

        this.staticTextKeys = {
            'Patient Services': 'patient_services',
            'Logout': 'logout',
            'Choose a service to continue with your healthcare journey': 'choose_service_continue',
            'Available Services': 'available_services',
            'Select the service you need today': 'select_service_today',
            'AI Health Assistant': 'ai_health_assistant',
            'Get instant answers to your health questions and symptoms from our AI-powered assistant': 'ai_health_assistant_description',
            'Start Consultation': 'start_consultation',
            'Start Assessment': 'start_assessment',
            'Medical Records': 'medical_records',
            'Upload Documents': 'upload_documents',
            'Patient Dashboard': 'patient_dashboard',
            'View Dashboard': 'view_dashboard',
            'Doctor Remarks': 'doctor_remarks',
            'View Remarks': 'view_remarks',
            'AYUSH Mode': 'ayush_mode',
            'Explore AYUSH': 'explore_ayush',
            'Listening...': 'listening',
            'AI Assistant for Queries': 'ai_queries_title',
            'Patient questions': 'patient_questions',
            'Query Assistant Active': 'query_assistant_active',
            'Clinical Assessment': 'clinical_assessment',
            'Timeline and summary from uploaded documents': 'clinical_document_subtitle',
            'Uploaded Document Timeline': 'uploaded_document_timeline',
            'Clinical Findings': 'clinical_findings',
            'Medicines With Date': 'medicines_with_date',
            'Summary': 'summary',
            'Back to Upload': 'back_to_upload',
            'No uploaded documents found': 'no_uploaded_documents_found',
            'Please upload one or more medical documents first.': 'please_upload_documents_first'
        };
    }

    normalizeLanguageCode(languageCode) {
        const normalized = (languageCode || 'en').trim().toLowerCase();
        return this.supportedLanguages[normalized] ? normalized : 'en';
    }

    loadTranslations() {
        // Basic translations for each language
        this.translations = {
            'en': {
                'welcome': 'Welcome',
                'welcome_message': 'Welcome to Medikiosk Digital Health Services',
                'choose_user_type': 'Please choose your user type.',
                'language_changed': 'Language changed successfully',
                'get_started': 'Get Started',
                'our_services': 'Our Services',
                'patient_registration': 'Patient Registration',
                'patient_registration_page_title': 'Patient Registration - Medikiosk',
                'selection_page_title': 'User Selection - Medikiosk',
                'healthcare_provider_registration': 'Healthcare Provider Registration',
                'document_upload': 'Document Upload',
                'ai_assessment': 'AI Clinical Assessment',
                'continue': 'Continue',
                'back': 'Back',
                'next': 'Next',
                'submit': 'Submit',
                'cancel': 'Cancel',
                'save': 'Save',
                'help': 'Help',
                'close': 'Close',
                'yes': 'Yes',
                'no': 'No',
                'loading': 'Loading...',
                'step_4_of_10': 'Step 4 of 10',
                'upload_medical_documents': 'Upload Medical Documents',
                'upload_medical_documents_description': 'Upload your prescriptions, lab reports, and other medical documents for better assessment',
                'listening_for_voice_commands': 'Listening for voice commands...',
                'select_document_type': 'Select Document Type',
                'prescriptions': 'Prescriptions',
                'prescriptions_description': 'Previous doctor prescriptions and medication lists',
                'most_common': 'Most Common',
                'lab_reports': 'Lab Reports',
                'lab_reports_description': 'Blood tests, urine tests, imaging results, pathology reports',
                'discharge_summary': 'Discharge Summary',
                'discharge_summary_description': 'Hospital discharge summaries and treatment records',
                'other_documents': 'Other Documents',
                'other_documents_description': 'Insurance cards, referrals, and other medical documents',
                'upload_methods': 'Upload Methods',
                'upload_files': 'Upload Files',
                'drag_drop_or_browse': 'Drag and drop files here or click to browse',
                'supported_formats': 'Supports: JPG, PNG, PDF, TIFF',
                'choose_files': 'Choose Files',
                'camera_capture': 'Camera Capture',
                'camera_capture_description': 'Take photos of your documents using the camera',
                'start_camera': 'Start Camera',
                'capture_photo': 'Capture Photo',
                'stop_camera': 'Stop Camera',
                'processing_documents': 'Processing Documents',
                'uploading': 'Uploading...',
                'processing_documents_wait': 'Please wait while we process your documents...',
                'uploaded_documents': 'Uploaded Documents',
                'no_documents_uploaded': '0 documents uploaded',
                'document_analysis_results': 'Document Analysis Results',
                'analysis_results_description': 'AI analysis of your uploaded documents',
                'prescription_timeline': 'Prescription Timeline',
                'select_lab_report_type': 'Select Lab Report Type',
                'blood_tests': 'Blood Tests',
                'urine_tests': 'Urine Tests',
                'x_ray': 'X-Ray',
                'mri_scan': 'MRI Scan',
                'ct_scan': 'CT Scan',
                'ultrasound': 'Ultrasound',
                'ecg_ekg': 'ECG/EKG',
                'biopsy_report': 'Biopsy Report',
                'pathology_report': 'Pathology Report',
                'allergy_test': 'Allergy Test',
                'hormone_test': 'Hormone Test',
                'genetic_test': 'Genetic Test',
                'skip_for_now': 'Skip for Now',
                'finish_report': 'Continue to Assessment',
                'document_preview': 'Document Preview',
                'extracted_text': 'Extracted Text',
                'processing_document': 'Processing document...',
                'process_document': 'Process Document',
                'voice_instructions_document_upload': 'Voice Instructions for Document Upload',
                'got_it': 'Got It',
                'processing_documents_loading': 'Processing documents...',
                'emergency': 'Emergency',
                'processing': 'Processing...',
                'completed': 'Completed',
                'error': 'Error',
                'language_changed_to_selected': 'Language changed to English',
                'document_upload_welcome': "Welcome to document upload. Here you can upload prescriptions, lab reports, and other medical documents. You can use file upload or camera capture. Say help for voice commands."
                ,
                'aadhar_verification': 'Aadhar Verification',
                'step_1_5_of_10': 'Step 1.5 of 10',
                'aadhar_verification_description': 'Please enter your Aadhar number for verification before proceeding with registration',
                'listening_for_response': 'Listening for your response...',
                'important_notice': 'Important Notice',
                'aadhar_notice_match': "If your Aadhar number matches an existing record in our doctor's database, you will be taken directly to the service selection. Otherwise, you will proceed with personal information registration.",
                'aadhar_notice_note': 'Note: Only patients who have previously registered with this system will be found in the database.',
                'aadhar_number': 'Aadhar Number',
                'voice_input': 'Voice Input',
                'aadhar_help_text': 'Enter your 12-digit Aadhar number for verification',
                'verify_and_continue': 'Verify & Continue',
                'voice_commands_help': 'Voice Commands & Help',
                'voice_input_for_aadhar': 'Voice Input for Aadhar',
                'voice_input_aadhar_intro': 'Click the microphone button and speak your Aadhar number:',
                'voice_digit_instruction': 'Say each digit clearly: "One Two Three Four..."',
                'voice_clear_instruction': 'You can say "clear" to clear the field',
                'voice_natural_instruction': 'Speak naturally - the system will convert speech to numbers',
                'navigation_commands': 'Navigation Commands',
                'voice_verify_instruction': 'Say "verify" to check your Aadhar number',
                'voice_back_instruction': 'Say "back" to return to user selection',
                'voice_help_instruction': 'Say "help" for assistance',
                'verifying_aadhar': 'Verifying Aadhar number...',
                'aadhar_voice_welcome': "Please enter your Aadhar number for verification. If your number is found in our records, you'll proceed directly to services. Otherwise, you'll complete the registration process.",
                'aadhar_voice_unknown_command': 'Say verify to check your Aadhar number, or help for assistance.',
                'aadhar_field_cleared': 'Aadhar field cleared',
                'speak_aadhar_digits': 'Please speak your 12-digit Aadhar number clearly, digit by digit.',
                'aadhar_field_focused': 'Aadhar number field focused. Enter your 12-digit Aadhar number.',
                'voice_guidance_enabled': 'Voice guidance enabled',
                'voice_guidance_toggle': 'Toggle Voice Guidance',
                'valid_aadhar_required': 'Please enter a valid 12-digit Aadhar number first.',
                'verifying_aadhar_wait': 'Verifying your Aadhar number. Please wait.',
                'aadhar_not_found_voice': 'Your Aadhar number is not in our existing records. You will proceed with the registration process.',
                'voice_help_displayed': 'Voice help information is displayed. You can read about Aadhar number voice input and navigation commands.',
                'emergency_message': 'For medical emergencies, call 108 or visit the nearest emergency room immediately.',
                'aadhar_number_confirmed': 'You entered: {number}. Say verify to continue or speak again to change.',
                'patient_found_voice': 'Welcome back, {name}. Your information has been found. You will be taken to the patient services.'
            },
            'hi': {
                'welcome': 'स्वागतम्',
                'welcome_message': 'मेडिकिऑस्क डिजिटल स्वास्थ्य सेवाओं में आपका स्वागत है',
                'choose_user_type': 'कृपया अपना उपयोगकर्ता प्रकार चुनें।',
                'language_changed': 'भाषा सफलतापूर्वक बदल गई',
                'get_started': 'शुरू करें',
                'our_services': 'हमारी सेवाएं',
                'patient_registration': 'रोगी पंजीकरण',
                'document_upload': 'दस्तावेज़ अपलोड',
                'ai_assessment': 'AI चिकित्सा मूल्यांकन',
                'continue': 'जारी रखें',
                'back': 'पीछे',
                'next': 'आगे',
                'submit': 'जमा करें',
                'cancel': 'रद्द करें',
                'save': 'सहेजें',
                'help': 'सहायता',
                'close': 'बंद करें',
                'yes': 'हाँ',
                'no': 'नहीं',
                'loading': 'लोड हो रहा है...',
                'step_4_of_10': 'चरण 4 में से 10',
                'upload_medical_documents': 'चिकित्सा दस्तावेज़ अपलोड करें',
                'upload_medical_documents_description': 'बेहतर मूल्यांकन के लिए अपने प्रिस्क्रिप्शन, लैब रिपोर्ट और अन्य चिकित्सा दस्तावेज़ अपलोड करें',
                'listening_for_voice_commands': 'आवाज़ निर्देश सुन रहे हैं...',
                'select_document_type': 'दस्तावेज़ का प्रकार चुनें',
                'prescriptions': 'प्रिस्क्रिप्शन',
                'prescriptions_description': 'पिछले डॉक्टर के प्रिस्क्रिप्शन और दवाओं की सूची',
                'most_common': 'सबसे सामान्य',
                'lab_reports': 'लैब रिपोर्ट',
                'lab_reports_description': 'रक्त जांच, मूत्र जांच, इमेजिंग परिणाम और पैथोलॉजी रिपोर्ट',
                'discharge_summary': 'डिस्चार्ज सारांश',
                'discharge_summary_description': 'अस्पताल डिस्चार्ज सारांश और उपचार रिकॉर्ड',
                'other_documents': 'अन्य दस्तावेज़',
                'other_documents_description': 'बीमा कार्ड, रेफरल और अन्य चिकित्सा दस्तावेज़',
                'upload_methods': 'अपलोड के तरीके',
                'upload_files': 'फ़ाइलें अपलोड करें',
                'drag_drop_or_browse': 'फ़ाइलें यहाँ खींचें या ब्राउज़ करने के लिए क्लिक करें',
                'supported_formats': 'समर्थित: JPG, PNG, PDF, TIFF',
                'choose_files': 'फ़ाइलें चुनें',
                'camera_capture': 'कैमरा कैप्चर',
                'camera_capture_description': 'कैमरे से अपने दस्तावेज़ों की फोटो लें',
                'start_camera': 'कैमरा शुरू करें',
                'capture_photo': 'फोटो लें',
                'stop_camera': 'कैमरा बंद करें',
                'processing_documents': 'दस्तावेज़ संसाधित हो रहे हैं',
                'uploading': 'अपलोड हो रहा है...',
                'processing_documents_wait': 'कृपया प्रतीक्षा करें, हम आपके दस्तावेज़ संसाधित कर रहे हैं...',
                'uploaded_documents': 'अपलोड किए गए दस्तावेज़',
                'no_documents_uploaded': '0 दस्तावेज़ अपलोड हुए',
                'document_analysis_results': 'दस्तावेज़ विश्लेषण परिणाम',
                'analysis_results_description': 'आपके अपलोड किए गए दस्तावेज़ों का AI विश्लेषण',
                'prescription_timeline': 'प्रिस्क्रिप्शन टाइमलाइन',
                'select_lab_report_type': 'लैब रिपोर्ट प्रकार चुनें',
                'blood_tests': 'रक्त जांच',
                'urine_tests': 'मूत्र जांच',
                'x_ray': 'एक्स-रे',
                'mri_scan': 'MRI स्कैन',
                'ct_scan': 'CT स्कैन',
                'ultrasound': 'अल्ट्रासाउंड',
                'ecg_ekg': 'ECG/EKG',
                'biopsy_report': 'बायोप्सी रिपोर्ट',
                'pathology_report': 'पैथोलॉजी रिपोर्ट',
                'allergy_test': 'एलर्जी टेस्ट',
                'hormone_test': 'हार्मोन टेस्ट',
                'genetic_test': 'जेनेटिक टेस्ट',
                'skip_for_now': 'अभी छोड़ें',
                'finish_report': 'क्लिनिकल आकलन जारी रखें',
                'document_preview': 'दस्तावेज़ पूर्वावलोकन',
                'extracted_text': 'निकाला गया टेक्स्ट',
                'processing_document': 'दस्तावेज़ संसाधित हो रहा है...',
                'process_document': 'दस्तावेज़ संसाधित करें',
                'voice_instructions_document_upload': 'दस्तावेज़ अपलोड के लिए आवाज़ निर्देश',
                'got_it': 'समझ गया',
                'processing_documents_loading': 'दस्तावेज़ संसाधित हो रहे हैं...',
                'emergency': 'आपातकाल',
                'processing': 'संसाधित हो रहा है...',
                'completed': 'पूरा हुआ',
                'error': 'त्रुटि',
                'language_changed_to_selected': 'भाषा हिंदी में बदल गई',
                'document_upload_welcome': 'दस्तावेज़ अपलोड में आपका स्वागत है। यहाँ आप प्रिस्क्रिप्शन, लैब रिपोर्ट और अन्य चिकित्सा दस्तावेज़ अपलोड कर सकते हैं। आप फ़ाइल अपलोड या कैमरा कैप्चर का उपयोग कर सकते हैं। आवाज़ निर्देशों के लिए सहायता कहें।'
                ,
                'aadhar_verification': 'आधार सत्यापन',
                'aadhar_page_title': 'आधार सत्यापन - Medikiosk',
                'patient_registration_page_title': 'रोगी पंजीकरण - Medikiosk',
                'selection_page_title': 'उपयोगकर्ता चयन - Medikiosk',
                'healthcare_provider_registration': 'स्वास्थ्य सेवा प्रदाता पंजीकरण',
                'home': 'होम',
                'patient_title': 'रोगी पंजीकरण',
                'doctor_title': 'डॉक्टर पंजीकरण',
                'help_button': 'सहायता चाहिए?',
                'selection_help_patients': 'रोगियों के लिए',
                'selection_help_patient_intro': 'यदि आप चिकित्सा परामर्श या उपचार के लिए आए हैं:',
                'selection_help_patient_1': 'रोगी पंजीकरण चुनें',
                'selection_help_patient_2': 'पंजीकरण प्रक्रिया पूरी करें',
                'selection_help_patient_3': 'पहले के चिकित्सा दस्तावेज़ अपलोड करें',
                'selection_help_patient_4': 'स्वास्थ्य मूल्यांकन पूरा करें',
                'selection_help_providers': 'स्वास्थ्य सेवा प्रदाताओं के लिए',
                'selection_help_provider_intro': 'यदि आप डॉक्टर, नर्स या चिकित्सा कर्मचारी हैं:',
                'selection_help_provider_1': 'स्वास्थ्य सेवा प्रदाता चुनें',
                'selection_help_provider_2': 'अपने पेशेवर प्रमाण-पत्रों से लॉग इन करें',
                'selection_help_provider_3': 'रोगी रिकॉर्ड और क्लिनिकल सारांश देखें',
                'selection_help_provider_4': 'उपचार योजनाओं की समीक्षा और स्वीकृति दें',
                'selection_help_family': 'परिवार के सदस्यों के लिए',
                'selection_help_family_intro': 'यदि आप परिवार के किसी सदस्य की ओर से पंजीकरण कर रहे हैं:',
                'selection_help_family_1': 'परिवार सदस्य विकल्प चुनें',
                'selection_help_family_2': 'अपनी जानकारी और आधार नंबर दें',
                'selection_help_family_3': 'रोगी का आधार नंबर दर्ज करें',
                'selection_help_family_4': 'रोगी के साथ अपना संबंध चुनें',
                'selection_help_family_5': 'रोगी का पंजीकरण पूरा करें',
                'selection_help_voice': 'आवाज़ सहायता',
                'selection_help_voice_intro': 'पेज पर जाने के लिए आवाज़ आदेशों का उपयोग करें:',
                'selection_help_voice_patient': 'रोगी विकल्प चुनने के लिए "रोगी" कहें',
                'selection_help_voice_doctor': 'डॉक्टर विकल्प चुनने के लिए "डॉक्टर" कहें',
                'selection_help_voice_family': 'परिवार पंजीकरण के लिए "परिवार" कहें',
                'selection_help_voice_help': 'किसी भी समय सहायता के लिए "सहायता" कहें',
                'selection_help_voice_toggle': 'आवाज़ मार्गदर्शन चालू या बंद करने के लिए माइक्रोफ़ोन बटन दबाएँ',
                'step_2_of_10': '10 में से चरण 2',
                'registration_description': 'पंजीकरण पूरा करने के लिए कृपया अपनी जानकारी दें।',
                'personal_information': 'व्यक्तिगत जानकारी',
                'basic_details_prompt': 'कृपया अपनी मूल जानकारी दें।',
                'full_name': 'पूरा नाम',
                'enter_full_name': 'अपना पूरा नाम दर्ज करें',
                'government_id_name_help': 'सरकारी पहचान पत्र पर दिया गया नाम दर्ज करें',
                'phone_number': 'फ़ोन नंबर',
                'phone_help_text': 'देश कोड के बिना 10 अंकों का मोबाइल नंबर',
                'enter_age': 'उम्र दर्ज करें',
                'email_optional': 'ईमेल पता (वैकल्पिक)',
                'aadhar_help_text': 'पहचान के लिए 12 अंकों का आधार नंबर',
                'gender': 'लिंग',
                'select_gender': 'लिंग चुनें',
                'female': 'महिला',
                'male': 'पुरुष',
                'non_binary': 'नॉन-बाइनरी',
                'prefer_not_to_say': 'बताना पसंद नहीं',
                'blood_group': 'रक्त समूह',
                'select_blood_group': 'रक्त समूह चुनें',
                'unknown': 'अज्ञात',
                'blood_pressure': 'रक्तचाप (BP)',
                'bp_help_text': 'सिस्टोलिक/डायस्टोलिक प्रारूप में BP दर्ज करें (जैसे, 120/80)',
                'weight_label': 'वज़न (किलो)',
                'enter_weight_kg': 'किलो में वज़न दर्ज करें',
                'weight_help_text': 'किलोग्राम में अपना वर्तमान वज़न दर्ज करें',
                'test_button': 'परीक्षण बटन',
                'test_js_button': 'JS परीक्षण',
                'registration_voice_full_name': 'कृपया अपना पूरा नाम स्पष्ट रूप से बोलें।',
                'registration_voice_phone': 'अपना 10 अंकों का फ़ोन नंबर, एक-एक अंक करके बोलें।',
                'registration_voice_age': 'कृपया अपनी उम्र बताएं।',
                'registration_voice_email': 'अपना ईमेल पता बोलें। @ के लिए एट और अवधि के लिए डॉट कहें।',
                'registration_voice_aadhar': 'अपना 12 अंकों का आधार नंबर, एक-एक अंक करके बोलें।',
                'registration_voice_bp': 'अपना रक्तचाप बताएं, उदाहरण के लिए 120 बटा 80।',
                'registration_voice_weight': 'अपना वज़न किलोग्राम में बताएं।',
                'registration_you_said': 'आपने कहा: {value}। क्या यह सही है?',
                'registration_field_cleared': 'फ़ील्ड साफ़ कर दिया गया',
                'registration_voice_retry': 'समझ नहीं आया। कृपया फिर कोशिश करें या स्पष्ट बोलें।',
                'registration_unknown_command': 'समझ नहीं आया। उपलब्ध आदेशों के लिए सहायता कहें।',
                'registration_clear_form_confirmation': 'क्या आप फ़ॉर्म का सारा डेटा साफ़ करना चाहते हैं?',
                'registration_form_cleared': 'फ़ॉर्म साफ़ कर दिया गया। कृपया फिर से शुरू करें।',
                'step_1_5_of_10': 'चरण 1.5 में से 10',
                'aadhar_verification_description': 'पंजीकरण से पहले सत्यापन के लिए कृपया अपना आधार नंबर दर्ज करें',
                'listening_for_response': 'आपका उत्तर सुना जा रहा है...',
                'important_notice': 'महत्वपूर्ण सूचना',
                'aadhar_notice_match': 'यदि आपका आधार नंबर हमारे डॉक्टर के डेटाबेस में मौजूदा रिकॉर्ड से मेल खाता है, तो आपको सीधे सेवा चयन पर ले जाया जाएगा। अन्यथा, आप व्यक्तिगत जानकारी पंजीकरण पर आगे बढ़ेंगे।',
                'aadhar_notice_note': 'नोट: केवल वे मरीज मिलेंगे जिन्होंने पहले इस सिस्टम में पंजीकरण किया है।',
                'aadhar_number': 'आधार नंबर',
                'voice_input': 'आवाज़ इनपुट',
                'aadhar_help_text': 'सत्यापन के लिए अपना 12 अंकों का आधार नंबर दर्ज करें',
                'verify_and_continue': 'सत्यापित करें और जारी रखें',
                'voice_commands_help': 'आवाज़ आदेश और सहायता',
                'voice_input_for_aadhar': 'आधार के लिए आवाज़ इनपुट',
                'voice_input_aadhar_intro': 'माइक्रोफोन बटन पर क्लिक करें और अपना आधार नंबर बोलें:',
                'voice_digit_instruction': 'हर अंक स्पष्ट बोलें: "एक दो तीन चार..."',
                'voice_clear_instruction': 'फ़ील्ड साफ़ करने के लिए आप "clear" कह सकते हैं',
                'voice_natural_instruction': 'स्वाभाविक रूप से बोलें - सिस्टम आवाज़ को नंबरों में बदलेगा',
                'navigation_commands': 'नेविगेशन आदेश',
                'voice_verify_instruction': 'आधार नंबर जांचने के लिए "verify" कहें',
                'voice_back_instruction': 'उपयोगकर्ता चयन पर लौटने के लिए "back" कहें',
                'voice_help_instruction': 'सहायता के लिए "help" कहें',
                'verifying_aadhar': 'आधार नंबर सत्यापित हो रहा है...',
                'aadhar_voice_welcome': 'सत्यापन के लिए कृपया अपना आधार नंबर दर्ज करें। यदि आपका नंबर हमारे रिकॉर्ड में मिला, तो आप सीधे सेवाओं पर जाएंगे। अन्यथा, आप पंजीकरण प्रक्रिया पूरी करेंगे।',
                'aadhar_voice_unknown_command': 'आधार नंबर जांचने के लिए verify कहें, या सहायता के लिए help कहें।',
                'aadhar_field_cleared': 'आधार फ़ील्ड साफ़ कर दिया गया',
                'speak_aadhar_digits': 'कृपया अपना 12 अंकों का आधार नंबर स्पष्ट रूप से, अंक दर अंक बोलें।',
                'aadhar_field_focused': 'आधार नंबर फ़ील्ड चुना गया। अपना 12 अंकों का आधार नंबर दर्ज करें।',
                'voice_guidance_enabled': 'आवाज़ मार्गदर्शन चालू है',
                'voice_guidance_toggle': 'आवाज़ मार्गदर्शन चालू या बंद करें',
                'valid_aadhar_required': 'कृपया पहले मान्य 12 अंकों का आधार नंबर दर्ज करें।',
                'verifying_aadhar_wait': 'आपका आधार नंबर सत्यापित हो रहा है। कृपया प्रतीक्षा करें।',
                'aadhar_not_found_voice': 'आपका आधार नंबर हमारे मौजूदा रिकॉर्ड में नहीं है। आप पंजीकरण प्रक्रिया पर आगे बढ़ेंगे।',
                'voice_help_displayed': 'आवाज़ सहायता जानकारी दिखाई गई है। आप आधार नंबर आवाज़ इनपुट और नेविगेशन आदेशों के बारे में पढ़ सकते हैं।',
                'emergency_message': 'चिकित्सा आपातकाल में 108 पर कॉल करें या निकटतम आपातकालीन कक्ष में तुरंत जाएं।',
                'aadhar_number_confirmed': 'आपने दर्ज किया: {number}। जारी रखने के लिए verify कहें या बदलने के लिए फिर से बोलें।',
                'patient_found_voice': 'वापसी पर स्वागत है, {name}। आपकी जानकारी मिल गई है। आपको मरीज सेवाओं पर ले जाया जाएगा।',
                'landing_get_started_voice': 'आपको उपयोगकर्ता चयन पृष्ठ पर ले जाया जा रहा है।',
                'landing_services_voice': 'सेवाओं वाले अनुभाग पर ले जाया जा रहा है।',
                'landing_help_voice': 'पृष्ठ पर जाने के लिए शुरू करें, और जानें, सेवाएं, बारे में, या संपर्क कहें।',
                'landing_unknown_voice': 'मैं समझ नहीं पाया। उपलब्ध आदेशों के लिए सहायता कहें।'
            },
            'ta': {
                'welcome': 'வரவேற்கிறோம்',
                'welcome_message': 'மெடிக்கியாஸ்க் டிஜிட்டல் சுகாதார சேவைகளுக்கு வரவேற்கிறோம்',
                'choose_user_type': 'உங்கள் பயனர் வகையைத் தேர்ந்தெடுக்கவும்.',
                'language_changed': 'மொழி வெற்றிகரமாக மாற்றப்பட்டது',
                'get_started': 'ஆரம்பிக்கவும்',
                'our_services': 'எங்கள் சேவைகள்',
                'patient_registration': 'நோயாளி பதிவு',
                'document_upload': 'ஆவண பதிவேற்றம்',
                'ai_assessment': 'AI மருத்துவ மதிப்பீடு',
                'continue': 'தொடர்க',
                'back': 'பின்செல்',
                'next': 'அடுத்து',
                'submit': 'சமர்ப்பிக்க',
                'cancel': 'ரத்துசெய்',
                'save': 'சேமி',
                'help': 'உதவி',
                'close': 'மூடு',
                'yes': 'ஆம்',
                'no': 'இல்லை',
                'loading': 'ஏற்றுகிறது...',
                'step_4_of_10': 'படி 4 / 10',
                'upload_medical_documents': 'மருத்துவ ஆவணங்களை பதிவேற்றவும்',
                'upload_medical_documents_description': 'சிறந்த மதிப்பீட்டிற்காக உங்கள் மருந்துச் சீட்டுகள், ஆய்வக அறிக்கைகள் மற்றும் பிற மருத்துவ ஆவணங்களை பதிவேற்றவும்',
                'listening_for_voice_commands': 'குரல் கட்டளைகளைக் கேட்கிறது...',
                'select_document_type': 'ஆவண வகையைத் தேர்ந்தெடுக்கவும்',
                'prescriptions': 'மருந்துச் சீட்டுகள்',
                'prescriptions_description': 'முந்தைய மருத்துவர் மருந்துச் சீட்டுகள் மற்றும் மருந்து பட்டியல்',
                'most_common': 'மிகவும் பொதுவானது',
                'lab_reports': 'ஆய்வக அறிக்கைகள்',
                'lab_reports_description': 'இரத்த பரிசோதனைகள், சிறுநீர் பரிசோதனைகள், படமெடுப்பு முடிவுகள், நோயியல் அறிக்கைகள்',
                'discharge_summary': 'விடுவிப்பு சுருக்கம்',
                'discharge_summary_description': 'மருத்துவமனை விடுவிப்பு சுருக்கங்கள் மற்றும் சிகிச்சை பதிவுகள்',
                'other_documents': 'பிற ஆவணங்கள்',
                'other_documents_description': 'காப்பீட்டு அட்டைகள், பரிந்துரைகள் மற்றும் பிற மருத்துவ ஆவணங்கள்',
                'upload_methods': 'பதிவேற்ற முறைகள்',
                'upload_files': 'கோப்புகளை பதிவேற்றவும்',
                'drag_drop_or_browse': 'கோப்புகளை இங்கே இழுத்து விடவும் அல்லது உலாவ கிளிக் செய்யவும்',
                'supported_formats': 'ஆதரவு: JPG, PNG, PDF, TIFF',
                'choose_files': 'கோப்புகளைத் தேர்ந்தெடுக்கவும்',
                'camera_capture': 'கேமரா படம் எடுப்பு',
                'camera_capture_description': 'கேமராவைப் பயன்படுத்தி உங்கள் ஆவணங்களின் புகைப்படங்களை எடுக்கவும்',
                'start_camera': 'கேமராவை தொடங்கவும்',
                'capture_photo': 'புகைப்படம் எடுக்கவும்',
                'stop_camera': 'கேமராவை நிறுத்தவும்',
                'processing_documents': 'ஆவணங்கள் செயலாக்கப்படுகின்றன',
                'uploading': 'பதிவேற்றுகிறது...',
                'processing_documents_wait': 'உங்கள் ஆவணங்களை செயலாக்கும் வரை காத்திருக்கவும்...',
                'uploaded_documents': 'பதிவேற்றப்பட்ட ஆவணங்கள்',
                'no_documents_uploaded': '0 ஆவணங்கள் பதிவேற்றப்பட்டன',
                'document_analysis_results': 'ஆவண பகுப்பாய்வு முடிவுகள்',
                'analysis_results_description': 'நீங்கள் பதிவேற்றிய ஆவணங்களின் AI பகுப்பாய்வு',
                'prescription_timeline': 'மருந்துச் சீட்டு காலவரிசை',
                'select_lab_report_type': 'ஆய்வக அறிக்கை வகையைத் தேர்ந்தெடுக்கவும்',
                'blood_tests': 'இரத்த பரிசோதனைகள்',
                'urine_tests': 'சிறுநீர் பரிசோதனைகள்',
                'x_ray': 'எக்ஸ்-ரே',
                'mri_scan': 'MRI ஸ்கேன்',
                'ct_scan': 'CT ஸ்கேன்',
                'ultrasound': 'அல்ட்ராசவுண்ட்',
                'ecg_ekg': 'ECG/EKG',
                'biopsy_report': 'பயாப்சி அறிக்கை',
                'pathology_report': 'நோயியல் அறிக்கை',
                'allergy_test': 'ஒவ்வாமை பரிசோதனை',
                'hormone_test': 'ஹார்மோன் பரிசோதனை',
                'genetic_test': 'மரபணு பரிசோதனை',
                'skip_for_now': 'இப்போது தவிர்க்கவும்',
                'finish_report': 'மருத்துவ மதிப்பீட்டிற்கு தொடரவும்',
                'document_preview': 'ஆவண முன்னோட்டம்',
                'extracted_text': 'பிரித்தெடுக்கப்பட்ட உரை',
                'processing_document': 'ஆவணம் செயலாக்கப்படுகிறது...',
                'process_document': 'ஆவணத்தை செயலாக்கவும்',
                'voice_instructions_document_upload': 'ஆவண பதிவேற்றத்திற்கான குரல் வழிமுறைகள்',
                'got_it': 'புரிந்தது',
                'processing_documents_loading': 'ஆவணங்கள் செயலாக்கப்படுகின்றன...',
                'emergency': 'அவசரம்',
                'processing': 'செயலாக்கப்படுகிறது...',
                'completed': 'முடிந்தது',
                'error': 'பிழை',
                'language_changed_to_selected': 'மொழி தமிழாக மாற்றப்பட்டது',
                'document_upload_welcome': 'ஆவண பதிவேற்றத்திற்கு வரவேற்கிறோம். இங்கே நீங்கள் மருந்துச் சீட்டுகள், ஆய்வக அறிக்கைகள் மற்றும் பிற மருத்துவ ஆவணங்களை பதிவேற்றலாம். கோப்பு பதிவேற்றம் அல்லது கேமரா படம் எடுப்பைப் பயன்படுத்தலாம். குரல் கட்டளைகளுக்கு உதவி என்று சொல்லுங்கள்.'
                ,
                'aadhar_verification': 'ஆதார் சரிபார்ப்பு',
                'step_1_5_of_10': 'படி 1.5 / 10',
                'aadhar_verification_description': 'பதிவுக்கு முன் சரிபார்ப்பிற்காக உங்கள் ஆதார் எண்ணை உள்ளிடவும்',
                'listening_for_response': 'உங்கள் பதிலை கேட்கிறது...',
                'important_notice': 'முக்கிய அறிவிப்பு',
                'aadhar_notice_match': 'உங்கள் ஆதார் எண் எங்கள் மருத்துவரின் தரவுத்தளத்தில் உள்ள பதிவுடன் பொருந்தினால், நீங்கள் நேரடியாக சேவை தேர்வுக்கு அழைத்துச் செல்லப்படுவீர்கள். இல்லையெனில், தனிப்பட்ட தகவல் பதிவுக்கு செல்லுவீர்கள்.',
                'aadhar_notice_note': 'குறிப்பு: இந்த அமைப்பில் முன்பு பதிவு செய்த நோயாளிகள் மட்டுமே தரவுத்தளத்தில் காணப்படுவார்கள்.',
                'aadhar_number': 'ஆதார் எண்',
                'voice_input': 'குரல் உள்ளீடு',
                'aadhar_help_text': 'சரிபார்ப்பிற்காக உங்கள் 12 இலக்க ஆதார் எண்ணை உள்ளிடவும்',
                'verify_and_continue': 'சரிபார்த்து தொடரவும்',
                'voice_commands_help': 'குரல் கட்டளைகள் மற்றும் உதவி',
                'voice_input_for_aadhar': 'ஆதாருக்கான குரல் உள்ளீடு',
                'voice_input_aadhar_intro': 'மைக்ரோஃபோன் பொத்தானை கிளிக் செய்து உங்கள் ஆதார் எண்ணை சொல்லுங்கள்:',
                'voice_digit_instruction': 'ஒவ்வொரு இலக்கத்தையும் தெளிவாக சொல்லுங்கள்: "ஒன்று இரண்டு மூன்று நான்கு..."',
                'voice_clear_instruction': 'புலத்தை அழிக்க "clear" என்று சொல்லலாம்',
                'voice_natural_instruction': 'இயல்பாக பேசுங்கள் - அமைப்பு பேச்சை எண்களாக மாற்றும்',
                'navigation_commands': 'வழிசெலுத்தல் கட்டளைகள்',
                'voice_verify_instruction': 'உங்கள் ஆதார் எண்ணை சரிபார்க்க "verify" என்று சொல்லுங்கள்',
                'voice_back_instruction': 'பயனர் தேர்வுக்கு திரும்ப "back" என்று சொல்லுங்கள்',
                'voice_help_instruction': 'உதவிக்கு "help" என்று சொல்லுங்கள்',
                'verifying_aadhar': 'ஆதார் எண் சரிபார்க்கப்படுகிறது...',
                'aadhar_voice_welcome': 'சரிபார்ப்பிற்காக உங்கள் ஆதார் எண்ணை உள்ளிடவும். உங்கள் எண் எங்கள் பதிவுகளில் இருந்தால், நீங்கள் நேரடியாக சேவைகளுக்கு செல்லுவீர்கள். இல்லையெனில், பதிவு செயல்முறையை முடிப்பீர்கள்.',
                'aadhar_voice_unknown_command': 'ஆதார் எண்ணை சரிபார்க்க verify என்று சொல்லுங்கள், அல்லது உதவிக்கு help என்று சொல்லுங்கள்.',
                'aadhar_field_cleared': 'ஆதார் புலம் அழிக்கப்பட்டது',
                'speak_aadhar_digits': 'தயவுசெய்து உங்கள் 12 இலக்க ஆதார் எண்ணை தெளிவாக, இலக்கம்தோறும் சொல்லுங்கள்.',
                'aadhar_field_focused': 'ஆதார் எண் புலம் தேர்ந்தெடுக்கப்பட்டது. உங்கள் 12 இலக்க ஆதார் எண்ணை உள்ளிடவும்.',
                'voice_guidance_enabled': 'குரல் வழிகாட்டல் இயக்கப்பட்டது',
                'valid_aadhar_required': 'முதலில் செல்லுபடியான 12 இலக்க ஆதார் எண்ணை உள்ளிடவும்.',
                'verifying_aadhar_wait': 'உங்கள் ஆதார் எண் சரிபார்க்கப்படுகிறது. காத்திருக்கவும்.',
                'aadhar_not_found_voice': 'உங்கள் ஆதார் எண் எங்கள் பதிவுகளில் இல்லை. நீங்கள் பதிவு செயல்முறைக்கு செல்லுவீர்கள்.',
                'voice_help_displayed': 'குரல் உதவி தகவல் காட்டப்பட்டுள்ளது. ஆதார் எண் குரல் உள்ளீடு மற்றும் வழிசெலுத்தல் கட்டளைகள் பற்றி படிக்கலாம்.',
                'emergency_message': 'மருத்துவ அவசரநிலைக்கு 108 ஐ அழைக்கவும் அல்லது அருகிலுள்ள அவசர அறைக்கு உடனடியாக செல்லவும்.',
                'aadhar_number_confirmed': 'நீங்கள் உள்ளிட்டது: {number}. தொடர verify என்று சொல்லுங்கள் அல்லது மாற்ற மீண்டும் சொல்லுங்கள்.',
                'patient_found_voice': 'மீண்டும் வரவேற்கிறோம், {name}. உங்கள் தகவல் கண்டறியப்பட்டது. நீங்கள் நோயாளர் சேவைகளுக்கு அழைத்துச் செல்லப்படுவீர்கள்.'
            },
            'te': {
                'welcome': 'స్వాగతం',
                'welcome_message': 'మెడికియాస్క్ డిజిటల్ ఆరోగ్య సేవలకు స్వాగతం',
                'choose_user_type': 'దయచేసి మీ వినియోగదారు రకాన్ని ఎంచుకోండి.',
                'language_changed': 'భాష విజయవంతంగా మార్చబడింది',
                'get_started': 'ప్రారంభించండి',
                'our_services': 'మా సేవలు',
                'patient_registration': 'రోగి నమోదు',
                'document_upload': 'పత్రం అప్‌లోడ్',
                'ai_assessment': 'AI వైద్య మూల్యాంకనం',
                'continue': 'కొనసాగించండి',
                'back': 'వెనుకకు',
                'next': 'తరువాత',
                'submit': 'సమర్పించండి',
                'cancel': 'రద్దుచేయండి',
                'save': 'సేవ్చేయండి',
                'help': 'సహాయం',
                'close': 'మూసివేయండి',
                'yes': 'అవును',
                'no': 'లేదు',
                'loading': 'లోడవుతోంది...',
                'step_4_of_10': 'దశ 4 / 10',
                'upload_medical_documents': 'వైద్య పత్రాలను అప్లోడ్ చేయండి',
                'upload_medical_documents_description': 'మెరుగైన అంచనాకు మీ ప్రిస్క్రిప్షన్లు, ల్యాబ్ రిపోర్టులు మరియు ఇతర వైద్య పత్రాలను అప్లోడ్ చేయండి',
                'listening_for_voice_commands': 'వాయిస్ కమాండ్లు వింటోంది...',
                'select_document_type': 'పత్రం రకాన్ని ఎంచుకోండి',
                'prescriptions': 'ప్రిస్క్రిప్షన్లు',
                'prescriptions_description': 'మునుపటి వైద్యుల ప్రిస్క్రిప్షన్లు మరియు మందుల జాబితాలు',
                'most_common': 'అత్యంత సాధారణం',
                'lab_reports': 'ల్యాబ్ రిపోర్టులు',
                'lab_reports_description': 'రక్త పరీక్షలు, మూత్ర పరీక్షలు, ఇమేజింగ్ ఫలితాలు, పాథాలజీ రిపోర్టులు',
                'discharge_summary': 'డిశ్చార్జ్ సారాంశం',
                'discharge_summary_description': 'ఆసుపత్రి డిశ్చార్జ్ సారాంశాలు మరియు చికిత్స రికార్డులు',
                'other_documents': 'ఇతర పత్రాలు',
                'other_documents_description': 'ఇన్సూరెన్స్ కార్డులు, రిఫరల్స్ మరియు ఇతర వైద్య పత్రాలు',
                'upload_methods': 'అప్లోడ్ పద్ధతులు',
                'upload_files': 'ఫైళ్లను అప్లోడ్ చేయండి',
                'drag_drop_or_browse': 'ఫైళ్లను ఇక్కడికి లాగి వదలండి లేదా బ్రౌజ్ చేయడానికి క్లిక్ చేయండి',
                'supported_formats': 'మద్దతు: JPG, PNG, PDF, TIFF',
                'choose_files': 'ఫైళ్లను ఎంచుకోండి',
                'camera_capture': 'కెమెరా క్యాప్చర్',
                'camera_capture_description': 'కెమెరాతో మీ పత్రాల ఫోటోలు తీసుకోండి',
                'start_camera': 'కెమెరా ప్రారంభించండి',
                'capture_photo': 'ఫోటో తీయండి',
                'stop_camera': 'కెమెరా ఆపండి',
                'processing_documents': 'పత్రాలు ప్రాసెస్ అవుతున్నాయి',
                'uploading': 'అప్లోడ్ అవుతోంది...',
                'processing_documents_wait': 'మీ పత్రాలను ప్రాసెస్ చేస్తున్నాము, దయచేసి వేచి ఉండండి...',
                'uploaded_documents': 'అప్లోడ్ చేసిన పత్రాలు',
                'no_documents_uploaded': '0 పత్రాలు అప్లోడ్ అయ్యాయి',
                'document_analysis_results': 'పత్ర విశ్లేషణ ఫలితాలు',
                'analysis_results_description': 'మీరు అప్లోడ్ చేసిన పత్రాల AI విశ్లేషణ',
                'prescription_timeline': 'ప్రిస్క్రిప్షన్ టైమ్‌లైన్',
                'select_lab_report_type': 'ల్యాబ్ రిపోర్ట్ రకాన్ని ఎంచుకోండి',
                'blood_tests': 'రక్త పరీక్షలు',
                'urine_tests': 'మూత్ర పరీక్షలు',
                'x_ray': 'ఎక్స్-రే',
                'mri_scan': 'MRI స్కాన్',
                'ct_scan': 'CT స్కాన్',
                'ultrasound': 'అల్ట్రాసౌండ్',
                'ecg_ekg': 'ECG/EKG',
                'biopsy_report': 'బయాప్సీ రిపోర్ట్',
                'pathology_report': 'పాథాలజీ రిపోర్ట్',
                'allergy_test': 'అలెర్జీ టెస్ట్',
                'hormone_test': 'హార్మోన్ టెస్ట్',
                'genetic_test': 'జెనెటిక్ టెస్ట్',
                'skip_for_now': 'ఇప్పటికి దాటవేయండి',
                'finish_report': 'క్లినికల్ అసెస్‌మెంట్‌కు కొనసాగండి',
                'document_preview': 'పత్రం ప్రివ్యూ',
                'extracted_text': 'సేకరించిన వచనం',
                'processing_document': 'పత్రం ప్రాసెస్ అవుతోంది...',
                'process_document': 'పత్రాన్ని ప్రాసెస్ చేయండి',
                'voice_instructions_document_upload': 'పత్రాల అప్లోడ్ కోసం వాయిస్ సూచనలు',
                'got_it': 'అర్థమైంది',
                'processing_documents_loading': 'పత్రాలు ప్రాసెస్ అవుతున్నాయి...',
                'emergency': 'అత్యవసరం',
                'processing': 'ప్రాసెస్ అవుతోంది...',
                'completed': 'పూర్తయింది',
                'error': 'లోపం',
                'language_changed_to_selected': 'భాష తెలుగుకు మార్చబడింది',
                'document_upload_welcome': 'పత్రాల అప్లోడ్‌కు స్వాగతం. ఇక్కడ మీరు ప్రిస్క్రిప్షన్లు, ల్యాబ్ రిపోర్టులు మరియు ఇతర వైద్య పత్రాలను అప్లోడ్ చేయవచ్చు. ఫైల్ అప్లోడ్ లేదా కెమెరా క్యాప్చర్ ఉపయోగించవచ్చు. వాయిస్ కమాండ్ల కోసం సహాయం అని చెప్పండి.'
                ,
                'aadhar_verification': 'ఆధార్ ధృవీకరణ',
                'step_1_5_of_10': 'దశ 1.5 / 10',
                'aadhar_verification_description': 'నమోదుకు ముందు ధృవీకరణ కోసం మీ ఆధార్ నంబర్ నమోదు చేయండి',
                'listening_for_response': 'మీ సమాధానం వింటోంది...',
                'important_notice': 'ముఖ్యమైన సూచన',
                'aadhar_notice_match': 'మీ ఆధార్ నంబర్ మా డాక్టర్ డేటాబేస్‌లో ఉన్న రికార్డ్‌తో సరిపోతే, మీరు నేరుగా సేవల ఎంపికకు వెళ్తారు. లేకపోతే, వ్యక్తిగత సమాచారం నమోదు కొనసాగుతుంది.',
                'aadhar_notice_note': 'గమనిక: ఈ సిస్టమ్‌లో ముందుగా నమోదు చేసుకున్న రోగులు మాత్రమే డేటాబేస్‌లో కనిపిస్తారు.',
                'aadhar_number': 'ఆధార్ నంబర్',
                'voice_input': 'వాయిస్ ఇన్‌పుట్',
                'aadhar_help_text': 'ధృవీకరణ కోసం మీ 12 అంకెల ఆధార్ నంబర్ నమోదు చేయండి',
                'verify_and_continue': 'ధృవీకరించి కొనసాగండి',
                'voice_commands_help': 'వాయిస్ కమాండ్లు మరియు సహాయం',
                'voice_input_for_aadhar': 'ఆధార్ కోసం వాయిస్ ఇన్‌పుట్',
                'voice_input_aadhar_intro': 'మైక్రోఫోన్ బటన్‌ను క్లిక్ చేసి మీ ఆధార్ నంబర్ చెప్పండి:',
                'voice_digit_instruction': 'ప్రతి అంకెను స్పష్టంగా చెప్పండి: "ఒకటి రెండు మూడు నాలుగు..."',
                'voice_clear_instruction': 'ఫీల్డ్‌ను క్లియర్ చేయడానికి "clear" అని చెప్పవచ్చు',
                'voice_natural_instruction': 'సహజంగా మాట్లాడండి - సిస్టమ్ మాటలను నంబర్లుగా మారుస్తుంది',
                'navigation_commands': 'నావిగేషన్ కమాండ్లు',
                'voice_verify_instruction': 'మీ ఆధార్ నంబర్ తనిఖీ చేయడానికి "verify" అని చెప్పండి',
                'voice_back_instruction': 'వినియోగదారు ఎంపికకు తిరిగి వెళ్లడానికి "back" అని చెప్పండి',
                'voice_help_instruction': 'సహాయం కోసం "help" అని చెప్పండి',
                'verifying_aadhar': 'ఆధార్ నంబర్ ధృవీకరించబడుతోంది...',
                'aadhar_voice_welcome': 'ధృవీకరణ కోసం మీ ఆధార్ నంబర్ నమోదు చేయండి. మీ నంబర్ మా రికార్డుల్లో ఉంటే, మీరు నేరుగా సేవలకు వెళ్తారు. లేకపోతే, నమోదు ప్రక్రియను పూర్తి చేస్తారు.',
                'aadhar_voice_unknown_command': 'ఆధార్ నంబర్ తనిఖీ చేయడానికి verify అని చెప్పండి, లేదా సహాయం కోసం help అని చెప్పండి.',
                'aadhar_field_cleared': 'ఆధార్ ఫీల్డ్ క్లియర్ చేయబడింది',
                'speak_aadhar_digits': 'దయచేసి మీ 12 అంకెల ఆధార్ నంబర్‌ను స్పష్టంగా, అంకె అంకెగా చెప్పండి.',
                'aadhar_field_focused': 'ఆధార్ నంబర్ ఫీల్డ్ ఎంచుకోబడింది. మీ 12 అంకెల ఆధార్ నంబర్ నమోదు చేయండి.',
                'voice_guidance_enabled': 'వాయిస్ మార్గదర్శకం ప్రారంభించబడింది',
                'valid_aadhar_required': 'దయచేసి ముందుగా సరైన 12 అంకెల ఆధార్ నంబర్ నమోదు చేయండి.',
                'verifying_aadhar_wait': 'మీ ఆధార్ నంబర్ ధృవీకరించబడుతోంది. దయచేసి వేచి ఉండండి.',
                'aadhar_not_found_voice': 'మీ ఆధార్ నంబర్ మా ప్రస్తుత రికార్డుల్లో లేదు. మీరు నమోదు ప్రక్రియకు వెళ్తారు.',
                'voice_help_displayed': 'వాయిస్ సహాయం సమాచారం చూపబడింది. ఆధార్ నంబర్ వాయిస్ ఇన్‌పుట్ మరియు నావిగేషన్ కమాండ్ల గురించి చదవవచ్చు.',
                'emergency_message': 'వైద్య అత్యవసర పరిస్థితిలో 108కి కాల్ చేయండి లేదా సమీప అత్యవసర గదికి వెంటనే వెళ్లండి.',
                'aadhar_number_confirmed': 'మీరు నమోదు చేసినది: {number}. కొనసాగడానికి verify అని చెప్పండి లేదా మార్చడానికి మళ్లీ చెప్పండి.',
                'patient_found_voice': 'తిరిగి స్వాగతం, {name}. మీ సమాచారం కనుగొనబడింది. మీరు రోగి సేవలకు తీసుకెళ్లబడతారు.'
            },
            'bn': {
                'welcome': 'স্বাগতম',
                'welcome_message': 'মেডিকিয়স্ক ডিজিটাল স্বাস্থ্য সেবায় স্বাগতম',
                'choose_user_type': 'অনুগ্রহ করে আপনার ব্যবহারকারীর ধরন নির্বাচন করুন।',
                'language_changed': 'ভাষা সফলভাবে পরিবর্তিত হয়েছে',
                'get_started': 'শুরু করুন',
                'our_services': 'আমাদের সেবা',
                'patient_registration': 'রোগী নিবন্ধন',
                'document_upload': 'নথি আপলোড',
                'ai_assessment': 'AI চিকিৎসা মূল্যায়ন',
                'continue': 'চালিয়ে যান',
                'back': 'পিছনে',
                'next': 'পরবর্তী',
                'submit': 'জমা দিন',
                'cancel': 'বাতিল',
                'save': 'সংরক্ষণ',
                'help': 'সাহায্য',
                'close': 'বন্ধ',
                'yes': 'হ্যাঁ',
                'no': 'না',
                    'loading': 'লোড হচ্ছে...',
                    'aadhar_verification': 'আধার যাচাইকরণ',
                    'patient_registration_page_title': 'রোগী নিবন্ধন - Medikiosk',
                    'selection_page_title': 'ব্যবহারকারী নির্বাচন - Medikiosk',
                    'healthcare_provider_registration': 'স্বাস্থ্যসেবা প্রদানকারী নিবন্ধন',
                    'aadhar_page_title': 'আধার যাচাইকরণ - Medikiosk',
                    'step_1_5_of_10': '১০টির মধ্যে ধাপ ১.৫',
                    'step_2_of_10': '১০টির মধ্যে ধাপ ২',
                    'registration_description': 'নিবন্ধন সম্পূর্ণ করতে অনুগ্রহ করে আপনার তথ্য দিন।',
                    'personal_information': 'ব্যক্তিগত তথ্য',
                    'basic_details_prompt': 'অনুগ্রহ করে আপনার প্রাথমিক তথ্য দিন।',
                    'full_name': 'পূর্ণ নাম',
                    'enter_full_name': 'আপনার পূর্ণ নাম লিখুন',
                    'government_id_name_help': 'সরকারি পরিচয়পত্রে থাকা নামটি লিখুন',
                    'phone_number': 'ফোন নম্বর',
                    'phone_help_text': 'দেশের কোড ছাড়া ১০ সংখ্যার মোবাইল নম্বর',
                    'enter_age': 'বয়স লিখুন',
                    'email_optional': 'ইমেল ঠিকানা (ঐচ্ছিক)',
                    'gender': 'লিঙ্গ',
                    'select_gender': 'লিঙ্গ নির্বাচন করুন',
                    'female': 'নারী',
                    'male': 'পুরুষ',
                    'non_binary': 'নন-বাইনারি',
                    'prefer_not_to_say': 'বলতে চাই না',
                    'select_blood_group': 'রক্তের গ্রুপ নির্বাচন করুন',
                    'unknown': 'অজানা',
                    'blood_pressure': 'রক্তচাপ (BP)',
                    'bp_help_text': 'সিস্টোলিক/ডায়াস্টোলিক বিন্যাসে রক্তচাপ লিখুন (যেমন, ১২০/৮০)',
                    'weight_label': 'ওজন (কেজি)',
                    'enter_weight_kg': 'কেজিতে ওজন লিখুন',
                    'weight_help_text': 'কিলোগ্রামে আপনার বর্তমান ওজন লিখুন',
                    'test_button': 'পরীক্ষার বোতাম',
                    'test_js_button': 'পরীক্ষা JS',
                    'registration_voice_full_name': 'আপনার পূর্ণ নাম স্পষ্ট করে বলুন।',
                    'registration_voice_phone': 'আপনার ১০ সংখ্যার ফোন নম্বরটি একেকটি সংখ্যা করে বলুন।',
                    'registration_voice_age': 'আপনার বয়স বলুন।',
                    'registration_voice_email': 'আপনার ইমেল ঠিকানা বলুন। @ এর জন্য অ্যাট এবং ডটের জন্য ডট বলুন।',
                    'registration_voice_aadhar': 'আপনার ১২ সংখ্যার আধার নম্বরটি একেকটি সংখ্যা করে বলুন।',
                    'registration_voice_bp': 'আপনার রক্তচাপ বলুন, যেমন ১২০ বাই ৮০।',
                    'registration_voice_weight': 'কিলোগ্রামে আপনার ওজন বলুন।',
                    'registration_you_said': 'আপনি বলেছেন: {value}। এটি কি সঠিক?',
                    'registration_field_cleared': 'ঘরটি মুছে দেওয়া হয়েছে',
                    'registration_voice_retry': 'বুঝতে পারিনি। আবার বলুন বা আরও স্পষ্ট করে বলুন।',
                    'registration_unknown_command': 'বুঝতে পারিনি। উপলব্ধ কমান্ডের জন্য সহায়তা বলুন।',
                    'registration_clear_form_confirmation': 'আপনি কি ফর্মের সব তথ্য মুছে ফেলতে চান?',
                    'registration_form_cleared': 'ফর্মের তথ্য মুছে দেওয়া হয়েছে। আবার শুরু করুন।',
                    'aadhar_verification_description': 'নিবন্ধন চালিয়ে যাওয়ার আগে যাচাইয়ের জন্য আপনার আধার নম্বর লিখুন।',
                    'listening_for_response': 'আপনার উত্তরের জন্য শুনছি...',
                    'important_notice': 'গুরুত্বপূর্ণ বিজ্ঞপ্তি',
                    'aadhar_notice_match': 'আপনার আধার নম্বর আমাদের চিকিৎসকের ডেটাবেসে থাকা কোনো রেকর্ডের সঙ্গে মিলে গেলে, আপনাকে সরাসরি পরিষেবা নির্বাচনের পাতায় নিয়ে যাওয়া হবে। অন্যথায়, আপনি ব্যক্তিগত তথ্য দিয়ে নিবন্ধন চালিয়ে যাবেন।',
                    'aadhar_notice_note': 'নোট: আগে এই সিস্টেমে নিবন্ধন করেছেন এমন রোগীদের তথ্যই শুধু ডেটাবেসে পাওয়া যাবে।',
                    'aadhar_number': 'আধার নম্বর',
                    'aadhar_help_text': 'যাচাইয়ের জন্য আপনার ১২ সংখ্যার আধার নম্বর লিখুন',
                    'patient_found': 'রোগী পাওয়া গেছে!',
                    'patient_information': 'রোগীর তথ্য',
                    'name': 'নাম',
                    'phone': 'ফোন',
                    'age': 'বয়স',
                    'years': 'বছর',
                    'blood_group': 'রক্তের গ্রুপ',
                    'last_visit': 'শেষ সাক্ষাৎ',
                    'doctor': 'চিকিৎসক',
                    'aadhar_not_found': 'বিদ্যমান রেকর্ডে আধার নম্বর পাওয়া যায়নি।',
                    'new_patient_registration': 'নতুন রোগীর নিবন্ধন',
                    'first_visit_registration': 'এটি আপনার প্রথম পরিদর্শন। আপনার চিকিৎসা রেকর্ড তৈরি করতে সম্পূর্ণ নিবন্ধন প্রক্রিয়া চালিয়ে যান।',
                    'redirecting_to_registration': 'নিবন্ধন ফর্মে পাঠানো হচ্ছে...',
                    'redirecting_to_patient_services': 'কয়েক সেকেন্ডের মধ্যে আপনাকে রোগী পরিষেবা পাতায় পাঠানো হবে...',
                    'confirm_go_back': 'ব্যবহারকারী নির্বাচনে ফিরে যেতে চান?',
                    'voice_input_unavailable': 'ভয়েস ইনপুট উপলব্ধ নয়',
                    'verify_and_continue': 'যাচাই করে এগিয়ে যান',
                    'voice_commands_help': 'ভয়েস কমান্ড ও সহায়তা',
                    'voice_guidance_toggle': 'ভয়েস নির্দেশনা চালু বা বন্ধ করুন',
                    'voice_input': 'ভয়েস ইনপুট',
                    'voice_input_for_aadhar': 'আধার নম্বরের জন্য ভয়েস ইনপুট',
                    'voice_input_aadhar_intro': 'মাইক্রোফোন বোতামে চাপ দিন এবং আপনার আধার নম্বর বলুন:',
                    'voice_digit_instruction': 'প্রতিটি সংখ্যা স্পষ্ট করে বলুন: শূন্য, এক, দুই, তিন...',
                    'voice_clear_instruction': 'ঘরটি মুছতে "মুছুন" বলুন',
                    'voice_natural_instruction': 'স্বাভাবিকভাবে বলুন; সিস্টেম কথাকে সংখ্যায় রূপান্তর করবে',
                    'navigation_commands': 'নেভিগেশন কমান্ড',
                    'voice_verify_instruction': 'আধার নম্বর যাচাই করতে "যাচাই করুন" বলুন',
                    'voice_back_instruction': 'ব্যবহারকারী নির্বাচনে ফিরতে "পিছনে যান" বলুন',
                    'voice_help_instruction': 'সহায়তার জন্য "সহায়তা" বলুন',
                    'got_it': 'বুঝেছি',
                    'verifying_aadhar': 'আধার নম্বর যাচাই করা হচ্ছে...',
                    'emergency': 'জরুরি সহায়তা',
                    'language_changed_to_selected': 'ভাষা বাংলায় পরিবর্তন করা হয়েছে',
                    'aadhar_voice_welcome': 'যাচাইয়ের জন্য আপনার আধার নম্বর লিখুন। নম্বরটি আমাদের রেকর্ডে থাকলে আপনাকে সরাসরি পরিষেবা পাতায় নিয়ে যাওয়া হবে। না থাকলে নিবন্ধন সম্পূর্ণ করতে হবে।',
                    'aadhar_voice_unknown_command': 'আধার নম্বর যাচাই করতে "যাচাই করুন" বলুন, অথবা সহায়তার জন্য "সহায়তা" বলুন।',
                    'aadhar_field_cleared': 'আধার নম্বরের ঘরটি মুছে দেওয়া হয়েছে',
                    'speak_aadhar_digits': 'আপনার ১২ সংখ্যার আধার নম্বরটি স্পষ্ট করে, একবারে একটি সংখ্যা বলুন।',
                    'aadhar_field_focused': 'আধার নম্বরের ঘরটি নির্বাচন করা হয়েছে। আপনার ১২ সংখ্যার আধার নম্বর লিখুন।',
                    'voice_guidance_enabled': 'ভয়েস নির্দেশনা চালু হয়েছে',
                    'valid_aadhar_required': 'আগে একটি সঠিক ১২ সংখ্যার আধার নম্বর লিখুন।',
                    'verifying_aadhar_wait': 'আপনার আধার নম্বর যাচাই করা হচ্ছে। অনুগ্রহ করে অপেক্ষা করুন।',
                    'aadhar_not_found_voice': 'আপনার আধার নম্বরটি আমাদের রেকর্ডে নেই। আপনাকে নিবন্ধন প্রক্রিয়ায় নিয়ে যাওয়া হবে।',
                    'voice_help_displayed': 'ভয়েস সহায়তার তথ্য দেখানো হয়েছে। আধার নম্বর বলা এবং নেভিগেশন কমান্ড সম্পর্কে নির্দেশনা পড়ুন।',
                    'emergency_message': 'চিকিৎসাজনিত জরুরি অবস্থায় ১০৮ নম্বরে কল করুন অথবা নিকটস্থ জরুরি বিভাগে যান।',
                    'aadhar_number_confirmed': 'আপনি বলেছেন: {number}। এগোতে "যাচাই করুন" বলুন, অথবা নম্বর বদলাতে আবার বলুন।',
                    'patient_found_voice': 'আবার স্বাগতম, {name}। আপনার তথ্য পাওয়া গেছে। আপনাকে রোগী পরিষেবা পাতায় নিয়ে যাওয়া হবে।',
                    'landing_get_started_voice': 'আপনাকে ব্যবহারকারী নির্বাচনের পাতায় নিয়ে যাওয়া হচ্ছে।',
                    'landing_services_voice': 'পরিষেবা অংশে নিয়ে যাওয়া হচ্ছে।',
                    'landing_help_voice': 'পাতায় চলাচল করতে শুরু করুন, আরও জানুন, পরিষেবা, সম্পর্কে, অথবা যোগাযোগ বলুন।',
                    'landing_unknown_voice': 'আমি বুঝতে পারিনি। উপলব্ধ কমান্ডের জন্য সহায়তা বলুন।'
            },
            'mr': {
                'welcome': 'स्वागत आहे',
                'welcome_message': 'मेडिकिऑस्क डिजिटल आरोग्य सेवांमध्ये आपले स्वागत आहे',
                'choose_user_type': 'कृपया आपला वापरकर्ता प्रकार निवडा.',
                'language_changed': 'भाषा यशस्वीरित्या बदलली',
                'get_started': 'प्रारंभ करा',
                'our_services': 'आमच्या सेवा',
                'patient_registration': 'रुग्ण नोंदणी',
                'document_upload': 'दस्तऐवज अपलोड',
                'ai_assessment': 'AI वैद्यकीय मूल्यांकन',
                'continue': 'पुढे जा',
                'back': 'मागे',
                'next': 'पुढील',
                'submit': 'सबमिट करा',
                'cancel': 'रद्द करा',
                'save': 'जतन करा',
                'help': 'मदत',
                'close': 'बंद करा',
                'yes': 'होय',
                'no': 'नाही',
                'loading': 'लोड होत आहे...'
            },
            'gu': {
                'welcome': 'સ્વાગત છે',
                'welcome_message': 'મેડિકિઓસ્ક ડિજિટલ આરોગ્ય સેવાઓમાં આપનું સ્વાગત છે',
                'choose_user_type': 'કૃપા કરીને તમારા વપરાશકર્તા પ્રકાર પસંદ કરો.',
                'language_changed': 'ભાષા સફળતાપૂર્વક બદલાઈ',
                'get_started': 'શરૂ કરો',
                'our_services': 'અમારી સેવાઓ',
                'patient_registration': 'દર્દી નોંધણી',
                'document_upload': 'દસ્તાવેજ અપલોડ',
                'ai_assessment': 'AI તબીબી મૂલ્યાંકન',
                'continue': 'ચાલુ રાખો',
                'back': 'પાછા',
                'next': 'આગળ',
                'submit': 'સબમિટ કરો',
                'cancel': 'રદ કરો',
                'save': 'સાચવો',
                'help': 'મદદ',
                'close': 'બંધ કરો',
                'yes': 'હા',
                'no': 'ના',
                'loading': 'લોડ થઈ રહ્યું છે...'
            },
            'kn': {
                'welcome': 'ಸ್ವಾಗತ',
                'welcome_message': 'ಮೆಡಿಕಿಯಾಸ್ಕ್ ಡಿಜಿಟಲ್ ಆರೋಗ್ಯ ಸೇವೆಗಳಿಗೆ ಸ್ವಾಗತ',
                'choose_user_type': 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಬಳಕೆದಾರ ಪ್ರಕಾರವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
                'language_changed': 'ಭಾಷೆ ಯಶಸ್ವಿಯಾಗಿ ಬದಲಾಯಿತು',
                'get_started': 'ಪ್ರಾರಂಭಿಸಿ',
                'our_services': 'ನಮ್ಮ ಸೇವೆಗಳು',
                'patient_registration': 'ರೋಗಿ ನೋಂದಣಿ',
                'document_upload': 'ದಸ್ತಾವೇಜನ್ನು ಅಪ್ಲೋಡ್',
                'ai_assessment': 'AI ವೈದ್ಯಕೀಯ ಮೌಲ್ಯಮಾಪನ',
                'continue': 'ಮುಂದುವರಿಸಿ',
                'back': 'ಹಿಂದೆ',
                'next': 'ಮುಂದೆ',
                'submit': 'ಸಲ್ಲಿಸಿ',
                'cancel': 'ರದ್ದುಮಾಡಿ',
                'save': 'ಉಳಿಸಿ',
                'help': 'ಸಹಾಯ',
                'close': 'ಮುಚ್ಚಿ',
                'yes': 'ಹೌದು',
                'no': 'ಇಲ್ಲ',
                'loading': 'ಲೋಡ್ ಆಗುತ್ತಿದೆ...'
            },
            'ml': {
                'welcome': 'സ്വാഗതം',
                'welcome_message': 'മെഡിക്കിയാസ്ക് ഡിജിറ്റൽ ആരോഗ്യ സേവനങ്ങളിലേക്ക് സ്വാഗതം',
                'choose_user_type': 'ദയവായി നിങ്ങളുടെ ഉപയോക്തൃ തരം തിരഞ്ഞെടുക്കുക.',
                'language_changed': 'ഭാഷ വിജയകരമായി മാറ്റി',
                'get_started': 'ആരംഭിക്കുക',
                'our_services': 'ഞങ്ങളുടെ സേവനങ്ങൾ',
                'patient_registration': 'രോഗി രജിസ്ട്രേഷൻ',
                'document_upload': 'പ്രമാണം അപ്‌ലോഡ്',
                'ai_assessment': 'AI മെഡിക്കൽ വിലയിരുത്തൽ',
                'continue': 'തുടരുക',
                'back': 'മടങ്ങുക',
                'next': 'അടുത്തത്',
                'submit': 'സമർപ്പിക്കുക',
                'cancel': 'റദ്ദാക്കുക',
                'save': 'സംരക്ഷിക്കുക',
                'help': 'സഹായം',
                'close': 'അടയ്ക്കുക',
                'yes': 'അതെ',
                'no': 'ഇല്ല',
                'loading': 'ലോഡ് ചെയ്യുന്നു...'
            },
            'pa': {
                'welcome': 'ਜੀ ਆਇਆਂ ਨੂੰ',
                'welcome_message': 'ਮੇਡਿਕਿਓਸਕ ਡਿਜੀਟਲ ਸਿਹਤ ਸੇਵਾਵਾਂ ਵਿੱਚ ਤੁਹਾਡਾ ਸਵਾਗਤ ਹੈ',
                'choose_user_type': 'ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਉਪਭੋਗਤਾ ਕਿਸਮ ਚੁਣੋ।',
                'language_changed': 'ਭਾਸ਼ਾ ਸਫਲਤਾਪੂਰਵਕ ਬਦਲੀ ਗਈ',
                'get_started': 'ਸ਼ੁਰੂ ਕਰੋ',
                'our_services': 'ਸਾਡੀਆਂ ਸੇਵਾਵਾਂ',
                'patient_registration': 'ਮਰੀਜ਼ ਰਜਿਸਟ੍ਰੇਸ਼ਨ',
                'document_upload': 'ਦਸਤਾਵੇਜ਼ ਅਪਲੋਡ',
                'ai_assessment': 'AI ਡਾਕਟਰੀ ਮੁਲਾਂਕਣ',
                'continue': 'ਜਾਰੀ ਰੱਖੋ',
                'back': 'ਪਿੱਛੇ',
                'next': 'ਅਗਲਾ',
                'submit': 'ਜਮ੍ਹਾਂ ਕਰੋ',
                'cancel': 'ਰੱਦ ਕਰੋ',
                'save': 'ਸੰਭਾਲੋ',
                'help': 'ਮਦਦ',
                'close': 'ਬੰਦ ਕਰੋ',
                'yes': 'ਹਾਂ',
                'no': 'ਨਹੀਂ',
                'loading': 'ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ...'
            },
            'or': {
                'welcome': 'ସ୍ୱାଗତ',
                'welcome_message': 'ମେଡିକିଓସ୍କ ଡିଜିଟାଲ ସ୍ୱାସ୍ଥ୍ୟ ସେବାକୁ ସ୍ୱାଗତ',
                'choose_user_type': 'ଦୟାକରି ଆପଣଙ୍କର ବ୍ୟବହାରକାରୀ ପ୍ରକାର ଚୟନ କରନ୍ତୁ।',
                'language_changed': 'ଭାଷା ସଫଳତାର ସହିତ ପରିବର୍ତ୍ତନ ହେଲା',
                'get_started': 'ଆରମ୍ଭ କରନ୍ତୁ',
                'our_services': 'ଆମର ସେବାସମୂହ',
                'patient_registration': 'ରୋଗୀ ପଞ୍ଜୀକରଣ',
                'document_upload': 'ଦସ୍ତାବିଜ ଅପଲୋଡ୍',
                'ai_assessment': 'AI ଡାକ୍ତରୀ ମୂଲ୍ୟାଙ୍କନ',
                'continue': 'ଜାରି ରଖନ୍ତୁ',
                'back': 'ପଛକୁ',
                'next': 'ପରବର୍ତ୍ତୀ',
                'submit': 'ଦାଖଲ କରନ୍ତୁ',
                'cancel': 'ବାତିଲ କରନ୍ତୁ',
                'save': 'ସାଇତ କରନ୍ତୁ',
                'help': 'ସାହାଯ୍ୟ',
                'close': 'ବନ୍ଦ କରନ୍ତୁ',
                'yes': 'ହଁ',
                'no': 'ନା',
                'loading': 'ଲୋଡ୍ ହେଉଛି...'
            }
        };
    }

    // Get translation for a key
    translate(key, fallback = key) {
        const languageTranslation = this.translations[this.currentLanguage]?.[key];
        if (languageTranslation) return languageTranslation;

        const englishText = this.translations.en?.[key] || this.translationFallbacks.get(key);
        return this.runtimeTranslations[this.currentLanguage]?.[englishText]
            || englishText
            || fallback;
    }

    loadRuntimeTranslations() {
        try {
            return JSON.parse(localStorage.getItem('medikiosk_ui_translations_v1') || '{}');
        } catch {
            return {};
        }
    }

    saveRuntimeTranslations() {
        try {
            localStorage.setItem('medikiosk_ui_translations_v1', JSON.stringify(this.runtimeTranslations));
        } catch (error) {
            console.warn('Could not cache UI translations:', error);
        }
    }

    captureStaticContent() {
        if (!document.body) return;

        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const node = walker.currentNode;
            if (node.nodeValue.trim()) {
                this.staticTextNodes.add(node);
                this.originalTextByNode.set(node, node.nodeValue);
            }
        }

        document.querySelectorAll('[placeholder], [title]').forEach(element => {
            this.staticAttributes.set(element, {
                placeholder: element.getAttribute('placeholder'),
                title: element.getAttribute('title')
            });
        });

        document.querySelectorAll('[data-translate]').forEach(element => {
            const key = element.getAttribute('data-translate');
            const text = element.textContent.trim();
            if (key && text && !this.translations.en?.[key]) this.translationFallbacks.set(key, text);
        });

        document.querySelectorAll('[data-translate-placeholder], [data-translate-title]').forEach(element => {
            ['placeholder', 'title'].forEach(attribute => {
                const key = element.getAttribute(`data-translate-${attribute}`);
                const text = this.staticAttributes.get(element)?.[attribute]?.trim();
                if (key && text && !this.translations.en?.[key]) this.translationFallbacks.set(key, text);
            });
        });
    }

    rebuildTranslationIndex() {
        Object.entries(this.translations.en || {}).forEach(([key, text]) => {
            if (typeof text === 'string' && !this.translationKeysByEnglishText.has(text.trim())) {
                this.translationKeysByEnglishText.set(text.trim(), key);
            }
        });

        Object.entries(this.staticTextKeys || {}).forEach(([text, key]) => {
            this.translationKeysByEnglishText.set(text.trim(), key);
        });
        this.translationFallbacks.forEach((text, key) => {
            if (!this.translationKeysByEnglishText.has(text.trim())) {
                this.translationKeysByEnglishText.set(text.trim(), key);
            }
        });
    }

    observePageChanges() {
        if (!document.body || !window.MutationObserver) return;

        this.pageObserver = new MutationObserver(records => {
            if (records.some(record => record.addedNodes.length > 0)) {
                this.updatePageText(false);
            }
        });
        this.pageObserver.observe(document.body, { childList: true, subtree: true });
    }

    async requestTranslations(texts, language = this.currentLanguage) {
        if (!['hi', 'bn'].includes(language) || window.location.protocol === 'file:') return;

        const uniqueTexts = [...new Set(texts.map(text => text.trim()).filter(Boolean))];
        const waiting = [];
        const newTexts = [];
        uniqueTexts.forEach(text => {
            if (this.runtimeTranslations[language]?.[text]) return;
            const requestKey = `${language}\u0000${text}`;
            const pending = this.translationPromises.get(requestKey);
            if (pending) waiting.push(pending);
            else newTexts.push(text);
        });

        const retryAfter = this.translationRetryAfter.get(language) || 0;
        if (newTexts.length && Date.now() >= retryAfter) {
            const batches = [];
            let batch = [];
            let batchLength = 0;
            newTexts.forEach(text => {
                if (batch.length >= 80 || batchLength + text.length > 20000) {
                    batches.push(batch);
                    batch = [];
                    batchLength = 0;
                }
                batch.push(text);
                batchLength += text.length;
            });
            if (batch.length) batches.push(batch);

            batches.forEach(batchTexts => {
                const request = fetch('/api/translate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ language, texts: batchTexts })
                }).then(async response => {
                    const payload = await response.json();
                    if (!response.ok || !Array.isArray(payload.translations)) {
                        throw new Error(payload.error || 'UI translation request failed');
                    }

                    if (!this.runtimeTranslations[language]) this.runtimeTranslations[language] = {};
                    batchTexts.forEach((text, index) => {
                        const translation = payload.translations[index];
                        if (typeof translation === 'string' && translation.trim()) {
                            this.runtimeTranslations[language][text] = translation.trim();
                        }
                    });
                    this.saveRuntimeTranslations();
                }).catch(error => {
                    this.translationRetryAfter.set(language, Date.now() + 60000);
                    console.warn(`Could not load ${language} UI translations:`, error.message);
                }).finally(() => {
                    batchTexts.forEach(text => this.translationPromises.delete(`${language}\u0000${text}`));
                    this.updatePageText(false);
                });

                batchTexts.forEach(text => this.translationPromises.set(`${language}\u0000${text}`, request));
                waiting.push(request);
            });
        }

        await Promise.all(waiting);
    }

    async ensurePageTranslations() {
        const language = this.currentLanguage;
        if (!['hi', 'bn'].includes(language)) return;

        const texts = new Set();
        Object.entries(this.translations.en || {}).forEach(([key, text]) => {
            if (typeof text === 'string' && !this.translations[language]?.[key]) texts.add(text);
        });
        this.translationFallbacks.forEach((text, key) => {
            if (!this.translations[language]?.[key]) texts.add(text);
        });

        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const node = walker.currentNode;
            if (!this.staticTextNodes.has(node) || this.isExcludedTextNode(node)
                || node.parentElement.closest('[data-translate]')) continue;
            const originalText = this.originalTextByNode.get(node)?.trim();
            if (originalText && !this.translationKeysByEnglishText.has(originalText)) texts.add(originalText);
        }

        document.querySelectorAll('[placeholder], [title]').forEach(element => {
            const originals = this.staticAttributes.get(element);
            if (!originals) return;
            ['placeholder', 'title'].forEach(attribute => {
                const text = originals[attribute]?.trim();
                if (text && !this.translationKeysByEnglishText.has(text)) texts.add(text);
            });
        });

        await this.requestTranslations([...texts], language);
        this.updatePageText(false);
    }

    isExcludedTextNode(node) {
        const parent = node.parentElement;
        if (!parent || ['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE', 'PRE'].includes(parent.tagName)) return true;
        if (parent.tagName === 'OPTION' && parent.closest('select#language')) return true;
        return Boolean(parent.closest('[data-no-translate], [data-user-content], [data-patient-data], [data-dynamic-content], [contenteditable="true"], input, textarea, select, .patient-name, .patient-phone, .patient-age, .user-name, .doctor-name, .chat-message, .conversation-message, .transcript'));
    }

    async translatePhrase(key, fallback = key) {
        const language = this.currentLanguage;
        const sourceText = this.translations.en?.[key] || fallback;
        if (language === 'en' || this.translations[language]?.[key] || this.runtimeTranslations[language]?.[sourceText]) {
            return this.translate(key, fallback);
        }

        await this.requestTranslations([sourceText], language);
        return this.translate(key, fallback);
    }

    // Set current language
    setLanguage(languageCode) {
        const normalizedCode = this.normalizeLanguageCode(languageCode);
        if (this.supportedLanguages[normalizedCode]) {
            this.currentLanguage = normalizedCode;
            localStorage.setItem('medikiosk_language', normalizedCode);

            // Update page text
            this.updatePageText();

            // Update voice recognition language
            this.updateVoiceLanguage();

            return true;
        }
        return false;
    }

    // Get current language
    getCurrentLanguage() {
        return this.currentLanguage;
    }

    // Get supported languages list
    getSupportedLanguages() {
        return this.supportedLanguages;
    }

    // Get voice language code for current language
    getVoiceLanguage() {
        const lang = this.supportedLanguages[this.currentLanguage];
        return lang?.voice || 'en-IN';
    }

    // Update voice recognition language
    updateVoiceLanguage() {
        if (window.Medikiosk && window.Medikiosk.recognition) {
            try {
                const voiceLang = this.getVoiceLanguage();
                window.Medikiosk.recognition.lang = voiceLang;
                console.log('Voice recognition language updated to:', voiceLang);
            } catch (error) {
                console.warn('Could not update voice recognition language:', error);
            }
        }
    }

    // Update all text on current page
    updatePageText(requestMissingTranslations = true) {
        document.documentElement.lang = this.currentLanguage;

        // Update elements with data-translate attribute
        document.querySelectorAll('[data-translate]').forEach(element => {
            const key = element.getAttribute('data-translate');
            const translation = this.translate(key);
            if (translation !== key && element.textContent !== translation) {
                element.textContent = translation;
            }
        });

        // Update placeholders
        document.querySelectorAll('[data-translate-placeholder]').forEach(element => {
            const key = element.getAttribute('data-translate-placeholder');
            const translation = this.translate(key);
            if (translation !== key) {
                element.placeholder = translation;
            }
        });

        // Update titles
        document.querySelectorAll('[data-translate-title]').forEach(element => {
            const key = element.getAttribute('data-translate-title');
            const translation = this.translate(key);
            if (translation !== key) {
                element.title = translation;
            }
        });

        document.querySelectorAll('[data-translate-aria]').forEach(element => {
            const key = element.getAttribute('data-translate-aria');
            const translation = this.translate(key);
            if (translation !== key) element.setAttribute('aria-label', translation);
        });

        document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(element => {
            this.translateAttribute(element, 'placeholder');
        });

        document.querySelectorAll('[title]:not([data-translate-title])').forEach(element => {
            this.translateAttribute(element, 'title');
        });

        this.translateStaticTextNodes();
        if (requestMissingTranslations) this.ensurePageTranslations();
    }

    translateAttribute(element, attribute) {
        const storedKey = element.dataset[`${attribute}TranslationKey`];
        const currentText = element.getAttribute(attribute);
        if (currentText === null) return;

        const originalText = this.staticAttributes.get(element)?.[attribute] || currentText;
        const key = storedKey || this.translationKeysByEnglishText.get(originalText.trim());
        const translation = this.currentLanguage === 'en'
            ? originalText
            : key
                ? this.translate(key, originalText)
                : this.runtimeTranslations[this.currentLanguage]?.[originalText.trim()] || originalText;

        if (key) element.dataset[`${attribute}TranslationKey`] = key;
        if (currentText !== translation) element.setAttribute(attribute, translation);
    }

    translateStaticTextNodes() {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
            acceptNode: (node) => {
                if (!node.nodeValue.trim() || this.isExcludedTextNode(node)
                    || node.parentElement.closest('[data-translate]')) return NodeFilter.FILTER_REJECT;
                return NodeFilter.FILTER_ACCEPT;
            }
        });

        const nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        nodes.forEach(node => {
            const original = this.originalTextByNode.get(node) || node.nodeValue;
            if (!this.originalTextByNode.has(node)) this.originalTextByNode.set(node, original);
            const text = original.trim();
            const key = this.textTranslationKeys.get(node)
                || this.translationKeysByEnglishText.get(text);
            if (key) this.textTranslationKeys.set(node, key);
            const translation = this.currentLanguage === 'en'
                ? text
                : key
                    ? this.translate(key, text)
                    : this.runtimeTranslations[this.currentLanguage]?.[text] || text;

            if (node.nodeValue.trim() !== translation) {
                const leadingSpace = original.match(/^\s*/)[0];
                const trailingSpace = original.match(/\s*$/)[0];
                node.nodeValue = `${leadingSpace}${translation}${trailingSpace}`;
            }
        });
    }
}

// Initialize language manager
window.LanguageManager = new LanguageManager();
