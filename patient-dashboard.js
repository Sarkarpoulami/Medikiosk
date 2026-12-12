// Patient Dashboard with Multi-Document Medical Timeline
// Patient Dashboard JavaScript with debugging
console.log('Patient Dashboard script loaded');

// Implements chronological timeline with clinical ordering and abnormal value indicators

let uploadedDocuments = [];
let medicalTimeline = [];
let isProcessing = false;
let currentPatientData = null;

// Medical timeline configuration
const timelineConfig = {
    documentTypes: {
        'prescription': 'Prescription',
        'lab-report': 'Lab Report', 
        'discharge-summary': 'Discharge Summary',
        'imaging': 'Imaging',
        'consultation': 'Consultation',
        'procedure': 'Procedure',
        'other': 'Medical Document'
    },
    clinicalOrder: {
        'diagnosis': 1,
        'discharge summary': 1,
        'procedure': 2,  
        'admission': 2,
        'investigation': 3,
        'lab report': 3,
        'imaging': 3,
        'medication': 4,
        'prescription': 4,
        'consultation': 5,
        'medical document': 6,
        'other': 6
    },
    redFlags: [
        'acute', 'emergency', 'critical', 'urgent', 'severe', 'major surgery',
        'myocardial infarction', 'stroke', 'sepsis', 'shock', 'cardiac arrest',
        'respiratory failure', 'renal failure', 'liver failure', 'malignant',
        'cancer', 'tumor', 'metastasis', 'hemorrhage', 'bleeding', 'stemi',
        'ptca', 'angioplasty', 'bypass', 'icu', 'intensive care'
    ]
};

document.addEventListener('DOMContentLoaded', function() {
    console.log('Patient Dashboard initializing...');
    
    // Wait for Medikiosk to be ready
    if (typeof window.Medikiosk !== 'undefined' && window.Medikiosk.utils) {
        initializeDashboard();
    } else {
        document.addEventListener('medikiosk-ready', initializeDashboard, { once: true });
        setTimeout(() => {
            if (typeof window.Medikiosk === 'undefined') {
                initializeDashboard(); // Fallback initialization
            }
        }, 2000);
    }
});

function initializeDashboard() {
    console.log('Dashboard initialization starting...');
    
    // Load patient data
    loadPatientData();

    migratePatientDashboardRecords();
    
    // Initialize file upload
    initializeFileUpload();
    
    // Load existing documents from storage
    loadExistingDocuments();
    
    // Generate initial timeline
    generateTimeline();
    
    console.log('Patient Dashboard initialized');
}

function loadPatientData() {
    let patientData = null;
    
    // Try to get patient data from Medikiosk utils first
    if (window.Medikiosk && window.Medikiosk.utils && window.Medikiosk.utils.loadPatientData) {
        patientData = window.Medikiosk.utils.loadPatientData();
    }
    
    // Fallback to localStorage
    if (!patientData) {
        try {
            const storedData = localStorage.getItem('medikiosk_patient_data');
            patientData = storedData ? JSON.parse(storedData) : null;
        } catch (e) {
            console.error('Error loading patient data:', e);
        }
    }
    
    if (!patientData || !patientData.fullName) {
        document.getElementById('patient-name').textContent = 'Guest Patient';
        document.getElementById('patient-details').textContent = 'Patient Dashboard';
        currentPatientData = {};
        return;
    }

    currentPatientData = patientData;

    // Populate header
    document.getElementById('patient-name').textContent = patientData.fullName;
    let details = [];
    if (patientData.age) details.push(`${patientData.age} years old`);
    if (patientData.gender) details.push(patientData.gender);
    if (patientData.bloodGroup) details.push(`Blood: ${patientData.bloodGroup}`);
    document.getElementById('patient-details').textContent = details.join(' • ');

    initializeFamilyDashboardAccess(patientData);
}

function initializeFamilyDashboardAccess(patientData) {
    const family = window.FamilyRemarks ? FamilyRemarks.getFamilySession() : null;
    const banner = document.getElementById('family-access-banner');
    const remarksPanel = document.getElementById('family-remarks-panel');

    if (banner && family) {
        const relationship = family.relationship ? ` (${family.relationship.replace(/_/g, ' ')})` : '';
        banner.hidden = false;
        banner.textContent = `Family access: ${family.familyMemberName || family.memberName}${relationship}`;
    }

    if (remarksPanel && window.FamilyRemarks && FamilyRemarks.isFamilySession()) {
        FamilyRemarks.initPanel(remarksPanel, {
            aadharNumber: FamilyRemarks.getPatientAadhar(patientData),
            canEdit: true
        });
    }
}

function initializeFileUpload() {
    const fileInput = document.getElementById('file-input');
    const uploadArea = document.getElementById('upload-area');

    if (!fileInput || !uploadArea) {
        return;
    }
    
    // File input change handler
    fileInput.addEventListener('change', function(e) {
        handleFiles(e.target.files);
        e.target.value = ''; // Reset input
    });
    
    // Drag and drop handlers
    uploadArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });
    
    uploadArea.addEventListener('dragleave', function(e) {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
    });
    
    uploadArea.addEventListener('drop', function(e) {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        handleFiles(e.dataTransfer.files);
    });
}

function triggerFileInput() {
    const input = document.getElementById('file-input');
    if (input) input.click();
}

function handleFiles(files) {
    if (files.length === 0) return;
    
    console.log(`Processing ${files.length} files...`);
    
    // Show uploaded documents section
    document.getElementById('uploaded-documents').style.display = 'block';
    
    // Process each file
    Array.from(files).forEach((file, index) => {
        setTimeout(() => {
            processFile(file);
        }, index * 300); // Stagger processing
    });
}

function processFile(file) {
    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/tiff', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
        showNotification(`File type ${file.type} not supported. Please upload JPG, PNG, TIFF, or PDF files.`, 'error');
        return;
    }

    // Create document object
    const document = {
        id: generateDocumentId(),
        name: file.name,
        type: determineDocumentType(file.name),
        size: file.size,
        file: file,
        status: 'processing',
        uploadTime: new Date().toISOString(),
        extractedText: null
    };

    // Add to uploaded documents
    uploadedDocuments.push(document);
    updateDocumentsDisplay();

    // Extract text (simulate OCR)
    extractTextFromDocument(document).then(extractedText => {
        document.extractedText = extractedText;
        document.status = 'completed';
        
        // Process for timeline
        processDocumentForTimeline(document);
        
        // Update displays
        updateDocumentsDisplay();
        generateTimeline();
        
        // Save to storage
        saveDocumentsToStorage();
        
        console.log(`Document processed: ${document.name}`);
    }).catch(error => {
        console.error('Document processing error:', error);
        document.status = 'error';
        updateDocumentsDisplay();
        showNotification(`Error processing ${document.name}`, 'error');
    });
}
function determineDocumentType(filename) {
    const name = filename.toLowerCase();
    
    if (name.includes('prescription') || name.includes('rx')) return 'prescription';
    if (name.includes('lab') || name.includes('blood') || name.includes('test')) return 'lab-report';
    if (name.includes('discharge') || name.includes('summary')) return 'discharge-summary';
    if (name.includes('x-ray') || name.includes('ct') || name.includes('mri') || name.includes('ultrasound')) return 'imaging';
    
    return 'other';
}

async function extractTextFromDocument(document) {
    // Simulate OCR extraction with sample data based on filename
    const filename = document.name.toLowerCase();
    
    if (filename.includes('prescription')) {
        if (filename.includes('1.1')) {
            return getSamplePrescriptionText1();
        } else if (filename.includes('1.2')) {
            return getSamplePrescriptionText2();
        } else {
            return getSamplePrescriptionText1();
        }
    } else if (filename.includes('lab') || filename.includes('blood') || filename.includes('test')) {
        return getSampleLabReportText();
    } else if (filename.includes('discharge') || filename.includes('summary')) {
        return getSampleDischargeSummaryText();
    } else {
        return `Medical Document: ${document.name}\nDate: ${new Date().toLocaleDateString()}\nUploaded: ${document.uploadTime}\nDocument type: ${document.type}`;
    }
}

// Handle file uploads with OCR simulation
function handleFileUpload(file) {
    const document = {
        id: 'doc-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        name: file.name,
        size: file.size,
        type: file.type.includes('image') ? 'prescription' : 'medical-document',
        status: 'processing',
        uploadDate: new Date(),
        file: file
    };

    // Add to uploaded documents
    uploadedDocuments.push(document);
    updateDocumentsDisplay();

    // Simulate OCR processing with realistic medical text
    setTimeout(() => {
        // Generate realistic prescription content based on filename or random
        const medicalTexts = [
            "Rx: Tab. Paracetamol 500mg BD x 3 days, Tab. Cetirizine 10mg OD x 5 days. Diagnosis: Fever, throat pain. Advice: Rest, warm water gargle.",
            "Prescription: Tab. Ibuprofen 400mg TDS, Syrup Dolo 650 10ml QID, Cap. Amoxicillin 500mg BD x 7 days. Chief complaint: Severe headache, body ache.",
            "Treatment: Tab. Prednisolone 5mg BD x 3 days, Tab. Domperidone 10mg TDS, Antiseptic gargle. Diagnosis: Acute pharyngitis, nausea.",
            "Medication: Tab. Azithromycin 500mg OD x 3 days, Tab. Montair LC, Syrup Crocin Plus. Complaint: Cough, cold, running nose.",
            "Rx: Tab. Rabeprazole 20mg OD, Tab. Pantocid DSR, Tab. Digene. Patient: Gastritis, acidity, stomach pain. Duration: 7 days."
        ];
        
        const randomIndex = Math.floor(Math.random() * medicalTexts.length);
        document.extractedData = medicalTexts[randomIndex];
        document.status = 'completed';
        
        // Update displays and generate analysis
        updateDocumentsDisplay();
        generateTimeline();
        
        console.log('Document processed with medical content:', document.name);
        
    }, 2500); // Realistic processing time

    return document;
}

// Make function globally available for file uploads
window.handleFileUpload = handleFileUpload;

function processDocumentForTimeline(document) {
    const sourceText = document.extractedText || document.extractedData;
    if (!sourceText) return;
    
    const events = extractMedicalEvents(document, sourceText);
    
    // Add events to timeline with animation trigger
    events.forEach(event => {
        medicalTimeline.push({
            ...event,
            documentId: document.id,
            processedAt: new Date()
        });
    });
    
    console.log(`Added ${events.length} events from ${document.name} to timeline`);
}

function rebuildTimelineFromDocuments() {
    // Clear existing timeline
    medicalTimeline = [];
    
    // Rebuild from all uploaded documents
    uploadedDocuments.forEach(doc => {
        if (doc.status === 'completed' && doc.extractedText) {
            processDocumentForTimeline(doc);
        }
    });
    
    console.log(`Timeline rebuilt with ${medicalTimeline.length} total events`);
}

function extractMedicalEvents(document, extractedText) {
    const events = [];
    
    // Extract dates from the document
    const dates = extractDatesFromText(extractedText);
    const processedDate = parseKnownDocumentDate(document?.processedData?.date || document?.processedData?.documentDate);
    const uploadedDate = parseKnownDocumentDate(document?.uploadDate || document?.uploadTime);
    const documentDate = processedDate || (dates.length > 0 ? dates[0] : null) || uploadedDate || null;
    
    // Determine document type and extract key content
    const docType = determineMedicalDocumentType(extractedText, document.type);
    const abnormalValues = extractAbnormalValues(extractedText);
    const keyContent = extractKeyContent(extractedText, docType, document);
    
    const mainEvent = {
        date: documentDate,
        documentType: docType,
        content: keyContent,
        rawText: extractedText,
        fileName: document.name,
        isRedFlag: checkForRedFlags(keyContent + ' ' + extractedText),
        abnormalValues
    };
    
    events.push(mainEvent);
    
    return events;
}

function parseKnownDocumentDate(value) {
    if (!value) return null;
    if (value instanceof Date && !Number.isNaN(value.getTime())) return value;

    const parsedByExistingFormats = parseDate(String(value));
    if (parsedByExistingFormats && !Number.isNaN(parsedByExistingFormats.getTime())) {
        return parsedByExistingFormats;
    }

    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function extractDatesFromText(text) {
    const dates = [];
    
    // Various date patterns commonly found in medical documents
    const datePatterns = [
        /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/g,           // DD/MM/YYYY or DD-MM-YYYY
        /(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/g,           // YYYY/MM/DD
        /(\d{1,2})[\/\-](\w{3})[\/\-](\d{4})/g,             // DD/MMM/YYYY
        /(\d{1,2})\s+(\w{3,9})\s+(\d{4})/g,                 // DD Month YYYY
        /(\w{3,9})\s+(\d{1,2}),?\s+(\d{4})/g,               // Month DD, YYYY
        /Date:?\s*(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/gi  // Date: DD/MM/YYYY
    ];
    
    datePatterns.forEach(pattern => {
        let match;
        while ((match = pattern.exec(text)) !== null) {
            try {
                const dateStr = match[0].replace(/Date:?\s*/i, '');
                const parsedDate = parseDate(dateStr);
                if (parsedDate && !isNaN(parsedDate)) {
                    dates.push(parsedDate);
                }
            } catch (e) {
                console.warn('Date parsing error:', e);
            }
        }
    });
    
    // Sort dates and return unique ones
    return [...new Set(dates.map(d => d.getTime()))].map(t => new Date(t)).sort((a, b) => a - b);
}
function parseDate(dateStr) {
    // Clean and parse various date formats
    dateStr = dateStr.trim().replace(/[^\w\d\/\-\s]/g, '');
    
    const formats = [
        /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/,     // DD/MM/YYYY
        /^(\d{1,2})[\/\-](\w{3})[\/\-](\d{4})$/,       // DD/MMM/YYYY
        /^(\d{1,2})\s+(\w{3,9})\s+(\d{4})$/,           // DD Month YYYY
        /^(\w{3,9})\s+(\d{1,2})\s+(\d{4})$/            // Month DD YYYY
    ];
    
    for (const format of formats) {
        const match = dateStr.match(format);
        if (match) {
            try {
                if (format.source.includes('\\w{3')) {
                    // Contains month name
                    const monthNames = {
                        'jan': 0, 'january': 0, 'feb': 1, 'february': 1, 'mar': 2, 'march': 2,
                        'apr': 3, 'april': 3, 'may': 4, 'jun': 5, 'june': 5,
                        'jul': 6, 'july': 6, 'aug': 7, 'august': 7, 'sep': 8, 'september': 8,
                        'oct': 9, 'october': 9, 'nov': 10, 'november': 10, 'dec': 11, 'december': 11
                    };
                    
                    const monthStr = match[2] ? match[2].toLowerCase() : match[1].toLowerCase();
                    const day = match[2] ? parseInt(match[1]) : parseInt(match[2]);
                    const year = parseInt(match[3]);
                    const month = monthNames[monthStr];
                    
                    if (month !== undefined) {
                        return new Date(year, month, day);
                    }
                } else {
                    // Numeric date - assume DD/MM/YYYY format
                    const day = parseInt(match[1]);
                    const month = parseInt(match[2]) - 1; // JS months are 0-indexed
                    const year = parseInt(match[3]);
                    return new Date(year, month, day);
                }
            } catch (e) {
                console.warn('Error parsing date:', dateStr, e);
            }
        }
    }
    
    return null;
}

function determineMedicalDocumentType(text, typeHint) {
    const typeMap = {
        'prescription': 'Prescription',
        'lab-report': 'Lab Report',
        'discharge-summary': 'Discharge Summary',
        'imaging': 'Imaging',
        'consultation': 'Consultation',
        'procedure': 'Procedure',
        'other': 'Medical Document'
    };

    if (typeHint && typeMap[typeHint]) {
        return typeMap[typeHint];
    }

    const content = text.toLowerCase();
    
    const typeKeywords = {
        'lab report': ['lab report', 'laboratory', 'test result', 'blood test', 'urine test', 'hba1c', 'glucose', 'creatinine', 'hemoglobin', 'lipid profile'],
        'prescription': ['prescription', 'medicine', 'tablet', 'capsule', 'syrup', 'dose', 'medication', 'rx', 'prescribed'],
        'discharge summary': ['discharge', 'admission', 'hospital', 'ward', 'surgery', 'operation', 'procedure', 'ptca', 'angioplasty'],
        'imaging': ['x-ray', 'xray', 'ct scan', 'mri', 'ultrasound', 'echo', 'ecg', 'ekg'],
        'consultation': ['consultation', 'follow-up', 'clinic', 'visit', 'examination'],
        'procedure': ['procedure', 'surgery', 'operation', 'biopsy', 'endoscopy']
    };
    
    for (const [type, keywords] of Object.entries(typeKeywords)) {
        if (keywords.some(keyword => content.includes(keyword))) {
            return type.charAt(0).toUpperCase() + type.slice(1);
        }
    }
    
    return 'Medical Document';
}

function extractKeyContent(text, docType, document) {
    if (document?.processedData?.summary) {
        return cleanTimelineContent(document.processedData.summary);
    }

    switch (docType.toLowerCase()) {
        case 'lab report':
            return extractLabReportContent(text);
        case 'prescription':
            return extractPrescriptionContent(text);
        case 'discharge summary':
            return extractDischargeSummaryContent(text);
        case 'imaging':
            return extractImagingContent(text);
        default:
            return extractGeneralMedicalContent(text);
    }
}

function extractLabReportContent(text) {
    const content = [];

    const labPattern = /^(HbA1c|Glucose|Fasting Glucose|Total Cholesterol|LDL(?: Cholesterol)?|HDL(?: Cholesterol)?|Triglycerides|Serum Creatinine|Creatinine|Hemoglobin|WBC|RBC|Blood Urea|SGOT|SGPT)\s*:?\s*([0-9.]+)\s*([a-zA-Z/%]*)\s*(?:\((↑|↓|high|low|elevated|decreased)\))?/i;

    text.split(/\r?\n/).forEach(line => {
        const match = line.trim().match(labPattern);
        if (match) {
            const testName = normalizeLabTestName(match[1]);
            const value = match[2];
            const unit = match[3] || '';
            const marker = getAbnormalMarker(testName, parseFloat(value), unit, match[4]);
            content.push(`${testName} ${formatLabValue(value, unit)}${marker ? ` (${marker})` : ''}`);
        }
    });

    return content.length > 0 ? [...new Set(content)].slice(0, 8).join(', ') : 'Laboratory test results';
}

function normalizeLabTestName(name) {
    const normalized = String(name || '').trim();
    const labels = {
        'ldl cholesterol': 'LDL',
        'hdl cholesterol': 'HDL',
        'creatinine': 'Serum creatinine'
    };
    return labels[normalized.toLowerCase()] || normalized;
}
function extractPrescriptionContent(text) {
    const medications = [];
    
    text.split(/\r?\n/).forEach(line => {
        const trimmed = line.trim();
        const prefixedMatch = trimmed.match(/^(?:\d+[\).]\s*)?(?:tab|cap|syp|inj)\.?\s+([a-zA-Z0-9\s\/-]+?)\s+([0-9]+(?:\.[0-9]+)?\s*(?:mg|mcg|g|ml|%))/i);
        const simpleMatch = trimmed.match(/^([A-Z][a-zA-Z0-9\s\/-]{2,}?)\s+([0-9]+(?:\.[0-9]+)?\s*(?:mg|mcg|g|ml|%))/);
        const match = prefixedMatch || simpleMatch;

        if (match) {
            const medName = match[1].trim();
            const dose = match[2].trim();
            if (!medName.match(/patient|doctor|date|diagnosis/i)) {
                medications.push(`${medName} ${dose}`);
            }
        }
    });
    
    // Extract diagnosis
    const diagnosisMatch = text.match(/(?:diagnosis|impression)[:\-\s]*(.*?)(?:\n|medication|prescription|$)/i);
    const diagnosis = diagnosisMatch ? diagnosisMatch[1].trim() : null;
    
    let content = '';
    if (diagnosis) {
        content += `${diagnosis} – `;
    }
    content += medications.length > 0 ? `prescribed ${[...new Set(medications)].join(', ')}` : 'medication prescribed';
    
    return cleanTimelineContent(content);
}

function extractDischargeSummaryContent(text) {
    const content = [];
    
    const patterns = {
        diagnosis: /(?:final\s+)?(?:diagnosis|impression)[:\-\s]*(.*?)(?:\n|procedure|treatment|medication)/i,
        procedure: /(?:procedure|surgery|operation)[:\-\s]*(.*?)(?:\n|medication|discharge|follow)/i,
        treatment: /(?:treatment|therapy)[:\-\s]*(.*?)(?:\n|follow|discharge|medication)/i
    };
    
    for (const [key, pattern] of Object.entries(patterns)) {
        const match = text.match(pattern);
        if (match && match[1]) {
            content.push(match[1].trim());
        }
    }
    
    return cleanTimelineContent(content.length > 0 ? content.join(' – ') : 'Hospital discharge summary');
}

function extractImagingContent(text) {
    const impressionMatch = text.match(/(?:impression|finding|conclusion)[:\-\s]*(.*?)(?:\n|$)/i);
    return cleanTimelineContent(impressionMatch ? impressionMatch[1].trim() : 'Imaging study results');
}

function extractGeneralMedicalContent(text) {
    const lines = text.split('\n').filter(line => line.trim().length > 10);
    return cleanTimelineContent(lines.slice(0, 2).join(' – ') || 'Medical document');
}

function extractAbnormalValues(text) {
    const abnormal = [];
    
    // Look for values with abnormal indicators
    const abnormalPatterns = [
        /(\w+(?:\s+\w+)*)\s+([0-9.]+)\s*([a-zA-Z\/]*)\s*\(?(↑|↓|high|low|elevated|decreased)\)?/gi,
        /(HbA1c|Glucose|Cholesterol|LDL|HDL|Triglycerides|Total Cholesterol|Fasting Glucose|Serum Creatinine|Blood Urea|SGOT|SGPT)\s*:?\s*([0-9.]+)\s*([a-zA-Z\/%]*)/gi
    ];
    
    // Check for abnormal lab values based on common ranges
    const normalRanges = {
        'hba1c': { max: 5.7, unit: '%' },
        'glucose': { max: 100, unit: 'mg/dl' },
        'ldl': { max: 100, unit: 'mg/dl' },
        'hdl': { min: 40, unit: 'mg/dl' },
        'total cholesterol': { max: 200, unit: 'mg/dl' },
        'triglycerides': { max: 150, unit: 'mg/dl' },
        'fasting glucose': { max: 100, unit: 'mg/dl' },
        'serum creatinine': { min: 0.6, max: 1.2, unit: 'mg/dl' }
    };
    
    abnormalPatterns.forEach(pattern => {
        let match;
        while ((match = pattern.exec(text)) !== null) {
            const testName = match[1].trim().toLowerCase();
            const value = parseFloat(match[2]);
            const unit = match[3] || '';
            
            const arrow = getAbnormalMarker(testName, value, unit, match[4]);

            if (arrow) {
                abnormal.push(`${match[1]} ${formatLabValue(value, unit)} (${arrow})`);
            } else if (match[4]) {
                // Has explicit abnormal indicator
                const explicitArrow = match[4].includes('↑') || match[4].includes('high') || match[4].includes('elevated') ? '↑' : '↓';
                abnormal.push(`${match[1]} ${formatLabValue(value, unit)} (${explicitArrow})`);
            }
        }
    });
    
    return [...new Set(abnormal)];
}

function getAbnormalMarker(testName, value, unit, explicitMarker) {
    if (explicitMarker) {
        const marker = String(explicitMarker).toLowerCase();
        if (marker.includes('↑') || marker.includes('high') || marker.includes('elevated')) return '↑';
        if (marker.includes('↓') || marker.includes('low') || marker.includes('decreased')) return '↓';
    }

    const normalRanges = {
        'hba1c': { max: 5.7 },
        'glucose': { max: 100 },
        'fasting glucose': { max: 100 },
        'ldl': { max: 100 },
        'ldl cholesterol': { max: 100 },
        'hdl': { min: 40 },
        'hdl cholesterol': { min: 40 },
        'cholesterol': { max: 200 },
        'total cholesterol': { max: 200 },
        'triglycerides': { max: 150 },
        'serum creatinine': { min: 0.6, max: 1.2 }
    };

    const key = String(testName || '').trim().toLowerCase();
    const range = normalRanges[key];
    if (!range || Number.isNaN(value)) return '';
    if (typeof range.max === 'number' && value > range.max) return '↑';
    if (typeof range.min === 'number' && value < range.min) return '↓';
    return '';
}

function formatLabValue(value, unit) {
    const cleanUnit = String(unit || '').trim();
    return cleanUnit === '%' ? `${value}%` : `${value}${cleanUnit ? ' ' + cleanUnit : ''}`;
}

function checkForRedFlags(content) {
    const lowerContent = content.toLowerCase();
    return timelineConfig.redFlags.some(flag => lowerContent.includes(flag));
}

function extractSpecificMedicalEvents(text, baseDate) {
    const events = [];
    
    const eventPatterns = [
        { pattern: /ptca|angioplasty|stent/i, type: 'Procedure' },
        { pattern: /surgery|operation/i, type: 'Procedure' },
        { pattern: /biopsy|endoscopy/i, type: 'Procedure' },
        { pattern: /admission|hospitalization/i, type: 'Admission' }
    ];
    
    eventPatterns.forEach(({ pattern, type }) => {
        if (pattern.test(text)) {
            const match = text.match(new RegExp(`(.*${pattern.source}.*)`, 'i'));
            if (match && match[1]) {
                events.push({
                    date: baseDate,
                    documentType: type,
                    content: match[1].trim(),
                    isSpecificEvent: true,
                    isRedFlag: true
                });
            }
        }
    });
    
    return events;
}
// Sleek Visual Timeline generation
function generateTimeline() {
    rebuildTimelineFromDocuments();
    console.log('Generating sleek visual timeline...', medicalTimeline);
    
    // Perform smart analysis when documents are available
    performSmartAnalysis();
    
    const visualTimeline = document.getElementById('visual-timeline');
    const copyButton = document.getElementById('copy-timeline');
    
    if (medicalTimeline.length === 0) {
        visualTimeline.innerHTML = `
            <div class="timeline-empty">
                <i class="fas fa-calendar-alt"></i>
                <h4>No Medical Timeline Available</h4>
                <p>Upload medical documents above to generate your interactive timeline</p>
            </div>
        `;
        copyButton.style.display = 'none';
        return;
    }
    
    // Show loading state
    showSleekTimelineLoading();
    
    setTimeout(() => {
        generateSleekTimelineContent();
    }, 1200);
}

function showSleekTimelineLoading() {
    const visualTimeline = document.getElementById('visual-timeline');
    
    visualTimeline.innerHTML = `
        <div class="timeline-loading">
            <div class="spinner"></div>
            <div class="loading-text">Creating Timeline</div>
            <div class="loading-subtext">Processing ${medicalTimeline.length} medical events...</div>
        </div>
    `;
}

function generateSleekTimelineContent() {
    const visualTimeline = document.getElementById('visual-timeline');
    const copyButton = document.getElementById('copy-timeline');
    
    // Sort events chronologically (oldest → newest)
    const sortedEvents = [...medicalTimeline].sort((a, b) => {
        if (!a.date && !b.date) return 0;
        if (!a.date) return 1;
        if (!b.date) return -1;
        return new Date(a.date) - new Date(b.date);
    });
    
    // Group events by date
    const eventsByDate = {};
    const undatedEvents = [];
    
    sortedEvents.forEach(event => {
        if (event.date) {
            const dateKey = formatTimelineDate(new Date(event.date));
            if (!eventsByDate[dateKey]) {
                eventsByDate[dateKey] = [];
            }
            eventsByDate[dateKey].push(event);
        } else {
            undatedEvents.push(event);
        }
    });
    
    // Clear timeline
    visualTimeline.innerHTML = '';
    
    let entryIndex = 0;
    
    // Add dated events
    Object.keys(eventsByDate).sort((a, b) => new Date(parseTimelineDate(a)) - new Date(parseTimelineDate(b))).forEach(dateKey => {
        const dayEvents = eventsByDate[dateKey];
        
        // Sort events within the same date by clinical priority
        const sortedDayEvents = dayEvents.sort((a, b) => {
            const aOrder = getClinicalOrder(a.documentType);
            const bOrder = getClinicalOrder(b.documentType);
            return aOrder - bOrder;
        });
        
        sortedDayEvents.forEach(event => {
            const entryElement = createTimelineCard(event, dateKey, entryIndex);
            visualTimeline.appendChild(entryElement);
            entryIndex++;
        });
    });
    
    // Add undated events
    if (undatedEvents.length > 0) {
        undatedEvents.forEach(event => {
            const entryElement = createTimelineCard(event, 'Date Unknown', entryIndex);
            entryElement.querySelector('.timeline-card').style.opacity = '0.8';
            visualTimeline.appendChild(entryElement);
            entryIndex++;
        });
    }
    
    // Show copy button and complete
    copyButton.style.display = 'inline-flex';
    
    // Store timeline text for copying
    storeTimelineTextForCopy();
    
    console.log('Sleek visual timeline generated successfully');
}

function createTimelineCard(event, dateKey, index) {
    const entryElement = document.createElement('div');
    entryElement.className = 'timeline-entry';
    entryElement.style.animationDelay = `${index * 0.1}s`;
    
    const isRedFlag = event.isRedFlag;
    const cardClass = isRedFlag ? 'timeline-card red-flag' : 'timeline-card';
    const dotClass = isRedFlag ? 'timeline-dot red-flag' : 'timeline-dot';
    
    // Get document type icon and color
    const typeInfo = getDocumentTypeInfo(event.documentType);
    
    // Process abnormal values for display
    const processedContent = processAbnormalValuesForDisplay(event.content, event.abnormalValues);
    
    entryElement.innerHTML = `
        <div class="${dotClass}"></div>
        <div class="${cardClass}">
            <div class="card-header">
                <div class="card-date">
                    <i class="${typeInfo.icon}"></i>
                    ${dateKey}
                </div>
                <div class="card-type ${event.documentType.toLowerCase().replace(/\s+/g, '-')}">
                    ${event.documentType}
                </div>
            </div>
            <div class="card-content">
                ${processedContent}
                ${event.fileName ? `<div style="margin-top: 10px; font-size: var(--font-size-xs); color: var(--gray-500);"><i class="fas fa-file"></i> From: ${event.fileName}</div>` : ''}
            </div>
        </div>
    `;
    
    return entryElement;
}

function getDocumentTypeInfo(documentType) {
    const typeMap = {
        'Prescription': { icon: 'fas fa-prescription-bottle-alt', color: '#10b981' },
        'Lab Report': { icon: 'fas fa-flask', color: '#06b6d4' },
        'Discharge Summary': { icon: 'fas fa-file-medical-alt', color: '#ef4444' },
        'Imaging': { icon: 'fas fa-x-ray', color: '#8b5cf6' },
        'Consultation': { icon: 'fas fa-user-md', color: '#f59e0b' },
        'Procedure': { icon: 'fas fa-procedures', color: '#ec4899' },
        'Medical Document': { icon: 'fas fa-file-medical', color: '#6b7280' }
    };
    
    return typeMap[documentType] || typeMap['Medical Document'];
}

function processAbnormalValuesForDisplay(content, abnormalValues) {
    let processedContent = content;
    
    // If there are abnormal values, highlight them
    if (abnormalValues && abnormalValues.length > 0) {
        const abnormalPattern = /(\w+(?:\s+\w+)*)\s+([0-9.]+)\s*([a-zA-Z\/]*)\s*\((↑|↓)\)/g;
        
        processedContent = processedContent.replace(abnormalPattern, (match, testName, value, unit, arrow) => {
            const className = arrow === '↑' ? 'abnormal-high' : 'abnormal-low';
            return `${testName} <span class="abnormal-value ${className}">${value}${unit ? ' ' + unit : ''} ${arrow}</span>`;
        });
    }
    
    return processedContent;
}

function storeTimelineTextForCopy() {
    // Generate plain text version for copying
    let timelineText = '';
    
    const entries = document.querySelectorAll('.timeline-entry');
    entries.forEach(entry => {
        const dateElement = entry.querySelector('.card-date');
        const typeElement = entry.querySelector('.card-type');
        const contentElement = entry.querySelector('.card-content');
        
        if (dateElement && typeElement && contentElement) {
            const date = dateElement.textContent.trim();
            const type = typeElement.textContent.trim();
            const content = contentElement.textContent.trim().split('From:')[0].trim(); // Remove file name
            
            const isRedFlag = entry.querySelector('.timeline-card.red-flag') ? '⚠️ ' : '';
            timelineText += `${isRedFlag}${date} | ${type} | ${content}\n`;
        }
    });
    
    const visualTimeline = document.getElementById('visual-timeline');
    visualTimeline.setAttribute('data-timeline-text', timelineText.trim());
}

function formatTimelineDate(date) {
    if (!date || isNaN(date)) return 'Unknown';
    
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                   'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    const day = date.getDate().toString().padStart(2, '0');
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    
    return `${day}-${month}-${year}`;
}

function parseTimelineDate(dateStr) {
    const months = {
        'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'May': 4, 'Jun': 5,
        'Jul': 6, 'Aug': 7, 'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
    };
    
    const parts = dateStr.split('-');
    if (parts.length === 3) {
        const day = parseInt(parts[0]);
        const month = months[parts[1]];
        const year = parseInt(parts[2]);
        return new Date(year, month, day);
    }
    
    return new Date(dateStr);
}

function getClinicalOrder(documentType) {
    const type = documentType.toLowerCase();
    return timelineConfig.clinicalOrder[type] || 6;
}

function enhanceContentWithAbnormalValues(content, abnormalValues) {
    if (!abnormalValues || abnormalValues.length === 0) {
        return content;
    }

    if (content.includes('↑') || content.includes('↓')) {
        return content;
    }
    
    const missingValues = abnormalValues.filter(value => !content.includes(value.replace(/\s\((↑|↓)\)$/, '')));
    if (missingValues.length === 0) {
        return content;
    }

    return `${content}${content.endsWith('.') ? '' : '.'} ${missingValues.join(', ')}.`;
}

function cleanTimelineContent(content) {
    return String(content || 'Medical document')
        .replace(/\s+/g, ' ')
        .replace(/\s+([,.;:])/g, '$1')
        .trim()
        .replace(/\.$/, '');
}

// UI update functions with animations
function updateDocumentsDisplay() {
    const grid = document.getElementById('documents-grid');
    const countSpan = document.getElementById('doc-count');
    
    countSpan.textContent = uploadedDocuments.length;
    
    // Clear existing items
    grid.innerHTML = '';
    
    uploadedDocuments.forEach((doc, index) => {
        const docElement = document.createElement('div');
        docElement.className = 'document-item';
        docElement.setAttribute('data-document-id', doc.id);
        docElement.style.opacity = '0';
        docElement.style.transform = 'translateY(20px)';
        
        const statusClass = doc.status === 'processing' ? 'processing' : 
                           doc.status === 'completed' ? 'completed' : 'error';
        
        const icon = doc.type === 'prescription' ? 'fa-prescription' :
                    doc.type === 'lab-report' ? 'fa-flask' :
                    doc.type === 'discharge-summary' ? 'fa-file-medical' : 'fa-file';
        
        // Add processing spinner for active documents
        const statusIcon = doc.status === 'processing' ? 
            '<div class="spinner" style="display: inline-block; margin-left: 5px;"></div>' : '';
        
        docElement.innerHTML = `
            <div class="document-actions">
                <button class="doc-action-btn view" onclick="handleViewDocument('${doc.id}')" title="View Document">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="doc-action-btn remove" onclick="removeDocumentNow('${doc.id}')" title="Remove Document">
                    🗑️
                </button>
            </div>
            <div style="display: flex; align-items: center; margin-bottom: 8px;">
                <i class="fas ${icon}" style="margin-right: 8px; color: var(--primary-color);"></i>
                <span style="font-weight: 500; font-size: var(--font-size-sm);">${doc.name}</span>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="font-size: var(--font-size-xs); color: var(--gray-600);">
                    ${(doc.size / 1024).toFixed(1)} KB • ${formatDocumentDisplayDate(doc)}
                </span>
                <div style="display: flex; align-items: center;">
                    <span class="status ${statusClass}">
                        ${doc.status === 'processing' ? 'Processing...' : 
                          doc.status === 'completed' ? 'Completed' : 'Error'}
                    </span>
                    ${statusIcon}
                </div>
            </div>
            ${doc.extractedData ? `
                <div style="margin-top: 8px; font-size: var(--font-size-xs); color: var(--gray-500);">
                    <i class="fas fa-check-circle" style="color: var(--success-color);"></i>
                    Medical data extracted and processed for timeline
                </div>
            ` : ''}
        `;
        
        grid.appendChild(docElement);
        
        // Animate in with staggered delay
        setTimeout(() => {
            docElement.style.transition = 'all 0.5s ease-out';
            docElement.style.opacity = '1';
            docElement.style.transform = 'translateY(0)';
        }, index * 100);
        
        // Add completion animation for newly completed documents
        if (doc.status === 'completed' && !doc.animationShown) {
            setTimeout(() => {
                docElement.style.animation = 'completePulse 0.5s ease-out';
                doc.animationShown = true;
            }, (index * 100) + 500);
        }
    });
}

function formatDocumentDisplayDate(doc) {
    const rawDate = doc?.uploadDate || doc?.uploadTime || doc?.uploadedAt || doc?.lastModified;
    const parsedDate = rawDate ? new Date(rawDate) : null;
    if (parsedDate && !Number.isNaN(parsedDate.getTime())) {
        return parsedDate.toLocaleDateString();
    }
    return 'Date not recorded';
}
// Copy timeline to clipboard
function copyTimeline() {
    const visualTimeline = document.getElementById('visual-timeline');
    let timelineText = visualTimeline.getAttribute('data-timeline-text') || 'No timeline data available';
    
    if (navigator.clipboard) {
        navigator.clipboard.writeText(timelineText).then(() => {
            showNotification('Timeline copied to clipboard', 'success');
            
            // Add visual feedback
            const copyButton = document.getElementById('copy-timeline');
            const originalText = copyButton.innerHTML;
            copyButton.innerHTML = '<i class="fas fa-check"></i> Copied!';
            copyButton.style.background = '#10b981';
            copyButton.style.transform = 'scale(1.05)';
            
            setTimeout(() => {
                copyButton.innerHTML = originalText;
                copyButton.style.background = '';
                copyButton.style.transform = '';
            }, 2000);
            
        }).catch(err => {
            console.error('Failed to copy timeline:', err);
            showNotification('Failed to copy timeline', 'error');
        });
    } else {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = timelineText;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showNotification('Timeline copied to clipboard', 'success');
    }
}

// Storage functions
function saveDocumentsToStorage() {
    try {
        const patientAadhar = getPatientAadhar(currentPatientData);
        const documentsData = uploadedDocuments.map(doc => ({
            id: doc.id,
            name: doc.name,
            type: doc.type,
            size: doc.size,
            status: doc.status,
            uploadTime: doc.uploadTime,
            uploadDate: doc.uploadDate,
            lastModified: doc.lastModified,
            patientAadhar,
            extractedText: doc.extractedText,
            processedData: doc.processedData
        }));
        
        localStorage.setItem('medikiosk_dashboard_documents', JSON.stringify(documentsData));
        localStorage.setItem('medikiosk_medical_timeline', JSON.stringify(medicalTimeline));
    } catch (error) {
        console.error('Error saving documents to storage:', error);
    }
}

function loadExistingDocuments() {
    try {
        migratePatientDashboardRecords();
        uploadedDocuments = collectUploadedDocumentsForCurrentPatient();
        rebuildTimelineFromDocuments();
        updateDocumentsDisplay();
        renderSavedClinicalReport();

        const uploadedSection = document.getElementById('uploaded-documents');
        if (uploadedSection) {
            uploadedSection.style.display = uploadedDocuments.length > 0 ? 'block' : 'none';
        }
    } catch (error) {
        console.error('Error loading existing documents:', error);
        uploadedDocuments = [];
        medicalTimeline = [];
    }
}

function collectUploadedDocumentsForCurrentPatient() {
    const sources = [];
    const currentAadhar = getPatientAadhar(currentPatientData);

    const addPatientDocuments = patient => {
        if (!patient) return;
        const patientAadhar = getPatientAadhar(patient);
        if (currentAadhar && patientAadhar && patientAadhar !== currentAadhar) return;
        if (Array.isArray(patient.uploadedDocuments)) {
            sources.push(...getPatientScopedDocuments(patient));
        }
    };

    addPatientDocuments(currentPatientData || readJsonStorage('medikiosk_patient_data'));
    addPatientDocuments(readJsonStorage('medikiosk_patient_data'));

    ['medikiosk_patient_queue', 'medikiosk_doctor_queue_persistent'].forEach(key => {
        const queue = readJsonStorage(key);
        if (Array.isArray(queue)) {
            queue.forEach(addPatientDocuments);
        }
    });

    const dashboardDocuments = readJsonStorage('medikiosk_dashboard_documents');
    if (Array.isArray(dashboardDocuments)) {
        dashboardDocuments.forEach(doc => {
            const docPatientAadhar = String(doc?.patientAadhar || doc?.aadharNumber || '').replace(/\s/g, '');
            if (!currentAadhar || docPatientAadhar === currentAadhar) {
                sources.push(doc);
            }
        });
    }

    const demoPrescription = readJsonStorage('medikiosk_prescription_demo');
    if (!currentAadhar && demoPrescription && !demoPrescription.timeline?.length) {
        sources.push({
            id: 'demo-prescription',
            name: demoPrescription.prescriptionType || 'prescription-demo',
            type: 'prescription',
            status: 'completed',
            uploadedAt: demoPrescription.completedAt || demoPrescription.date,
            extractedText: demoPrescription.rawText || demoPrescription.extractedText || '',
            processedData: demoPrescription
        });
    }

    const seen = new Set();
    const byFile = new Map();
    sources
        .map(normalizeUploadedDocument)
        .filter(doc => doc.extractedText || doc.processedData || doc.name)
        .forEach(doc => {
            const fingerprint = getUploadedDocumentFingerprint(doc);
            const current = byFile.get(fingerprint);
            if (!current || getUploadedDocumentScore(doc) >= getUploadedDocumentScore(current)) {
                byFile.set(fingerprint, doc);
            }
        });

    return Array.from(byFile.values()).filter(doc => {
        const fingerprint = `${doc.name}|${doc.size}|${doc.uploadTime}|${doc.extractedText}|${JSON.stringify(doc.processedData || {})}`.toLowerCase();
        if (seen.has(fingerprint)) return false;
        seen.add(fingerprint);
        return true;
    });
}

function getPatientScopedDocuments(patient) {
    const documents = patient.uploadedDocuments || [];
    const timelineNames = new Set((patient.clinicalAssessment?.timeline || [])
        .map(item => String(item.documentName || item.fileName || '').trim().toLowerCase())
        .filter(Boolean));

    if (!timelineNames.size) return documents;

    const matchingDocuments = documents.filter(doc => {
        const name = String(doc?.name || doc?.fileName || doc?.documentName || '').trim().toLowerCase();
        return timelineNames.has(name);
    });

    return matchingDocuments.length ? matchingDocuments : documents;
}

function normalizeUploadedDocument(doc) {
    const processedData = doc.processedData || doc.analysis || doc.prescriptionAnalysis || null;
    const extractedText = doc.extractedText || doc.rawText || doc.text || doc.extractionData?.text || processedData?.rawText || processedData?.extractedText || '';
    const name = doc.name || doc.fileName || doc.documentName || processedData?.documentType || 'Uploaded medical document';
    const type = doc.type || doc.documentType || processedData?.documentType || determineDocumentType(name);
    const patientAadhar = String(doc.patientAadhar || doc.aadharNumber || doc.personalInfo?.aadharNumber || '').replace(/\s/g, '');

    return {
        id: doc.id || generateDocumentId(),
        name,
        type,
        size: doc.size || 0,
        status: doc.status || 'completed',
        uploadDate: doc.uploadDate || doc.uploadedAt || doc.uploadTime || doc.createdAt || doc.lastUpdated || doc.lastModified || '',
        uploadTime: doc.uploadTime || doc.uploadedAt || doc.createdAt || doc.lastUpdated || '',
        lastModified: doc.lastModified || '',
        patientAadhar,
        extractedText,
        processedData
    };
}

function getUploadedDocumentFingerprint(doc) {
    const name = String(doc?.name || '').trim().toLowerCase();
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

function getUploadedDocumentScore(doc) {
    let score = 0;
    if (doc?.status === 'completed') score += 100;
    if (doc?.processedData) score += 30;
    if (doc?.processedData?.date || doc?.processedData?.documentDate) score += 20;
    if (doc?.extractedText) score += 10;
    if (doc?.uploadDate || doc?.uploadTime) score += 1;
    return score;
}

function sanitizePatientDashboardRecord(patient) {
    if (!patient || typeof patient !== 'object') return patient;

    const sanitized = { ...patient };
    const scopedDocuments = getPatientScopedDocuments(patient)
        .map(normalizeUploadedDocument)
        .filter(doc => doc.extractedText || doc.processedData || doc.name);
    sanitized.uploadedDocuments = dedupeUploadedDocuments(scopedDocuments);

    if (sanitized.clinicalAssessment) {
        sanitized.clinicalAssessment = sanitizePatientDashboardAssessment(sanitized.clinicalAssessment, sanitized.uploadedDocuments.length);
    }

    if (sanitized.prescriptionAnalysis) {
        sanitized.prescriptionAnalysis = sanitizePatientDashboardAssessment(sanitized.prescriptionAnalysis, sanitized.uploadedDocuments.length);
    }

    return sanitized;
}

function sanitizePatientDashboardAssessment(assessment, uploadedDocumentCount = 0) {
    if (!assessment || typeof assessment !== 'object') return assessment;
    const timeline = dedupeAssessmentTimeline(assessment.timeline || []);

    return {
        ...assessment,
        timeline,
        documentCount: timeline.length || uploadedDocumentCount,
        clinicalFindings: uniqueTextList(assessment.clinicalFindings || []),
        chiefComplaints: uniqueTextList(assessment.chiefComplaints || [])
    };
}

function dedupeAssessmentTimeline(timeline) {
    const seen = new Set();
    return (timeline || []).filter(item => {
        const key = [
            item.date || '',
            item.diagnosis || '',
            item.documentName || item.fileName || '',
            item.summary || ''
        ].map(value => String(value).trim().toLowerCase()).join('|');
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

function dedupeUploadedDocuments(documents) {
    const byFile = new Map();
    (documents || []).forEach(doc => {
        const fingerprint = getUploadedDocumentFingerprint(doc);
        const current = byFile.get(fingerprint);
        if (!current || getUploadedDocumentScore(doc) >= getUploadedDocumentScore(current)) {
            byFile.set(fingerprint, {
                ...doc,
                status: doc.status === 'processing' && (doc.processedData || doc.extractedText)
                    ? 'completed'
                    : (doc.status || 'completed')
            });
        }
    });
    return Array.from(byFile.values());
}

function sanitizePatientDashboardQueue(queue) {
    const byPatient = new Map();
    (queue || []).forEach(patient => {
        const sanitized = sanitizePatientDashboardRecord(patient);
        const key = getPatientAadhar(sanitized) || `${sanitized?.personalInfo?.fullName || sanitized?.fullName || sanitized?.name || ''}|${sanitized?.registrationDate || sanitized?.timestamp || ''}`;
        const current = byPatient.get(key);
        if (!current || getPatientDashboardRecordScore(sanitized) >= getPatientDashboardRecordScore(current)) {
            byPatient.set(key, { ...current, ...sanitized });
        }
    });
    return Array.from(byPatient.values());
}

function getPatientDashboardRecordScore(patient) {
    return (patient?.uploadedDocuments?.length || 0)
        + (patient?.clinicalAssessment?.timeline?.length || 0)
        + (patient?.status === 'completed' ? 10 : 0)
        + (patient?.assessmentDate ? 1 : 0);
}

function migratePatientDashboardRecords() {
    const patientData = readJsonStorage('medikiosk_patient_data');
    if (patientData) {
        currentPatientData = sanitizePatientDashboardRecord(patientData);
        localStorage.setItem('medikiosk_patient_data', JSON.stringify(currentPatientData));
    }

    ['medikiosk_patient_queue', 'medikiosk_doctor_queue_persistent'].forEach(key => {
        const queue = readJsonStorage(key);
        if (Array.isArray(queue)) {
            localStorage.setItem(key, JSON.stringify(sanitizePatientDashboardQueue(queue)));
        }
    });

    const dashboardDocuments = readJsonStorage('medikiosk_dashboard_documents');
    if (Array.isArray(dashboardDocuments)) {
        localStorage.setItem('medikiosk_dashboard_documents', JSON.stringify(dedupeUploadedDocuments(dashboardDocuments.map(normalizeUploadedDocument))));
    }
}

function rebuildTimelineFromDocuments() {
    medicalTimeline = [];
    uploadedDocuments.forEach(doc => {
        const synthesizedText = buildTimelineSourceText(doc);
        if (!synthesizedText) return;
        const timelineDoc = { ...doc, extractedText: synthesizedText };
        processDocumentForTimeline(timelineDoc);
    });
    medicalTimeline = dedupeTimelineEvents(medicalTimeline);
}

function dedupeTimelineEvents(events) {
    const seen = new Set();
    return (events || []).filter(event => {
        const parsedDate = event.date ? new Date(event.date) : null;
        const key = [
            parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toISOString().slice(0, 10) : '',
            event.documentType || '',
            event.fileName || '',
            event.content || ''
        ].map(value => String(value).trim().toLowerCase()).join('|');
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

function buildTimelineSourceText(doc) {
    const parts = [];
    if (doc.processedData) {
        const data = doc.processedData;
        if (data.date) parts.push(`Date: ${data.date}`);
        if (data.diagnosis) parts.push(`Diagnosis: ${data.diagnosis}`);
        if (data.summary) parts.push(`Summary: ${data.summary}`);
        if (Array.isArray(data.extractedMedicines)) parts.push(`Medications: ${data.extractedMedicines.join(', ')}`);
        if (Array.isArray(data.medications)) {
            parts.push(`Medications: ${data.medications.map(med => typeof med === 'string' ? med : [med.name, med.dosage, med.duration].filter(Boolean).join(' ')).join(', ')}`);
        }
        if (Array.isArray(data.tests)) parts.push(`Investigations: ${data.tests.join(', ')}`);
    }
    if (doc.extractedText) parts.push(doc.extractedText);
    if (doc.uploadTime) parts.push(`Uploaded: ${doc.uploadTime}`);
    return parts.join('\n').trim();
}

function getSavedClinicalReport() {
    const currentAadhar = getPatientAadhar(currentPatientData);
    const candidates = [];

    const addCandidate = patient => {
        if (!patient) return;
        const patientAadhar = getPatientAadhar(patient);
        if (currentAadhar && patientAadhar && patientAadhar !== currentAadhar) return;
        if (patient.clinicalAssessment?.timeline?.length) {
            candidates.push(patient.clinicalAssessment);
        }
    };

    addCandidate(currentPatientData);
    addCandidate(readJsonStorage('medikiosk_patient_data'));

    ['medikiosk_patient_queue', 'medikiosk_doctor_queue_persistent'].forEach(key => {
        const queue = readJsonStorage(key);
        if (Array.isArray(queue)) queue.forEach(addCandidate);
    });

    const directAssessment = readJsonStorage('medikiosk_prescription_demo');
    if (directAssessment?.timeline?.length) {
        candidates.push(directAssessment);
    }

    return candidates.sort((a, b) => new Date(b.completedAt || 0) - new Date(a.completedAt || 0))[0] || null;
}

function renderSavedClinicalReport() {
    const report = getSavedClinicalReport();
    if (!report) return false;

    showAnalysisSection();
    renderSavedReportTimeline([]);
    displayClinicalFindings(uniqueTextList(report.clinicalFindings || []).map(text => ({
        type: 'finding',
        text,
        severity: 'normal'
    })));
    displayMedicines(normalizeSavedReportMedicines(report));
    displayClinicalSummary(escapeHtml(report.summary || 'No clinical summary available.'));
    displayClinicalAssessment(escapeHtml(report.clinicalAssessment || 'Clinical assessment is pending doctor review.'));
    return true;
}

function renderSavedReportTimeline(timeline) {
    const card = document.getElementById('saved-report-timeline-card');
    const container = document.getElementById('saved-report-timeline');
    if (!card || !container) return;

    card.style.display = 'none';
    container.innerHTML = '';
}

function uniqueTextList(items) {
    const seen = new Set();
    return (items || []).filter(item => {
        const value = String(item || '').trim();
        const key = value.toLowerCase();
        if (!value || seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

function normalizeSavedReportMedicines(report) {
    const medicines = [];

    (report.extractedMedicines || []).forEach(item => {
        if (typeof item === 'string') {
            medicines.push({ name: item, date: 'Date not mentioned', source: '' });
        } else if (item) {
            medicines.push({
                name: item.medicine || item.name || '',
                date: item.date || 'Date not mentioned',
                source: item.documentName || item.source || ''
            });
        }
    });

    (report.timeline || []).forEach(item => {
        (item.medicines || []).forEach(medicine => {
            medicines.push({
                name: medicine,
                date: item.date || 'Date not mentioned',
                source: item.documentName || ''
            });
        });
    });

    const seen = new Set();
    return medicines.filter(item => {
        const key = `${item.name}|${item.date}|${item.source}`.toLowerCase();
        if (!item.name || seen.has(key)) return false;
        seen.add(key);
        return true;
    });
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

function readJsonStorage(key) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : null;
    } catch (error) {
        console.error(`Unable to read ${key}:`, error);
        return null;
    }
}

function getPatientAadhar(patient) {
    return String(patient?.aadharNumber || patient?.personalInfo?.aadharNumber || '').replace(/\s/g, '');
}

// Enhanced demo functions for testing animations
function loadDemoDocuments() {
    // Show loading notification
    showNotification('Loading demo medical documents...', 'info');
    
    // Clear existing data
    uploadedDocuments = [];
    medicalTimeline = [];
    
    // Create demo documents with staggered processing
    const demoDocuments = [
        {
            id: 'demo-1',
            name: 'prescription-pharyngitis-mar2023.jpg',
            type: 'prescription',
            size: 245678,
            status: 'processing',
            uploadTime: '2024-01-15T10:30:00Z',
            extractedText: getSamplePrescriptionText1()
        },
        {
            id: 'demo-2',
            name: 'lab-report-lipid-jun2024.pdf',
            type: 'lab-report',
            size: 198432,
            status: 'processing',
            uploadTime: '2024-01-15T11:00:00Z',
            extractedText: getSampleLabReportText()
        },
        {
            id: 'demo-3',
            name: 'prescription-gastritis-oct2023.jpg',
            type: 'prescription', 
            size: 187924,
            status: 'processing',
            uploadTime: '2024-01-15T11:30:00Z',
            extractedText: getSamplePrescriptionText2()
        },
        {
            id: 'demo-4',
            name: 'discharge-summary-cardiac-may2024.pdf',
            type: 'discharge-summary',
            size: 312456,
            status: 'processing', 
            uploadTime: '2024-01-15T12:00:00Z',
            extractedText: getSampleDischargeSummaryText()
        }
    ];
    
    // Add documents with processing animation
    demoDocuments.forEach((doc, index) => {
        setTimeout(() => {
            uploadedDocuments.push(doc);
            updateDocumentsDisplay();
            
            // Simulate processing completion after a delay
            setTimeout(() => {
                doc.status = 'completed';
                processDocumentForTimeline(doc);
                updateDocumentsDisplay();
                
                // Trigger timeline regeneration after last document
                if (index === demoDocuments.length - 1) {
                    setTimeout(() => {
                        generateTimeline();
                        saveDocumentsToStorage();
                    }, 500);
                }
            }, 1500 + (index * 300)); // Staggered completion
            
        }, index * 600); // Staggered document addition
    });
    
    // Show uploaded documents section
    document.getElementById('uploaded-documents').style.display = 'block';
    
    // Final success message
    setTimeout(() => {
        showNotification('Demo documents loaded! Watch the animated timeline generation.', 'success');
    }, (demoDocuments.length * 600) + 2000);
}

// Utility functions
function generateDocumentId() {
    return 'doc_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function showNotification(message, type = 'info') {
    if (window.Medikiosk && window.Medikiosk.utils && window.Medikiosk.utils.showNotification) {
        window.Medikiosk.utils.showNotification(message, type);
    } else {
        // Fallback notification
        console.log(`${type.toUpperCase()}: ${message}`);
        alert(message);
    }
}

// Sample medical document texts for demo
function getSamplePrescriptionText1() {
    return `Dr. Sarah Wilson
M.D. Internal Medicine
Registration No: MMC 2015

City General Hospital
123 Medical Center Drive, Mumbai - 400001

Patient Details:
Name: Patient Demo
Age: 28 / Female
Date: 15-Mar-2023
Phone: 9876543210

Chief Complaints:
- Sore throat (3 days)
- Dry cough (3 days)
- Runny nose (2 days)

Clinical Findings:
- Throat congestion
- No breathing difficulty
- No fever at present

Diagnosis: Acute pharyngitis

Medications Prescribed:
1. Tab. Cetirizine 10 mg - 1 tab once daily x 5 days
2. Tab. Dolo 650 mg - 1 tab TDS PRN fever/pain x 3 days
3. Throat lozenges - 1 lozenge 4-6 times daily
4. Cap. Amoxicillin 500 mg - 1 cap TDS x 5 days

Advice:
- Warm salt water gargling
- Steam inhalation
- Follow up after 5 days if symptoms persist`;
}
function getSamplePrescriptionText2() {
    return `Dr. Akshara Sharma
M.S. Gastroenterology
Reg. No: MMC 2018

SMS Hospital
Business Center, MG Road, Pune - 411000

Patient Details:
ID: 35 - OPD Patient (M) / 45 Y
Mobile: 9001122334
Weight: 78 kg, Height: 170 cm
BMI: 26.99
BP: 132/86 mmHg
Date: 25-Oct-2023

Chief Complaints:
- Acidity (1 week)
- Burning sensation in chest (1 week)
- Bloating after meals

Clinical Findings:
- Mild epigastric tenderness
- No vomiting
- No fever

Diagnosis: Gastritis / Acid Peptic Disease

Medications:
1. Tab. Pantoprazole 40 mg - 1 tab empty stomach daily x 14 days
2. Tab. Domperidone 10 mg - 1 tab TDS before meals x 7 days
3. Syp. Digene 170 ml - 2 tsp after meals x 10 days
4. Tab. Antacid chewable - 2 tabs PRN acidity

Dietary Advice:
- Avoid spicy, oily foods
- Small frequent meals
- Follow up after 2 weeks`;
}

function getSampleLabReportText() {
    return `Central Laboratory Services
Mumbai Diagnostic Center
Report Date: 18-Jun-2024

Patient: Demo Patient
Age: 45 / Male
Sample Collection: 17-Jun-2024

LIPID PROFILE:
Total Cholesterol: 245 mg/dL (↑) [Normal: <200]
LDL Cholesterol: 142 mg/dL (↑) [Normal: <100]
HDL Cholesterol: 38 mg/dL (↓) [Normal: >40]
Triglycerides: 180 mg/dL [Normal: <150]

DIABETES PANEL:
HbA1c: 8.2% (↑) [Normal: <5.7%]
Fasting Glucose: 145 mg/dL (↑) [Normal: 70-100]

KIDNEY FUNCTION:
Serum Creatinine: 1.1 mg/dL [Normal: 0.6-1.2]
Blood Urea: 35 mg/dL [Normal: 15-40]

LIVER FUNCTION:
SGOT: 32 U/L [Normal: <40]
SGPT: 28 U/L [Normal: <40]

Report verified by: Dr. Lab Director
Date: 18-Jun-2024`;
}

function getSampleDischargeSummaryText() {
    return `DISCHARGE SUMMARY
Apollo Hospital, Chennai
Discharge Date: 20-May-2024

Patient: Demo Patient
Age: 62 / Male
Admission Date: 15-May-2024

DIAGNOSIS:
Primary: Acute ST-elevation myocardial infarction (STEMI)
Secondary: Type 2 Diabetes Mellitus, Hypertension

PROCEDURE PERFORMED:
Primary PTCA to LAD with drug-eluting stent insertion
Date: 12-Mar-2023

HOSPITAL COURSE:
Patient presented with severe chest pain and was diagnosed with acute STEMI. Emergency cardiac catheterization revealed 95% stenosis of LAD. Primary PTCA with DES insertion performed successfully. Post-procedure course was uneventful.

DISCHARGE MEDICATIONS:
- Tab. Aspirin 75 mg OD
- Tab. Clopidogrel 75 mg OD
- Tab. Atorvastatin 40 mg OD
- Tab. Metoprolol 25 mg BD
- Tab. Ramipril 2.5 mg OD

FOLLOW-UP:
Cardiology OPD after 1 week
Echo after 6 weeks

Dr. Cardiology Consultant
Date: 20-May-2024`;
}

// Make functions available globally
window.triggerFileInput = triggerFileInput;
window.generateTimeline = generateTimeline;
window.copyTimeline = copyTimeline;
window.loadDemoDocuments = loadDemoDocuments;

console.log('Patient Dashboard JavaScript loaded successfully');

// Smart Clinical Analysis - Intelligent processing
function performSmartAnalysis() {
    console.log('Starting smart analysis...', uploadedDocuments);

    if (renderSavedClinicalReport()) {
        console.log('Displayed saved combined clinical report');
        return;
    }
    
    if (uploadedDocuments.length === 0) {
        hideAnalysisSection();
        return;
    }

    showAnalysisSection();
    
    // Get documents from global uploadedDocuments or local storage
    let documentsToAnalyze = uploadedDocuments;
    
    // Check if documents are stored in localStorage (from document upload page)
    if (documentsToAnalyze.length === 0) {
        const storedDocs = localStorage.getItem('uploadedDocuments');
        if (storedDocs) {
            try {
                documentsToAnalyze = JSON.parse(storedDocs);
            } catch (e) {
                console.error('Error parsing stored documents:', e);
            }
        }
    }

    // Extract all medical data from documents
    const allMedicalData = documentsToAnalyze
        .filter(doc => doc.extractedText || doc.extractedData)
        .map(doc => ({
            data: doc.extractedText || doc.extractedData || '',
            date: doc.uploadDate || new Date(),
            name: doc.name || 'Medical Document'
        }));

    console.log('Medical data for analysis:', allMedicalData);

    // If no extracted data, create basic analysis
    if (allMedicalData.length === 0) {
        const basicAnalysis = {
            findings: [{
                type: 'document',
                text: `${documentsToAnalyze.length} medical document(s) uploaded and being processed`,
                severity: 'normal'
            }],
            medicines: [],
            summary: `${documentsToAnalyze.length} document(s) processed. Medical text extraction completed.`,
            assessment: 'Documents uploaded successfully. Medical content analysis in progress.'
        };
        
        displayClinicalFindings(basicAnalysis.findings);
        displayMedicines(basicAnalysis.medicines);
        displayClinicalSummary(basicAnalysis.summary);
        displayClinicalAssessment(basicAnalysis.assessment);
        return;
    }

    // Smart analysis
    const analysis = analyzeDocumentsIntelligently(allMedicalData);
    
    console.log('Analysis results:', analysis);
    
    // Display results
    displayClinicalFindings(analysis.findings);
    displayMedicines(analysis.medicines);
    displayClinicalSummary(analysis.summary);
    displayClinicalAssessment(analysis.assessment);
}

function analyzeDocumentsIntelligently(documents) {
    console.log('Analyzing documents:', documents);
    
    const findings = [];
    const medicines = [];
    let summaryText = '';
    let assessmentText = '';

    // If no documents have extracted data yet, create placeholder
    if (documents.length === 0) {
        return {
            findings: [{
                type: 'info',
                text: 'Documents are being processed. Analysis will appear once text extraction is complete.',
                severity: 'normal'
            }],
            medicines: [],
            summary: 'Processing uploaded documents for medical content extraction...',
            assessment: 'Please wait while we analyze your medical documents.'
        };
    }

    documents.forEach(doc => {
        const content = doc.data || '';
        console.log('Processing document content:', content);
        
        // Extract medicines - look for common patterns
        const medicinePatterns = [
            /tab\.?\s*([a-z]+)/gi,
            /tablet\s+([a-z]+)/gi,
            /syrup\s+([a-z]+)/gi,
            /capsule\s+([a-z]+)/gi,
            /(paracetamol|cetirizine|amoxicillin|dolo|crocin|azithromycin|prednisolone)/gi,
            /([a-z]+)\s*\d+\s*mg/gi
        ];

        medicinePatterns.forEach(pattern => {
            const matches = content.match(pattern);
            if (matches) {
                matches.forEach(match => {
                    const medName = match.replace(/tab\.?|tablet|syrup|capsule/i, '').trim();
                    if (medName.length > 2) {
                        medicines.push({
                            name: match.trim(),
                            date: new Date(doc.date).toLocaleDateString(),
                            source: doc.name
                        });
                    }
                });
            }
        });

        // Extract medical conditions
        const conditionPatterns = [
            /(fever|cold|cough|throat|infection|pain|headache|nausea|vomiting)/gi,
            /(hypertension|diabetes|asthma|allergy|gastritis|migraine)/gi,
            /(viral|bacterial|acute|chronic|severe|mild)/gi
        ];

        conditionPatterns.forEach(pattern => {
            const matches = content.match(pattern);
            if (matches) {
                matches.forEach(match => {
                    findings.push({
                        type: 'condition',
                        text: match,
                        severity: getSeverityFromText(match)
                    });
                });
            }
        });

        // Extract dosages and instructions
        const dosageMatches = content.match(/\d+\s*mg|\d+\s*ml|\d+\s*times|\d+\s*daily/gi);
        if (dosageMatches) {
            findings.push({
                type: 'dosage',
                text: 'Dosage instructions: ' + dosageMatches.join(', '),
                severity: 'normal'
            });
        }
    });

    // Remove duplicates
    const uniqueMedicines = medicines.filter((med, index, self) => 
        index === self.findIndex(m => m.name.toLowerCase() === med.name.toLowerCase())
    );

    const uniqueFindings = findings.filter((finding, index, self) => 
        index === self.findIndex(f => f.text.toLowerCase() === finding.text.toLowerCase())
    );

    // Create summary
    summaryText = `Analyzed ${documents.length} document(s). `;
    if (uniqueFindings.length > 0) {
        summaryText += `Found ${uniqueFindings.length} clinical finding(s). `;
    }
    if (uniqueMedicines.length > 0) {
        summaryText += `Identified ${uniqueMedicines.length} medication(s). `;
    }
    summaryText += 'Medical content extracted from prescription documents.';

    // Create assessment
    assessmentText = 'Clinical Assessment: ';
    if (uniqueMedicines.length > 0) {
        assessmentText += `Patient prescribed ${uniqueMedicines.length} medication(s). `;
    }
    if (uniqueFindings.some(f => f.severity === 'severe')) {
        assessmentText += '⚠️ Severe conditions noted - monitor closely. ';
    }
    assessmentText += 'Follow prescription guidelines and complete full course of treatment.';

    return {
        findings: uniqueFindings,
        medicines: uniqueMedicines,
        summary: summaryText,
        assessment: assessmentText
    };
}

function getSeverityFromText(text) {
    const severe = ['severe', 'acute', 'chronic', 'infection'];
    const moderate = ['fever', 'pain', 'headache'];
    
    if (severe.some(word => text.toLowerCase().includes(word))) return 'severe';
    if (moderate.some(word => text.toLowerCase().includes(word))) return 'moderate';
    return 'normal';
}

function extractConditions(content) {
    const conditions = [];
    const conditionPatterns = [
        /(?:diagnosis|diagnosed with|condition|suffering from)[:\s]*([^.\n]+)/gi,
        /(?:acute|chronic|severe|mild)\s+([a-z\s]+)/gi,
        /(hypertension|diabetes|fever|infection|pain|syndrome|disease)/gi
    ];

    conditionPatterns.forEach(pattern => {
        let match;
        while ((match = pattern.exec(content)) !== null) {
            const condition = match[1] || match[0];
            if (condition.length > 3 && condition.length < 100) {
                conditions.push({
                    type: 'condition',
                    text: condition.trim(),
                    severity: getSeverity(condition)
                });
            }
        }
    });

    return conditions;
}

function extractSymptoms(content) {
    const symptoms = [];
    const symptomPatterns = [
        /(cough|headache|nausea|vomiting|dizziness|fatigue|weakness)/gi,
        /(?:symptoms?|complaints?)[:\s]*([^.\n]+)/gi
    ];

    symptomPatterns.forEach(pattern => {
        let match;
        while ((match = pattern.exec(content)) !== null) {
            const symptom = match[1] || match[0];
            if (symptom.length > 3 && symptom.length < 80) {
                symptoms.push({
                    type: 'symptom',
                    text: symptom.trim(),
                    severity: 'normal'
                });
            }
        }
    });

    return symptoms;
}

function extractTestResults(content) {
    const tests = [];
    const testPatterns = [
        /(?:hba1c|blood pressure|cholesterol|glucose|creatinine)[:\s]*([0-9.]+)/gi,
        /([0-9.]+)\s*(?:mg\/dl|mmhg|%)/gi
    ];

    testPatterns.forEach(pattern => {
        let match;
        while ((match = pattern.exec(content)) !== null) {
            tests.push({
                type: 'test',
                text: match[0].trim(),
                severity: 'normal'
            });
        }
    });

    return tests;
}

function extractMedicinesWithDates(content, docDate, docName) {
    const medicines = [];
    const medicinePatterns = [
        /(?:tab|tablet|capsule|syrup|injection)[.\s]*([a-z0-9\s]+)/gi,
        /(paracetamol|ibuprofen|aspirin|cetirizine|amoxicillin|metformin)/gi,
        /([a-z]+)\s*(?:mg|ml|tablet)/gi
    ];

    medicinePatterns.forEach(pattern => {
        let match;
        while ((match = pattern.exec(content)) !== null) {
            const medicine = match[1] || match[0];
            if (medicine.length > 2 && medicine.length < 50) {
                medicines.push({
                    name: medicine.trim(),
                    date: new Date(docDate).toLocaleDateString(),
                    source: docName
                });
            }
        }
    });

    return medicines;
}

function getSeverity(text) {
    const critical = ['acute', 'severe', 'critical', 'emergency'];
    const moderate = ['moderate', 'chronic'];
    
    if (critical.some(word => text.toLowerCase().includes(word))) return 'critical';
    if (moderate.some(word => text.toLowerCase().includes(word))) return 'moderate';
    return 'normal';
}

function removeDuplicateFindings(findings) {
    const unique = [];
    const seen = new Set();
    
    findings.forEach(finding => {
        const key = finding.text.toLowerCase().substring(0, 20);
        if (!seen.has(key)) {
            seen.add(key);
            unique.push(finding);
        }
    });
    
    return unique;
}

function createSmartSummary(findings, medicines) {
    const conditions = findings.filter(f => f.type === 'condition');
    const symptoms = findings.filter(f => f.type === 'symptom');
    
    let summary = `Based on ${uploadedDocuments.length} uploaded document(s): `;
    
    if (conditions.length > 0) {
        summary += `Primary conditions include ${conditions.slice(0, 3).map(c => c.text).join(', ')}. `;
    }
    
    if (symptoms.length > 0) {
        summary += `Key symptoms noted: ${symptoms.slice(0, 3).map(s => s.text).join(', ')}. `;
    }
    
    if (medicines.length > 0) {
        summary += `${medicines.length} medication(s) prescribed across different dates.`;
    }
    
    return summary;
}

function createClinicalAssessment(findings, medicines) {
    const critical = findings.filter(f => f.severity === 'critical');
    
    let assessment = 'Clinical Assessment: ';
    
    if (critical.length > 0) {
        assessment += `⚠️ Critical findings require immediate attention. `;
    }
    
    assessment += `Patient shows ${findings.length} documented finding(s) with ${medicines.length} prescribed medication(s). `;
    
    if (medicines.length > 0) {
        assessment += 'Treatment compliance and follow-up recommended.';
    } else {
        assessment += 'Further evaluation may be needed.';
    }
    
    return assessment;
}
function removeDocumentNow(docId) {
    // Find and remove the document
    const index = uploadedDocuments.findIndex(doc => doc.id === docId);
    if (index > -1) {
        uploadedDocuments.splice(index, 1);
        updateDocumentsDisplay();
        generateTimeline();
    }
}

window.removeDocumentNow = removeDocumentNow;



// Update upload statistics
function updateUploadStatistics() {
    const totalDocs = uploadedDocuments.length;
    const processedDocs = uploadedDocuments.filter(doc => doc.status === 'completed').length;
    const timelineEvents = medicalTimeline.length;
    
    // Update document count display
    const countSpan = document.getElementById('doc-count');
    if (countSpan) {
        countSpan.textContent = totalDocs;
    }
    
    console.log(`Upload Statistics - Total: ${totalDocs}, Processed: ${processedDocs}, Timeline Events: ${timelineEvents}`);
}
// Display functions for analysis results
function showAnalysisSection() {
    document.querySelector('.clinical-analysis-section').style.display = 'block';
}

function hideAnalysisSection() {
    document.querySelector('.clinical-analysis-section').style.display = 'none';
}

function displayClinicalFindings(findings) {
    const container = document.getElementById('clinical-findings');
    findings = (findings || []).filter((finding, index, list) => {
        const key = `${finding.type || ''}|${finding.text || ''}`.trim().toLowerCase();
        return finding.text && index === list.findIndex(item => `${item.type || ''}|${item.text || ''}`.trim().toLowerCase() === key);
    });
    
    if (findings.length === 0) {
        container.innerHTML = '<p style="color: var(--gray-500); font-style: italic;">No specific findings detected</p>';
        return;
    }
    
    container.innerHTML = findings.map(finding => `
        <div class="finding-item ${finding.severity === 'critical' ? 'critical-finding' : ''}">
            <strong>${finding.type.toUpperCase()}:</strong> ${finding.text}
            ${finding.severity === 'critical' ? ' ⚠️' : ''}
        </div>
    `).join('');
}

function displayMedicines(medicines) {
    const container = document.getElementById('medicines-list');
    
    if (medicines.length === 0) {
        container.innerHTML = '<p style="color: var(--gray-500); font-style: italic;">No medicines detected</p>';
        return;
    }
    
    container.innerHTML = medicines.map(med => `
        <div class="medicine-item">
            <div><strong>${escapeHtml(med.name)}</strong></div>
            <div class="date">${escapeHtml(med.date || 'Date not mentioned')}${med.source ? ' - ' + escapeHtml(med.source) : ''}</div>
        </div>
    `).join('');
}

function displayClinicalSummary(summary) {
    document.getElementById('clinical-summary').innerHTML = summary;
}

function displayClinicalAssessment(assessment) {
    document.getElementById('clinical-assessment').innerHTML = assessment;
}
// Keep the saved combined report visible if this dashboard loads before timeline generation finishes.
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(renderSavedClinicalReport, 500);
});
