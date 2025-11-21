
import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ResponsiveTable from '../components/ResponsiveTable';
import { useOrders } from '../../hooks/useOrders';
import { Order } from '../../types';
import { exportToCsv } from '../../utils/csvExporter';
import StatCard from '../components/StatCard';
import PackageIcon from '../../components/icons/PackageIcon';
import SearchIcon from '../../components/icons/SearchIcon';

const OrdersListPage: React.FC = () => {
    const { orders, updateOrderStatus } = useOrders();
    const [filterStatus, setFilterStatus] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');

    const stats = useMemo(() => {
        return {
            total: orders.length,
            pending: orders.filter(o => o.status === 'Pending Payment').length,
            processing: orders.filter(o => o.status === 'Processing').length,
            delivered: orders.filter(o => o.status === 'Delivered').length,
            revenue: orders.reduce((acc, curr) => acc + curr.total, 0)
        };
    }, [orders]);

    const filteredOrders = useMemo(() => {
        return orders.filter(order => {
            const matchesStatus = filterStatus === 'All' || order.status === filterStatus;
            const matchesSearch = 
                order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                order.shippingDetails?.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                order.shippingDetails?.phone.includes(searchTerm);
            return matchesStatus && matchesSearch;
        }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [orders, filterStatus, searchTerm]);

     const getStatusColor = (status: Order['status']) => {
        switch (status) {
            case 'Delivered': return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300';
            case 'Shipped': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300';
            case 'Processing': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300';
            case 'Cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300';
            case 'Pending Payment': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300';
            default: return 'bg-gray-100 text-gray-800';
        }
    };
    
    const handleStatusChange = (orderId: string, newStatus: Order['status']) => {
        updateOrderStatus(orderId, newStatus);
    };

    const handleExportOrders = () => {
        const dataToExport = filteredOrders.map(o => ({
            orderId: o.id,
            customerName: o.shippingDetails?.fullName,
            customerPhone: o.shippingDetails?.phone,
            date: o.date,
            totalAmount: o.total,
            status: o.status,
            itemCount: o.items.length,
            paymentMethod: o.paymentMethod,
        }));
        exportToCsv('orders_export.csv', dataToExport);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Order Management</h1>
                <button onClick={handleExportOrders} className="bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition font-semibold shadow-sm flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                    Export CSV
                </button>
            </div>

            {/* Dashboard Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow-md border-l-4 border-primary-500">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Total Orders</p>
                    <p className="text-2xl font-bold mt-1">{stats.total}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow-md border-l-4 border-orange-500">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Pending Payment</p>
                    <p className="text-2xl font-bold mt-1">{stats.pending}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow-md border-l-4 border-yellow-500">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Processing</p>
                    <p className="text-2xl font-bold mt-1">{stats.processing}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow-md border-l-4 border-green-500">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Total Revenue</p>
                    <p className="text-2xl font-bold mt-1">৳{stats.revenue.toLocaleString()}</p>
                </div>
            </div>

            {/* Filters */}
            <div className="mb-6 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm flex flex-col md:flex-row items-center gap-4">
                <div className="relative flex-grow w-full md:w-auto">
                    <input 
                        type="text" 
                        placeholder="Search Order ID, Name, Phone..." 
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-primary-500 focus:outline-none"
                    />
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                </div>
                 <select 
                    value={filterStatus} 
                    onChange={e => setFilterStatus(e.target.value)}
                    className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 w-full md:w-auto focus:ring-2 focus:ring-primary-500 outline-none"
                >
                    <option value="All">All Status</option>
                    <option value="Pending Payment">Pending Payment</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                </select>
            </div>

            <ResponsiveTable<Order>
                headers={['Order ID', 'Customer', 'Date', 'Total', 'Status', 'Actions']}
                data={filteredOrders}
                renderRow={(order) => (
                     <tr key={order.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
                        <td className="px-6 py-4 font-bold text-primary-600 dark:text-primary-400">
                            <Link to={`/admin/orders/${order.id}`}>{order.id}</Link>
                        </td>
                        <td className="px-6 py-4">
                            <div className="font-medium">{order.shippingDetails?.fullName}</div>
                            <div className="text-xs text-gray-500">{order.shippingDetails?.phone}</div>
                        </td>
                        <td className="px-6 py-4 text-sm">{new Date(order.date).toLocaleDateString()}</td>
                        <td className="px-6 py-4 font-mono font-medium">৳{order.total.toFixed(2)}</td>
                        <td className="px-6 py-4">
                            <span className={`text-xs font-bold px-3 py-1 rounded-full ${getStatusColor(order.status)}`}>
                                {order.status}
                            </span>
                        </td>
                        <td className="px-6 py-4">
                            <Link to={`/admin/orders/${order.id}`} className="text-sm font-medium bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 px-3 py-1.5 rounded-md transition">
                                View Details
                            </Link>
                        </td>
                    </tr>
                )}
            />
            {filteredOrders.length === 0 && (
                <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg mt-2">
                    <p className="text-gray-500">No orders found matching your criteria.</p>
                </div>
            )}
        </div>
    );
};

export default OrdersListPage;
