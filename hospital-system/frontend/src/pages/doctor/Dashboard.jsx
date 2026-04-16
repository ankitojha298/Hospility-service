import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { io } from 'socket.io-client';
import { useAuth } from '../../context/AuthContext';
import { Users, CheckCircle, Mic, User, MessageSquare, Send, Camera, Image as ImageIcon } from 'lucide-react';
import { format } from 'date-fns';
import DepartmentGallery from '../../components/DepartmentGallery';
import Sidebar from '../../components/Sidebar';

const DoctorDashboard = () => {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [profile, setProfile] = useState(null);
    const [activeTab, setActiveTab] = useState('appointments'); // 'appointments', 'profile', 'chat', 'media'
    const [socket, setSocket] = useState(null);
    const [uploadingImage, setUploadingImage] = useState(false);

    // Chat State
    const [activeChatUser, setActiveChatUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const chatEndRef = useRef(null);

    const doctorTabs = [
        { id: 'appointments', label: 'Desk Queue', icon: CheckCircle },
        { id: 'profile', label: 'Profile Settings', icon: User },
        { id: 'chat', label: 'Direct Messages', icon: MessageSquare },
        { id: 'media', label: 'Department Media', icon: ImageIcon }
    ];

    useEffect(() => {
        fetchAppointments();
        fetchProfile();

        const newSocket = io('http://localhost:5001');
        setSocket(newSocket);

        if (user) {
            newSocket.emit('join_chat', user._id);
        }

        newSocket.on('queue_updated', () => {
            fetchAppointments();
        });
        // handle receive_message in dependent hook

        return () => newSocket.close();
    }, [user]);

    useEffect(() => {
        if (socket && profile) {
            socket.emit('join_doctor_queue', profile._id);
        }
    }, [socket, profile]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        if (activeChatUser) {
            fetchMessages(activeChatUser._id);
        }
    }, [activeChatUser]);

    useEffect(() => {
        if (!socket) return;

        const handleReceive = (msg) => {
            if (activeChatUser && (msg.sender._id === activeChatUser._id || msg.receiver._id === activeChatUser._id)) {
                setMessages(prev => [...prev, msg]);
            } else {
                toast.success(`New message from ${msg.sender.name}`);
            }
        };

        socket.on('receive_message', handleReceive);
        return () => socket.off('receive_message', handleReceive);
    }, [socket, activeChatUser]);

    const getToken = () => {
        const userInfo = localStorage.getItem('userInfo');
        return userInfo ? JSON.parse(userInfo).token : '';
    };

    const fetchProfile = async () => {
        try {
            const { data } = await axios.get('/api/doctors/profile', {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            setProfile(data);
        } catch (error) {
            toast.error('Failed to load profile');
        }
    };

    const fetchAppointments = async () => {
        try {
            const { data } = await axios.get('/api/appointments/doctor', {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            setAppointments(data);
        } catch (error) {
            toast.error('Failed to load appointments');
        }
    };

    const fetchMessages = async (patientId) => {
        try {
            const { data } = await axios.get(`/api/messages/${patientId}`, {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            setMessages(data);
        } catch (error) {
            console.error(error);
        }
    };

    const updateStatus = async (id, status) => {
        try {
            await axios.put(`/api/appointments/${id}/status`, { status }, {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            toast.success(`Patient status updated to ${status}`);
            fetchAppointments();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const uploadFileHandler = async (e) => {
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('image', file);
        setUploadingImage(true);

        try {
            const config = {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${getToken()}`,
                },
            };

            const { data } = await axios.post('/api/upload', formData, config);

            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            userInfo.photoUrl = data.photoUrl;
            localStorage.setItem('userInfo', JSON.stringify(userInfo));

            toast.success('Profile photo updated, please refresh if needed.');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error uploading image');
        } finally {
            setUploadingImage(false);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeChatUser) return;

        try {
            const { data } = await axios.post('/api/messages', {
                receiverId: activeChatUser._id,
                text: newMessage
            }, {
                headers: { Authorization: `Bearer ${getToken()}` }
            });

            socket.emit('send_message', data);
            setMessages(prev => [...prev, data]);
            setNewMessage('');
        } catch (error) {
            toast.error('Failed to send message');
        }
    };

    const isToday = (dateString) => {
        const d = new Date(dateString);
        const today = new Date();
        return d.getDate() === today.getDate() &&
            d.getMonth() === today.getMonth() &&
            d.getFullYear() === today.getFullYear();
    };

    const todaysAppointments = appointments.filter(a => isToday(a.date));
    const pendingCount = todaysAppointments.filter(a => a.status === 'pending').length;
    const currentToken = todaysAppointments.find(a => a.status === 'calling')?.tokenNumber || '--';

    // Unique patients from appointments to list in the Chat contacts
    const uniquePatients = Array.from(new Map(appointments.map(app => [app.patient._id, app.patient])).values());

    return (
        <div className="flex min-h-[calc(100vh-5rem)] bg-slate-50 dark:bg-slate-900 overflow-hidden">
            <Sidebar tabs={doctorTabs} activeTab={activeTab} setActiveTab={setActiveTab} />
            <div className="flex-1 p-8 overflow-y-auto space-y-6 relative z-10 custom-scrollbar">
                {/* Ambient Background Glows */}
                <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
                    <div className="absolute top-[10%] left-[-10%] w-[40%] h-[40%] bg-primary-500/10 dark:bg-primary-600/10 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen"></div>
                    <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] bg-brand-500/10 dark:bg-brand-600/10 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen"></div>
                </div>

                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 bg-white/50 dark:bg-slate-800/50 backdrop-blur-xl p-6 rounded-2xl shadow-sm border border-white/20 dark:border-white/5">
                    <div>
                        <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-br from-primary-700 to-brand-800 dark:from-primary-400 dark:to-brand-300">
                            Doctor Portal Dashboard
                        </h1>
                        <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">Manage your daily schedule and patient communications</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center transition-all duration-300 hover:shadow-primary-500/10 hover:-translate-y-1 group relative overflow-hidden">
                        <div className="absolute -right-4 -top-4 w-32 h-32 bg-primary-500/10 dark:bg-primary-500/5 rounded-full blur-2xl group-hover:bg-primary-500/20 transition-all duration-500"></div>
                        <div className="p-4 bg-gradient-to-br from-primary-100 to-brand-100 dark:from-primary-900/60 dark:to-brand-900/60 text-primary-600 dark:text-primary-400 rounded-2xl mr-5 group-hover:scale-110 transition-transform duration-500 shadow-inner relative z-10">
                            <Users className="w-8 h-8" />
                        </div>
                        <div className="relative z-10">
                            <p className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Patients Waiting</p>
                            <p className="text-4xl font-black text-slate-900 dark:text-white mt-1 leading-none">{pendingCount}</p>
                        </div>
                    </div>
                    <div className="md:col-span-2 bg-gradient-to-br from-primary-600 to-brand-700 dark:from-primary-800 dark:to-brand-900 p-6 rounded-3xl shadow-xl border border-primary-500 dark:border-primary-700 flex items-center relative overflow-hidden transition-all duration-300 hover:shadow-primary-600/30 hover:-translate-y-1 group">
                        {/* Decorative Background Elements */}
                        <div className="absolute right-0 top-0 bottom-0 bg-white/10 dark:bg-white/5 w-1/3 z-0 skew-x-12 transform origin-bottom-right group-hover:w-1/2 transition-all duration-700 ease-out"></div>
                        <div className="absolute -left-4 -bottom-4 bg-white/10 w-32 h-32 rounded-full filter blur-2xl group-hover:scale-150 transition-transform duration-700"></div>

                        <div className="p-4 bg-white/10 dark:bg-black/20 text-white rounded-2xl mr-6 z-10 shadow-inner backdrop-blur-md relative border border-white/20">
                            <div className="absolute inset-0 bg-primary-400 rounded-2xl animate-ping opacity-20"></div>
                            <Mic className="w-8 h-8 relative z-10" />
                        </div>
                        <div className="z-10 relative text-white flex-1">
                            <p className="text-xs font-bold uppercase tracking-widest text-primary-100 dark:text-primary-200 opacity-90 mb-1">Live Queue • Being Called</p>
                            <div className="flex items-baseline gap-3">
                                <span className="text-5xl font-black drop-shadow-md leading-none">{currentToken !== '--' ? `#${currentToken}` : '--'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {activeTab === 'appointments' && (
                    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-xl border border-white/40 dark:border-white/5 overflow-hidden transition-all duration-300">
                        <div className="px-8 py-6 border-b border-gray-100 dark:border-gray-700/50 bg-gray-50/50 dark:bg-gray-900/50 flex justify-between items-center group">
                            <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-3">
                                Today's Agenda
                                <span className="bg-pink-100 text-pink-700 dark:bg-pink-900/50 dark:text-pink-300 py-1 px-3 rounded-full text-xs font-bold">{todaysAppointments.length} Total</span>
                            </h2>
                        </div>
                        <div className="divide-y divide-gray-100/50 dark:divide-gray-800">
                            {todaysAppointments.length === 0 ? (
                                <div className="py-20 px-6 flex flex-col items-center justify-center">
                                    <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4 border border-dashed border-gray-200 dark:border-gray-600">
                                        <CheckCircle className="w-8 h-8 text-gray-300 dark:text-gray-500" />
                                    </div>
                                    <p className="text-center text-gray-500 dark:text-gray-400 text-lg font-medium">All caught up!</p>
                                    <p className="text-center text-gray-400 dark:text-gray-500 text-sm mt-1">No pending appointments for today.</p>
                                </div>
                            ) : (
                                todaysAppointments.map(app => (
                                    <div key={app._id} className={`p-6 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 transition-all duration-300 hover:bg-gray-50/80 dark:hover:bg-gray-700/30 ${app.status === 'calling' ? 'bg-pink-50/30 dark:bg-pink-900/10' : ''}`}>

                                        <div className="flex items-center gap-5">
                                            <div className={`h-16 w-16 rounded-2xl flex items-center justify-center font-black text-2xl border-2 transition-all duration-500 hover:scale-[1.05] hover:rotate-3 shadow-sm
                          ${app.status === 'calling' ? 'bg-gradient-to-br from-pink-500 to-rose-600 text-white border-transparent shadow-pink-200 dark:shadow-pink-900/30 ring-4 ring-pink-500/20' :
                                                    'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-gray-600 dark:text-gray-300'}`}>
                                                {app.tokenNumber}
                                            </div>
                                            <div>
                                                <h3 className="font-extrabold text-lg text-gray-900 dark:text-white tracking-tight leading-none mb-1.5">{app.patient.name}</h3>
                                                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1.5"><User className="w-3.5 h-3.5" />{app.patient.email}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center space-x-3 w-full sm:w-auto">
                                            {app.status === 'pending' && (
                                                <button
                                                    onClick={() => updateStatus(app._id, 'calling')}
                                                    className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-pink-600 to-rose-600 text-white text-sm font-bold rounded-xl hover:from-pink-700 hover:to-rose-700 transition-all duration-300 shadow-md hover:shadow-pink-500/30 transform hover:-translate-y-0.5 flex items-center justify-center"
                                                >
                                                    <Mic className="w-4 h-4 mr-2" /> Call patient
                                                </button>
                                            )}
                                            {app.status === 'calling' && (
                                                <button
                                                    onClick={() => updateStatus(app._id, 'completed')}
                                                    className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-bold rounded-xl hover:from-emerald-600 hover:to-teal-700 transition-all duration-300 shadow-md hover:shadow-emerald-500/30 transform hover:-translate-y-0.5 flex items-center justify-center ring-4 ring-emerald-500/20"
                                                >
                                                    <CheckCircle className="w-4 h-4 mr-2" /> Mark Completed
                                                </button>
                                            )}
                                            {(app.status === 'completed' || app.status === 'cancelled') && (
                                                <span className={`w-full sm:w-auto justify-center px-4 py-2.5 ${app.status === 'completed' ? 'bg-gradient-to-r from-emerald-100 to-teal-50 text-emerald-800 dark:from-emerald-900/30 dark:to-teal-900/10 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/50' : 'bg-gradient-to-r from-red-100 to-rose-50 text-red-800 dark:from-red-900/30 dark:to-rose-900/10 dark:text-red-300 border-red-200 dark:border-red-800/50'} text-xs font-black uppercase tracking-widest rounded-xl shadow-sm border flex items-center`}>
                                                    <CheckCircle className={`w-4 h-4 mr-2 ${app.status === 'cancelled' && 'text-red-500 dark:text-red-400'}`} /> {app.status}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'profile' && profile && (
                    <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm max-w-4xl mx-auto border border-slate-200 dark:border-slate-700 relative overflow-hidden group animate-slide-up">
                        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary-500 via-brand-500 to-primary-500 animate-gradient-bg"></div>
                        <div className="flex flex-col md:flex-row items-center border-b border-slate-100 dark:border-slate-700 pb-8 mb-8 gap-6">
                            <div className="relative">
                                {user?.photoUrl ? (
                                    <img
                                        src={`http://localhost:5001${user.photoUrl}`}
                                        alt="Profile"
                                        className="w-32 h-32 rounded-full object-cover border-4 border-primary-100 dark:border-slate-700 shadow-md"
                                    />
                                ) : (
                                    <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary-100 to-brand-100 dark:from-slate-800 dark:to-slate-700 flex items-center justify-center border-4 border-slate-50 dark:border-slate-700 shadow-md">
                                        <User className="w-16 h-16 text-primary-400 dark:text-primary-300" />
                                    </div>
                                )}
                                <label className="absolute bottom-0 right-0 bg-primary-600 hover:bg-primary-700 text-white p-3 rounded-full cursor-pointer shadow-lg transition-transform hover:scale-110">
                                    <Camera className="w-5 h-5" />
                                    <input type="file" onChange={uploadFileHandler} className="hidden" accept="image/*" disabled={uploadingImage} />
                                </label>
                            </div>
                            <div>
                                <h2 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center">
                                    Professional Profile
                                </h2>
                                <p className="text-slate-500 mt-2">{uploadingImage ? 'Uploading new photo...' : 'Manage your department and basic information'}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12">
                            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50">
                                <p className="text-sm font-bold uppercase tracking-wider text-primary-500 dark:text-primary-400 mb-1">Name</p>
                                <p className="text-xl text-slate-900 dark:text-white font-extrabold">{profile.user.name}</p>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50">
                                <p className="text-sm font-bold uppercase tracking-wider text-primary-500 dark:text-primary-400 mb-1">Email address</p>
                                <p className="text-lg text-slate-900 dark:text-white font-medium">{profile.user.email}</p>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50">
                                <p className="text-sm font-bold uppercase tracking-wider text-primary-500 dark:text-primary-400 mb-1">Department</p>
                                <p className="text-lg text-slate-900 dark:text-white font-medium">{profile.department ? profile.department.name : 'N/A'}</p>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50">
                                <p className="text-sm font-bold uppercase tracking-wider text-primary-500 dark:text-primary-400 mb-1">Specialization</p>
                                <p className="text-lg text-slate-900 dark:text-white font-medium">{profile.specialization}</p>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50">
                                <p className="text-sm font-bold uppercase tracking-wider text-primary-500 dark:text-primary-400 mb-1">Experience</p>
                                <p className="text-lg text-slate-900 dark:text-white font-medium">{profile.experience} Years</p>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50">
                                <p className="text-sm font-bold uppercase tracking-wider text-primary-500 dark:text-primary-400 mb-1">Qualification</p>
                                <p className="text-lg text-slate-900 dark:text-white font-medium">{profile.qualification || 'N/A'}</p>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50">
                                <p className="text-sm font-bold uppercase tracking-wider text-primary-500 dark:text-primary-400 mb-1">College/University</p>
                                <p className="text-lg text-slate-900 dark:text-white font-medium">{profile.college || 'N/A'}</p>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'chat' && (
                    <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm h-[500px] max-w-4xl mx-auto flex overflow-hidden border border-slate-200 dark:border-slate-700 animate-slide-up relative z-10">
                        {/* Contacts List */}
                        <div className="w-1/3 border-r border-slate-200 dark:border-slate-700 flex flex-col">
                            <div className="p-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                                <h3 className="font-semibold text-lg dark:text-white">Patients</h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Select a patient to message</p>
                            </div>
                            <div className="overflow-y-auto flex-1 p-2 space-y-2 custom-scrollbar">
                                {uniquePatients.length === 0 ? (
                                    <p className="text-center text-slate-500 dark:text-slate-400 mt-4 text-sm">No patients found from appointments.</p>
                                ) : (
                                    uniquePatients.map(p => (
                                        <div
                                            key={p._id}
                                            onClick={() => setActiveChatUser(p)}
                                            className={`p-3 rounded-lg cursor-pointer transition flex items-center gap-3 ${activeChatUser?._id === p._id ? 'bg-primary-50 dark:bg-primary-900/30 border-primary-200 dark:border-primary-700/50' : 'hover:bg-slate-50 dark:hover:bg-slate-700/50 border-transparent'} border`}
                                        >
                                            {p.photoUrl ? (
                                                <img src={`http://localhost:5001${p.photoUrl}`} alt="Patient" className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-600" />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center text-primary-600 font-bold border border-primary-200 dark:border-primary-800">
                                                    {p.name.charAt(0)}
                                                </div>
                                            )}
                                            <div>
                                                <div className="font-medium dark:text-white leading-tight">{p.name}</div>
                                                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{p.email}</div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Chat Area */}
                        <div className="w-2/3 flex flex-col bg-slate-50 dark:bg-slate-900 relative">
                            {/* Empty State Background Pattern */}
                            <div className="absolute inset-0 opacity-[0.03] dark:opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#4f46e5 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

                            {activeChatUser ? (
                                <>
                                    <div className="p-4 bg-white/95 dark:bg-slate-800/95 backdrop-blur-md shadow-sm z-10 border-b border-slate-200 dark:border-slate-700 flex items-center gap-3 relative">
                                        {activeChatUser.photoUrl ? (
                                            <img src={`http://localhost:5001${activeChatUser.photoUrl}`} alt="Patient" className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-600" />
                                        ) : (
                                            <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center text-primary-600 font-bold border border-primary-200 dark:border-primary-800">
                                                {activeChatUser.name.charAt(0)}
                                            </div>
                                        )}
                                        <div>
                                            <h3 className="font-semibold text-lg dark:text-white leading-tight">{activeChatUser.name}</h3>
                                            <div className="flex items-center gap-1.5 mt-0.5">
                                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Patient</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                                        {messages.map((msg, idx) => {
                                            const isMe = msg.sender._id === user._id;
                                            return (
                                                <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'} chat-bubble-enter`} style={{ animationDelay: `${idx * 0.02}s` }}>
                                                    <div className={`max-w-[70%] rounded-2xl px-5 py-3 ${isMe ? 'bg-gradient-to-r from-primary-600 to-brand-600 text-white rounded-br-none shadow-md' : 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-bl-none shadow-sm border border-slate-100 dark:border-slate-600'}`}>
                                                        <p className="leading-relaxed">{msg.text}</p>
                                                        <p className={`text-[10px] mt-1.5 text-right font-medium uppercase tracking-wider ${isMe ? 'text-primary-100' : 'text-slate-400'}`}>
                                                            {format(new Date(msg.createdAt || Date.now()), 'HH:mm')}
                                                        </p>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        <div ref={chatEndRef} />
                                    </div>
                                    <form onSubmit={handleSendMessage} className="p-4 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex gap-2">
                                        <input
                                            type="text"
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                            placeholder="Type a message..."
                                            className="flex-1 border border-slate-300 dark:border-slate-600 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-slate-50 dark:bg-slate-700 dark:text-white"
                                        />
                                        <button
                                            type="submit"
                                            disabled={!newMessage.trim()}
                                            className="bg-primary-600 hover:bg-primary-700 text-white rounded-full p-2 h-10 w-10 flex items-center justify-center disabled:opacity-50 transition"
                                        >
                                            <Send className="w-5 h-5 -ml-1 mt-1" />
                                        </button>
                                    </form>
                                </>
                            ) : (
                                <div className="flex-1 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400">
                                    <MessageSquare className="w-16 h-16 mb-4 opacity-50" />
                                    <p>Select a patient from the list to start messaging.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'media' && profile && (
                    <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700 animate-slide-up relative z-10">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
                            <div>
                                <h2 className="text-2xl font-black mb-1 dark:text-white tracking-tight flex items-center">
                                    <div className="w-10 h-10 bg-gradient-to-br from-primary-100 to-brand-100 dark:from-primary-900/40 dark:to-brand-900/40 rounded-xl flex items-center justify-center mr-4 shadow-inner">
                                        <ImageIcon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                                    </div>
                                    {profile.department ? `${profile.department.name} Media` : 'Department Media'}
                                </h2>
                                <p className="text-sm text-slate-500 dark:text-slate-400 ml-14">View media uploaded explicitly for your department.</p>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
                            {profile.department ? (
                                <DepartmentGallery departmentId={profile.department._id} isAdmin={false} />
                            ) : (
                                <p className="text-center text-slate-500 dark:text-slate-400 py-10">You are not assigned to a department yet.</p>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DoctorDashboard;
