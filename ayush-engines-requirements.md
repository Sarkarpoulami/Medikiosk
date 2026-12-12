# AYUSH Traditional Medicine Engines - Requirements Specification

## Project Overview

**Project Name:** MediKiosk AYUSH Traditional Medicine AI Engine Suite  
**Version:** 1.0  
**Purpose:** Develop comprehensive AI-powered intake systems for 5 traditional medicine disciplines

## Executive Summary

The MediKiosk AYUSH system will expand from basic Ayurvedic assessment to include specialized AI engines for Herbal Medicine, Yoga Therapy, Unani Medicine, Classical Homeopathy, and Siddha System. Each engine will conduct culturally appropriate, clinically structured patient intakes using conversational AI with multi-language support and voice guidance.

## Business Requirements

### BR-1: Multi-System Integration
**Priority:** High  
**Description:** The system must integrate 5 distinct traditional medicine assessment engines within the existing MediKiosk patient services framework.

### BR-2: Cultural & Linguistic Accessibility  
**Priority:** High  
**Description:** Each engine must provide culturally appropriate interactions in multiple Indian languages with traditional medicine terminology properly translated.

### BR-3: Clinical Integration
**Priority:** High  
**Description:** Assessment outputs must provide structured clinical summaries for traditional medicine practitioners.

## Functional Requirements

### FR-1: Herbal Medicine Consultation Engine

#### FR-1.1: Current Usage Assessment
**Description:** Capture patient's existing herbal supplement and self-medication usage
- Identify current single herbs (Ashwagandha, Turmeric, Giloy, Triphala, etc.)
- Record OTC formulation usage with dosages and duration
- Track timing and frequency of herbal intake
- Document perceived effectiveness and side effects

#### FR-1.2: Allergy & Sensitivity Screening
**Description:** Screen for botanical and formulation allergies
- Check for plant-based allergic reactions
- Identify sensitivities to formulation bases (honey, ghee, sesame oil)
- Record latex and pollen allergies
- Document past adverse herbal reactions

#### FR-1.3: Herb-Drug Interaction Safety
**Description:** Identify potential interactions with allopathic medications
- Capture current prescription medications
- Flag potential herb-drug interactions
- Highlight contraindications for practitioner review
- Generate safety warnings for critical combinations

#### FR-1.4: Symptom-Based Herbal Mapping
**Description:** Map wellness goals to appropriate herbal interventions
- Identify primary health goals (immunity, inflammation, stress, metabolism)
- Assess symptom severity and duration
- Connect symptoms to traditional herbal applications
- Prioritize intervention areas

### FR-2: Yoga & Naturopathy Therapy Engine

#### FR-2.1: Physical Assessment
**Description:** Evaluate physical limitations and mobility constraints
- Identify joint pain and stiffness locations
- Assess spinal flexibility and posture issues
- Record past injuries and surgical history
- Evaluate contraindications for specific Asanas

#### FR-2.2: Respiratory Evaluation
**Description:** Assess breath patterns and respiratory health
- Evaluate breathing difficulties and patterns
- Assess stamina and energy levels throughout day
- Identify shortness of breath triggers
- Record respiratory-related symptoms

#### FR-2.3: Stress & Mental State Assessment
**Description:** Gauge mental resilience and stress levels
- Evaluate baseline stress and anxiety levels
- Assess sleep quality and disturbances
- Identify emotional fatigue patterns
- Record mental health concerns affecting practice

#### FR-2.4: Lifestyle & Commitment Evaluation
**Description:** Assess daily routine and practice readiness
- Record sleep timing and quality
- Evaluate screen time and digital habits
- Assess current physical activity levels
- Determine commitment level for home practice

### FR-3: Unani Medicine Intake Engine

#### FR-3.1: Temperamental Assessment (Mizaj)
**Description:** Determine baseline temperament according to Unani principles
- Assess Damawi (Sanguine) characteristics
- Evaluate Balghami (Phlegmatic) tendencies
- Identify Safrawi (Choleric) patterns
- Recognize Saudawi (Melancholic) traits

#### FR-3.2: Six Essential Factors Assessment (Asbab-e-Sittah Zaruriyah)
**Description:** Evaluate the six essential factors systematically
- **Air & Environment (Hawa):** Climate sensitivity, environmental factors
- **Food & Drink (Makul-o-Mashrub):** Dietary patterns, preferences, digestion
- **Movement & Rest (Harkat-o-Sukun Badani):** Physical activity and rest patterns
- **Sleep & Wakefulness (Naum-o-Yaqzah):** Sleep quality and timing
- **Retention & Excretion (Istifragh-o-Intibas):** Elimination patterns
- **Mental State (Harkat-o-Sukun Nafsani):** Emotional and psychological patterns

### FR-4: Classical Homeopathy Intake Engine

#### FR-4.1: Chief Complaint & Modalities
**Description:** Capture precise symptom patterns and modifying factors
- Identify exact aggravating factors (time, weather, temperature, motion)
- Record relieving factors and successful treatments
- Document symptom timing and periodicity
- Assess weather and environmental sensitivities

#### FR-4.2: Physical Generals Assessment
**Description:** Evaluate constitutional physical characteristics
- Assess thermal state (chilly vs. hot patient)
- Record appetite patterns, cravings, and aversions
- Evaluate thirst patterns and preferences
- Document perspiration patterns and characteristics

#### FR-4.3: Mental & Emotional Assessment
**Description:** Capture psychological and emotional characteristics
- Assess anxiety levels and triggers
- Evaluate restlessness and nervous energy
- Record social preferences (company vs. solitude)
- Identify irritability patterns and triggers

### FR-5: Siddha System Intake Engine

#### FR-5.1: Three Humors Assessment (Mukkutram)
**Description:** Evaluate humor imbalances according to Siddha principles
- **Vatham Assessment:** Nervous system, movement, and circulation symptoms
- **Pitham Assessment:** Metabolic, digestive, and heat-related symptoms
- **Kapham Assessment:** Structural, respiratory, and fluid-related symptoms

#### FR-5.2: Eightfold Examination Indicators (Envagai Thervu)
**Description:** Assess traditional diagnostic parameters
- **Na (Tongue):** Taste alterations, coating, and appearance
- **Niram (Color):** Skin color changes and complexion variations
- **Mozhi (Voice):** Voice tone, clarity, and speech changes
- **Vizhi (Eyes):** Eye appearance, dryness, and discoloration
- **Malam (Stool):** Bowel movement characteristics and patterns
- **Neer (Urine):** Urination patterns, color, and characteristics

## Technical Requirements

### TR-1: User Interface Requirements
- Responsive design for desktop and mobile devices
- Touch-friendly interface with large, accessible buttons
- Voice guidance with play/pause controls
- Progress indicators for multi-step assessments

### TR-2: Multi-language Support
- Dynamic language switching without losing progress
- Traditional medicine terminology glossary
- Text-to-speech in multiple Indian languages
- Regional script support where applicable

### TR-3: Data Management
- Secure patient data storage with encryption
- Assessment progress auto-save functionality
- Practitioner summary generation in real-time
- Export capabilities for clinical records

## Success Criteria

### Primary Success Metrics
1. **Completion Rate:** 85% of started assessments completed successfully
2. **Practitioner Satisfaction:** 90% of practitioners find summaries clinically useful
3. **Patient Experience:** 4.5/5 average rating for ease of use
4. **Accuracy:** 95% accuracy in symptom capture compared to practitioner validation
5. **Performance:** All assessments complete within 15-20 minutes

## Implementation Timeline

### Phase 1: Foundation (Weeks 1-4)
- Core architecture design and setup
- Multi-language framework implementation
- Base UI/UX design for all engines

### Phase 2: Engine Development (Weeks 5-12)
- Herbal Medicine Engine development and testing
- Yoga Therapy Engine development and testing
- Unani Medicine Engine development and testing

### Phase 3: Advanced Engines (Weeks 13-20)
- Homeopathy Engine development and testing
- Siddha System Engine development and testing
- Integration testing and optimization

### Phase 4: Integration & Launch (Weeks 21-24)
- Full system integration testing
- Practitioner training and feedback incorporation
- Production deployment and monitoring setup
