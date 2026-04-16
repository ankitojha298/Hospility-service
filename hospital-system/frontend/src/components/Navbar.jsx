import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
import { LogOut, User as UserIcon, Moon, Sun, Activity, Menu, X, ChevronDown } from "lucide-react";
import { useState } from "react";

const Navbar = () => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isDarkMode = theme === "dark";

    const getNavLinks = () => {
        if (!user) {
            return [
                { name: 'Home', path: '/' },
                { name: 'Departments', path: '/departments' },
                { name: 'About', path: '/about' },
                { name: 'Contact', path: '/contact' }
            ];
        }

        switch (user.role) {
            case 'patient':
                return [
                    { name: 'Home', path: '/' },
                    { name: 'Departments', path: '/departments' },
                    { name: 'Doctors', path: '/doctors' },
                    { name: 'Symptom Checker', path: '/symptom-checker' },
                    { name: 'AI Salahkar', isButton: true }
                ];
            case 'doctor':
                return [
                    { name: 'Home', path: '/' },
                    { name: 'Analysis', path: '/symptom-checker' },
                    { name: 'AI Salahkar', isButton: true }
                ];
            case 'admin':
                return [
                    { name: 'Home', path: '/' },
                    { name: 'Departments', path: '/departments' },
                    { name: 'Doctors', path: '/doctors' }
                ];
            default:
                return [];
        }
    };

    const navLinks = getNavLinks();

    return (
        <nav className="bg-white dark:bg-slate-900 shadow-sm border-b border-gray-100 dark:border-slate-800 transition-colors duration-300 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">

                    {/* Logo Section */}
                    <div className="flex-shrink-0 flex items-center">
                        <Link
                            to="/"
                            className="flex items-center space-x-2 group"
                        >
                            <div className="bg-gradient-to-br from-brand-500 to-primary-600 p-2 rounded-xl shadow-md group-hover:shadow-lg transition-all duration-300 transform group-hover:-translate-y-0.5">
                                <Activity className="h-6 w-6 text-white" />
                            </div>
                            <span className="text-2xl font-black bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent tracking-tight">
                                SevaArogya
                            </span>
                        </Link>
                    </div>

                    {/* Desktop Navigation Links */}
                    <div className="hidden lg:flex flex-wrap justify-center items-center gap-1 mx-4">
                        {navLinks.map((link, idx) => (
                            link.isButton ? (
                                <button key={idx} onClick={() => { const btn = document.querySelector('button[aria-label="Open AI Chatbot"]'); if (btn) btn.click(); }} className="px-3 py-2 rounded-md text-sm font-medium transition-colors text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-50 dark:hover:bg-slate-800">
                                    {link.name}
                                </button>
                            ) : (
                                <Link key={idx} to={link.path} className={`px-2 xl:px-3 py-2 rounded-md text-xs xl:text-sm font-medium transition-colors ${location.pathname === link.path ? 'text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-900/20' : 'text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>
                                    {link.name}
                                </Link>
                            )
                        ))}
                    </div>

                    {/* Desktop Actions */}
                    <div className="hidden lg:flex items-center space-x-4">
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-full text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="Toggle Theme"
                        >
                            {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                        </button>

                        {user ? (
                            <div className="flex items-center space-x-3 border-l border-slate-200 dark:border-slate-700 pl-4 ml-2">
                                {user.role === 'patient' && (
                                    <Link
                                        to="/dashboard"
                                        className="text-sm font-bold text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors bg-primary-50 dark:bg-primary-900/30 px-3 py-1.5 rounded-full whitespace-nowrap"
                                    >
                                        Book Appointment
                                    </Link>
                                )}

                                <Link
                                    to={
                                        user.role === 'admin'
                                            ? '/admin'
                                            : user.role === 'doctor'
                                                ? '/doctor'
                                                : '/dashboard'
                                    }
                                    className="flex items-center space-x-2 group p-1.5 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                                    title="Dashboard"
                                >
                                    <div className="bg-slate-100 dark:bg-slate-800 p-1.5 rounded-full group-hover:bg-brand-100 dark:group-hover:bg-brand-900/50 transition-colors">
                                        <UserIcon className="h-5 w-5 text-slate-600 dark:text-slate-300 group-hover:text-brand-600 dark:group-hover:text-brand-400" />
                                    </div>
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200 hidden lg:block">
                                        {user.name}
                                    </span>
                                </Link>

                                <button
                                    onClick={handleLogout}
                                    className="p-2 rounded-full text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-900/20 transition-colors"
                                    title="Logout"
                                >
                                    <LogOut className="h-5 w-5" />
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center space-x-3">
                                <Link
                                    to="/login"
                                    className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 transition-colors px-3 py-2"
                                >
                                    Log in
                                </Link>
                                <Link
                                    to="/register"
                                    className="text-sm font-bold bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-all shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
                                >
                                    Book Appointment
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="lg:hidden flex items-center">
                        <button
                            onClick={toggleTheme}
                            className="p-2 mr-2 rounded-full text-slate-500 hover:text-brand-600 dark:text-slate-400 transition-colors"
                        >
                            {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                        </button>
                        <button
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="p-2 rounded-md text-slate-400 hover:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                            {isMobileMenuOpen ? (
                                <X className="h-6 w-6" />
                            ) : (
                                <Menu className="h-6 w-6" />
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <div className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 shadow-xl absolute w-full left-0 animate-fade-in-up">
                    <div className="px-4 pt-2 pb-4 space-y-1 max-h-[70vh] overflow-y-auto">
                        {navLinks.map((link, idx) => (
                            link.isButton ? (
                                <button key={idx} onClick={() => { setIsMobileMenuOpen(false); const btn = document.querySelector('button[aria-label="Open AI Chatbot"]'); if (btn) btn.click(); }} className="w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-700 dark:text-slate-200 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-slate-800">
                                    {link.name}
                                </button>
                            ) : (
                                <Link key={idx} to={link.path} onClick={() => setIsMobileMenuOpen(false)} className={`block px-3 py-2 rounded-md text-base font-medium ${location.pathname === link.path ? 'text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-900/20' : 'text-slate-700 dark:text-slate-200 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-slate-800'}`}>
                                    {link.name}
                                </Link>
                            )
                        ))}

                        <div className="border-t border-slate-100 dark:border-slate-800 pt-4 mt-4">
                            {user ? (
                                <div className="space-y-2">
                                    <div className="px-3 py-2 mb-2 flex items-center space-x-3">
                                        <div className="bg-brand-100 dark:bg-brand-900/50 p-2 rounded-full">
                                            <UserIcon className="h-5 w-5 text-brand-600 dark:text-brand-400" />
                                        </div>
                                        <div>
                                            <div className="text-base font-semibold text-slate-800 dark:text-white">{user.name}</div>
                                            <div className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase">{user.role}</div>
                                        </div>
                                    </div>

                                    <Link
                                        to={user.role === 'admin' ? '/admin' : user.role === 'doctor' ? '/doctor' : '/dashboard'}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 dark:text-slate-200 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-slate-800"
                                    >
                                        Dashboard
                                    </Link>

                                    {user.role === 'patient' && (
                                        <Link
                                            to="/dashboard"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="block px-3 py-2 rounded-md text-base font-medium text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-slate-800"
                                        >
                                            Book Appointment
                                        </Link>
                                    )}

                                    <button
                                        onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }}
                                        className="w-full text-left flex items-center px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                                    >
                                        <LogOut className="h-5 w-5 mr-3" />
                                        Log out
                                    </button>
                                </div>
                            ) : (
                                <div className="flex flex-col space-y-3 px-3">
                                    <Link
                                        to="/login"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="text-center w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-base font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                                    >
                                        Log in
                                    </Link>
                                    <Link
                                        to="/register"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="text-center w-full px-4 py-2 border border-transparent rounded-lg text-base font-medium text-white bg-primary-600 hover:bg-primary-700 shadow-sm"
                                    >
                                        Book Appointment
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;