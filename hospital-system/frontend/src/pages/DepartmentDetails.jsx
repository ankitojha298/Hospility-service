import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Calendar, User, Clock, Star, MapPin, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const DepartmentDetails = () => {
    const { id } = useParams();
    const [department, setDepartment] = useState(null);
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                // Fetch department details (since we might not have a /api/departments/:id endpoint, 
                // we can fetch all and filter or assume there's an endpoint)
                // Let's assume GET /api/departments works and filter from it 
                const deptRes = await axios.get('http://localhost:5000/api/departments');
                const foundDept = deptRes.data.data.find(d => d._id === id);
                setDepartment(foundDept);

                // Fetch doctors
                const docRes = await axios.get('http://localhost:5000/api/doctors');
                // Filter doctors by this department
                const deptDoctors = docRes.data.data.filter(doc => doc.department && doc.department._id === id);
                setDoctors(deptDoctors);
            } catch (error) {
                toast.error('Failed to load department details');
            } finally {
                setLoading(false);
            }
        };

        fetchDetails();
    }, [id]);

    if (loading) return <div className="min-h-[60vh] flex items-center justify-center text-slate-500">Loading department information...</div>;
    if (!department) return <div className="min-h-[60vh] flex items-center justify-center text-slate-500">Department not found.</div>;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20">
            {/* Header / Hero */}
            <div className="bg-gradient-to-r from-primary-700 to-brand-700 pt-32 pb-20 px-4 sm:px-6 lg:px-8 text-center text-white relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80')] mix-blend-overlay opacity-20 object-cover"></div>
                <div className="relative z-10 max-w-4xl mx-auto">
                    <h1 className="text-4xl sm:text-5xl font-black mb-4">{department.name} Department</h1>
                    <p className="text-xl text-primary-100 max-w-2xl mx-auto leading-relaxed">{department.description}</p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 p-8 mb-12 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Ready to schedule your visit?</h2>
                        <p className="text-slate-500 dark:text-slate-400">Book an appointment with one of our specialized doctors today.</p>
                    </div>
                    <Link to="/dashboard" className="px-8 py-4 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-lg transition-all transform hover:-translate-y-1 w-full md:w-auto text-center flex items-center justify-center">
                        <Calendar className="w-5 h-5 mr-3" />
                        Book Appointment
                    </Link>
                </div>

                <div className="mb-8">
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Our Specialized Doctors</h2>
                    <p className="text-slate-500 dark:text-slate-400">Meet the exceptional medical professionals in the {department.name} department.</p>
                </div>

                {doctors.length === 0 ? (
                    <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl text-center border border-slate-100 dark:border-slate-700">
                        <p className="text-slate-500 dark:text-slate-400 text-lg">No doctors are currently listed for this department.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {doctors.map(doctor => (
                            <div key={doctor._id} className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-xl border border-slate-200 dark:border-slate-700 transition-all duration-300 group">
                                <div className="flex items-start space-x-4 mb-6 relative">
                                    <div className="w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden ring-4 ring-white dark:ring-slate-800 shadow-lg relative z-10 shrink-0">
                                        {doctor.user?.photoUrl ? (
                                            <img src={`http://localhost:5001${doctor.user.photoUrl}`} alt={doctor.user.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-primary-50 dark:bg-slate-700 text-primary-500 dark:text-slate-400">
                                                <User className="w-8 h-8" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1 pt-1">
                                        <h3 className="text-lg font-bold text-slate-900 dark:text-white capitalize">{doctor.user?.name}</h3>
                                        <p className="text-brand-600 dark:text-brand-400 font-semibold text-sm mb-1">{doctor.specialization}</p>
                                        <p className="text-slate-500 dark:text-slate-400 text-xs">{doctor.qualifications?.join(', ')}</p>
                                    </div>
                                </div>

                                <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-700/50">
                                    <div className="flex items-center text-sm text-slate-600 dark:text-slate-300">
                                        <Star className="w-4 h-4 text-amber-400 mr-3" />
                                        <span><span className="font-semibold text-slate-900 dark:text-white">{doctor.experience} Years</span> Experience</span>
                                    </div>
                                    <div className="flex text-sm text-slate-600 dark:text-slate-300">
                                        <Clock className="w-4 h-4 text-primary-500 mr-3 shrink-0 mt-0.5" />
                                        <span>Assigned Days: <span className="font-medium">{doctor.availableDays?.join(', ') || 'Mon-Fri'}</span></span>
                                    </div>
                                    <div className="flex items-center text-sm text-slate-600 dark:text-slate-300">
                                        <CheckCircle2 className="w-4 h-4 text-green-500 mr-3" />
                                        <span>Accepting New Patients</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default DepartmentDetails;
