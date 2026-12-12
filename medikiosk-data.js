// Medikiosk Data Management System
window.medikioskData = {
    normalizeAadhar: function(value) {
        return String(value || "").replace(/\s/g, "");
    },

    getRecordAadhar: function(record) {
        return this.normalizeAadhar(record?.aadharNumber || record?.personalInfo?.aadharNumber);
    },
    
    // Get all patient records
    getPatientRecords: function() {
        return JSON.parse(localStorage.getItem("medikiosk_patient_queue") || "[]");
    },
    
    // Add or update patient assessment
    addPatientAssessment: function(clinicalRecord) {
        console.log("Adding patient assessment:", clinicalRecord);
        
        const patientQueue = this.getPatientRecords();
        const clinicalAadhar = this.normalizeAadhar(clinicalRecord.aadharNumber || clinicalRecord.personalInfo?.aadharNumber);
        const existingIndex = patientQueue.findIndex(p => this.getRecordAadhar(p) === clinicalAadhar);
        
        const patientRecord = {
            aadharNumber: clinicalAadhar,
            personalInfo: clinicalRecord.personalInfo || { fullName: "Patient User" },
            clinicalAssessment: clinicalRecord.clinicalAssessment,
            prescriptionAnalysis: clinicalRecord.prescriptionAnalysis,
            status: "completed", // Assessment completed, awaiting doctor review
            registrationDate: clinicalRecord.patientJourney?.registrationComplete ? 
                new Date().toISOString() : new Date().toISOString(),
            assessmentDate: new Date().toISOString(),
            prescriptionType: clinicalRecord.clinicalAssessment?.prescriptionType || "Unknown"
        };
        
        if (existingIndex >= 0) {
            // Update existing record
            patientQueue[existingIndex] = { ...patientQueue[existingIndex], ...patientRecord };
            console.log("Updated existing patient record");
        } else {
            // Add new record
            patientQueue.push(patientRecord);
            console.log("Added new patient record");
        }
        
        // Save to localStorage
        localStorage.setItem("medikiosk_patient_queue", JSON.stringify(patientQueue));
        console.log("Patient queue updated:", patientQueue);
        
        return patientRecord;
    },
    
    // Add patient to queue (from registration)
    addToQueue: function(aadharNumber, personalInfo) {
        const patientQueue = this.getPatientRecords();
        const cleanAadhar = this.normalizeAadhar(aadharNumber || personalInfo?.aadharNumber);
        const existingIndex = patientQueue.findIndex(p => this.getRecordAadhar(p) === cleanAadhar);
        
        const patientRecord = {
            aadharNumber: cleanAadhar,
            personalInfo: { ...personalInfo, aadharNumber: cleanAadhar },
            status: "registered",
            registrationDate: new Date().toISOString(),
            clinicalAssessment: null,
            prescriptionAnalysis: null
        };
        
        if (existingIndex >= 0) {
            patientQueue[existingIndex] = { ...patientQueue[existingIndex], ...patientRecord };
        } else {
            patientQueue.push(patientRecord);
        }
        
        localStorage.setItem("medikiosk_patient_queue", JSON.stringify(patientQueue));
        return patientRecord;
    },
    
    // Get doctor queue (alias for patient records)
    getDoctorQueue: function() {
        return this.getPatientRecords();
    },
    
    // Update patient status
    updatePatientStatus: function(aadharNumber, status) {
        const patientQueue = this.getPatientRecords();
        const cleanAadhar = this.normalizeAadhar(aadharNumber);
        const patientIndex = patientQueue.findIndex(p => this.getRecordAadhar(p) === cleanAadhar);
        
        if (patientIndex >= 0) {
            patientQueue[patientIndex].status = status;
            patientQueue[patientIndex].lastUpdated = new Date().toISOString();
            localStorage.setItem("medikiosk_patient_queue", JSON.stringify(patientQueue));
            return patientQueue[patientIndex];
        }
        
        return null;
    },
    
    // Clear all data (for testing)
    clearAll: function() {
        localStorage.removeItem("medikiosk_patient_queue");
        console.log("Patient queue cleared");
    },
    
    // Debug function
    debug: function() {
        console.log("=== MEDIKIOSK DATA DEBUG ===");
        console.log("Patient Queue:", this.getPatientRecords());
        console.log("Queue Length:", this.getPatientRecords().length);
    }
};

console.log("Medikiosk Data Management loaded");
