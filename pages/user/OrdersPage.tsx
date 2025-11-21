import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useOrders } from '../../hooks/useOrders';
import ChevronRightIcon from '../../components/icons/ChevronRightIcon';
import OrderStatusTracker from '../../components/user/OrderStatusTracker';
import { Order } from '../../types';

type StatusFilter = 'All' | Order['status'];
type SortOption = 'newest' | 'oldest';

const OrdersPage: React.FC = () => {
    const { orders } = useOrders();
    const [openOrderId, setOpenOrderId] = useState<string | null>(null);
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
    const [sortOption, setSortOption] = useState<SortOption>('newest');

    const filteredAndSortedOrders = useMemo(() => {
        const filtered = orders.filter(order => 
            statusFilter === 'All' || order.status === statusFilter
        );
        return filtered.sort((a, b) => {
            const dateA = new Date(a.date).getTime();
            const dateB = new Date(b.date).getTime();
            return sortOption === 'newest' ? dateB - dateA : dateA - dateB;
        });
    }, [statusFilter, sortOption, orders]);
    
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

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 md:p-8">
            <h1 className="text-2xl font-bold mb-6">My Orders</h1>
            
            {/* Filters and Sorting */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <div className="flex items-center gap-2">
                    <label htmlFor="statusFilter" className="text-sm font-medium">Status:</label>
                    <select id="statusFilter" value={statusFilter} onChange={e => setStatusFilter(e.target.value as StatusFilter)} className="p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 text-sm">
                        <option value="All">All</option>
                        <option value="Pending Payment">Pending Payment</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                    </select>
                </div>
                <div className="flex items-center gap-2">
                    <label htmlFor="sortOption" className="text-sm font-medium">Sort by:</label>
                    <select id="sortOption" value={sortOption} onChange={e => setSortOption(e.target.value as SortOption)} className="p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 text-sm">
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                    </select>
                </div>
            </div>

            <div className="space-y-4">
                {filteredAndSortedOrders.length > 0 ? filteredAndSortedOrders.map(order => (
                    <div key={order.id} className="border rounded-lg dark:border-gray-700 overflow-hidden transition-shadow hover:shadow-md">
                        <div 
                            className="grid grid-cols-3 md:grid-cols-4 items-center p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50"
                            onClick={() => setOpenOrderId(openOrderId === order.id ? null : order.id)}
                        >
                            <div className="md:col-span-1">
                                <p className="font-bold text-sm md:text-base">#{order.id}</p>
                                <p className="text-xs text-gray-500">{new Date(order.date).toLocaleDateString()}</p>
                            </div>
                             <div className="md:col-span-1 text-center">
                                 <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${getStatusColor(order.status)}`}>
                                    {order.status}
                                </span>
                            </div>
                            <div className="md:col-span-1 text-right md:text-center">
                                <p className="font-semibold text-sm md:text-base">৳{order.total.toFixed(2)}</p>
                            </div>
                            <div className="hidden md:flex justify-end items-center">
                                 <button className="text-sm font-medium text-primary-600 dark:text-primary-400">View Details</button>
                                 <ChevronRightIcon className={`w-5 h-5 transition-transform ${openOrderId === order.id ? 'rotate-90' : ''}`} />
                            </div>
                        </div>

                        {openOrderId === order.id && (
                            <div className="p-4 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 animate-fade-in-down">
                                <OrderStatusTracker status={order.status} />
                                <div className="mt-6">
                                    <h3 className="font-semibold mb-2 text-lg">Order Items</h3>
                                    <ul className="space-y-3 mb-4">
                                        {order.items.map((item, index) => (
                                            <li key={index} className="flex items-center justify-between text-sm p-2 rounded-md bg-white dark:bg-gray-700">
                                                <div className="flex items-center">
                                                    <img src={item.product.images[0]} alt={item.product.name} className="w-12 h-12 object-cover rounded mr-3"/>
                                                    <div>
                                                        <p className="font-medium">{item.product.name}</p>
                                                        <p className="text-gray-500">Qty: {item.quantity}</p>
                                                    </div>
                                                </div>
                                                <span>৳{(item.product.price * item.quantity).toFixed(2)}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="flex flex-col sm:flex-row gap-2 mt-4">
                                        <Link to={`/track-order/${order.id}`} className="flex-1 text-center bg-primary-600 text-white py-2 px-3 text-sm rounded-md hover:bg-primary-700 transition">Track Order</Link>
                                        <button className="flex-1 bg-gray-200 dark:bg-gray-600 py-2 px-3 text-sm rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition">Download Invoice</button>
                                        <button className="flex-1 bg-gray-700 dark:bg-gray-200 text-white dark:text-gray-800 py-2 px-3 text-sm rounded-md hover:bg-gray-800 dark:hover:bg-gray-300 transition">Reorder</button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )) : (
                     <div className="text-center py-10">
                        <p>No orders match the selected filters.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrdersPage;