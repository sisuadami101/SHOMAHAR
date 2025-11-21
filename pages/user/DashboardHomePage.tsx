import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useWishlist } from '../../hooks/useWishlist';
import { mockOrders } from '../../data/mockData';
import DashboardStatCard from '../../components/user/DashboardStatCard';
import PackageIcon from '../../components/icons/PackageIcon';
import HeartIcon from '../../components/icons/HeartIcon';
import GiftIcon from '../../components/icons/GiftIcon';

const DashboardHomePage: React.FC = () => {
    const { user } = useAuth();
    const { wishlistCount } = useWishlist();
    const recentOrders = mockOrders.slice(0, 3);
    const pendingOrders = mockOrders.filter(o => o.status === 'Processing').length;
    
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Delivered': return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300';
            case 'Shipped': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300';
            case 'Processing': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300';
            default: return 'bg-gray-100 text-gray-800';
        }
    };
    
    return (
        <div className="space-y-8">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h1 className="text-2xl md:text-3xl font-bold">স্বাগতম, {user?.name}!</h1>
                <p className="text-gray-500 mt-1">Here's a quick overview of your account.</p>
            </div>
            
            {/* Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                <DashboardStatCard title="Total Orders" value={mockOrders.length} icon={<PackageIcon className="w-6 h-6"/>} />
                <DashboardStatCard title="Pending Orders" value={pendingOrders} icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>} />
                <DashboardStatCard title="Wishlist Items" value={wishlistCount} icon={<HeartIcon className="w-6 h-6"/>} />
                <DashboardStatCard title="Reward Points" value={1250} icon={<GiftIcon className="w-6 h-6"/>} />
            </div>

            {/* Quick Actions */}
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                    <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <Link to="/dashboard/orders" className="flex-1 text-center bg-primary-500 text-white py-3 px-4 rounded-lg hover:bg-primary-600 transition font-semibold">Track My Orders</Link>
                        <Link to="/wishlist" className="flex-1 text-center bg-gray-200 dark:bg-gray-700 py-3 px-4 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition font-semibold">View My Wishlist</Link>
                    </div>
                </div>
                 <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                    <h2 className="text-xl font-bold mb-4">Need Help?</h2>
                    <p className="text-sm text-gray-500 mb-3">Our chatbot SIARA is here to assist you with any questions about products, orders, or policies.</p>
                    <button className="w-full bg-green-500 text-white py-3 px-4 rounded-lg hover:bg-green-600 transition font-semibold">Chat with SIARA</button>
                </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Recent Orders</h2>
                    <Link to="/dashboard/orders" className="text-sm font-medium text-primary-500 hover:underline">View All</Link>
                </div>
                <div className="space-y-4">
                    {recentOrders.map(order => (
                        <div key={order.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                            <div>
                                <p className="font-bold">#{order.id}</p>
                                <p className="text-xs text-gray-500">{order.date}</p>
                            </div>
                            <div className="mt-2 sm:mt-0">
                                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${getStatusColor(order.status)}`}>
                                    {order.status}
                                </span>
                            </div>
                             <p className="font-semibold mt-2 sm:mt-0">৳{order.total.toFixed(2)}</p>
                            <Link to={`/track-order/${order.id}`} className="mt-2 sm:mt-0 text-sm font-semibold text-primary-500 hover:underline">Track</Link>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default DashboardHomePage;
