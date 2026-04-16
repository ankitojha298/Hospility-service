import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { MessageSquareText, X, Send, User, Bot, Loader2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

function AIChatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'ai', content: 'Hello! I am AI Salahkar, your health assistant. How can I help you today?' }
    ]);
    const [inputMessage, setInputMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const { user } = useAuth(); // Only show or log chat history for patients if needed.

    // Don't render for admins or doctors if we strictly want it for patients.
    // if (user?.role !== 'patient') return null;

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputMessage.trim()) return;

        const userMessage = inputMessage.trim();
        setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
        setInputMessage('');
        setIsLoading(true);

        try {
            const response = await axios.post(
                'http://localhost:5001/api/ai-salahkar',
                { message: userMessage },
                { withCredentials: true }
            );

            setMessages(prev => [...prev, { role: 'ai', content: response.data.response }]);
        } catch (error) {
            console.error("AI Chat Error:", error);
            toast.error("Failed to connect to AI Salahkar. Please try again later.");
            setMessages(prev => [...prev, { role: 'ai', content: "I'm sorry, I'm having trouble connecting right now. Please try again later." }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleClearChat = () => {
        setMessages([
            { role: 'ai', content: 'Hello! I am AI Salahkar, your health assistant. How can I help you today?' }
        ]);
    };

    return (
        <>
            {/* Floating Action Button */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="fixed bottom-6 right-6 p-4 bg-gradient-to-br from-primary-600 to-brand-600 text-white rounded-full shadow-lg hover:shadow-primary-500/30 hover:scale-105 transition-all duration-300 z-50 flex items-center justify-center animate-bounce-subtle"
                    aria-label="Open AI Chatbot"
                >
                    <MessageSquareText size={28} />
                </button>
            )}

            {/* Chat Window */}
            {isOpen && (
                <div className="fixed bottom-6 right-6 w-[350px] sm:w-[400px] h-[500px] sm:h-[600px] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl flex flex-col z-50 overflow-hidden border border-slate-200 dark:border-slate-800 animate-slide-up">

                    {/* Header */}
                    <div className="bg-gradient-to-br from-primary-600 to-brand-600 p-4 text-white flex justify-between items-center shadow-md relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
                        <div className="flex items-center space-x-3 relative z-10">
                            <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
                                <Bot size={24} className="text-white" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg leading-tight">AI Salahkar</h3>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                                    <p className="text-xs text-primary-100 font-medium tracking-wide">Online</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center space-x-1 relative z-10">
                            <button
                                onClick={handleClearChat}
                                className="p-2 hover:bg-white/20 rounded-xl transition-colors text-white"
                                title="Clear Chat"
                            >
                                <Trash2 size={18} />
                            </button>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="p-2 hover:bg-white/20 rounded-xl transition-colors"
                                aria-label="Close Chat"
                            >
                                <X size={20} />
                            </button>
                        </div>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-5 bg-slate-50 dark:bg-slate-950/50 custom-scrollbar relative">
                        {/* Subtle background pattern */}
                        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none" style={{ backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)', backgroundSize: '16px 16px', color: 'var(--color-primary-500)' }}></div>

                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in-up relative z-10`}
                            >
                                <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-end gap-2`}>

                                    {/* Avatar */}
                                    <div className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center border shadow-sm ${msg.role === 'user' ? 'bg-brand-100 text-brand-600 border-brand-200 dark:bg-brand-900/50 dark:text-brand-400 dark:border-brand-800' : 'bg-primary-100 text-primary-600 border-primary-200 dark:bg-primary-900/50 dark:text-primary-400 dark:border-primary-800'}`}>
                                        {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                                    </div>

                                    {/* Message Bubble */}
                                    <div
                                        className={`px-4 py-3 text-sm shadow-sm ${msg.role === 'user'
                                            ? 'bg-gradient-to-br from-brand-500 to-brand-600 text-white rounded-2xl rounded-br-sm'
                                            : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl rounded-bl-sm'
                                            }`}
                                    >
                                        <div className="leading-relaxed">
                                            {typeof msg.content === 'string' ? msg.content.split('\\n').map((line, i, arr) => (
                                                <span key={i}>
                                                    {line}
                                                    {i !== arr.length - 1 && <br />}
                                                </span>
                                            )) : msg.content}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Loading Indicator */}
                        {isLoading && (
                            <div className="flex justify-start animate-pulse relative z-10">
                                <div className="flex max-w-[80%] flex-row items-end gap-2">
                                    <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary-100 text-primary-600 border border-primary-200 dark:bg-primary-900/50 dark:text-primary-400 dark:border-primary-800 flex items-center justify-center shadow-sm">
                                        <Bot size={16} />
                                    </div>
                                    <div className="px-5 py-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm rounded-tl-sm flex items-center space-x-1.5">
                                        <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                        <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                        <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 z-10">
                        <form onSubmit={handleSendMessage} className="flex relative items-center gap-2">
                            <input
                                type="text"
                                value={inputMessage}
                                onChange={(e) => setInputMessage(e.target.value)}
                                placeholder="Describe your health problem..."
                                disabled={isLoading}
                                className="flex-1 pl-4 pr-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 bg-slate-50 dark:bg-slate-800 dark:text-white text-sm transition-all"
                            />
                            <button
                                type="submit"
                                disabled={isLoading || !inputMessage.trim()}
                                className="w-12 h-12 flex-shrink-0 flex items-center justify-center bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                                aria-label="Send message"
                            >
                                {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
                            </button>
                        </form>
                    </div>

                </div>
            )}
        </>
    );
}

export default AIChatbot;
