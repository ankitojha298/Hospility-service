import Patient from '../models/Patient.js';

export const getProfile = async (req, res) => {
    try {
        let patient = await Patient.findOne({ user: req.user._id }).populate('user', 'name email');
        if (!patient) {
            patient = await Patient.create({ user: req.user._id });
        }
        res.json(patient);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const { address, pin, importantDetails, bloodGroup, height, weight, emergencyContact } = req.body;

        let patient = await Patient.findOne({ user: req.user._id });
        if (!patient) {
            patient = new Patient({ user: req.user._id });
        }

        patient.address = address !== undefined ? address : patient.address;
        patient.pin = pin !== undefined ? pin : patient.pin;
        patient.importantDetails = importantDetails !== undefined ? importantDetails : patient.importantDetails;
        patient.bloodGroup = bloodGroup !== undefined ? bloodGroup : patient.bloodGroup;
        patient.height = height !== undefined ? height : patient.height;
        patient.weight = weight !== undefined ? weight : patient.weight;
        patient.emergencyContact = emergencyContact !== undefined ? emergencyContact : patient.emergencyContact;

        const updatedPatient = await patient.save();
        res.json(updatedPatient);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
