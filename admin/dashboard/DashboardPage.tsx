
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import StatCard from '../components/StatCard';
import ResponsiveTable from '../components/ResponsiveTable';
import { salesChartData } from '../../data/adminMockData'; // Keeping chart data mock for brevity, stats are real
import { useOrders } from '../../hooks/useOrders';
import { useAuth } from '../../hooks/useAuth';
import { useProducts } from '../../hooks/useProducts';
import UserIcon from '../../components/icons/UserIcon';
import PackageIcon from '../../components/icons/PackageIcon';

const DashboardPage: React.FC = () => {
    const { orders } = useOrders();
    const { allUsers } = useAuth();
    const { products } = useProducts();

    // Calculate Real Stats
    const totalRevenue = useMemo(() => orders.reduce((sum, order) => sum + order.total, 0), [orders]);
    const totalOrders = orders.length;
    const totalCustomers = allUsers.filter(u => u.role === 'Customer').length;
    const recentOrders = [...orders].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);
    const topProducts = products.sort((a, b) => b.stock - a.stock).slice(0, 5); // Simplified to stock for demo

     const getStatusColor = (status: string) => {
        switch (status) {
            case 'Delivered': return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300';
            case 'Shipped': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300';
            case 'Processing': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300';
            case 'Cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300';
            case 'Pending Payment': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard 
                    title="Total Revenue" 
                    value={`৳${totalRevenue.toLocaleString()}`}
                    change="+12.5%"
                    changeType="increase"
                    icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01"></path></svg>}
                />
                 <StatCard 
                    title="Total Orders" 
                    value={String(totalOrders)}
                    change="+8.2%"
                    changeType="increase"
                    icon={<PackageIcon className="w-6 h-6" />}
                />
                 <StatCard 
                    title="Total Customers" 
                    value={String(totalCustomers)}
                    change="+2"
                    changeType="increase"
                    icon={<UserIcon className="w-6 h-6" />}
                />
                 <StatCard 
                    title="Products Active" 
                    value={String(products.length)}
                    change="+0"
                    changeType="increase"
                    icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>}
                />
            </div>
            
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mb-8">
                <h2 className="text-xl font-bold mb-4">Sales Overview (Mock Data)</h2>
                 <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={salesChartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(156, 163, 175, 0.3)" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} />
                        <YAxis axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', border: 'none', color: '#fff' }}/>
                        <Legend />
                        <Bar dataKey="sales" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                     <h2 className="text-xl font-bold mb-4">Recent Orders</h2>
                     <ResponsiveTable 
                        headers={['Order ID', 'Customer', 'Total', 'Status']}
                        data={recentOrders}
                        renderRow={(order) => (
                             <tr key={order.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{order.id}</td>
                                <td className="px-6 py-4">{order.shippingDetails?.fullName}</td>
                                <td className="px-6 py-4">৳{order.total.toFixed(2)}</td>
                                <td className="px-6 py-4">
                                     <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${getStatusColor(order.status)}`}>
                                        {order.status}
                                    </span>
                                </td>
                            </tr>
                        )}
                     />
                </div>
                 <div>
                     <h2 className="text-xl font-bold mb-4">Top Inventory</h2>
                     <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
                         <ul className="divide-y dark:divide-gray-700">
                             {topProducts.map(p => (
                                <li key={p.id} className="p-4 flex justify-between items-center">
                                    <span>{p.name_en}</span>
                                    <span className="font-semibold">{p.stock} Units</span>
                                </li>
                             ))}
                         </ul>
                     </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
