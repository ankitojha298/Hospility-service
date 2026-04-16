import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Activity, Shield, Users, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const Departments = () => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDepartments = async () => {
            try {
                const { data } = await axios.get('http://localhost:5000/api/departments');
                setDepartments(data.data);
            } catch (error) {
                toast.error('Failed to load departments');
            } finally {
                setLoading(false);
            }
        };
        fetchDepartments();
    }, []);

    const getIcon = (name) => {
        if (name.toLowerCase().includes('cardio')) return <Activity className="w-8 h-8 text-white" />;
        if (name.toLowerCase().includes('neuro')) return <Shield className="w-8 h-8 text-white" />;
        return <Users className="w-8 h-8 text-white" />;
    };

    const getImage = (name) => {
        if (name.toLowerCase().includes('cardio')) return "https://images.unsplash.com/photo-1628177142898-93e46e46537a?auto=format&fit=crop&q=80";
        if (name.toLowerCase().includes('neuro')) return "https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&q=80";
        if (name.toLowerCase().includes('ortho')) return "https://images.unsplash.com/photo-1583324113626-70df0f4deaab?auto=format&fit=crop&q=80";
        return "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80";
    };

    if (loading) return <div className="min-h-[60vh] flex items-center justify-center">Loading departments...</div>;

    return (
        <div className="py-20 bg-slate-50 dark:bg-slate-900 min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16 animate-fade-in-up">
                    <h2 className="text-4xl font-bold text-slate-900 dark:text-white">Our Departments</h2>
                    <p className="mt-4 text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">Comprehensive medical services tailored to your needs. Choose a specialized department to book your consultation.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {departments.map((dept, index) => (
                        <div key={dept._id} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group border border-slate-100 dark:border-slate-700 animate-fade-in-up" style={{ animationDelay: `${index * 100}ms` }}>
                            <div className="h-48 overflow-hidden relative">
                                <img src={getImage(dept.name)} alt={dept.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent"></div>
                                <div className="absolute bottom-4 left-4">
                                    {getIcon(dept.name)}
                                </div>
                            </div>
                            <div className="p-6">
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{dept.name}</h3>
                                <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 line-clamp-3">{dept.description}</p>
                                <Link to={`/departments/${dept._id}`} className="inline-flex items-center text-primary-600 dark:text-primary-400 font-bold text-sm hover:text-primary-700 transition-colors bg-primary-50 dark:bg-primary-900/20 px-4 py-2 rounded-lg">
                                    View Details <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Departments;
