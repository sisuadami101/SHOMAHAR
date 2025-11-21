import React, { useState } from 'react';
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import SunIcon from '../../components/icons/SunIcon';
import MoonIcon from '../../components/icons/MoonIcon';
import SearchIcon from '../../components/icons/SearchIcon';
import BellIcon from '../../components/icons/BellIcon';
import XIcon from '../../components/icons/XIcon';
import UserIcon from '../../components/icons/UserIcon';
import PackageIcon from '../../components/icons/PackageIcon';
import ChevronRightIcon from '../../components/icons/ChevronRightIcon';

const adminNavLinks = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg> },
    { to: '/admin/users', label: 'Users', icon: <UserIcon/> },
    { to: '/admin/products', label: 'Products', icon: <PackageIcon/> },
    { to: '/admin/orders', label: 'Orders', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg> },
    { to: '/admin/inventory', label: 'Inventory', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-14L4 7m8 4v10M4 7v10l8 4"></path></svg> },
    { to: '/admin/finance', label: 'Finance', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V7a2 2 0 012-2h10a2 2 0 012 2v10a2 2 0 01-2 2z"></path></svg> },
    { to: '/admin/marketing', label: 'Marketing', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-2.236 9.168-5.514C18.335 1.84 18.665 1.5 19 1.5s.665.34 1.832 5.514A4.001 4.001 0 0117 13h-1.832a4.001 4.001 0 01-1.564-3.317c0-.982.356-1.897.938-2.65A3 3 0 0013 5.882z"></path></svg> },
    { 
        label: 'Logs & Analytics', 
        icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>,
        subLinks: [
            { to: '/admin/logs/traffic', label: 'Traffic' },
            { to: '/admin/logs/user-activity', label: 'User Activity' },
            { to: '/admin/logs/admin-activity', label: 'Admin Logs' },
            { to: '/admin/logs/security', label: 'Security Alerts' },
        ]
    },
    { 
        label: 'ChatBot', 
        icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>,
        subLinks: [
            { to: '/admin/chatbot', label: 'Monitor & Reports' },
            { to: '/admin/chatbot/training', label: 'AI Training' },
        ]
    },
    { to: '/admin/cms', label: 'CMS', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg> },
    { to: '/admin/settings', label: 'Settings', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg> },
];

const NavItem: React.FC<{link: any}> = ({ link }) => {
    const location = useLocation();
    const isParentActive = link.subLinks && link.subLinks.some((sub: any) => location.pathname.startsWith(sub.to));
    const [isOpen, setIsOpen] = useState(isParentActive);

    const navLinkClass = (isActive: boolean) =>
        `flex items-center w-full px-3 py-2.5 rounded-lg transition-colors text-sm font-medium ${
            isActive
                ? 'bg-primary-600 text-white'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
        }`;

    if (link.subLinks) {
        return (
            <div>
                <button onClick={() => setIsOpen(!isOpen)} className={`${navLinkClass(!!isParentActive)} justify-between`}>
                    <div className="flex items-center">
                        <span className="mr-3">{link.icon}</span>
                        {link.label}
                    </div>
                    <ChevronRightIcon className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                </button>
                {isOpen && (
                    <div className="pl-6 mt-1 space-y-1">
                        {link.subLinks.map((subLink: any) => (
                             <NavLink key={subLink.to} to={subLink.to} className={({isActive}) => navLinkClass(isActive)} end>
                                {subLink.label}
                             </NavLink>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    return (
        <NavLink to={link.to} className={({isActive}) => navLinkClass(isActive)} end>
            <span className="mr-3">{link.icon}</span>
            {link.label}
        </NavLink>
    );
};

const AdminLayout: React.FC = () => {
    const { theme, toggleTheme } = useTheme();
    const { user } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    
    return (
        <div className={'flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200'}>
            {/* Sidebar */}
            <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-white dark:bg-gray-800 shadow-lg transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out md:relative md:translate-x-0`}>
                <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
                    <Link to="/admin" className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                      SOMAHAR
                    </Link>
                    <button onClick={() => setSidebarOpen(false)} className="md:hidden p-1">
                        <XIcon className="w-6 h-6"/>
                    </button>
                </div>
                <nav className="p-4 space-y-2 overflow-y-auto h-[calc(100vh-65px)]">
                    {adminNavLinks.map((link, index) => (
                        <NavItem key={index} link={link} />
                    ))}
                </nav>
            </aside>
            
            <div className="flex-1 flex flex-col overflow-hidden">
                 {/* Header */}
                 <header className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 shadow-md">
                     <div className="flex items-center">
                         <button onClick={() => setSidebarOpen(true)} className="md:hidden mr-4 p-1">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
                         </button>
                         <div className="relative hidden md:block">
                            <input type="text" placeholder="Search..." className="w-full pl-10 pr-4 py-2 border rounded-full bg-gray-100 dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500"/>
                            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                         </div>
                     </div>
                     <div className="flex items-center space-x-4">
                        <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                            {theme === 'light' ? <MoonIcon /> : <SunIcon />}
                        </button>
                        <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 relative">
                           <BellIcon />
                           <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>
                        </button>
                        <Link to="/" className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-sm">
                            Storefront
                        </Link>
                        <div className="flex items-center space-x-2">
                            <img src={`https://i.pravatar.cc/150?u=${user?.email}`} alt="Admin" className="w-9 h-9 rounded-full" />
                             <div className="text-sm hidden sm:block">
                                <p className="font-semibold">{user?.name}</p>
                                <p className="text-xs text-gray-500">{user?.email}</p>
                            </div>
                        </div>
                     </div>
                 </header>
                 
                 {/* Main Content */}
                 <main className="flex-1 overflow-x-hidden overflow-y-auto p-6">
                    <Outlet />
                 </main>
            </div>
        </div>
    );
};

export default AdminLayout;