const FAMILY_REMARKS_KEY = 'medikiosk_family_remarks';
const FAMILY_DATA_KEY = 'medikiosk_family_data';

window.FamilyRemarks = {
    normalizeAadhar: normalizeFamilyRemarkAadhar,
    getPatientAadhar: getFamilyRemarkPatientAadhar,
    getFamilySession: getFamilySessionData,
    isFamilySession: isFamilyMemberSession,
    loadRemarks: loadFamilyRemarks,
    addRemark: addFamilyRemark,
    renderDoctorView: renderFamilyRemarksForDoctor,
    initPanel: initializeFamilyRemarksPanel
};

function normalizeFamilyRemarkAadhar(value) {
    return String(value || '').replace(/\s/g, '');
}

function getFamilyRemarkPatientAadhar(patient) {
    return normalizeFamilyRemarkAadhar(
        patient?.aadharNumber || patient?.personalInfo?.aadharNumber || ''
    );
}

function getFamilySessionData() {
    try {
        const stored = JSON.parse(localStorage.getItem(FAMILY_DATA_KEY) || 'null');
        if (stored && stored.familyMemberName) {
            return stored;
        }
    } catch (error) {
        console.error('Unable to load family session:', error);
    }

    try {
        const patient = JSON.parse(localStorage.getItem('medikiosk_patient_data') || 'null');
        if (patient?.familyAccess?.memberName) {
            return {
                familyMemberName: patient.familyAccess.memberName,
                familyMemberAadhar: patient.familyAccess.memberAadhar,
                relationship: patient.familyAccess.relationship,
                patientAadhar: getFamilyRemarkPatientAadhar(patient)
            };
        }
    } catch (error) {
        console.error('Unable to load family access from patient data:', error);
    }

    return null;
}

function isFamilyMemberSession() {
    return localStorage.getItem('medikiosk_user_type') === 'family' || !!getFamilySessionData();
}

function readRemarkStore() {
    try {
        return JSON.parse(localStorage.getItem(FAMILY_REMARKS_KEY) || '{}');
    } catch (error) {
        console.error('Unable to read family remarks:', error);
        return {};
    }
}

function loadFamilyRemarks(aadharNumber) {
    const aadhar = normalizeFamilyRemarkAadhar(aadharNumber);
    if (!aadhar) return [];

    const stored = readRemarkStore()[aadhar] || [];
    const patientRemarks = collectRemarksFromPatientRecords(aadhar);
    return mergeFamilyRemarks([...stored, ...patientRemarks]);
}

function collectRemarksFromPatientRecords(aadhar) {
    const remarks = [];

    const addFromPatient = (patient) => {
        if (!patient || getFamilyRemarkPatientAadhar(patient) !== aadhar) return;
        if (Array.isArray(patient.familyRemarks)) {
            remarks.push(...patient.familyRemarks);
        }
    };

    try {
        addFromPatient(JSON.parse(localStorage.getItem('medikiosk_patient_data') || 'null'));
    } catch (error) {}

    ['medikiosk_patient_queue', 'medikiosk_doctor_queue_persistent'].forEach((key) => {
        try {
            const queue = JSON.parse(localStorage.getItem(key) || '[]');
            if (Array.isArray(queue)) {
                queue.forEach(addFromPatient);
            }
        } catch (error) {}
    });

    return remarks;
}

function mergeFamilyRemarks(remarks) {
    const seen = new Set();
    return remarks
        .filter((remark) => remark && remark.text)
        .filter((remark) => {
            const key = remark.id || `${remark.timestamp}|${remark.memberName}|${remark.text}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        })
        .sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0));
}

function addFamilyRemark(aadharNumber, text) {
    const aadhar = normalizeFamilyRemarkAadhar(aadharNumber);
    const note = String(text || '').trim();
    const family = getFamilySessionData();

    if (!aadhar || !note) {
        return { ok: false, message: 'Please enter a remark before saving.' };
    }

    const remark = {
        id: 'FR_' + Date.now(),
        text: note,
        memberName: family?.familyMemberName || family?.memberName || 'Family member',
        memberAadhar: family?.familyMemberAadhar || family?.memberAadhar || '',
        relationship: family?.relationship || '',
        timestamp: new Date().toISOString(),
        addedBy: 'family'
    };

    const store = readRemarkStore();
    store[aadhar] = mergeFamilyRemarks([...(store[aadhar] || []), remark]);
    localStorage.setItem(FAMILY_REMARKS_KEY, JSON.stringify(store));
    persistRemarkOnPatientRecords(aadhar, remark);

    return { ok: true, remark };
}

function persistRemarkOnPatientRecords(aadhar, remark) {
    const attach = (patient) => {
        if (!patient || getFamilyRemarkPatientAadhar(patient) !== aadhar) {
            return patient;
        }

        const family = getFamilySessionData();
        const remarks = mergeFamilyRemarks([...(patient.familyRemarks || []), remark]);
        return {
            ...patient,
            familyRemarks: remarks,
            familyAccess: patient.familyAccess || (family ? {
                memberName: family.familyMemberName || family.memberName,
                memberAadhar: family.familyMemberAadhar || family.memberAadhar,
                relationship: family.relationship,
                registrationTime: family.registrationTime
            } : patient.familyAccess)
        };
    };

    try {
        const current = JSON.parse(localStorage.getItem('medikiosk_patient_data') || 'null');
        if (current) {
            localStorage.setItem('medikiosk_patient_data', JSON.stringify(attach(current)));
        }
    } catch (error) {}

    ['medikiosk_patient_queue', 'medikiosk_doctor_queue_persistent'].forEach((key) => {
        try {
            const queue = JSON.parse(localStorage.getItem(key) || '[]');
            if (!Array.isArray(queue)) return;
            localStorage.setItem(key, JSON.stringify(queue.map(attach)));
        } catch (error) {}
    });
}

function formatFamilyTimestamp(value) {
    if (!value) return 'Just now';
    try {
        return new Date(value).toLocaleString();
    } catch (error) {
        return value;
    }
}

function formatRelationshipLabel(value) {
    if (!value) return 'Family member';
    return String(value).replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function initializeFamilyRemarksPanel(container, options = {}) {
    if (!container) return;

    const family = getFamilySessionData();
    const canEdit = options.canEdit !== false && isFamilyMemberSession();
    const aadhar = normalizeFamilyRemarkAadhar(
        options.aadharNumber ||
        family?.patientAadhar ||
        getFamilyRemarkPatientAadhar(JSON.parse(localStorage.getItem('medikiosk_patient_data') || 'null'))
    );

    container.hidden = false;
    container.innerHTML = `
        <div class="family-remarks-card">
            <h3>
                <i class="fas fa-comments"></i>
                Family Member Remarks
            </h3>
            <p class="family-remarks-help">
                ${canEdit
                    ? 'Add notes for the doctor. They will see that a family member submitted this remark.'
                    : 'Notes submitted by the family member for the doctor.'}
            </p>
            ${canEdit ? `
                <textarea id="family-remark-input" rows="4" placeholder="Share symptoms, concerns, or updates for the doctor..."></textarea>
                <button type="button" class="btn btn-primary" id="family-remark-save">
                    <i class="fas fa-save"></i> Save Remark
                </button>
            ` : ''}
            <div class="family-remarks-list" id="family-remarks-list"></div>
        </div>
    `;

    const renderList = () => {
        const list = container.querySelector('#family-remarks-list');
        const remarks = loadFamilyRemarks(aadhar);
        if (!list) return;

        if (!remarks.length) {
            list.innerHTML = '<p class="family-remarks-empty">No family remarks yet.</p>';
            return;
        }

        list.innerHTML = remarks.map((remark) => `
            <div class="family-remark-item">
                <div class="family-remark-meta">
                    <strong>${escapeFamilyHtml(remark.memberName || 'Family member')}</strong>
                    <span>${escapeFamilyHtml(formatRelationshipLabel(remark.relationship))}</span>
                    <span>${escapeFamilyHtml(formatFamilyTimestamp(remark.timestamp))}</span>
                </div>
                <p>${escapeFamilyHtml(remark.text)}</p>
            </div>
        `).join('');
    };

    renderList();

    const saveButton = container.querySelector('#family-remark-save');
    const input = container.querySelector('#family-remark-input');
    if (saveButton && input) {
        saveButton.addEventListener('click', () => {
            const result = addFamilyRemark(aadhar, input.value);
            if (!result.ok) {
                if (window.Medikiosk?.utils?.showNotification) {
                    Medikiosk.utils.showNotification(result.message, 'error', 4000);
                } else {
                    alert(result.message);
                }
                return;
            }

            input.value = '';
            renderList();
            if (window.Medikiosk?.utils?.showNotification) {
                Medikiosk.utils.showNotification('Remark saved. The doctor will be able to see it.', 'success', 4000);
            }
        });
    }
}

function renderFamilyRemarksForDoctor(patient) {
    const aadhar = getFamilyRemarkPatientAadhar(patient);
    const remarks = [
        ...(Array.isArray(patient?.familyRemarks) ? patient.familyRemarks : []),
        ...loadFamilyRemarks(aadhar)
    ];
    const uniqueRemarks = mergeFamilyRemarks(remarks);
    const family = patient?.familyAccess || getFamilySessionData();

    if (!uniqueRemarks.length && !family?.memberName && !family?.familyMemberName) {
        return '';
    }

    const memberName = family?.memberName || family?.familyMemberName || uniqueRemarks[0]?.memberName || 'Family member';
    const relationship = formatRelationshipLabel(family?.relationship || uniqueRemarks[0]?.relationship);

    const remarksHtml = uniqueRemarks.length
        ? uniqueRemarks.map((remark) => `
            <div style="padding: 12px; background: #fff7ed; border-radius: 8px; margin-bottom: 10px; border-left: 4px solid #f59e0b;">
                <div style="font-size: 0.85rem; color: #92400e; margin-bottom: 6px;">
                    <strong>Family member remark</strong> · ${escapeFamilyHtml(remark.memberName || memberName)}
                    ${remark.relationship ? ' · ' + escapeFamilyHtml(formatRelationshipLabel(remark.relationship)) : ''}
                    · ${escapeFamilyHtml(formatFamilyTimestamp(remark.timestamp))}
                </div>
                <div style="color: #1f2937;">${escapeFamilyHtml(remark.text)}</div>
            </div>
        `).join('')
        : '<p style="color: #64748b; font-style: italic; margin: 0;">No family remarks yet.</p>';

    return `
        <div style="margin-bottom: 12px; color: #92400e;">
            Accessing with family member: <strong>${escapeFamilyHtml(memberName)}</strong>
            ${relationship ? ' (' + escapeFamilyHtml(relationship) + ')' : ''}
        </div>
        ${remarksHtml}
    `;
}

function escapeFamilyHtml(value) {
    return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}
