import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { User, Star, Clock, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const Doctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const { data } = await axios.get('http://localhost:5000/api/doctors');
                setDoctors(data.data);
            } catch (error) {
                toast.error('Failed to load doctors');
            } finally {
                setLoading(false);
            }
        };
        fetchDoctors();
    }, []);

    if (loading) return <div className="min-h-[60vh] flex items-center justify-center text-slate-500">Loading doctors...</div>;

    return (
        <div className="py-20 bg-slate-50 dark:bg-slate-900 min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16 animate-fade-in-up">
                    <h2 className="text-4xl font-bold text-slate-900 dark:text-white">Our Specialists</h2>
                    <p className="mt-4 text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">Meet our team of experienced medical professionals dedicated to providing you with the best care.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {doctors.map((doctor, index) => (
                        <div key={doctor._id} className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-xl border border-slate-200 dark:border-slate-700 transition-all duration-300 group animate-fade-in-up" style={{ animationDelay: `${index * 100}ms` }}>
                            <div className="flex items-start space-x-4 mb-6 relative">
                                <div className="w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden ring-4 ring-white dark:ring-slate-800 shadow-lg relative z-10 shrink-0 group-hover:scale-105 transition-transform">
                                    {doctor.user?.photoUrl ? (
                                        <img src={`http://localhost:5001${doctor.user.photoUrl}`} alt={doctor.user.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-primary-50 dark:bg-slate-700 text-primary-500 dark:text-slate-400">
                                            <User className="w-8 h-8" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 pt-1">
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white capitalize group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{doctor.user?.name}</h3>
                                    <p className="text-brand-600 dark:text-brand-400 font-semibold text-sm mb-1">{doctor.specialization}</p>
                                    <p className="text-slate-500 dark:text-slate-400 text-xs mb-1 line-clamp-1">{doctor.department?.name}</p>
                                    <p className="text-slate-400 dark:text-slate-500 text-xs">{doctor.qualifications?.join(', ')}</p>
                                </div>
                            </div>

                            <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-700/50">
                                <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-300">
                                    <div className="flex items-center">
                                        <Star className="w-4 h-4 text-amber-400 mr-2" />
                                        <span className="font-semibold text-slate-900 dark:text-white mr-1">{doctor.experience} Years</span> Exp
                                    </div>
                                    <div className="flex items-center">
                                        <CheckCircle2 className="w-4 h-4 text-green-500 mr-1" />
                                        <span className="text-xs">Accepting Patients</span>
                                    </div>
                                </div>
                                <div className="flex text-sm text-slate-600 dark:text-slate-300">
                                    <Clock className="w-4 h-4 text-primary-500 mr-2 shrink-0 mt-0.5" />
                                    <span className="text-xs">Available: <span className="font-medium">{doctor.availableDays?.join(', ') || 'Mon-Fri'}</span></span>
                                </div>
                            </div>
                            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-700/50">
                                <Link to="/dashboard" className="block w-full text-center px-4 py-2 bg-slate-50 hover:bg-primary-50 dark:bg-slate-700 dark:hover:bg-slate-600 text-primary-600 dark:text-primary-400 font-medium rounded-lg transition-colors">
                                    Book Appointment
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Doctors;
