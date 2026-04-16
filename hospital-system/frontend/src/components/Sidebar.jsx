import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, ChevronLeft, ChevronRight, User } from 'lucide-react';

const Sidebar = ({ tabs, activeTab, setActiveTab }) => {
    const { user, logout } = useAuth();
    const [collapsed, setCollapsed] = useState(false);

    // Auto-collapse on small screens
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 1024) {
                setCollapsed(true);
            } else {
                setCollapsed(false);
            }
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const toggleSidebar = () => setCollapsed(!collapsed);

    return (
        <aside
            className={`transition-all duration-300 ease-in-out relative z-40 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 shadow-xl flex flex-col min-h-[calc(100vh-4rem)] ${collapsed ? 'w-20' : 'w-64'
                }`}
        >
            <div className={`p-4 flex items-center ${collapsed ? 'justify-center' : 'justify-between'} border-b border-slate-100 dark:border-slate-800`}>
                {!collapsed && (
                    <span className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-sm">
                        Menu
                    </span>
                )}
                <button
                    onClick={toggleSidebar}
                    className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-brand-900/30 text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400 transition-colors"
                >
                    {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-2 custom-scrollbar">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;

                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            title={collapsed ? tab.label : ''}
                            className={`w-full flex items-center rounded-xl transition-all duration-200 group relative
                                ${collapsed ? 'justify-center p-3' : 'justify-start px-4 py-3'}
                                ${isActive
                                    ? 'bg-gradient-to-r from-primary-500 to-brand-500 dark:from-primary-600 dark:to-brand-600 text-white shadow-md shadow-primary-500/20'
                                    : 'text-slate-600 dark:text-slate-300 hover:bg-primary-50 dark:hover:bg-slate-800 hover:text-primary-600 dark:hover:text-primary-400'
                                }
                            `}
                        >
                            <Icon className={`
                                ${collapsed ? 'w-6 h-6' : 'w-5 h-5 mr-3'} 
                                ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-primary-500 dark:group-hover:text-primary-400'}
                                transition-colors
                            `} />

                            {!collapsed && (
                                <span className={`font-semibold text-sm ${isActive ? 'text-white' : ''}`}>
                                    {tab.label}
                                </span>
                            )}

                            {/* Tooltip for collapsed mode */}
                            {collapsed && (
                                <div className="absolute left-full ml-2 px-2 py-1 bg-slate-900 dark:bg-black text-white text-xs rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50">
                                    {tab.label}
                                </div>
                            )}
                        </button>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 pb-8">
                <div className={`flex ${collapsed ? 'items-center justify-center' : 'flex-col items-center justify-center text-center'} mb-4`}>
                    <div className="relative">
                        {user?.photoUrl ? (
                            <img src={`http://localhost:5001${user.photoUrl}`} alt="Profile" className="w-12 h-12 rounded-full object-cover border-2 border-primary-200 dark:border-primary-800 shadow-sm" />
                        ) : (
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-100 to-brand-100 dark:from-slate-800 dark:to-slate-700 flex items-center justify-center border-2 border-white dark:border-slate-800 shadow-sm">
                                <User className="w-6 h-6 text-primary-600 dark:text-slate-300" />
                            </div>
                        )}
                        <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white dark:border-slate-800 rounded-full"></span>
                    </div>

                    {!collapsed && (
                        <div className="mt-3 overflow-hidden">
                            <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                                {user?.name || 'User'}
                            </p>
                            <p className="text-xs font-medium text-primary-600 dark:text-primary-400 truncate capitalize mt-0.5">
                                {user?.role || 'Patient'}
                            </p>
                        </div>
                    )}
                </div>

                {!collapsed ? (
                    <button
                        onClick={logout}
                        className="w-full flex items-center justify-center px-4 py-2 mt-2 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-sm font-semibold group"
                    >
                        <LogOut className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                        Logout
                    </button>
                ) : (
                    <button
                        onClick={logout}
                        title="Logout"
                        className="w-full flex justify-center p-2 mt-4 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors group"
                    >
                        <LogOut className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
                    </button>
                )}
            </div>
        </aside>
    );
};

export default Sidebar;
