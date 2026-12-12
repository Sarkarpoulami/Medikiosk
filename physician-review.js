// Physician Review Dashboard JavaScript

let reviewData = {
    patientInfo: {},
    clinicalAssessment: {},
    uploadedDocuments: [],
    physicianNotes: {},
    reviewDecision: {}
};

document.addEventListener('DOMContentLoaded', function() {
    initializePhysicianReview();
});

function initializePhysicianReview() {
    // Load patient data
    loadPatientData();
    
    // Populate patient information
    populatePatientInfo();
    
    // Populate clinical assessment
    populateClinicalAssessment();
    
    // Check for red flags and alerts
    checkRedFlags();
    
    // Load uploaded documents
    loadUploadedDocuments();
    
    // Initialize UI interactions
    initializeUIInteractions();
    
    // Update statistics
    updateDashboardStats();
    
    console.log('Physician Review Dashboard initialized');
}

function loadPatientData(patientId = null) {
    // Load patient queue
    let queue = [];
    try {
        const queueStr = localStorage.getItem('medikiosk_patient_queue');
        if (queueStr) queue = JSON.parse(queueStr);
    } catch(e) {}
    
    populatePatientQueue(queue, patientId);
    
    // Select specific patient or the latest one
    let targetPatient = null;
    if (patientId) {
        targetPatient = queue.find(p => p.id === patientId);
    } else if (queue.length > 0) {
        targetPatient = queue[queue.length - 1]; // latest patient
    } else {
        // Fallback to active patient data if queue is empty
        targetPatient = Medikiosk.utils.loadPatientData() || {};
    }
    
    if (!targetPatient) return;
    
    // Set active review data
    reviewData.patientInfo = { ...targetPatient, clinicalAssessment: undefined };
    reviewData.clinicalAssessment = targetPatient.clinicalAssessment || {};
    
    console.log('Loaded review data:', reviewData);
}

function populatePatientQueue(queue, activePatientId) {
    const listElement = document.getElementById('patient-queue-list');
    if (!listElement) return;
    
    if (queue.length === 0) {
        listElement.innerHTML = '<p style="color: #666; font-size: 0.9rem;">No patients in queue</p>';
        return;
    }
    
    // Sort so newest is at the top
    const sortedQueue = [...queue].reverse();
    
    // Default active patient to first in sorted queue if not provided
    if (!activePatientId && sortedQueue.length > 0) {
        activePatientId = sortedQueue[0].id;
    }
    
    listElement.innerHTML = sortedQueue.map(patient => {
        const isActive = patient.id === activePatientId;
        const name = patient.fullName || 'Unknown Patient';
        const age = patient.age ? `${patient.age}y` : '';
        const dateStr = patient.timestamp ? new Date(patient.timestamp).toLocaleTimeString() : '';
        
        return `
            <div onclick="selectPatientFromQueue('${patient.id}')" style="padding: 10px; border-radius: 6px; cursor: pointer; border: 1px solid ${isActive ? 'var(--primary-color)' : '#e5e7eb'}; background: ${isActive ? '#eff6ff' : '#fff'}; transition: all 0.2s;">
                <div style="font-weight: 600; color: #1f2937;">${name}</div>
                <div style="font-size: 0.8rem; color: #6b7280; display: flex; justify-content: space-between;">
                    <span>${age}</span>
                    <span>${dateStr}</span>
                </div>
            </div>
        `;
    }).join('');
}

function selectPatientFromQueue(patientId) {
    loadPatientData(patientId);
    populatePatientInfo();
    populateClinicalAssessment();
    checkRedFlags();
    loadUploadedDocuments();
    updateDashboardStats();
}

window.clearPatientQueue = function() {
    if (confirm('Are you sure you want to clear the patient queue? This will remove all previous patient data from this browser.')) {
        localStorage.removeItem('medikiosk_patient_queue');
        localStorage.removeItem('medikiosk_patient_data');
        localStorage.removeItem('medikiosk_clinical_assessment');
        window.location.reload();
    }
};


function populatePatientInfo() {
    const patientInfo = reviewData.patientInfo;
    const displayValue = (value, fallback) => escapeHtml(String(value || fallback));

    // Demographics
    const demographicsContent = document.getElementById('demographics-content');
    if (demographicsContent) {
        demographicsContent.innerHTML = `
            <p><strong>Name:</strong> ${displayValue(patientInfo.fullName, 'N/A')}</p>
            <p><strong>Age:</strong> ${displayValue(patientInfo.age, 'N/A')} years</p>
            <p><strong>Aadhar:</strong> ${displayValue(patientInfo.aadharNumber, 'N/A')}</p>
            <p><strong>Gender:</strong> ${displayValue(patientInfo.gender, 'Not specified')}</p>
            <p><strong>Blood Group:</strong> ${displayValue(patientInfo.bloodGroup, 'Not specified')}</p>
        `;
    }
    
    // Contact Information
    const contactContent = document.getElementById('contact-content');
    if (contactContent) {
        contactContent.innerHTML = `
            <p><strong>Phone:</strong> ${displayValue(patientInfo.phoneNumber, 'N/A')}</p>
            <p><strong>Email:</strong> ${displayValue(patientInfo.email, 'Not provided')}</p>
            <p><strong>Emergency Contact:</strong> ${displayValue(patientInfo.emergencyContact, 'Not provided')}</p>
        `;
    }
    
    // Visit Information
    const registrationDate = document.getElementById('registration-date');
    const assessmentTime = document.getElementById('assessment-time');
    const totalTime = document.getElementById('total-time');
    
    if (registrationDate && reviewData.clinicalAssessment.completedAt) {
        const completedTime = new Date(reviewData.clinicalAssessment.completedAt);
        registrationDate.textContent = completedTime.toLocaleDateString();
        assessmentTime.textContent = completedTime.toLocaleTimeString();
        
        // Calculate total time (mock calculation)
        const startTime = new Date(completedTime.getTime() - (15 * 60 * 1000)); // Assume 15 minutes
        const duration = Math.round((completedTime - startTime) / (1000 * 60));
        totalTime.textContent = `${duration} minutes`;
    }
}

function escapeHtml(value) {
    return value.replace(/[&<>'"]/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
    }[character]));
}

function populateClinicalAssessment() {
    const assessmentSections = document.getElementById('assessment-sections');
    if (!assessmentSections) return;
    
    if (!reviewData.clinicalAssessment || !reviewData.clinicalAssessment.responses) {
        assessmentSections.innerHTML = '<p class="no-data">No clinical assessment provided for this patient.</p>';
        return;
    }
    
    // Define section configurations
    const sectionConfigs = {
        'chief-complaint': {
            title: 'Chief Complaint',
            icon: 'fas fa-exclamation-circle',
            color: 'var(--secondary-color)'
        },
        'history-present': {
            title: 'History of Present Illness',
            icon: 'fas fa-history',
            color: 'var(--primary-color)'
        },
        'medical-history': {
            title: 'Past Medical History',
            icon: 'fas fa-file-medical',
            color: 'var(--accent-color)'
        },
        'medications': {
            title: 'Current Medications',
            icon: 'fas fa-pills',
            color: 'var(--primary-color)'
        },
        'allergies': {
            title: 'Allergies',
            icon: 'fas fa-allergies',
            color: 'var(--secondary-color)'
        },
        'family-history': {
            title: 'Family History',
            icon: 'fas fa-users',
            color: 'var(--accent-color)'
        },
        'social-history': {
            title: 'Social History',
            icon: 'fas fa-user-friends',
            color: 'var(--primary-color)'
        },
        'review-systems': {
            title: 'Review of Systems',
            icon: 'fas fa-clipboard-check',
            color: 'var(--accent-color)'
        }
    };
    
    let sectionsHTML = '';
    
    Object.entries(reviewData.clinicalAssessment.responses).forEach(([sectionKey, responses]) => {
        const config = sectionConfigs[sectionKey] || {
            title: sectionKey.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()),
            icon: 'fas fa-clipboard',
            color: 'var(--gray-600)'
        };
        
        sectionsHTML += `
            <div class="assessment-section" data-section="${sectionKey}">
                <div class="section-header" onclick="toggleSection('${sectionKey}')">
                    <h3 class="section-title">
                        <i class="${config.icon}" style="color: ${config.color};"></i>
                        ${config.title}
                    </h3>
                    <i class="section-toggle fas fa-chevron-down"></i>
                </div>
                <div class="section-content">
                    ${generateSectionContent(responses)}
                </div>
            </div>
        `;
    });
    
    assessmentSections.innerHTML = sectionsHTML;
}

function generateSectionContent(responses) {
    if (!responses || responses.length === 0) {
        return '<p class="no-data">No information provided for this section.</p>';
    }
    
    return responses.map(response => `
        <div class="response-item">
            <div class="question-text">${response.question}</div>
            <div class="response-text">${response.response}</div>
        </div>
    `).join('');
}

function checkRedFlags() {
    const redFlags = reviewData.clinicalAssessment.redFlags || [];
    const alertsPanel = document.getElementById('alerts-panel');
    const alertsContent = document.getElementById('alerts-content');
    const redFlagCount = document.getElementById('red-flag-count');
    
    if (redFlagCount) {
        redFlagCount.textContent = redFlags.length;
    }
    
    if (redFlags.length > 0) {
        // Show alerts panel
        alertsPanel.style.display = 'block';
        
        // Update patient status
        const statusIndicator = document.querySelector('.status-indicator');
        const statusText = statusIndicator.nextElementSibling;
        if (statusIndicator && statusText) {
            statusIndicator.className = 'status-indicator priority';
            statusText.textContent = 'Priority Review Required';
        }
        
        // Populate alerts
        let alertsHTML = '';
        redFlags.forEach(flag => {
            alertsHTML += `
                <div class="alert-item">
                    <div class="alert-header">
                        <h4 class="alert-title">
                            <i class="fas fa-exclamation-triangle"></i>
                            ${flag.category.toUpperCase()}: ${flag.symptom}
                        </h4>
                        <span class="alert-timestamp">
                            ${new Date(flag.timestamp).toLocaleString()}
                        </span>
                    </div>
                    <div class="alert-content">
                        <p><strong>Patient reported:</strong> "${flag.userMessage}"</p>
                        <p><strong>Risk Level:</strong> ${flag.severity.toUpperCase()}</p>
                        <p><strong>Recommendation:</strong> ${getRedFlagRecommendation(flag)}</p>
                    </div>
                </div>
            `;
        });
        
        alertsContent.innerHTML = alertsHTML;
    } else {
        // Hide alerts panel
        alertsPanel.style.display = 'none';
        
        // Reset patient status
        const statusIndicator = document.querySelector('.status-indicator');
        const statusText = statusIndicator.nextElementSibling;
        if (statusIndicator && statusText) {
            statusIndicator.className = 'status-indicator ready';
            statusText.textContent = 'Ready for Review';
        }
    }
}

function getRedFlagRecommendation(flag) {
    switch (flag.severity) {
        case 'high':
            return 'Immediate medical evaluation required. Consider emergency assessment.';
        case 'medium':
            return 'Priority clinical review recommended. Schedule urgent consultation.';
        default:
            return 'Clinical attention needed. Include in treatment planning.';
    }
}
function loadUploadedDocuments() {
    const documents = reviewData.patientInfo.uploadedDocuments || [];
    const documentsPanel = document.getElementById('documents-panel');
    const documentsGrid = document.getElementById('documents-grid');
    const documentsCount = document.getElementById('documents-count');
    const documentsSummary = document.getElementById('documents-summary-text');
    
    if (documentsCount) {
        documentsCount.textContent = documents.length;
    }
    
    if (documents.length > 0) {
        documentsPanel.style.display = 'block';
        
        if (documentsSummary) {
            documentsSummary.textContent = `${documents.length} document${documents.length > 1 ? 's' : ''} uploaded`;
        }
        
        let documentsHTML = '';
        documents.forEach(doc => {
            documentsHTML += `
                <div class="document-card" onclick="viewDocument('${doc.id}')">
                    <div class="document-thumbnail">
                        ${getDocumentIcon(doc.type)}
                    </div>
                    <div class="document-info">
                        <div class="document-title">${doc.name}</div>
                        <div class="document-type">${formatDocumentType(doc.type)}</div>
                        <div class="document-analysis-summary">
                            ${getDocumentSummary(doc)}
                        </div>
                    </div>
                </div>
            `;
        });
        
        documentsGrid.innerHTML = documentsHTML;
    } else {
        documentsPanel.style.display = 'none';
        documentsGrid.innerHTML = '';
    }
    
    reviewData.uploadedDocuments = documents;
}

function getDocumentIcon(type) {
    const iconMap = {
        'prescription': '<i class="fas fa-prescription-bottle-alt"></i>',
        'lab-report': '<i class="fas fa-flask"></i>',
        'discharge-summary': '<i class="fas fa-file-medical-alt"></i>',
        'other': '<i class="fas fa-folder-open"></i>'
    };
    return iconMap[type] || '<i class="fas fa-file"></i>';
}

function formatDocumentType(type) {
    const typeMap = {
        'prescription': 'Prescription',
        'lab-report': 'Lab Report',
        'discharge-summary': 'Discharge Summary',
        'other': 'Other Document'
    };
    return typeMap[type] || type;
}

function getDocumentSummary(doc) {
    if (doc.processedData && doc.processedData.confidence) {
        const confidence = Math.round(doc.processedData.confidence * 100);
        return `AI Analysis: ${confidence}% confidence - ${getDocumentInsights(doc)}`;
    }
    return 'Processing completed';
}

function getDocumentInsights(doc) {
    if (!doc.processedData) return 'No specific insights';
    
    switch (doc.type) {
        case 'prescription':
            const medCount = doc.processedData.medications ? doc.processedData.medications.length : 0;
            return `${medCount} medications identified`;
        case 'lab-report':
            const testCount = doc.processedData.tests ? doc.processedData.tests.length : 0;
            return `${testCount} test results found`;
        case 'discharge-summary':
            return `Diagnosis: ${doc.processedData.diagnosis || 'Not specified'}`;
        default:
            return 'Document processed';
    }
}

function initializeUIInteractions() {
    // Form auto-save functionality
    const formInputs = document.querySelectorAll('.form-input, .form-textarea, .form-select');
    formInputs.forEach(input => {
        input.addEventListener('input', saveFormData);
        input.addEventListener('change', saveFormData);
    });
    
    // Checkbox handling
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', saveFormData);
    });
    
    // Load any existing draft
    loadFormData();
}

function saveFormData() {
    const formData = {
        clinicalNotes: document.getElementById('clinical-notes').value,
        primaryDiagnosis: document.getElementById('primary-diagnosis').value,
        secondaryDiagnosis: document.getElementById('secondary-diagnosis').value,
        treatmentPlan: document.getElementById('treatment-plan').value,
        followUp: document.getElementById('follow-up').value,
        referrals: document.getElementById('referrals').value,
        labOrders: document.getElementById('lab-orders').checked,
        imagingOrders: document.getElementById('imaging-orders').checked,
        prescriptionRequired: document.getElementById('prescription-required').checked,
        urgentFollowUp: document.getElementById('urgent-follow-up').checked,
        lastSaved: new Date().toISOString()
    };
    
    localStorage.setItem('medikiosk_physician_draft', JSON.stringify(formData));
    reviewData.physicianNotes = formData;
}

function loadFormData() {
    const savedData = localStorage.getItem('medikiosk_physician_draft');
    if (savedData) {
        try {
            const formData = JSON.parse(savedData);
            
            // Populate form fields
            Object.keys(formData).forEach(key => {
                const element = document.getElementById(key.replace(/([A-Z])/g, '-$1').toLowerCase());
                if (element) {
                    if (element.type === 'checkbox') {
                        element.checked = formData[key];
                    } else {
                        element.value = formData[key] || '';
                    }
                }
            });
            
            reviewData.physicianNotes = formData;
        } catch (error) {
            console.error('Error loading form data:', error);
        }
    }
}

function updateDashboardStats() {
    // Update based on loaded data
    const redFlags = reviewData.clinicalAssessment.redFlags || [];
    const documents = reviewData.uploadedDocuments || [];
    
    // Update red flag count with animation
    const redFlagElement = document.getElementById('red-flag-count');
    if (redFlagElement) {
        animateNumber(redFlagElement, redFlags.length);
    }
    
    // Update documents count with animation
    const documentsElement = document.getElementById('documents-count');
    if (documentsElement) {
        animateNumber(documentsElement, documents.length);
    }
    
    // Update pending review count
    const pendingReviewElement = document.querySelector('.stat-card h3');
    if (pendingReviewElement && !pendingReviewElement.id) { // The first h3 without an id is the pending review count
        let queue = [];
        try {
            const queueStr = localStorage.getItem('medikiosk_patient_queue');
            if (queueStr) queue = JSON.parse(queueStr);
        } catch(e) {}
        animateNumber(pendingReviewElement, queue.length);
    }
}

function animateNumber(element, targetValue) {
    let currentValue = 0;
    const increment = targetValue / 20; // 20 steps
    const timer = setInterval(() => {
        currentValue += increment;
        if (currentValue >= targetValue) {
            element.textContent = targetValue;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(currentValue);
        }
    }, 50);
}
// UI Interaction Functions
function toggleSection(sectionKey) {
    const section = document.querySelector(`[data-section="${sectionKey}"]`);
    if (section) {
        section.classList.toggle('expanded');
    }
}

function expandAllSections() {
    const sections = document.querySelectorAll('.assessment-section');
    sections.forEach(section => {
        section.classList.add('expanded');
    });
}

function viewDocument(documentId) {
    const doc = reviewData.uploadedDocuments.find(item => item.id === documentId);
    if (!doc) return;
    
    const modal = document.getElementById('document-modal');
    const documentImage = document.getElementById('document-image');
    const documentText = document.getElementById('document-text');
    const analysisContent = document.getElementById('document-analysis-content');
    
    // Show document content
    if (doc.file && doc.file.type.startsWith('image/')) {
        documentImage.src = URL.createObjectURL(doc.file);
        documentImage.style.display = 'block';
        documentText.style.display = 'none';
    } else {
        documentImage.style.display = 'none';
        documentText.style.display = 'block';
        documentText.textContent = doc.extractedText || 'No text extracted';
    }
    
    // Show analysis
    if (doc.processedData) {
        analysisContent.innerHTML = generateDocumentAnalysis(doc);
    } else {
        analysisContent.innerHTML = '<p>No analysis available</p>';
    }
    
    // Store current document for modal actions
    modal.currentDocument = doc;
    modal.classList.add('active');
}

function generateDocumentAnalysis(doc) {
    if (!doc.processedData) return '<p>No analysis data available</p>';
    
    const data = doc.processedData;
    let analysisHTML = `
        <div class="analysis-section">
            <h5>Document Type</h5>
            <p>${formatDocumentType(doc.type)}</p>
        </div>
        <div class="analysis-section">
            <h5>AI Confidence</h5>
            <p>${Math.round(data.confidence * 100)}%</p>
        </div>
    `;
    
    switch (doc.type) {
        case 'prescription':
            if (data.medications) {
                analysisHTML += `
                    <div class="analysis-section">
                        <h5>Medications Identified</h5>
                        <ul>
                            ${data.medications.map(med => 
                                `<li><strong>${med.name}</strong> ${med.dosage} - ${med.frequency}</li>`
                            ).join('')}
                        </ul>
                    </div>
                `;
            }
            if (data.doctor) {
                analysisHTML += `
                    <div class="analysis-section">
                        <h5>Prescribing Physician</h5>
                        <p>${data.doctor}</p>
                    </div>
                `;
            }
            break;
            
        case 'lab-report':
            if (data.tests) {
                analysisHTML += `
                    <div class="analysis-section">
                        <h5>Test Results</h5>
                        <ul>
                            ${data.tests.map(test => {
                                const statusIcon = test.status === 'normal' ? '✅' : '⚠️';
                                return `<li>${statusIcon} <strong>${test.name}:</strong> ${test.value} ${test.unit} (Normal: ${test.range})</li>`;
                            }).join('')}
                        </ul>
                    </div>
                `;
            }
            break;
            
        case 'discharge-summary':
            analysisHTML += `
                <div class="analysis-section">
                    <h5>Key Information</h5>
                    <p><strong>Diagnosis:</strong> ${data.diagnosis}</p>
                    <p><strong>Treatment:</strong> ${data.treatment}</p>
                    <p><strong>Condition at Discharge:</strong> ${data.condition}</p>
                    <p><strong>Follow-up:</strong> ${data.followUp}</p>
                </div>
            `;
            break;
    }
    
    return analysisHTML;
}

function closeDocumentModal() {
    const modal = document.getElementById('document-modal');
    modal.classList.remove('active');
    modal.currentDocument = null;
}

function downloadDocument() {
    const modal = document.getElementById('document-modal');
    const doc = modal.currentDocument;
    
    if (doc && doc.file) {
        const url = URL.createObjectURL(doc.file);
        const a = document.createElement('a');
        a.href = url;
        a.download = doc.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

function addToNotes() {
    const modal = document.getElementById('document-modal');
    const doc = modal.currentDocument;
    const clinicalNotes = document.getElementById('clinical-notes');
    
    if (doc && clinicalNotes) {
        const noteText = `\n\n[Document: ${doc.name}]\n${doc.extractedText || 'Document referenced'}\n`;
        clinicalNotes.value += noteText;
        clinicalNotes.focus();
        
        // Save the updated notes
        saveFormData();
        
        // Close modal
        closeDocumentModal();
        
        // Show confirmation
        showNotification('Document information added to clinical notes', 'success');
    }
}

// Action Functions
function saveDraft() {
    saveFormData();
    
    showLoadingOverlay('Saving draft...');
    
    setTimeout(() => {
        hideLoadingOverlay();
        showNotification('Draft saved successfully', 'success');
    }, 1500);
}

function requestSecondOpinion() {
    if (confirm('Request a second opinion for this case? This will notify another physician for review.')) {
        showLoadingOverlay('Requesting second opinion...');
        
        // Save current review data
        saveFormData();
        
        setTimeout(() => {
            hideLoadingOverlay();
            showNotification('Second opinion request sent. You will be notified when available.', 'info');
        }, 2000);
    }
}

function completeReview() {
    // Validate required fields
    const clinicalNotes = document.getElementById('clinical-notes').value.trim();
    const primaryDiagnosis = document.getElementById('primary-diagnosis').value.trim();
    const treatmentPlan = document.getElementById('treatment-plan').value.trim();
    
    if (!clinicalNotes) {
        showNotification('Please enter clinical notes before completing the review', 'error');
        document.getElementById('clinical-notes').focus();
        return;
    }
    
    if (!primaryDiagnosis) {
        showNotification('Please enter a primary diagnosis before completing the review', 'error');
        document.getElementById('primary-diagnosis').focus();
        return;
    }
    
    if (!treatmentPlan) {
        showNotification('Please enter a treatment plan before completing the review', 'error');
        document.getElementById('treatment-plan').focus();
        return;
    }
    
    if (confirm('Complete this review and send results to patient? This action cannot be undone.')) {
        finalizeReview();
    }
}
function finalizeReview() {
    showLoadingOverlay('Completing review and generating patient summary...');
    
    // Compile final review data
    const finalReview = {
        patientInfo: reviewData.patientInfo,
        clinicalAssessment: reviewData.clinicalAssessment,
        physicianReview: {
            ...reviewData.physicianNotes,
            reviewedBy: 'Dr. Healthcare Provider', // In real app, get from user session
            reviewDate: new Date().toISOString(),
            reviewId: generateReviewId()
        },
        redFlags: reviewData.clinicalAssessment.redFlags || [],
        documents: reviewData.uploadedDocuments,
        status: 'completed'
    };
    
    // Save final review
    localStorage.setItem('medikiosk_final_review', JSON.stringify(finalReview));
    
    // Clear drafts
    localStorage.removeItem('medikiosk_physician_draft');
    
    // Simulate processing time
    setTimeout(() => {
        hideLoadingOverlay();
        
        // Show success message
        showNotification('Review completed successfully! Patient will receive treatment summary.', 'success');
        
        // Navigate to completion page
        setTimeout(() => {
            window.location.href = 'review-complete.html';
        }, 2000);
    }, 3000);
}

function generateReviewId() {
    return 'REV_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6).toUpperCase();
}

// Utility Functions
function printSummary() {
    // Expand all sections for printing
    expandAllSections();
    
    setTimeout(() => {
        window.print();
    }, 500);
}

function logout() {
    if (confirm('Are you sure you want to logout? Any unsaved changes will be lost.')) {
        // Clear physician session data
        localStorage.removeItem('medikiosk_physician_session');
        
        // Redirect to login
        window.location.href = 'doctor-login.html';
    }
}

function showLoadingOverlay(message = 'Processing...') {
    const overlay = document.getElementById('loading-overlay');
    const text = document.getElementById('loading-text');
    
    if (overlay) {
        if (text) text.textContent = message;
        overlay.classList.add('active');
    }
}

function hideLoadingOverlay() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.classList.remove('active');
    }
}

function showNotification(message, type = 'info', duration = 5000) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <div class="notification-icon">
                ${getNotificationIcon(type)}
            </div>
            <div class="notification-message">${message}</div>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto remove
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, duration);
}

function getNotificationIcon(type) {
    const iconMap = {
        'success': '<i class="fas fa-check-circle"></i>',
        'error': '<i class="fas fa-exclamation-triangle"></i>',
        'warning': '<i class="fas fa-exclamation-circle"></i>',
        'info': '<i class="fas fa-info-circle"></i>'
    };
    return iconMap[type] || iconMap['info'];
}

// Error Handling
window.addEventListener('error', function(event) {
    console.error('Physician review error:', event.error);
    showNotification('An error occurred. Please try again or contact support.', 'error');
});

// Auto-save functionality
setInterval(() => {
    if (document.activeElement && (
        document.activeElement.classList.contains('form-input') ||
        document.activeElement.classList.contains('form-textarea') ||
        document.activeElement.classList.contains('form-select')
    )) {
        saveFormData();
    }
}, 30000); // Auto-save every 30 seconds

// Add notification styles to page
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
        min-width: 300px;
        max-width: 500px;
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-xl);
        animation: slideIn 0.3s ease-out;
    }
    
    .notification-success {
        background: linear-gradient(135deg, var(--accent-color), var(--accent-light));
        color: var(--white);
    }
    
    .notification-error {
        background: linear-gradient(135deg, var(--secondary-color), var(--secondary-light));
        color: var(--white);
    }
    
    .notification-warning {
        background: linear-gradient(135deg, #f59e0b, #fbbf24);
        color: var(--white);
    }
    
    .notification-info {
        background: linear-gradient(135deg, var(--primary-color), var(--primary-light));
        color: var(--white);
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        padding: var(--space-4);
    }
    
    .notification-icon {
        font-size: 1.2rem;
    }
    
    .notification-message {
        flex: 1;
        font-weight: 500;
    }
    
    .notification-close {
        background: none;
        border: none;
        color: inherit;
        cursor: pointer;
        padding: var(--space-1);
        border-radius: var(--radius-sm);
        opacity: 0.8;
        transition: opacity var(--transition-fast);
    }
    
    .notification-close:hover {
        opacity: 1;
    }
    
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;

document.head.appendChild(notificationStyles);
