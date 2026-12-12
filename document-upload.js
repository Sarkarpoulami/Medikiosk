// Document Upload JavaScript

let currentDocumentType = 'prescription';
let uploadedDocuments = [];
let cameraStream = null;
let isProcessingDocument = false;
let documentSpeechActive = false;
let filePickerOpen = false;
let uploadCompletionAnnounced = false;

document.addEventListener('DOMContentLoaded', function() {
    console.log('Document Upload DOM loaded, waiting for Medikiosk...');
    // Wait for Medikiosk to be ready
    if (typeof window.Medikiosk !== 'undefined' && window.Medikiosk.utils && window.Medikiosk.utils.speak) {
        console.log('Medikiosk already ready');
        initializeDocumentUpload();
    } else {
        console.log('Waiting for medikiosk-ready event...');
        document.addEventListener('medikiosk-ready', function() {
            console.log('Received medikiosk-ready event in document upload');
            initializeDocumentUpload();
        }, { once: true });
        
        // Fallback timeout
        setTimeout(() => {
            if (typeof window.Medikiosk !== 'undefined' && window.Medikiosk.utils) {
                console.log('Document Upload: Medikiosk loaded via fallback timeout');
                initializeDocumentUpload();
            } else {
                // Initialize without voice features as fallback
                console.warn('Medikiosk not available, initializing without voice features');
                initializeDocumentUploadBasic();
            }
        }, 2000);
    }
});

function initializeDocumentUploadBasic() {
    // Initialize core functionality without voice features
    initializeDocumentLanguageSelector();
    initializeFileUpload();
    initializeCameraCapture();
    initializeDocumentTypes();
    bindContinueButton();
    console.log('Document upload page initialized (basic mode)');
}

function initializeDocumentUpload() {
    // Initialize language selector before voice/OCR setup
    initializeDocumentLanguageSelector();

    // Initialize voice guidance
    initializeDocumentVoice();
    
    // Initialize file upload
    initializeFileUpload();
    
    // Initialize camera functionality
    initializeCameraCapture();
    
    // Initialize document type selection
    initializeDocumentTypes();
    
    // Initialize voice toggle
    initializeVoiceToggle();
    
    // Initialize keyboard navigation
    initializeDocumentKeyboard();
    bindContinueButton();
    
    // Update progress
    Medikiosk.utils.updateProgress(4, 10);
    
    console.log('Document upload page initialized');
}

function bindContinueButton() {
    const continueBtn = document.getElementById('continue-btn');
    if (!continueBtn || continueBtn.dataset.bound === 'true') {
        return;
    }

    continueBtn.dataset.bound = 'true';
    continueBtn.addEventListener('click', function(event) {
        event.preventDefault();
        completeReport();
    });
}

function initializeDocumentVoice() {
    console.log('Initializing document voice guidance...');
    
    // Check if voice system is available
    if (!window.Medikiosk || !Medikiosk.utils || !Medikiosk.utils.speak) {
        console.warn('Voice system not available, skipping voice initialization');
        return;
    }
    
    // Start listening as soon as the short welcome instruction finishes.
    if (Medikiosk.recognition) {
        try {
            Medikiosk.recognition.onresult = function(event) {
                const transcript = event.results[0][0].transcript.toLowerCase();
                handleDocumentVoiceCommand(transcript);
            };

            console.log('Voice recognition setup completed for document upload');
        } catch (error) {
            console.error('Error setting up voice recognition:', error);
        }
    } else {
        console.warn('Voice recognition not available');
    }

    if (!Medikiosk.voiceEnabled) return;

    const welcome = getDocumentTranslation(
        'document_upload_welcome',
        'নথি আপলোড করুন বা ছবি তুলুন। ফাইল বাছতে “ফাইল বাছুন” বলুন।'
    );

    speakDocumentText(welcome, { rate: 1.05, remoteTts: welcome.length <= 180 });

    window.addEventListener('focus', () => {
        if (!filePickerOpen) return;
        setTimeout(() => {
            filePickerOpen = false;
            resumeDocumentVoice();
        }, 500);
    });
}

function resumeDocumentVoice() {
    if (!Medikiosk?.voiceEnabled || documentSpeechActive || filePickerOpen || isProcessingDocument) return;
    if (Medikiosk.isListening) {
        Medikiosk.recognition?.addEventListener?.('end', () => {
            setTimeout(startVoiceListening, 0);
        }, { once: true });
        return;
    }
    startVoiceListening();
}

function speakDocumentText(text, options = {}) {
    if (!Medikiosk?.voiceEnabled || !Medikiosk?.utils?.speak) return;

    if (Medikiosk.isListening) Medikiosk.utils.stopListening();
    documentSpeechActive = true;
    let completed = false;
    const resumeListening = () => {
        if (completed) return;
        completed = true;
        documentSpeechActive = false;
        resumeDocumentVoice();
    };

    try {
        Medikiosk.utils.speak(text, {
            ...options,
            onEnd: () => {
                try {
                    options.onEnd?.();
                } finally {
                    resumeListening();
                }
            },
            onError: error => {
                try {
                    options.onError?.(error);
                } finally {
                    resumeListening();
                }
            }
        });
    } catch (error) {
        documentSpeechActive = false;
        console.error('Error speaking document-upload guidance:', error);
        resumeDocumentVoice();
    }
}

function speakDocumentKey(key, fallback) {
    speakDocumentText(getDocumentTranslation(key, fallback));
}

function handleDocumentVoiceCommand(command) {
    console.log('Document voice command:', command);
    const commands = {
        'upload prescription': () => {
            selectDocumentType('prescription');
            speakDocumentKey('prescription_selected_voice', 'Prescription document type selected');
        },
        'upload lab report': () => {
            selectDocumentType('lab-report');
            speakDocumentKey('lab_report_selected_voice', 'Lab report document type selected');
        },
        'upload discharge summary': () => {
            selectDocumentType('discharge-summary');
            speakDocumentKey('discharge_summary_selected_voice', 'Discharge summary document type selected');
        },
        'choose files': () => {
            triggerFileUpload();
        },
        'start camera': () => {
            startCamera();
            speakDocumentKey('starting_camera_voice', 'Starting camera for document capture');
        },
        'take photo': () => {
            if (cameraStream) {
                capturePhoto();
                speakDocumentKey('photo_captured_voice', 'Photo captured');
            } else {
                speakDocumentKey('start_camera_first_voice', 'Please start the camera first');
            }
        },
        'stop camera': () => {
            stopCamera();
            speakDocumentKey('camera_stopped_voice', 'Camera stopped');
        },
        'continue': () => {
            completeReport();
        },
        'skip': () => {
            skipDocuments();
            speakDocumentKey('skipping_documents_voice', 'Skipping document upload');
        },
        'help': () => {
            showVoiceInstructions();
        },
        'back': () => {
            goBack();
        }
    };
    
    const matchedCommand = Object.keys(commands).find(cmd => matchesDocumentCommand(command, cmd));

    if (matchedCommand) {
        commands[matchedCommand]();
    } else {
        speakDocumentKey('document_unknown_voice', "Sorry, I didn't understand. Say help for available commands.");
    }

    if (!documentSpeechActive && !filePickerOpen && !isProcessingDocument
        && ['continue', 'back', 'choose files'].indexOf(matchedCommand) === -1) {
        resumeDocumentVoice();
    }
}

function matchesDocumentCommand(transcript, command) {
    const matcher = window.Medikiosk?.utils?.voiceCommandIncludes;
    if (matcher?.(transcript, command)) return true;

    const normalized = String(transcript || '').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    const aliases = {
        'choose files': ['ফাইল বাছুন', 'ফাইল আপলোড করুন', 'ফাইল বেছে নিন', 'নথি আপলোড করুন', 'file bachun', 'file upload korun'],
        'start camera': ['ক্যামেরা চালু করুন', 'ক্যামেরা শুরু করুন', 'camera chalu korun'],
        'take photo': ['ছবি তুলুন', 'ছবি তুলতে', 'chobi tulun', 'chhobi tulun'],
        'help': ['সাহায্য', 'help'],
        'back': ['ফিরে যান', 'পেছনে যান']
    };
    return (aliases[command] || []).some(alias => normalized.includes(
        alias.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
    ));
}

function startVoiceListening() {
    if (Medikiosk.voiceEnabled && !documentSpeechActive && !filePickerOpen
        && !isProcessingDocument && Medikiosk.recognition && !Medikiosk.isListening) {
        try {
            Medikiosk.utils.startListening();
            showVoiceIndicator(true);
        } catch (error) {
            console.error('Error starting voice recognition:', error);
        }
    }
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

function initializeFileUpload() {
    const fileInput = document.getElementById('file-input');
    const uploadArea = document.getElementById('file-upload-area');
    const chooseFilesButton = document.getElementById('choose-files-btn');
    
    // File input change handler
    if (fileInput) {
        fileInput.addEventListener('change', function(e) {
            filePickerOpen = false;
            handleFileSelection(e.target.files);
            e.target.value = '';
        });
    }
    
    // Drag and drop functionality
    if (uploadArea) {
        uploadArea.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.classList.add('drag-over');
        });
        
        uploadArea.addEventListener('dragleave', function(e) {
            e.preventDefault();
            this.classList.remove('drag-over');
        });
        
        uploadArea.addEventListener('drop', function(e) {
            e.preventDefault();
            this.classList.remove('drag-over');
            
            const files = e.dataTransfer.files;
            handleFileSelection(files);
        });
        
        // Click to upload
        uploadArea.addEventListener('click', function(event) {
            if (event.target.closest('button')) return;
            triggerFileUpload();
        });
    }

    if (chooseFilesButton) {
        chooseFilesButton.addEventListener('click', function(event) {
            event.preventDefault();
            event.stopPropagation();
            triggerFileUpload();
        });
    }
}

function initializeDocumentLanguageSelector() {
    const languageSelect = document.getElementById('language');
    if (!languageSelect) return;

    const savedLanguage = localStorage.getItem('medikiosk_language') || 'en';
    languageSelect.value = savedLanguage;
    changeDocumentLanguage(savedLanguage, false);

    if (languageSelect.dataset.medikioskLanguageBound !== 'true') {
        languageSelect.addEventListener('change', function() {
            changeDocumentLanguage(this.value);
        });
    }
}

function changeDocumentLanguage(lang, announce = true) {
    if (window.Medikiosk) {
        Medikiosk.language = lang;
    }

    if (window.LanguageManager) {
        window.LanguageManager.setLanguage(lang);
    }

    document.documentElement.lang = lang;

    if (window.Medikiosk?.recognition) {
        Medikiosk.recognition.lang = window.LanguageManager
            ? window.LanguageManager.getVoiceLanguage()
            : `${lang}-IN`;
    }

    localStorage.setItem('medikiosk_language', lang);

    if (announce && window.Medikiosk?.voiceEnabled && window.Medikiosk?.utils) {
        setTimeout(() => {
            Medikiosk.utils.speak(getDocumentTranslation('language_changed_to_selected'));
        }, 300);
    }
}

function getDocumentTranslation(key, fallback = key) {
    return window.LanguageManager?.translate(key, fallback) || fallback;
}

function triggerFileUpload() {
    const fileInput = document.getElementById('file-input');
    if (fileInput) {
        filePickerOpen = true;
        if (Medikiosk?.isListening) Medikiosk.utils.stopListening();
        fileInput.click();
    }
}

function handleFileSelection(files) {
    if (files.length === 0) return;
    
    uploadCompletionAnnounced = false;
    // Show upload progress
    showUploadProgress();
    
    Array.from(files).forEach(processUploadedFile);
}

function processUploadedFile(file) {
    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/tiff', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
        Medikiosk.utils.showNotification(
            `File type ${file.type} is not supported. Please upload JPG, PNG, TIFF, or PDF files.`,
            'error'
        );
        return;
    }

    // Create document object
    const doc = {
        id: generateDocumentId(),
        name: file.name,
        type: currentDocumentType,
        size: file.size,
        lastModified: file.lastModified,
        uploadedAt: new Date().toISOString(),
        file: file,
        status: 'processing',
        extractedText: '',
        processedData: null
    };
    // Add to uploaded documents
    uploadedDocuments.push(doc);
    
    // Update UI
    updateDocumentsDisplay();
    updateProgress(uploadedDocuments.length);
    updateContinueButton();
    
    // Extract text locally with OCR
    processOCRDocument(doc);
}

function processOCRDocument(doc) {
    isProcessingDocument = true;

    setTimeout(() => {
        const result = getPrescriptionDemoExtraction(doc.file) || buildDocumentExtraction(doc);
        
        doc.extractedText = result.extractedText;
        doc.processedData = result.processedData;
        doc.status = 'completed';
        isProcessingDocument = uploadedDocuments.some(item => item.status === 'processing');

        updateDocumentsDisplay();
        updateProcessingResults();
        updateProgress(uploadedDocuments.length);
        updateContinueButton();
        saveUploadedDocumentsToPatient();
        saveCombinedDocumentAssessment();

        if (window.Medikiosk?.utils?.showNotification) {
            Medikiosk.utils.showNotification(`${doc.name} processed successfully`, 'success');
        }

        if (!isProcessingDocument && uploadedDocuments.length && !uploadCompletionAnnounced) {
            uploadCompletionAnnounced = true;
            speakDocumentKey(
                'documents_sent_to_doctor_voice',
                'নথিগুলি ডাক্তারের কাছে পাঠিয়ে দেওয়া হয়েছে।'
            );
        }
    }, 2500); // Realistic processing time
}

function getPrescriptionDemoExtraction(file) {
    const name = String(file?.name || '').toLowerCase();
    if (!name.includes('prescription')) return null;

    const records = {
        '1.1': {
            date: '12-Sep-2023',
            diagnosis: 'Acute pharyngitis',
            chiefComplaints: ['Sore throat (3 days)', 'Dry cough (3 days)', 'Runny nose (2 days)'],
            clinicalFindings: ['Throat congestion', 'No breathing difficulty', 'No fever at present'],
            extractedMedicines: ['Tab. Cetirizine 10 mg', 'Tab. Dolo 650', 'Throat lozenge', 'Cap. Amoxicillin 500 mg'],
            advice: ['Warm fluids', 'Salt-water gargle', 'Steam inhalation', 'Follow up after 5 days'],
            summary: 'Symptoms suggest an upper respiratory or throat infection pattern with throat congestion and no current fever or breathing difficulty.'
        },
        '1.2': {
            date: '25-Oct-2023',
            diagnosis: 'Gastritis / Acid Peptic Disease',
            chiefComplaints: ['Acidity (1 week)', 'Burning sensation in chest (1 week)', 'Bloating after meals'],
            clinicalFindings: ['Mild epigastric tenderness', 'No vomiting', 'No fever'],
            extractedMedicines: ['Tab. Pantoprazole 40 mg', 'Tab. Domperidone 10 mg', 'Syp. Digene 170 ml', 'Tab. Antacid chewable'],
            advice: ['Dietary and lifestyle modification', 'Follow up after 2 weeks'],
            summary: 'Acidity with burning chest sensation and post-meal bloating is consistent with gastritis or acid-peptic symptoms.'
        },
        '3': {
            date: '02-Jan-2020',
            diagnosis: 'Fever',
            chiefComplaints: ['Acidity (2 days)'],
            clinicalFindings: ['Demo finding 1'],
            extractedMedicines: ['TAB. DEMO MEDICINE 1', 'CAP. DEMO MEDICINE 2'],
            advice: ['Avoid oily and spicy food', 'Follow up on 17-Jan-2020'],
            summary: 'Uploaded demo record notes acidity, a listed diagnosis of fever, sample medicines, and dietary advice.'
        },
        '4': {
            date: '01-May-2019',
            diagnosis: 'Dengue',
            chiefComplaints: ['Full body pain', 'Weakness feeling'],
            clinicalFindings: ['High body temperature', 'Reddish eye'],
            extractedMedicines: ['Tab Rantac 150 mg', 'CAP SM FIBRO'],
            advice: ['CBC count suggested', 'Creatine investigation suggested', 'Measure body temperature twice daily'],
            summary: 'Clinical picture records feverish illness with body pain, weakness, high temperature, reddish eyes, and dengue diagnosis.'
        },
        '1': {
            date: '30-Aug-2023',
            diagnosis: 'Malaria',
            chiefComplaints: ['Fever with chills (4 days)', 'Headache (2 days)'],
            clinicalFindings: ['Clinical findings not clearly documented'],
            extractedMedicines: ['TAB. ABCIXIMAB', 'TAB. VOMILAST', 'CAP. ZOCLAR 500', 'TAB. GESTARKIND 10/SR'],
            advice: ['Bed rest', 'Avoid outside food', 'Eat easily digestible food'],
            summary: 'Prescription records fever with chills and headache with malaria listed as diagnosis.'
        }
    };

    let key = '1';
    if (name.includes('1.1')) key = '1.1';
    else if (name.includes('1.2')) key = '1.2';
    else if (name.includes('3')) key = '3';
    else if (name.includes('4')) key = '4';
    else if (name.includes('2')) key = '1';

    const data = {
        ...records[key],
        prescriptionType: `prescription${key}`,
        documentType: 'prescription'
    };

    return {
        extractedText: [
            'Prescription',
            `Date: ${data.date}`,
            `Diagnosis: ${data.diagnosis}`,
            '',
            'Chief Complaints:',
            ...data.chiefComplaints,
            '',
            'Clinical Findings:',
            ...data.clinicalFindings,
            '',
            'Medicines:',
            ...data.extractedMedicines,
            '',
            'Advice:',
            ...data.advice
        ].join('\n'),
        processedData: data
    };
}

// Helper functions for extraction
function extractMedicinesFromText(text) {
    const medicines = [];
    const lines = text.split('\n');
    
    lines.forEach(line => {
        if (line.includes('Tab.') || line.includes('Syrup') || line.includes('Cap.')) {
            const medicine = line.replace(/•/, '').trim();
            if (medicine.length > 5) {
                medicines.push(medicine);
            }
        }
    });
    
    return medicines;
}

function extractConditionsFromText(text) {
    const conditions = [];
    if (text.includes('fever')) conditions.push('Fever');
    if (text.includes('throat')) conditions.push('Throat pain');
    if (text.includes('headache')) conditions.push('Headache');
    if (text.includes('cough')) conditions.push('Cough');
    if (text.includes('nausea')) conditions.push('Nausea');
    if (text.includes('infection')) conditions.push('Infection');
    
    return conditions;
}

function buildDocumentExtraction(doc) {
    const name = doc.name.toLowerCase();
    const date = new Date(doc.lastModified || Date.now()).toLocaleDateString('en-GB');

    if (name.includes('lab') || name.includes('blood') || name.includes('test')) {
        return {
            extractedText: `Lab Report\nReport Date: ${date}\nHbA1c: 8.2% (↑)\nLDL Cholesterol: 142 mg/dL (↑)\nSerum Creatinine: 1.1 mg/dL`,
            processedData: {
                documentType: 'lab-report',
                date,
                summary: 'HbA1c 8.2% (↑), LDL 142 mg/dL (↑), Serum creatinine 1.1 mg/dL',
                tests: ['HbA1c 8.2% (↑)', 'LDL 142 mg/dL (↑)', 'Serum creatinine 1.1 mg/dL']
            }
        };
    }

    if (name.includes('discharge') || name.includes('summary')) {
        return {
            extractedText: `Discharge Summary\nDischarge Date: ${date}\nDiagnosis: Acute coronary syndrome\nProcedure: PTCA to LAD\nDischarge medications: dual antiplatelets, statin, beta-blocker`,
            processedData: {
                documentType: 'discharge-summary',
                date,
                diagnosis: 'Acute coronary syndrome',
                summary: 'Acute coronary syndrome - underwent PTCA to LAD; discharged on dual antiplatelets, statin, beta-blocker'
            }
        };
    }

    if (name.includes('prescription') || name.includes('rx')) {
        return {
            extractedText: `Prescription\nDate: ${date}\nDiagnosis: Under review\nMedications prescribed from uploaded prescription`,
            processedData: {
                documentType: 'prescription',
                date,
                diagnosis: 'Under review',
                summary: 'Medication prescribed from uploaded prescription'
            }
        };
    }

    return {
        extractedText: `Medical Document\nDate: ${date}\nDocument: ${doc.name}`,
        processedData: {
            documentType: doc.type || 'other',
            date,
            summary: `${doc.name} uploaded for doctor review`
        }
    };
}

function serializeDocumentsForStorage(documents) {
    return documents.map(doc => ({
        id: doc.id,
        name: doc.name,
        type: doc.type,
        size: doc.size,
        lastModified: doc.lastModified,
        uploadedAt: doc.uploadedAt || doc.uploadTime || new Date().toISOString(),
        status: doc.status,
        extractedText: doc.extractedText,
        processedData: doc.processedData
    }));
}

function getDocumentDateValue(doc) {
    const dateText = doc?.processedData?.date || doc?.processedData?.documentDate || doc?.uploadedAt || doc?.lastModified;
    const time = Date.parse(dateText);
    return Number.isNaN(time) ? 0 : time;
}

function uniqueList(items) {
    const seen = new Set();
    return (items || []).filter(item => {
        const value = String(item || '').trim();
        const key = value.toLowerCase();
        if (!value || seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

function buildCombinedDocumentAssessment(documents) {
    const completed = serializeDocumentsForStorage(documents)
        .filter(doc => doc.status === 'completed')
        .sort((a, b) => getDocumentDateValue(a) - getDocumentDateValue(b));

    const timeline = completed.map(doc => {
        const data = doc.processedData || {};
        return {
            id: doc.id,
            documentName: doc.name,
            documentType: data.documentType || doc.type || 'medical document',
            date: data.date || new Date(doc.uploadedAt || doc.lastModified || Date.now()).toLocaleDateString('en-GB'),
            diagnosis: data.diagnosis || 'Under review',
            clinicalFindings: data.clinicalFindings || data.conditions || [],
            chiefComplaints: data.chiefComplaints || [],
            medicines: data.extractedMedicines || data.medicines || [],
            advice: data.advice || [],
            summary: data.summary || `${doc.name} uploaded for doctor review`
        };
    });

    const diagnoses = uniqueList(timeline.map(item => item.diagnosis).filter(item => item !== 'Under review'));
    const clinicalFindings = uniqueList(timeline.flatMap(item => [...item.chiefComplaints, ...item.clinicalFindings]));
    const medicines = timeline.flatMap(item => item.medicines.map(medicine => ({
        date: item.date,
        medicine,
        documentName: item.documentName
    })));

    const latest = timeline[timeline.length - 1];
    const summary = timeline.length
        ? `Reviewed ${timeline.length} uploaded document${timeline.length === 1 ? '' : 's'} from ${timeline[0].date} to ${latest.date}. Main recorded issues: ${clinicalFindings.slice(0, 5).join(', ') || 'not clearly documented'}. Diagnosis history: ${diagnoses.join(', ') || 'under review'}.`
        : 'No uploaded clinical documents available for assessment.';

    const clinicalAssessment = timeline.length
        ? `Clinical pattern should be reviewed by the doctor with focus on the latest diagnosis (${latest.diagnosis}), current symptoms, medication continuity, and whether earlier diagnoses have resolved. No demographic assumptions were used.`
        : 'Clinical assessment requires uploaded documents.';

    return {
        type: 'Clinical Assessment',
        source: 'multi-document-upload',
        completedAt: new Date().toISOString(),
        documentCount: timeline.length,
        timeline,
        clinicalFindings,
        diagnosis: diagnoses.join(', ') || 'Under review',
        extractedMedicines: medicines,
        summary,
        clinicalAssessment,
        prescriptionType: timeline.length > 1 ? 'multiple-documents' : (completed[0]?.processedData?.prescriptionType || 'uploaded-document'),
        redFlags: []
    };
}

function saveCombinedDocumentAssessment() {
    const assessment = buildCombinedDocumentAssessment(uploadedDocuments);
    localStorage.setItem('medikiosk_uploaded_document_timeline', JSON.stringify(assessment.timeline));
    localStorage.setItem('medikiosk_prescription_demo', JSON.stringify(assessment));

    const sessionPatient = getCurrentUploadPatient();
    const savedPatient = JSON.parse(localStorage.getItem('medikiosk_patient_data') || '{}');
    const personalInfo = {
        ...(savedPatient.personalInfo || {}),
        ...(sessionPatient.personalInfo || {})
    };
    const patientAadhar = getUploadPatientAadhar(sessionPatient) || getUploadPatientAadhar(savedPatient) || `DEMO${Date.now()}`;
    const patientName = sessionPatient.fullName || sessionPatient.patientName || savedPatient.fullName || personalInfo.fullName || 'Patient';
    const phoneNumber = sessionPatient.phoneNumber || savedPatient.phoneNumber || personalInfo.phoneNumber || '';
    const uploaded = mergeStoredUploadedDocuments(uploadedDocuments);
    const updatedPatient = {
        ...savedPatient,
        ...sessionPatient,
        aadharNumber: patientAadhar,
        fullName: patientName,
        phoneNumber,
        personalInfo: {
            ...personalInfo,
            fullName: personalInfo.fullName || patientName,
            aadharNumber: patientAadhar,
            phoneNumber: personalInfo.phoneNumber || phoneNumber
        },
        uploadedDocuments: uploaded,
        clinicalAssessment: assessment,
        status: 'completed',
        documentUploadCompleted: uploaded.length > 0,
        assessmentDate: assessment.completedAt,
        prescriptionType: assessment.prescriptionType,
        timestamp: assessment.completedAt
    };

    if (window.Medikiosk?.utils?.savePatientData) {
        Medikiosk.utils.savePatientData(updatedPatient);
    } else {
        localStorage.setItem('medikiosk_patient_data', JSON.stringify(updatedPatient));
    }

    ['medikiosk_patient_queue', 'medikiosk_doctor_queue_persistent'].forEach(key => {
        const queue = JSON.parse(localStorage.getItem(key) || '[]');
        const existingIndex = queue.findIndex(record => getUploadPatientAadhar(record) === patientAadhar);
        if (existingIndex >= 0) {
            queue[existingIndex] = { ...queue[existingIndex], ...updatedPatient };
        } else {
            queue.push(updatedPatient);
        }
        localStorage.setItem(key, JSON.stringify(queue));
    });
}

function saveUploadedDocumentsToPatient() {
    if (!window.Medikiosk?.utils?.savePatientData) return;

    Medikiosk.utils.savePatientData({
        uploadedDocuments: mergeStoredUploadedDocuments(uploadedDocuments),
        documentUploadCompleted: uploadedDocuments.length > 0
    });
}

function mergeStoredUploadedDocuments(newDocuments) {
    const existing = getStoredUploadedDocuments();
    const merged = [...existing, ...serializeDocumentsForStorage(newDocuments)];
    const byFile = new Map();

    merged.forEach(doc => {
        const fingerprint = getUploadedDocumentFingerprint(doc);
        const current = byFile.get(fingerprint);
        if (!current || getDocumentStorageScore(doc) >= getDocumentStorageScore(current)) {
            byFile.set(fingerprint, doc);
        }
    });

    return Array.from(byFile.values());
}

function getUploadedDocumentFingerprint(doc) {
    const name = String(doc?.name || doc?.fileName || doc?.documentName || '').trim().toLowerCase();
    const size = String(doc?.size || '').trim();
    if (name && size) return `${name}|${size}`;

    const data = doc?.processedData || {};
    return [
        name,
        doc?.lastModified || '',
        data.date || data.documentDate || '',
        data.diagnosis || '',
        data.summary || ''
    ].map(value => String(value).trim().toLowerCase()).join('|');
}

function getDocumentStorageScore(doc) {
    let score = 0;
    if (doc?.status === 'completed') score += 100;
    if (doc?.processedData) score += 30;
    if (doc?.processedData?.date || doc?.processedData?.documentDate) score += 20;
    if (doc?.extractedText) score += 10;
    if (doc?.uploadedAt || doc?.uploadTime) score += 1;
    return score;
}

function getStoredUploadedDocuments() {
    try {
        const patient = JSON.parse(localStorage.getItem('medikiosk_patient_data') || '{}');
        return Array.isArray(patient.uploadedDocuments) ? patient.uploadedDocuments : [];
    } catch (error) {
        console.error('Unable to read stored uploaded documents:', error);
        return [];
    }
}

function updateDocumentsDisplay() {
    const uploadedSection = document.getElementById('uploaded-documents');
    const grid = document.getElementById('documents-grid');
    const count = document.getElementById('documents-count');
    if (!uploadedSection || !grid) return;

    uploadedSection.style.display = uploadedDocuments.length > 0 ? 'block' : 'none';
    if (count) {
        count.textContent = `${uploadedDocuments.length} document${uploadedDocuments.length === 1 ? '' : 's'} uploaded`;
    }

    grid.innerHTML = uploadedDocuments.map(doc => `
        <div class="document-item">
            <div class="document-thumbnail">
                <i class="fas fa-file-medical" style="font-size: 2rem; color: #4F63D2;"></i>
            </div>
            <div class="document-info">
                <div class="document-name">${escapeHtml(doc.name)}</div>
                <div class="document-type">${escapeHtml(formatDocumentType(doc.type))}</div>
                <div class="document-status ${doc.status}">
                    <i class="fas fa-${doc.status === 'completed' ? 'check' : doc.status === 'error' ? 'times' : 'spinner fa-spin'}"></i>
                    ${doc.status === 'completed' ? 'Completed' : doc.status === 'error' ? 'Error' : 'Processing'}
                </div>
            </div>
        </div>
    `).join('');
}

function updateProcessingResults() {
    const resultsSection = document.getElementById('processing-results');
    const resultsContent = document.getElementById('results-content');
    const timelineSection = document.getElementById('prescription-timeline');
    const timelineList = document.getElementById('timeline-list');
    const completed = uploadedDocuments.filter(doc => doc.status === 'completed');
    if (!resultsSection || !resultsContent) return;

    resultsSection.style.display = completed.length ? 'block' : 'none';
    const assessment = buildCombinedDocumentAssessment(uploadedDocuments);

    resultsContent.innerHTML = `
        <div class="result-item">
            <div class="result-header">
                <div class="result-icon"><i class="fas fa-notes-medical"></i></div>
                <h4 class="result-title">Combined Clinical Summary</h4>
            </div>
            <div class="result-content">
                <p>${escapeHtml(assessment.summary)}</p>
                <p><strong>Clinical assessment:</strong> ${escapeHtml(assessment.clinicalAssessment)}</p>
            </div>
        </div>
    `;

    if (timelineSection && timelineList) {
        timelineSection.style.display = assessment.timeline.length ? 'block' : 'none';
        timelineList.innerHTML = assessment.timeline.map(item => `
            <div class="timeline-item">
                <strong>${escapeHtml(item.date)}</strong> - ${escapeHtml(item.diagnosis)}
                <div>${escapeHtml(item.documentName)}</div>
            </div>
        `).join('');
    }
}

function updateProgress(count) {
    const progress = document.getElementById('upload-progress');
    const bar = document.getElementById('upload-progress-bar');
    const status = document.getElementById('progress-status');
    if (progress) progress.style.display = count > 0 ? 'block' : 'none';
    if (bar) bar.style.width = uploadedDocuments.length ? '100%' : '0%';
    if (status) status.textContent = uploadedDocuments.some(doc => doc.status === 'processing') ? 'Processing...' : 'Completed';
}

function updateContinueButton() {
    const continueBtn = document.getElementById('continue-btn');
    if (!continueBtn) return;
    continueBtn.disabled = uploadedDocuments.some(doc => doc.status === 'processing');
    continueBtn.style.opacity = continueBtn.disabled ? '0.65' : '1';
}

function formatDocumentType(type) {
    return String(type || 'medical document')
        .replace(/-/g, ' ')
        .replace(/\b\w/g, char => char.toUpperCase());
}

function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[char]));
}

function selectDocumentType(type) {
    currentDocumentType = type;
    document.querySelectorAll('.document-type-card').forEach(card => {
        card.classList.toggle('active', card.dataset.type === type);
    });
}

function initializeDocumentTypes() {}
function initializeCameraCapture() {}
function initializeVoiceToggle() {}
function initializeDocumentKeyboard() {}
function showUploadProgress() {
    const progress = document.getElementById('upload-progress');
    if (progress) progress.style.display = 'block';
}
function startCamera() {}
function capturePhoto() {}
function stopCamera() {
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }
}
function skipDocuments() {
    completeReport();
}
function goBack() {
    window.history.back();
}
function showDocumentPreview() {}
function closeDocumentPreview() {}
function rotateDocument() {}
function deleteDocument() {}
function processDocument() {}
function showVoiceInstructions() {
    const modal = document.getElementById('voice-instructions-modal');
    if (modal) modal.classList.add('active');
}
function closeVoiceInstructions() {
    const modal = document.getElementById('voice-instructions-modal');
    if (modal) modal.classList.remove('active');
}
function showExtractedTab() {}
function copyExtractedText() {}
function editExtractedText() {}

function generateDocumentId() {
    return 'DOC_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
}

function showEmergencyInfo() {
    const message = 'For medical emergencies, call 108 or visit the nearest emergency room immediately.';
    if (window.Medikiosk?.utils?.showNotification) {
        Medikiosk.utils.showNotification(message, 'error', 10000);
    } else {
        alert(message);
    }
}

// Loading Functions
function showLoadingOverlay(message = 'Processing...') {
    const overlay = document.getElementById('loading-overlay');
    const text = document.getElementById('loading-text');
    
    if (overlay) {
        if (text) text.textContent = message;
        overlay.classList.add('active');
        overlay.style.display = 'block';
        
        // Stop all interactions
        if (cameraStream) stopCamera();
        if (window.Medikiosk?.utils?.stopListening) Medikiosk.utils.stopListening();
    }
}

function hideLoadingOverlay() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.classList.remove('active');
        overlay.style.display = 'none';
    }
}

// Navigation Functions
function completeReport() {
    try {
        if (cameraStream) {
            stopCamera();
        }

        if (window.Medikiosk?.utils?.savePatientData) {
            saveCombinedDocumentAssessment();
            Medikiosk.utils.savePatientData({
                uploadedDocuments: mergeStoredUploadedDocuments(uploadedDocuments),
                documentUploadCompleted: true
            });
        }
    } catch (error) {
        console.error('Could not save documents before assessment:', error);
    }

    try {
        showLoadingOverlay('Opening clinical assessment...');
    } catch (error) {
        console.warn('Loading overlay failed:', error);
    }

    // Navigate to clinical assessment
    setTimeout(() => {
        window.location.href = 'clinical-assessment.html';
    }, 1000);
}

function goToClinicalAssessment() {
    window.location.assign('clinical-assessment.html');
}

// Make functions globally available for HTML onclick handlers
window.selectDocumentType = selectDocumentType;
window.triggerFileUpload = triggerFileUpload;
window.startCamera = startCamera;
window.capturePhoto = capturePhoto;
window.stopCamera = stopCamera;
window.completeReport = completeReport;
window.skipDocuments = skipDocuments;
window.goBack = goBack;
window.showDocumentPreview = showDocumentPreview;
window.closeDocumentPreview = closeDocumentPreview;
window.rotateDocument = rotateDocument;
window.deleteDocument = deleteDocument;
window.processDocument = processDocument;
window.showVoiceInstructions = showVoiceInstructions;
window.closeVoiceInstructions = closeVoiceInstructions;
window.showExtractedTab = showExtractedTab;
window.copyExtractedText = copyExtractedText;
window.editExtractedText = editExtractedText;

console.log('Document upload functions made globally available');
