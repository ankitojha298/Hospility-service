import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import { Toaster } from 'react-hot-toast';
import AIChatbot from './AIChatbot';

const Layout = () => {
    return (
        <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 transition-colors duration-300 font-sans">
            <Navbar />
            <main className="flex-grow w-full relative">
                <Outlet />
            </main>
            <Footer />
            <Toaster position="top-right" />
            <AIChatbot />
        </div>
    );
};

export default Layout;
