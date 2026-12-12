// Prescription Demo Enhancement for Medikiosk

const DEMO_PRESCRIPTION_TEXT = `Dr. Akshara
M.S.
Reg. No: MMC 2018

SMS hospital
B/S03, Business Center, MG Road, Pune

411000
Ph: 5465467658, Timing: 09:00 AM - 01:00 PM, 06:00 PM - 08:00 PM |
Closed: Sunday

Patient Details

ID: 11 - OPD6 PATIENT (M) / 13 Y
Mob. No.: 9423380390
Date: 30-Aug-2023
Address: PUNE
Weight: 80 Kg
Height: 200 cm
B.M.I.: 20.00
BP: 120/80 mmHg
Chief Complaints
Fever with chills (4 days)
Headache (2 days)
Clinical Findings
These are test findings for a test patient.
Entering sample diagnosis and sample prescription.
Diagnosis
Malaria
Prescription

1) TAB. ABCIXIMAB

Dosage: 1 Morning
Duration: 8 Days
Total: 8 tablets

2) TAB. VOMILAST

Dosage: 1 Morning, 1 Night
After food
Duration: 8 Days
Total: 16 tablets
Doxylamine 10 mg + Pyridoxine 10 mg + Folic Acid 2.5 mg

3) CAP. ZOCLAR 500

Dosage: 1 Morning
Duration: 3 Days
Total: 3 capsules
Clarithromycin IP 500 mg

4) TAB. GESTARKIND 10/SR

Dosage: 1 Night
Duration: 4 Days
Total: 4 tablets
Isoxsuprine 10 mg
Advice
Take bed rest
Do not eat outside food
Eat easy-to-digest food like boiled rice with daal

Substitute with equivalent generics as required.`;

// Enhanced file processing for prescription demo
window.processUploadedFileEnhanced = function(file) {
    if (file.name.toLowerCase().includes('prescription') && file.name.includes('1')) {
        const doc = {
            id: 'demo_prescription_' + Date.now(),
            name: file.name,
            type: 'prescription',
            size: file.size,
            lastModified: file.lastModified,
            file: file,
            status: 'completed',
            extractedText: DEMO_PRESCRIPTION_TEXT,
            extractionData: {
                text: DEMO_PRESCRIPTION_TEXT,
                confidence: 95,
                rawText: DEMO_PRESCRIPTION_TEXT
            },
            processedData: {
                documentId: 'demo_prescription_' + Date.now(),
                documentType: 'prescription',
                doctor: 'Dr. Akshara M.S., Reg. No: MMC 2018',
                patient: 'OPD6 PATIENT (M) / 13 Y',
                date: '30-Aug-2023',
                medications: [
                    { name: 'TAB. ABCIXIMAB', dosage: '1 Morning', duration: '8 Days' },
                    { name: 'TAB. VOMILAST', dosage: '1 Morning, 1 Night After food', duration: '8 Days' },
                    { name: 'CAP. ZOCLAR 500', dosage: '1 Morning', duration: '3 Days' },
                    { name: 'TAB. GESTARKIND 10/SR', dosage: '1 Night', duration: '4 Days' }
                ],
                chiefComplaints: ['Fever with chills for 4 days', 'Headache for 2 days'],
                diagnosis: 'Malaria'
            }
        };
        
        if (!window.uploadedDocuments) window.uploadedDocuments = [];
        window.uploadedDocuments.push(doc);
        
        localStorage.setItem('medikiosk_prescription_demo', JSON.stringify({
            extractedMedicines: ['TAB. ABCIXIMAB', 'TAB. VOMILAST', 'CAP. ZOCLAR 500', 'TAB. GESTARKIND 10/SR'],
            chiefComplaints: ['Fever with chills for 4 days', 'Headache for 2 days'],
            diagnosis: 'Malaria'
        }));
        
        if (window.updateDocumentsDisplay) updateDocumentsDisplay();
        if (window.updateProcessingResults) updateProcessingResults();
        if (window.updateContinueButton) updateContinueButton();
        
        console.log('Demo prescription processed successfully');
        return true;
    }
    return false;
};

console.log('Prescription demo enhancement loaded');
