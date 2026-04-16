import SymptomCheck from '../models/SymptomCheck.js';

// Expanded heuristic keyword mapping
const mapSymptoms = (symptomsText) => {
    const text = symptomsText.toLowerCase();

    // Default fallback
    let result = {
        department: "General Medicine",
        possibleCondition: "Viral Fever / General Weakness",
        urgency: "Low",
        recommendation: "Rest, stay hydrated, and monitor your symptoms. Consult a general physician if issues persist."
    };

    if (text.match(/chest pain|heart|breathless|palpitation|chest tightness|heart rate/)) {
        result = {
            department: "Cardiology",
            possibleCondition: "Heart-related issue / Angina / Arrhythmia",
            urgency: "High",
            recommendation: "Seek immediate emergency medical attention. Do not exert yourself."
        };
    } else if (text.match(/headache|dizziness|migraine|vertigo|faint|numbness|memory|seizure/)) {
        result = {
            department: "Neurology",
            possibleCondition: "Migraine / Neurological issue / Vertigo",
            urgency: "Medium",
            recommendation: "Rest in a quiet, dark room. Consult a neurologist for a proper evaluation."
        };
    } else if (text.match(/bone|fracture|joint|muscle|sprain|back pain|knee|spine|arthritis/)) {
        result = {
            department: "Orthopedics",
            possibleCondition: "Musculoskeletal issue / Fracture / Sprain",
            urgency: "Medium",
            recommendation: "Avoid moving the affected area. Apply ice and consult an orthopedic doctor."
        };
    } else if (text.match(/child|baby|infant|toddler|kid/)) {
        result = {
            department: "Pediatrics",
            possibleCondition: "Childhood illness / Infection",
            urgency: "Medium",
            recommendation: "Monitor temperature carefully and consult a pediatrician for specialized care."
        };
    } else if (text.match(/skin|rash|itch|acne|eczema|burn|hives|mole/)) {
        result = {
            department: "Dermatology",
            possibleCondition: "Allergic reaction / Eczema / Skin condition",
            urgency: "Low",
            recommendation: "Avoid scratching. Apply soothing lotion and consult a dermatologist."
        };
    } else if (text.match(/eye|vision|blur|red eye|blind|cataract/)) {
        result = {
            department: "Ophthalmology",
            possibleCondition: "Eye infection / Vision disturbance",
            urgency: "Medium",
            recommendation: "Do not rub your eyes. Consult an ophthalmologist promptly."
        };
    } else if (text.match(/stomach|belly|digestion|nausea|vomit|diarrhea|heartburn|ulcer|acid/)) {
        result = {
            department: "Gastroenterology",
            possibleCondition: "Gastric issue / Food poisoning / Acid reflux",
            urgency: "Medium",
            recommendation: "Stay hydrated with clear fluids and consult a gastroenterologist."
        };
    } else if (text.match(/tooth|teeth|gum|dental|jaw|cavity|bleeding gums/)) {
        result = {
            department: "Dentistry",
            possibleCondition: "Dental issue / Gingivitis",
            urgency: "Low",
            recommendation: "Maintain oral hygiene, avoid very cold or hot foods, and consult a dentist."
        };
    } else if (text.match(/ear|nose|throat|cough|cold|flu|sinus|hearing/)) {
        result = {
            department: "ENT",
            possibleCondition: "ENT infection / Sinusitis / Viral flu",
            urgency: "Low",
            recommendation: "Drink warm fluids, rest, and consult an ENT specialist if it persists."
        };
    } else if (text.match(/period|menstruation|pregnancy|vaginal|pelvic|cramps|menopause/)) {
        result = {
            department: "Gynecology",
            possibleCondition: "Gynecological issue / Menstrual irregularities",
            urgency: "Medium",
            recommendation: "Track your symptoms and consult a gynecologist for a checkup."
        };
    } else if (text.match(/urine|bladder|kidney|urinate|prostate|flank pain/)) {
        result = {
            department: "Urology",
            possibleCondition: "Urinary Tract Infection (UTI) / Kidney issue",
            urgency: "Medium",
            recommendation: "Drink plenty of water and consult a urologist. Do not hold urine."
        };
    } else if (text.match(/mental|anxiety|depression|stress|panic|sad|suicide/)) {
        result = {
            department: "Psychiatry",
            possibleCondition: "Anxiety disorder / Depression / Stress",
            urgency: "Medium",
            recommendation: "Reach out to a trusted individual or mental health professional."
        };
        // Add highest urgency check internally if keywords are severe
        if (text.match(/suicide|kill|harm/)) {
            result.urgency = "High";
            result.recommendation = "Please seek immediate emergency help or call a crisis hotline.";
        }
    } else if (text.match(/cancer|tumor|lump|chemo|growth/)) {
        result = {
            department: "Oncology",
            possibleCondition: "Abnormal growth / Suspected mass",
            urgency: "High",
            recommendation: "Schedule a thorough screening with an oncologist as soon as possible."
        };
    } else if (text.match(/sugar|diabetes|thyroid|hormone|weight gain|weight loss/)) {
        result = {
            department: "Endocrinology",
            possibleCondition: "Endocrine imbalance / Diabetes",
            urgency: "Medium",
            recommendation: "Monitor your diet and consult an endocrinologist for blood tests."
        };
    } else if (text.match(/asthma|lungs|breathing|wheezing|bronchitis/)) {
        result = {
            department: "Pulmonology",
            possibleCondition: "Respiratory issue / Asthma flare-up",
            urgency: "High",
            recommendation: "Use prescribed inhalers if available and seek immediate treatment if breathing worsens."
        };
    }

    return result;
};

// @desc    Analyze symptoms and save check
// @route   POST /api/symptom-check
// @access  Private (Patient)
export const analyzeSymptoms = async (req, res) => {
    try {
        const { symptoms, age, gender, painLevel, duration } = req.body;

        if (!symptoms) {
            return res.status(400).json({ message: 'Symptoms description is required.' });
        }

        const analysis = mapSymptoms(symptoms);

        // Adjust urgency based on pain level if provided
        if (painLevel && parseInt(painLevel) >= 8 && analysis.urgency !== 'High') {
            analysis.urgency = 'High';
            analysis.recommendation = 'Due to high reported pain, please consult a doctor urgently.';
        }

        const newCheck = new SymptomCheck({
            userId: req.user._id,
            symptoms,
            suggestedDepartment: analysis.department,
            painLevel: parseInt(painLevel) || 5, // Fallback to 5 if not provided
            duration: duration || "Not specified",
            urgency: analysis.urgency,
            possibleCondition: analysis.possibleCondition,
            recommendation: analysis.recommendation
        });

        await newCheck.save();

        res.status(200).json(analysis);
    } catch (error) {
        console.error('Symptom analyze error:', error);
        res.status(500).json({ message: 'Server error during symptom analysis' });
    }
};

// @desc    Get patient's symptom checks
// @route   GET /api/symptom-check
// @access  Private (Patient)
export const getMyChecks = async (req, res) => {
    try {
        const checks = await SymptomCheck.find({ userId: req.user._id }).sort({ createdAt: -1 });
        res.json(checks);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching symptom checks' });
    }
};
