import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { Activity } from 'lucide-react';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { register, user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            if (user.role === 'admin') navigate('/admin');
            else if (user.role === 'doctor') navigate('/doctor');
            else navigate('/dashboard');
        }
    }, [user, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const result = await register(name, email, password);
        if (result.success) {
            toast.success('Registered successfully');
        } else {
            toast.error(result.message);
        }
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] -mx-4 -my-8 sm:mx-0 sm:my-0 sm:min-h-[80vh] flex flex-col md:flex-row-reverse bg-white dark:bg-slate-900 transition-colors duration-300 overflow-hidden shadow-2xl rounded-2xl border border-slate-100 dark:border-slate-800">
            {/* Left side - Media/Image Banner (reversed row) */}
            <div className="hidden md:flex md:w-1/2 relative bg-primary-900 items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-brand-900/90 to-primary-800/80 z-10 mix-blend-multiply"></div>
                <img
                    src="https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&q=80"
                    alt="Medical Team"
                    className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="relative z-20 p-12 text-white max-w-lg mt-auto mb-12">
                    <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl w-fit mb-6 border border-white/20 shadow-lg">
                        <Activity className="h-10 w-10 text-brand-100" />
                    </div>
                    <h1 className="text-4xl font-black mb-4 leading-tight">Join Our Healthcare Community</h1>
                    <p className="text-primary-100 text-lg font-medium">Create an account to track your appointments, securely access your health records, and connect with your doctors directly.</p>
                </div>
            </div>

            {/* Right side - Form (left visually) */}
            <div className="flex-1 flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16 bg-slate-50 dark:bg-slate-900/50">
                <div className="w-full max-w-md mx-auto space-y-8 bg-white dark:bg-slate-800 p-8 sm:p-10 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-700/50">
                    <div>
                        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-2xl bg-gradient-to-br from-primary-100 to-brand-100 dark:from-primary-900/40 dark:to-brand-900/40 shadow-inner md:hidden mb-6">
                            <Activity className="h-8 w-8 text-primary-600 dark:text-primary-400" />
                        </div>
                        <h2 className="mt-2 text-center text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                            Create an account
                        </h2>
                        <p className="mt-3 text-center text-sm text-slate-500 dark:text-slate-400 font-medium">
                            Already have an account?{' '}
                            <Link to="/login" className="font-bold text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 transition-colors">
                                Sign in here
                            </Link>
                        </p>
                    </div>
                    <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="name" className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1 ml-1">
                                    Full Name
                                </label>
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    autoComplete="name"
                                    required
                                    className="appearance-none rounded-xl relative block w-full px-4 py-3.5 border border-slate-200 dark:border-slate-700 placeholder-slate-400 dark:placeholder-slate-500 text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent sm:text-sm transition-all shadow-sm"
                                    placeholder="Jane Doe"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </div>
                            <div>
                                <label htmlFor="email-address" className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1 ml-1">
                                    Email Address
                                </label>
                                <input
                                    id="email-address"
                                    name="email"
                                    type="email"
                                    autoComplete="username"
                                    required
                                    className="appearance-none rounded-xl relative block w-full px-4 py-3.5 border border-slate-200 dark:border-slate-700 placeholder-slate-400 dark:placeholder-slate-500 text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent sm:text-sm transition-all shadow-sm"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                            <div>
                                <label htmlFor="password" className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1 ml-1">
                                    Password
                                </label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="new-password"
                                    required
                                    className="appearance-none rounded-xl relative block w-full px-4 py-3.5 border border-slate-200 dark:border-slate-700 placeholder-slate-400 dark:placeholder-slate-500 text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent sm:text-sm transition-all shadow-sm"
                                    placeholder="Create a password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                className="group relative w-full flex justify-center py-3.5 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-gradient-to-r from-primary-600 to-brand-600 hover:from-primary-700 hover:to-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all shadow-lg hover:shadow-primary-500/30 transform hover:-translate-y-0.5"
                            >
                                Create Account
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Register;
