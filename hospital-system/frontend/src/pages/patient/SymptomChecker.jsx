import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Activity, AlertCircle, CheckCircle2, ArrowRight, Stethoscope, Calendar } from 'lucide-react';

const SymptomChecker = () => {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        symptoms: '',
        age: '',
        gender: '',
        painLevel: 5,
        duration: '1-3 days'
    });

    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);

    const getToken = () => {
        const userInfo = localStorage.getItem('userInfo');
        return userInfo ? JSON.parse(userInfo).token : '';
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleAnalyze = async (e) => {
        e.preventDefault();

        if (!formData.symptoms.trim()) {
            toast.error('Please describe your symptoms.');
            return;
        }

        try {
            setLoading(true);

            const { data } = await axios.post(
                '/api/symptom-check',
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${getToken()}`
                    }
                }
            );

            setResult(data);
            toast.success('Symptoms analyzed successfully');

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                'Failed to analyze symptoms'
            );
        } finally {
            setLoading(false);
        }
    };

    const handleBookAppointment = () => {
        if (result?.department) {
            navigate('/dashboard', {
                state: { preselectDepartment: result.department }
            });
        } else {
            navigate('/dashboard');
        }
    };

    const getUrgencyColor = (urgency) => {

        switch (urgency?.toLowerCase()) {

            case 'high':
            case 'emergency':
                return 'text-red-600 bg-red-100 border-red-200 dark:bg-red-900/40 dark:text-red-400 dark:border-red-800';

            case 'medium':
                return 'text-yellow-600 bg-yellow-100 border-yellow-200 dark:bg-yellow-900/40 dark:text-yellow-400 dark:border-yellow-800';

            default:
                return 'text-green-600 bg-green-100 border-green-200 dark:bg-green-900/40 dark:text-green-400 dark:border-green-800';
        }
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-900 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
            {/* Ambient Background Glows */}
            <div className="absolute top-[10%] left-[-10%] w-[40%] h-[40%] bg-primary-500/10 dark:bg-primary-600/10 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen pointer-events-none"></div>
            <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] bg-brand-500/10 dark:bg-brand-600/10 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen pointer-events-none"></div>

            <div className="max-w-4xl mx-auto space-y-8 relative z-10 animate-slide-up">

                <div className="text-center">

                    <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-3xl bg-gradient-to-br from-primary-100 to-brand-100 dark:from-primary-900/60 dark:to-brand-900/60 mb-6 shadow-sm border border-primary-200 dark:border-primary-800/50">
                        <Stethoscope className="h-10 w-10 text-primary-600 dark:text-primary-400" />
                    </div>

                    <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-primary-700 to-brand-800 dark:from-primary-400 dark:to-brand-300">
                        AI Symptom Checker
                    </h1>

                    <p className="mt-4 text-slate-500 dark:text-slate-400 font-medium max-w-xl mx-auto">
                        Describe your symptoms and our AI will suggest the appropriate hospital department for your care.
                    </p>

                </div>

                <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-xl p-8 sm:p-10 border border-white/40 dark:border-white/5">

                    <form onSubmit={handleAnalyze} className="space-y-6">

                        <div>

                            <label className="block font-bold mb-2">
                                Describe Symptoms *
                            </label>

                            <textarea
                                name="symptoms"
                                rows="4"
                                required
                                placeholder="E.g. I have been experiencing a severe headache and slight fever since yesterday..."
                                value={formData.symptoms}
                                onChange={handleChange}
                                className="w-full p-4 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all resize-y"
                            />

                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                            <div className="space-y-1">
                                <label className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 ml-1">Age</label>
                                <input
                                    type="number"
                                    name="age"
                                    required
                                    placeholder="Years"
                                    value={formData.age}
                                    onChange={handleChange}
                                    className="w-full p-3.5 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 ml-1">Gender</label>
                                <select
                                    name="gender"
                                    required
                                    value={formData.gender}
                                    onChange={handleChange}
                                    className="w-full p-3.5 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all appearance-none"
                                >
                                    <option value="" disabled>Select Gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                            <div className="space-y-1 bg-slate-50 dark:bg-slate-900/30 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                                <label className="flex justify-between items-center text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">
                                    <span>Pain Level</span>
                                    <span className="bg-white dark:bg-slate-800 px-3 py-1 rounded-lg text-primary-600 dark:text-primary-400 shadow-sm border border-slate-200 dark:border-slate-700">{formData.painLevel} / 10</span>
                                </label>
                                <input
                                    type="range"
                                    name="painLevel"
                                    min="1"
                                    max="10"
                                    value={formData.painLevel}
                                    onChange={handleChange}
                                    className="w-full h-2.5 bg-slate-200 rounded-full appearance-none cursor-pointer dark:bg-slate-700 accent-primary-600 transition-all"
                                />
                                <div className="flex justify-between text-xs font-semibold text-slate-400 mt-2">
                                    <span>Mild</span>
                                    <span>Severe</span>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 ml-1">Duration of Symptoms</label>
                                <input
                                    type="text"
                                    name="duration"
                                    required
                                    placeholder="e.g. 3 days, 2 weeks"
                                    value={formData.duration}
                                    onChange={handleChange}
                                    className="w-full p-3.5 h-[58px] mt-1 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                                />
                            </div>

                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-primary-600 hover:bg-primary-700 text-white py-4 mt-4 rounded-xl font-bold shadow-md hover:shadow-primary-500/30 transition-all transform hover:-translate-y-0.5 flex justify-center items-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    Analyzing Symptoms...
                                </>
                            ) : (
                                <>
                                    <Activity className="w-5 h-5" />
                                    Analyze Symptoms
                                </>
                            )}
                        </button>

                    </form>

                    {result && (
                        <div className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-700 animate-slide-up space-y-6">

                            <h3 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
                                <CheckCircle2 className="w-8 h-8 text-primary-500" /> Analysis Results
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
                                    <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">Suggested Department</p>
                                    <p className="text-xl font-bold text-slate-900 dark:text-white">{result.department}</p>
                                </div>
                                <div className="bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
                                    <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">Possible Condition</p>
                                    <p className="text-xl font-bold text-slate-900 dark:text-white">{result.possibleCondition}</p>
                                </div>
                            </div>

                            <div className={`p-6 border rounded-2xl relative overflow-hidden ${getUrgencyColor(result.urgency)}`}>
                                <div className="absolute top-0 right-0 p-4 opacity-10">
                                    <AlertCircle className="w-24 h-24" />
                                </div>
                                <div className="relative z-10">
                                    <div className="flex items-center gap-2 font-black mb-2 uppercase tracking-wide">
                                        <AlertCircle className="w-5 h-5" /> {result.urgency} Urgency
                                    </div>
                                    <p className="font-medium leading-relaxed">{result.recommendation}</p>
                                </div>
                            </div>

                            <button
                                onClick={handleBookAppointment}
                                className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-900 text-white py-4 rounded-xl font-bold transition-colors flex justify-center items-center gap-2 shadow-lg"
                            >
                                <Calendar className="w-5 h-5" /> Proceed to Booking
                            </button>

                        </div>

                    )}

                </div>

            </div>

        </div>
    );
};

export default SymptomChecker;