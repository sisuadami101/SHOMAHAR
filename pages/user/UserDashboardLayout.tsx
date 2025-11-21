import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import UserIcon from '../../components/icons/UserIcon';
import PackageIcon from '../../components/icons/PackageIcon';
import HeartIcon from '../../components/icons/HeartIcon';
import MapPinIcon from '../../components/icons/MapPinIcon';
import LogOutIcon from '../../components/icons/LogOutIcon';
import MenuIcon from '../../components/icons/MenuIcon';
import XIcon from '../../components/icons/XIcon';
import { useAuth } from '../../hooks/useAuth';

const UserDashboardLayout: React.FC = () => {
    const { user, logout } = useAuth();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const navLinkClass = ({ isActive }: { isActive: boolean }) =>
        `flex items-center px-4 py-3 rounded-lg transition-colors text-sm font-medium ${
            isActive
                ? 'bg-primary-600 text-white shadow-lg'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
        }`;

    const SidebarContent = () => (
        <div className="flex flex-col h-full">
            <div className="text-center py-6 border-b dark:border-gray-700">
                <img src={`https://i.pravatar.cc/150?u=${user?.email}`} alt={user?.name} className="w-20 h-20 rounded-full mx-auto mb-2 border-4 border-primary-200 dark:border-primary-500" />
                <h2 className="text-lg font-bold">{user?.name}</h2>
                <p className="text-xs text-gray-500">{user?.email}</p>
            </div>
            <nav className="mt-4 space-y-2 flex-grow px-4">
                <NavLink to="/dashboard" className={navLinkClass} end>
                    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
                    Dashboard
                </NavLink>
                <NavLink to="/dashboard/orders" className={navLinkClass}>
                    <PackageIcon className="w-5 h-5 mr-3" />
                    My Orders
                </NavLink>
                <NavLink to="/dashboard/profile" className={navLinkClass}>
                    <UserIcon className="w-5 h-5 mr-3" />
                    My Profile
                </NavLink>
                <NavLink to="/dashboard/addresses" className={navLinkClass}>
                    <MapPinIcon className="w-5 h-5 mr-3" />
                    Addresses
                </NavLink>
                <NavLink to="/wishlist" className={navLinkClass}>
                    <HeartIcon className="w-5 h-5 mr-3" />
                    Wishlist
                </NavLink>
            </nav>
            <div className="p-4">
                <button onClick={logout} className={`${navLinkClass({ isActive: false })} w-full text-red-500`}>
                    <LogOutIcon className="w-5 h-5 mr-3" />
                    Logout
                </button>
            </div>
        </div>
    );

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex">
                {/* Desktop Sidebar */}
                <aside className="hidden md:block w-64 flex-shrink-0">
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg h-full">
                        <SidebarContent />
                    </div>
                </aside>

                {/* Mobile Sidebar */}
                <div className={`fixed inset-0 z-40 md:hidden transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                    <div className="absolute inset-0 bg-black/50" onClick={() => setIsSidebarOpen(false)}></div>
                    <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 shadow-xl transform transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                        <SidebarContent />
                    </aside>
                </div>

                {/* Main Content */}
                <main className="flex-1 md:ml-8">
                    <div className="md:hidden flex justify-between items-center mb-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                        <h2 className="text-xl font-bold">Dashboard</h2>
                        <button onClick={() => setIsSidebarOpen(true)}>
                            <MenuIcon className="w-6 h-6"/>
                        </button>
                    </div>
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default UserDashboardLayout;
