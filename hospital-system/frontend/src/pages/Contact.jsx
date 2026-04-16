import React from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';

const Contact = () => {
    return (
        <div className="bg-slate-50 dark:bg-slate-900 min-h-screen py-16 text-slate-900 dark:text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16 animate-fade-in-up">
                    <h1 className="text-4xl font-extrabold mb-4">Contact Us</h1>
                    <p className="text-lg text-slate-500 dark:text-slate-400">We're here to help. Reach out to us for any medical inquiries or appointment support.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-5xl mx-auto">
                    {/* Contact Information Cards */}
                    <div className="space-y-6">
                        <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                            <div className="flex items-start">
                                <div className="flex-shrink-0 bg-primary-50 dark:bg-primary-900/40 p-3 rounded-lg">
                                    <MapPin className="h-6 w-6 text-primary-600 dark:text-primary-400" />
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-lg font-bold">Our Location</h3>
                                    <p className="mt-2 text-slate-500 dark:text-slate-400">123 Health Avenue<br />Medical District<br />Cityville, State 12345</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
                            <div className="flex items-start">
                                <div className="flex-shrink-0 bg-green-50 dark:bg-green-900/40 p-3 rounded-lg">
                                    <Phone className="h-6 w-6 text-green-600 dark:text-green-400" />
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-lg font-bold">Contact Numbers</h3>
                                    <p className="mt-2 text-slate-500 dark:text-slate-400">Main: +1 (555) 123-4567<br />Emergency: 911</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
                            <div className="flex items-start">
                                <div className="flex-shrink-0 bg-brand-50 dark:bg-brand-900/40 p-3 rounded-lg">
                                    <Mail className="h-6 w-6 text-brand-600 dark:text-brand-400" />
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-lg font-bold">Email Us</h3>
                                    <p className="mt-2 text-slate-500 dark:text-slate-400">contact@sevaarogya.com<br />support@sevaarogya.com</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="bg-white dark:bg-slate-800 p-8 md:p-10 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-700 animate-fade-in-up" style={{ animationDelay: '400ms' }}>
                        <h2 className="text-2xl font-bold mb-6">Send us a Message</h2>
                        <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); alert('Message sent!'); }}>
                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Full Name</label>
                                <input type="text" id="name" className="mt-1 block w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-slate-900 dark:text-white focus:ring-primary-500 focus:border-primary-500 transition-colors" placeholder="John Doe" />
                            </div>
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Email Address</label>
                                <input type="email" id="email" className="mt-1 block w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-slate-900 dark:text-white focus:ring-primary-500 focus:border-primary-500 transition-colors" placeholder="john@example.com" />
                            </div>
                            <div>
                                <label htmlFor="message" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Message</label>
                                <textarea id="message" rows="4" className="mt-1 block w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-slate-900 dark:text-white focus:ring-primary-500 focus:border-primary-500 transition-colors" placeholder="How can we help you?"></textarea>
                            </div>
                            <button type="submit" className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all transform hover:-translate-y-0.5">
                                Send Message
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Contact;
