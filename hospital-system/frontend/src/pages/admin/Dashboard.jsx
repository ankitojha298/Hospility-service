import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Users, Building, Plus, Trash2, Calendar, ImageIcon, LayoutDashboard, LineChart, MessageSquare, Settings, UserSquare, Activity } from 'lucide-react';
import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import MediaUpload from '../../components/MediaUpload';
import DepartmentGallery from '../../components/DepartmentGallery';

import Sidebar from '../../components/Sidebar';

const AdminDashboard = () => {
    const [departments, setDepartments] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [patients, setPatients] = useState([]);
    const [aiLogs, setAiLogs] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [activeTab, setActiveTab] = useState('overview'); // Default to overview
    const [selectedMediaDept, setSelectedMediaDept] = useState(''); // Manage the selected department for gallery view
    const [galleryRefresh, setGalleryRefresh] = useState(0);
    const [isLoadingData, setIsLoadingData] = useState(false);

    // Filters for Appointments
    const [filterDate, setFilterDate] = useState('');
    const [filterDept, setFilterDept] = useState('');
    const [filterDoctor, setFilterDoctor] = useState('');

    // Forms state
    const [deptForm, setDeptForm] = useState({ name: '', description: '' });
    const [doctorForm, setDoctorForm] = useState({
        name: '', email: '', password: '', department: '', specialization: '', experience: '', qualification: '', college: '', availableDays: []
    });

    // Define tabs for the Sidebar
    const adminTabs = [
        { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'doctors', label: 'Doctors Management', icon: Users },
        { id: 'departments', label: 'Departments', icon: Building },
        { id: 'appointments', label: 'Appointments', icon: Calendar },
        { id: 'patients', label: 'Patients', icon: UserSquare },
        { id: 'analytics', label: 'Hospital Analytics', icon: LineChart },
        { id: 'ai-logs', label: 'AI Chatbot Logs', icon: MessageSquare },
        { id: 'settings', label: 'Settings', icon: Settings }
    ];

    useEffect(() => {
        if (activeTab === 'overview' || activeTab === 'analytics') {
            fetchAnalytics();
        } else if (activeTab === 'patients') {
            fetchPatients();
        } else if (activeTab === 'ai-logs') {
            fetchAiLogs();
        } else if (activeTab === 'doctors') {
            fetchDoctors();
        } else if (activeTab === 'departments') {
            fetchDepartments();
        } else if (activeTab === 'appointments') {
            fetchAppointments();
        }
    }, [activeTab]);

    const fetchAppointments = async () => {
        setIsLoadingData(true);
        try {
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            const { data } = await axios.get('/api/appointments', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAppointments(data);
        } catch (error) {
            toast.error('Failed to load appointments');
        } finally {
            setIsLoadingData(false);
        }
    };

    const fetchAnalytics = async () => {
        setIsLoadingData(true);
        try {
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            const { data } = await axios.get('/api/admin/analytics', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAnalytics(data);
        } catch (error) {
            toast.error('Failed to load analytics');
        } finally {
            setIsLoadingData(false);
        }
    };

    const fetchPatients = async () => {
        setIsLoadingData(true);
        try {
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            const { data } = await axios.get('/api/admin/patients', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPatients(data);
        } catch (error) {
            toast.error('Failed to load patients');
        } finally {
            setIsLoadingData(false);
        }
    };

    const fetchAiLogs = async () => {
        setIsLoadingData(true);
        try {
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            const { data } = await axios.get('/api/admin/ai-logs', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAiLogs(data);
        } catch (error) {
            toast.error('Failed to load AI logs');
        } finally {
            setIsLoadingData(false);
        }
    };

    const fetchDepartments = async () => {
        try {
            const { data } = await axios.get('/api/departments');
            setDepartments(data);
        } catch (error) {
            toast.error('Failed to load departments');
        }
    };

    const fetchDoctors = async () => {
        try {
            const { data } = await axios.get('/api/doctors');
            setDoctors(data);
        } catch (error) {
            toast.error('Failed to load doctors');
        }
    };

    const handleAddDepartment = async (e) => {
        e.preventDefault();
        try {
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            await axios.post('/api/departments', deptForm, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Department added');
            setDeptForm({ name: '', description: '' });
            fetchDepartments();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add department');
        }
    };

    const handleAddDoctor = async (e) => {
        e.preventDefault();
        try {
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            await axios.post('/api/doctors', doctorForm, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Doctor added');
            setDoctorForm({ name: '', email: '', password: '', department: '', specialization: '', experience: '', qualification: '', college: '' });
            fetchDoctors();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add doctor');
        }
    };

    const handleDeleteDoctor = async (id) => {
        if (!window.confirm('Are you sure you want to remove this doctor?')) return;
        try {
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            await axios.delete(`/api/doctors/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Doctor removed');
            fetchDoctors();
        } catch (error) {
            toast.error('Failed to remove doctor');
        }
    };

    const handleDeleteDept = async (id) => {
        if (!window.confirm('Are you sure you want to remove this department?')) return;
        try {
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            await axios.delete(`/api/departments/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Department removed');
            fetchDepartments();
        } catch (error) {
            toast.error('Failed to remove department');
        }
    };

    return (
        <div className="flex min-h-[calc(100vh-5rem)] bg-slate-50 dark:bg-slate-900 overflow-hidden">
            <Sidebar tabs={adminTabs} activeTab={activeTab} setActiveTab={setActiveTab} />

            <div className="flex-1 p-8 overflow-y-auto space-y-6 custom-scrollbar">
                <div className="flex items-center justify-between mb-2">
                    <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-brand-600 dark:from-primary-400 dark:to-brand-400">Admin Dashboard</h1>
                </div>

                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <div className="space-y-8 animate-fade-in-up">
                        {isLoadingData ? (
                            <div className="flex justify-center items-center h-64">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                            </div>
                        ) : analytics ? (
                            <>
                                {/* Stat Cards */}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="text-slate-500 dark:text-slate-400 font-medium">Total Doctors</h3>
                                            <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-lg"><Users className="w-5 h-5 text-blue-600 dark:text-blue-400" /></div>
                                        </div>
                                        <p className="text-3xl font-bold text-slate-900 dark:text-white">{analytics.stats.totalDoctors}</p>
                                    </div>
                                    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="text-slate-500 dark:text-slate-400 font-medium">Total Patients</h3>
                                            <div className="p-2 bg-emerald-100 dark:bg-emerald-900/50 rounded-lg"><UserSquare className="w-5 h-5 text-emerald-600 dark:text-emerald-400" /></div>
                                        </div>
                                        <p className="text-3xl font-bold text-slate-900 dark:text-white">{analytics.stats.totalPatients}</p>
                                    </div>
                                    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="text-slate-500 dark:text-slate-400 font-medium">Appointments Today</h3>
                                            <div className="p-2 bg-primary-100 dark:bg-primary-900/50 rounded-lg"><Calendar className="w-5 h-5 text-primary-600 dark:text-primary-400" /></div>
                                        </div>
                                        <p className="text-3xl font-bold text-slate-900 dark:text-white">{analytics.stats.totalAppointmentsToday}</p>
                                    </div>
                                    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="text-slate-500 dark:text-slate-400 font-medium">Pending Approvals</h3>
                                            <div className="p-2 bg-amber-100 dark:bg-amber-900/50 rounded-lg"><Activity className="w-5 h-5 text-amber-600 dark:text-amber-400" /></div>
                                        </div>
                                        <p className="text-3xl font-bold text-slate-900 dark:text-white">{analytics.stats.pendingAppointments}</p>
                                    </div>
                                </div>

                                {/* Charts */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Patient Visits (Last 7 Days)</h3>
                                        <div className="h-72">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <RechartsLineChart data={analytics.charts.dailyVisits}>
                                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                                                    <RechartsTooltip
                                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                                    />
                                                    <Line type="monotone" dataKey="visits" stroke="#0ea5e9" strokeWidth={3} dot={{ r: 4, fill: '#0ea5e9' }} activeDot={{ r: 6 }} />
                                                </RechartsLineChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Department Workload</h3>
                                        <div className="h-72">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={analytics.charts.workloadData}>
                                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                                                    <RechartsTooltip
                                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                                        cursor={{ fill: '#f1f5f9' }}
                                                    />
                                                    <Bar dataKey="appointments" fill="#10b981" radius={[4, 4, 0, 0]} />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="text-center py-8 text-slate-500">Failed to load analytics data.</div>
                        )}
                    </div>
                )}

                {/* Doctors Tab */}
                {activeTab === 'doctors' && (
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                        {/* Add Doctor Form */}
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 col-span-1 h-fit">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center group">
                                <div className="p-2 bg-primary-100 dark:bg-primary-900/50 rounded-lg mr-3 group-hover:scale-110 transition-transform">
                                    <Plus className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                                </div>
                                Add Doctor
                            </h2>
                            <form onSubmit={handleAddDoctor} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Name</label>
                                    <input type="text" required className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border transition-colors"
                                        value={doctorForm.name} onChange={e => setDoctorForm({ ...doctorForm, name: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
                                    <input type="email" required className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border transition-colors"
                                        value={doctorForm.email} onChange={e => setDoctorForm({ ...doctorForm, email: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
                                    <input type="password" required className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border transition-colors"
                                        value={doctorForm.password} onChange={e => setDoctorForm({ ...doctorForm, password: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Department</label>
                                    <select required className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border transition-colors"
                                        value={doctorForm.department} onChange={e => setDoctorForm({ ...doctorForm, department: e.target.value })}>
                                        <option value="">Select Department</option>
                                        {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Specialization</label>
                                    <input type="text" required className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border transition-colors"
                                        value={doctorForm.specialization} onChange={e => setDoctorForm({ ...doctorForm, specialization: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Experience (Years)</label>
                                    <input type="number" required min="0" className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border transition-colors"
                                        value={doctorForm.experience} onChange={e => setDoctorForm({ ...doctorForm, experience: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Qualification</label>
                                    <input type="text" className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border transition-colors"
                                        value={doctorForm.qualification} onChange={e => setDoctorForm({ ...doctorForm, qualification: e.target.value })} placeholder="e.g. MBBS, MD" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">College/University Name</label>
                                    <input type="text" className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border transition-colors"
                                        value={doctorForm.college} onChange={e => setDoctorForm({ ...doctorForm, college: e.target.value })} placeholder="e.g. AIIMS" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Available Days</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                                            <label key={day} className="flex items-center space-x-2 text-sm text-slate-700 dark:text-slate-300">
                                                <input
                                                    type="checkbox"
                                                    className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                                                    checked={doctorForm.availableDays?.includes(day) || false}
                                                    onChange={(e) => {
                                                        const currentDays = doctorForm.availableDays || [];
                                                        if (e.target.checked) {
                                                            setDoctorForm({ ...doctorForm, availableDays: [...currentDays, day] });
                                                        } else {
                                                            setDoctorForm({ ...doctorForm, availableDays: currentDays.filter(d => d !== day) });
                                                        }
                                                    }}
                                                />
                                                <span>{day.substring(0, 3)}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                                <button type="submit" className="w-full bg-gradient-to-r from-primary-600 to-brand-600 text-white py-2.5 rounded-lg hover:from-primary-700 hover:to-brand-700 transition-all font-semibold shadow-md transform hover:-translate-y-0.5 mt-4">
                                    Add Doctor
                                </button>
                            </form>
                        </div>

                        {/* Doctors List */}
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 col-span-1 xl:col-span-2 overflow-hidden flex flex-col">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 shrink-0">Doctor Roster</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto custom-scrollbar pr-2 pb-4">
                                {doctors.length === 0 ? (
                                    <div className="col-span-1 md:col-span-2 text-center py-8 text-slate-500 dark:text-slate-400">
                                        No doctors added yet.
                                    </div>
                                ) : (
                                    doctors.map(doctor => (
                                        <div key={doctor._id} className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 hover:shadow-md hover:border-primary-300 dark:hover:border-primary-700 transition-all group flex flex-col">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="flex items-center space-x-4">
                                                    <div className="relative">
                                                        {doctor.user?.photoUrl ? (
                                                            <img src={`http://localhost:5001${doctor.user.photoUrl}`} alt={doctor.user.name} className="w-14 h-14 rounded-full object-cover border-2 border-white dark:border-slate-800 shadow-sm" />
                                                        ) : (
                                                            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary-100 to-brand-100 dark:from-slate-700 dark:to-slate-600 flex items-center justify-center text-primary-700 dark:text-primary-300 font-bold text-xl border-2 border-white dark:border-slate-800 shadow-sm">
                                                                {doctor.user?.name?.charAt(0) || 'D'}
                                                            </div>
                                                        )}
                                                        <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white dark:border-slate-800 rounded-full"></span>
                                                    </div>
                                                    <div>
                                                        <h3 className="font-bold text-slate-900 dark:text-white text-lg leading-tight">Dr. {doctor.user?.name}</h3>
                                                        <p className="text-sm text-primary-600 dark:text-primary-400 font-medium">{doctor.specialization}</p>
                                                    </div>
                                                </div>
                                                <button onClick={() => handleDeleteDoctor(doctor._id)} className="text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-lg transition-colors focus:outline-none opacity-0 group-hover:opacity-100">
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </div>

                                            <div className="space-y-2 mb-4 flex-1">
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-slate-500 dark:text-slate-400">Department:</span>
                                                    <span className="font-medium text-slate-900 dark:text-slate-200">{doctor.department ? doctor.department.name : 'Unassigned'}</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-slate-500 dark:text-slate-400">Experience:</span>
                                                    <span className="font-medium text-slate-900 dark:text-slate-200">{doctor.experience} Years</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-slate-500 dark:text-slate-400">Qualification:</span>
                                                    <span className="font-medium text-slate-900 dark:text-slate-200">{doctor.qualification || 'N/A'}</span>
                                                </div>
                                            </div>

                                            <div className="pt-3 border-t border-slate-200 dark:border-slate-700 mt-auto">
                                                <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Available Days</p>
                                                <div className="flex flex-wrap gap-1">
                                                    {doctor.availableDays && doctor.availableDays.length > 0 ? (
                                                        doctor.availableDays.map(day => (
                                                            <span key={day} className="px-2 py-0.5 bg-brand-100 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300 text-xs rounded-md font-medium">
                                                                {day.substring(0, 3)}
                                                            </span>
                                                        ))
                                                    ) : (
                                                        <span className="text-xs text-slate-400 italic">Not set</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                )}
                {/* Departments Tab */}
                {activeTab === 'departments' && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Add Department Form */}
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 col-span-1 h-fit">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center group">
                                <div className="p-2 bg-brand-100 dark:bg-brand-900/50 rounded-lg mr-3 group-hover:scale-110 transition-transform">
                                    <Building className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                                </div>
                                Add Department
                            </h2>
                            <form onSubmit={handleAddDepartment} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Name</label>
                                    <input type="text" required className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm focus:border-brand-500 focus:ring-brand-500 py-2.5 px-3 border transition-colors"
                                        value={deptForm.name} onChange={e => setDeptForm({ ...deptForm, name: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
                                    <textarea required rows="4" className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm focus:border-brand-500 focus:ring-brand-500 py-2.5 px-3 border resize-none transition-colors"
                                        value={deptForm.description} onChange={e => setDeptForm({ ...deptForm, description: e.target.value })}></textarea>
                                </div>
                                <button type="submit" className="w-full bg-gradient-to-r from-brand-600 to-primary-600 text-white py-2.5 rounded-lg hover:from-brand-700 hover:to-primary-700 transition-all font-semibold shadow-md transform hover:-translate-y-0.5 mt-2">
                                    Add Department
                                </button>
                            </form>
                        </div>

                        {/* Departments List */}
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 col-span-1 md:col-span-2">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Active Departments</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                {departments.map(dept => {
                                    const doctorCount = doctors.filter(d => d.department?._id === dept._id).length;
                                    return (
                                        <div key={dept._id} className="border border-slate-200 dark:border-slate-700 rounded-2xl p-5 flex flex-col justify-between hover:shadow-lg hover:border-brand-300 dark:hover:border-brand-500/50 transition-all duration-300 bg-white dark:bg-slate-800 group transform hover:-translate-y-1 overflow-hidden relative">
                                            {/* Decorative Background */}
                                            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-brand-100 to-transparent dark:from-brand-900/20 rounded-bl-full -mr-4 -mt-4 z-0 transition-transform group-hover:scale-110"></div>

                                            <div className="relative z-10">
                                                <div className="flex justify-between items-start mb-3">
                                                    <div className="p-3 bg-brand-50 dark:bg-brand-900/30 rounded-xl text-brand-600 dark:text-brand-400">
                                                        <Building className="w-6 h-6" />
                                                    </div>
                                                    <button onClick={() => handleDeleteDept(dept._id)} className="text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-lg transition-colors focus:outline-none opacity-0 group-hover:opacity-100">
                                                        <Trash2 className="w-5 h-5" />
                                                    </button>
                                                </div>
                                                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{dept.name}</h3>
                                                <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-4">{dept.description}</p>
                                            </div>

                                            <div className="relative z-10 pt-4 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-sm">
                                                <span className="text-slate-500 dark:text-slate-400 font-medium">Associated Doctors</span>
                                                <span className="font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-700 px-2.5 py-1 rounded-full">{doctorCount}</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )
                }
                {/* Appointments Tab */}
                {
                    activeTab === 'appointments' && (
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-x-auto">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Global Appointments</h2>

                            {/* Filters */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Filter by Date</label>
                                    <input
                                        type="date"
                                        className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border transition-colors"
                                        value={filterDate}
                                        onChange={(e) => setFilterDate(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Filter by Department</label>
                                    <select
                                        className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border transition-colors"
                                        value={filterDept}
                                        onChange={(e) => setFilterDept(e.target.value)}
                                    >
                                        <option value="">All Departments</option>
                                        {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Filter by Doctor</label>
                                    <select
                                        className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border transition-colors"
                                        value={filterDoctor}
                                        onChange={(e) => setFilterDoctor(e.target.value)}
                                    >
                                        <option value="">All Doctors</option>
                                        {doctors.filter(doc => (filterDept ? doc.department?._id === filterDept : true)).map(d => (
                                            <option key={d._id} value={d._id}>Dr. {d.user?.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {appointments.length === 0 ? (
                                <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                                    No appointments found.
                                </div>
                            ) : (
                                (() => {
                                    const filteredAppointments = appointments.filter(app => {
                                        const matchDate = filterDate ? new Date(app.date).toISOString().split('T')[0] === filterDate : true;
                                        const matchDept = filterDept ? app.department?._id === filterDept : true;
                                        const matchDoctor = filterDoctor ? app.doctor?._id === filterDoctor : true;
                                        return matchDate && matchDept && matchDoctor;
                                    });

                                    return filteredAppointments.length === 0 ? (
                                        <div className="text-center py-8 text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
                                            No appointments match the given filters.
                                        </div>
                                    ) : (
                                        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                                            <thead className="bg-slate-50 dark:bg-slate-800/50">
                                                <tr>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Patient</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Doctor</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Department</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Date</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Token</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                                                {filteredAppointments.map(app => (
                                                    <tr key={app._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition">
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm font-medium text-slate-900 dark:text-white">{app.patient?.name}</div>
                                                            <div className="text-sm text-slate-500 dark:text-slate-400">{app.patient?.email}</div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 dark:text-white">
                                                            Dr. {app.doctor?.user?.name}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                                                            {app.department?.name}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                                                            {new Date(app.date).toLocaleDateString()}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-primary-600 dark:text-primary-400">
                                                            {app.tokenNumber}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full capitalize shadow-sm ${app.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300 border border-green-200 dark:border-green-800' :
                                                                app.status === 'calling' ? 'bg-primary-100 text-primary-800 dark:bg-primary-900/50 dark:text-primary-300 border border-primary-200 dark:border-primary-800 animate-pulse' :
                                                                    'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800'
                                                                }`}>
                                                                {app.status}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    );
                                })()
                            )}
                        </div>
                    )
                }

                {/* Department Media Tab */}
                {
                    activeTab === 'media' && (
                        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                            {/* Upload Section */}
                            <div className="xl:col-span-1">
                                <MediaUpload onUploadSuccess={() => setGalleryRefresh(prev => prev + 1)} />
                            </div>

                            {/* Gallery Section */}
                            <div className="xl:col-span-2">
                                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between">
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Manage Gallery</h3>
                                        <p className="text-sm text-slate-500">View and remove media assets</p>
                                    </div>
                                    <select
                                        className="mt-4 sm:mt-0 w-full sm:w-auto rounded-lg border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white p-2.5 border outline-none font-medium focus:ring-2 focus:ring-primary-500"
                                        value={selectedMediaDept}
                                        onChange={(e) => setSelectedMediaDept(e.target.value)}
                                    >
                                        <option value="">-- Choose a Department --</option>
                                        {departments.map(d => (
                                            <option key={d._id} value={d._id}>{d.name}</option>
                                        ))}
                                    </select>
                                </div>

                                {selectedMediaDept && (
                                    <DepartmentGallery
                                        departmentId={selectedMediaDept}
                                        isAdmin={true}
                                        refreshTrigger={galleryRefresh}
                                    />
                                )}
                            </div>
                        </div>
                    )
                }
                {/* Patients Tab */}
                {activeTab === 'patients' && (
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-x-auto animate-fade-in-up">
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center">
                            <UserSquare className="w-5 h-5 mr-3 text-primary-500" />
                            Registered Patients
                        </h2>
                        {isLoadingData ? (
                            <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>
                        ) : patients.length === 0 ? (
                            <div className="text-center py-8 text-slate-500 dark:text-slate-400">No patients found.</div>
                        ) : (
                            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                                <thead className="bg-slate-50 dark:bg-slate-800/50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Patient Details</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Joined Date</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Appointments</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                                    {patients.map(patient => (
                                        <tr key={patient._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-900/50 dark:to-teal-900/50 rounded-full flex items-center justify-center text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-200 dark:border-emerald-800">
                                                        {patient.name.charAt(0)}
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-medium text-slate-900 dark:text-white">{patient.name}</div>
                                                        <div className="text-sm text-slate-500 dark:text-slate-400">{patient.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                                                {new Date(patient.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 dark:text-white font-medium">
                                                <span className="px-3 py-1 bg-slate-100 dark:bg-slate-700 rounded-full">{patient.totalAppointments}</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}

                {/* AI Logs Tab */}
                {activeTab === 'ai-logs' && (
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden animate-fade-in-up flex flex-col h-[800px]">
                        <div className="flex justify-between items-center mb-6 shrink-0">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center">
                                <MessageSquare className="w-5 h-5 mr-3 text-brand-500" />
                                AI Chatbot Transcripts
                            </h2>
                            <span className="text-sm text-slate-500 dark:text-slate-400 block">Showing latest 100 interactions</span>
                        </div>

                        <div className="overflow-y-auto flex-1 custom-scrollbar pr-2 space-y-4">
                            {isLoadingData ? (
                                <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>
                            ) : aiLogs.length === 0 ? (
                                <div className="text-center py-12 text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">No AI chatbot logs recorded yet.</div>
                            ) : (
                                aiLogs.map(log => (
                                    <div key={log._id} className="border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/50 overflow-hidden">
                                        <div className="bg-slate-100 dark:bg-slate-800 px-4 py-3 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-sm font-bold text-slate-600 dark:text-slate-300">
                                                    {log.patient ? log.patient.name.charAt(0) : '?'}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{log.patient ? log.patient.name : 'Anonymous Guest'}</p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">{log.patient ? log.patient.email : 'No email'}</p>
                                                </div>
                                            </div>
                                            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                                                {new Date(log.createdAt).toLocaleString()}
                                            </div>
                                        </div>
                                        <div className="p-4 space-y-4">
                                            {/* User Message */}
                                            <div className="flex justify-end">
                                                <div className="max-w-[80%] bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 p-3 rounded-2xl rounded-tr-sm shadow-sm text-sm text-slate-700 dark:text-slate-200">
                                                    <span className="font-semibold block mb-1 text-xs text-slate-400 dark:text-slate-400">Query</span>
                                                    {log.message}
                                                </div>
                                            </div>
                                            {/* AI Response */}
                                            <div className="flex justify-start">
                                                <div className="max-w-[80%] bg-gradient-to-br from-brand-50 to-emerald-50 dark:from-brand-900/20 dark:to-emerald-900/20 border border-brand-100 dark:border-brand-800 p-3 rounded-2xl rounded-tl-sm shadow-sm text-sm text-emerald-900 dark:text-emerald-100">
                                                    <span className="font-semibold block mb-1 text-xs text-brand-600 dark:text-brand-400">AI Salahkar</span>
                                                    {log.response}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div >
    );
};

export default AdminDashboard;
