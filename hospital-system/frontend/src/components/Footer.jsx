import { Link } from 'react-router-dom';
import { Activity, Phone, Mail, MapPin, Facebook, Twitter, Instagram } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-slate-900 border-t border-slate-800 text-slate-300 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Brand Section */}
                    <div className="space-y-3">
                        <Link to="/" className="flex items-center space-x-2 w-max group">
                            <Activity className="h-6 w-6 text-brand-500 group-hover:scale-110 transition-transform" />
                            <span className="text-xl font-bold bg-gradient-to-r from-brand-400 to-primary-400 bg-clip-text text-transparent group-hover:from-brand-300 group-hover:to-primary-300 transition-colors">
                                SevaArogya
                            </span>
                        </Link>
                        <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
                            Smart digital healthcare providing efficient, secure, and user-friendly medical management for everyone.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="text-xs font-bold tracking-wider text-white uppercase mb-3">Quick Links</h3>
                        <ul className="space-y-2 text-xs">
                            <li><Link to="/" className="hover:text-brand-400 transition-colors">Home</Link></li>
                            <li><Link to="/departments" className="hover:text-brand-400 transition-colors">Departments</Link></li>
                            <li><Link to="/doctors" className="hover:text-brand-400 transition-colors">Our Doctors</Link></li>
                            <li><Link to="/symptom-checker" className="hover:text-brand-400 transition-colors">Symptom Checker</Link></li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h3 className="text-xs font-bold tracking-wider text-white uppercase mb-3">Contact Us</h3>
                        <ul className="space-y-2 text-xs">
                            <li className="flex items-start">
                                <MapPin className="h-4 w-4 text-brand-500 mr-2 shrink-0" />
                                <span>123 Health Ave, Cityville, ST 12345</span>
                            </li>
                            <li className="flex items-center">
                                <Phone className="h-4 w-4 text-brand-500 mr-2 shrink-0" />
                                <span>+1 (555) 123-4567</span>
                            </li>
                            <li className="flex items-center">
                                <Mail className="h-4 w-4 text-brand-500 mr-2 shrink-0" />
                                <span>contact@sevaarogya.com</span>
                            </li>
                        </ul>
                    </div>

                    {/* Emergency */}
                    <div>
                        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                            <h3 className="text-sm font-bold text-white mb-1">Emergency?</h3>
                            <p className="text-xs text-slate-400 mb-3">Available 24/7 for medical emergencies.</p>
                            <a href="tel:911" className="flex items-center justify-center w-full px-3 py-2 border border-transparent rounded-lg shadow-sm text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition-all transform hover:-translate-y-0.5">
                                <Phone className="h-3 w-3 mr-2" />
                                Call: 911
                            </a>
                        </div>
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-800/50 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500">
                    <p>&copy; {new Date().getFullYear()} SevaArogya. All rights reserved.</p>
                    <div className="flex flex-col sm:flex-row items-center mt-4 md:mt-0 space-y-4 sm:space-y-0 sm:space-x-6">
                        <div className="flex space-x-4">
                            <a href="#" className="hover:text-brand-400 transition-colors"><Facebook className="h-4 w-4" /></a>
                            <a href="#" className="hover:text-brand-400 transition-colors"><Twitter className="h-4 w-4" /></a>
                            <a href="#" className="hover:text-brand-400 transition-colors"><Instagram className="h-4 w-4" /></a>
                        </div>
                        <div className="flex space-x-6">
                            <a href="#" className="hover:text-white transition-colors">Privacy</a>
                            <a href="#" className="hover:text-white transition-colors">Terms</a>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
