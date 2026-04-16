import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Calendar, Stethoscope, MessageSquare, Activity, Shield, Clock, Users, Phone, ArrowRight, Image as ImageIcon } from 'lucide-react';
import DepartmentGallery from '../components/DepartmentGallery';

const Home = () => {
    const [departments, setDepartments] = useState([]);
    const [galleryDept, setGalleryDept] = useState("all");

    useEffect(() => {
        const fetchDepartments = async () => {
            try {
                const { data } = await axios.get('http://localhost:5000/api/departments');
                // Show all departments on the home page as requested
                setDepartments(data.data);
            } catch (error) {
                console.error('Failed to fetch departments:', error);
            }
        };
        fetchDepartments();
    }, []);

    const getIcon = (name) => {
        if (name.toLowerCase().includes('cardio')) return <Activity className="absolute bottom-4 left-4 text-white w-8 h-8" />;
        if (name.toLowerCase().includes('neuro')) return <Shield className="absolute bottom-4 left-4 text-white w-8 h-8" />;
        if (name.toLowerCase().includes('ortho')) return <Activity className="absolute bottom-4 left-4 text-white w-8 h-8" />;
        if (name.toLowerCase().includes('pedia')) return <Users className="absolute bottom-4 left-4 text-white w-8 h-8" />;
        return <Activity className="absolute bottom-4 left-4 text-white w-8 h-8" />;
    };

    const getImage = (name) => {
        if (name.toLowerCase().includes('cardio')) return "https://images.unsplash.com/photo-1628177142898-93e46e46537a?auto=format&fit=crop&q=80";
        if (name.toLowerCase().includes('neuro')) return "https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&q=80";
        if (name.toLowerCase().includes('ortho')) return "https://images.unsplash.com/photo-1583324113626-70df0f4deaab?auto=format&fit=crop&q=80";
        if (name.toLowerCase().includes('pedia')) return "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80";
        return "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80"; // Default/Emergency
    };
    return (
        <div className="flex flex-col min-h-screen">
            {/* Hero Section */}
            <section className="relative bg-primary-700 text-white animate-fade-in-up">
                <div className="absolute inset-0 overflow-hidden">
                    <img
                        src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80"
                        alt="Hospital exterior"
                        className="w-full h-full object-cover opacity-20"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-primary-800 to-transparent"></div>
                </div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
                    <div className="max-w-2xl">
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
                            Smart Digital Healthcare <br className="hidden sm:block" /> for Everyone
                        </h1>
                        <p className="text-xl text-primary-100 mb-8 max-w-xl">
                            Experience world-class medical care with our advanced hospital management system. Efficient booking, expert doctors, and AI-powered health assistance at your fingertips.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4">
                            <Link
                                to="/login"
                                className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-primary-700 bg-white hover:bg-gray-50 shadow-md transition-all duration-200 transform hover:-translate-y-1"
                            >
                                <Calendar className="w-5 h-5 mr-2" />
                                Book Appointment
                            </Link>
                            <Link
                                to="/symptom-checker"
                                className="inline-flex items-center justify-center px-6 py-3 border-2 border-primary-300 text-base font-medium rounded-lg text-white hover:bg-primary-600 hover:border-transparent shadow-sm transition-all duration-200 transform hover:-translate-y-1"
                            >
                                <Activity className="w-5 h-5 mr-2" />
                                Check Symptoms
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Quick Stats Section */}
            <section className="py-12 bg-white dark:bg-slate-800 shadow-sm relative z-10 -mt-8 mx-4 sm:mx-8 lg:mx-auto max-w-6xl rounded-2xl">
                <div className="px-6 md:px-10">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-gray-100 dark:divide-gray-700">
                        <div className="p-4">
                            <p className="text-4xl font-bold text-primary-600 dark:text-primary-400">50+</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 font-medium">Expert Doctors</p>
                        </div>
                        <div className="p-4">
                            <p className="text-4xl font-bold text-brand-500 dark:text-brand-400">10k+</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 font-medium">Patients Served</p>
                        </div>
                        <div className="p-4">
                            <p className="text-4xl font-bold text-primary-600 dark:text-primary-400">15+</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 font-medium">Departments</p>
                        </div>
                        <div className="p-4">
                            <p className="text-4xl font-bold text-brand-500 dark:text-brand-400">24/7</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 font-medium">Emergency Care</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Departments Preview */}
            <section className="py-20 bg-slate-50 dark:bg-slate-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Our Departments</h2>
                        <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">Comprehensive medical services tailored to your needs.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {departments.map((dept) => (
                            <div key={dept._id} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group border border-gray-100 dark:border-gray-700">
                                <div className="h-48 overflow-hidden relative">
                                    <img src={getImage(dept.name)} alt={dept.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                                    {getIcon(dept.name)}
                                </div>
                                <div className="p-6">
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{dept.name}</h3>
                                    <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 line-clamp-2">{dept.description}</p>
                                    <Link to={`/departments/${dept._id}`} className="inline-flex items-center justify-center w-full px-4 py-2 border border-brand-500 text-brand-600 dark:text-brand-400 rounded-lg font-medium text-sm hover:bg-brand-500 hover:text-white transition-all duration-300">
                                        View Doctors <ArrowRight className="w-4 h-4 ml-2" />
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Hospital Media Tour Section */}
            <section className="py-20 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-800 relative z-10 w-full">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center justify-center p-3 sm:p-4 bg-brand-50 dark:bg-brand-900/30 rounded-2xl mb-4 sm:mb-6 shadow-sm border border-brand-100 dark:border-brand-800">
                            <ImageIcon className="w-8 h-8 sm:w-10 sm:h-10 text-brand-600 dark:text-brand-400" />
                        </div>
                        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Hospital Tour & Facilities</h2>
                        <p className="mt-4 text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">Take a virtual look inside our world-class medical facilities and specialized departments.</p>
                    </div>

                    <div className="mb-8 flex justify-center">
                        <select
                            value={galleryDept}
                            onChange={(e) => setGalleryDept(e.target.value)}
                            className="w-full sm:w-72 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 outline-none bg-slate-50 dark:bg-slate-900/50 dark:text-white p-3 rounded-xl shadow-sm text-center font-medium"
                        >
                            <option value="all">🏥 Show All Facilities</option>
                            {departments.map((d) => (
                                <option key={d._id} value={d._id}>
                                    {d?.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <DepartmentGallery departmentId={galleryDept} isAdmin={false} />
                </div>
            </section>

            {/* AI Assistant Banner */}
            <section className="bg-gradient-to-br from-brand-600 to-green-800 py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between">
                    <div className="text-white mb-8 md:mb-0 md:max-w-2xl">
                        <div className="inline-flex items-center space-x-2 bg-white/20 rounded-full px-4 py-1.5 mb-4 border border-white/30 backdrop-blur-sm">
                            <MessageSquare className="w-4 h-4" />
                            <span className="text-sm font-semibold tracking-wide">NEW FEATURE</span>
                        </div>
                        <h2 className="text-3xl font-bold mb-4">Meet AI Salahkar</h2>
                        <p className="text-green-50 text-lg mb-6">Your personal 24/7 health assistant. Describe your symptoms and get instant, reliable preliminary guidance before visiting the hospital.</p>
                        <button
                            onClick={() => {
                                // Find the floating button and click it to open the chat
                                const chatButton = document.querySelector('button[aria-label="Open AI Chatbot"]');
                                if (chatButton) chatButton.click();
                            }}
                            className="bg-white text-brand-700 px-6 py-3 rounded-lg font-bold hover:bg-green-50 transition-colors shadow-lg"
                        >
                            Start Chatting Now
                        </button>
                    </div>
                    <div className="hidden md:block">
                        <div className="w-64 h-64 bg-white/10 rounded-full flex items-center justify-center p-8 backdrop-blur-sm border border-white/20">
                            <MessageSquare className="w-32 h-32 text-white/80" />
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
