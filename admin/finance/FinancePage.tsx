
import React, { useState, useMemo } from 'react';
import ResponsiveTable from '../components/ResponsiveTable';
import { useOrders } from '../../hooks/useOrders';
import { Order } from '../../types';
import XIcon from '../../components/icons/XIcon';
import { exportToCsv } from '../../utils/csvExporter';

const FinancePage: React.FC = () => {
    const { orders, updateOrderStatus } = useOrders();
    const [selectedPayment, setSelectedPayment] = useState<Order | null>(null);
    const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');
    
    // State for history tab filters
    const [historySearch, setHistorySearch] = useState('');
    const [historyStatusFilter, setHistoryStatusFilter] = useState('All');
    const [historyMethodFilter, setHistoryMethodFilter] = useState('All');
    
    const pendingPayments = useMemo(() => {
        return orders.filter(order => order.status === 'Pending Payment');
    }, [orders]);

    const paymentHistory = useMemo(() => {
        return orders
            .filter(order => order.status !== 'Pending Payment')
            .filter(order => 
                historySearch === '' || 
                order.id.toLowerCase().includes(historySearch.toLowerCase()) ||
                (order.shippingDetails?.fullName && order.shippingDetails.fullName.toLowerCase().includes(historySearch.toLowerCase()))
            )
            .filter(order => historyStatusFilter === 'All' || order.status === historyStatusFilter)
            .filter(order => historyMethodFilter === 'All' || order.paymentMethod === historyMethodFilter);
    }, [orders, historySearch, historyStatusFilter, historyMethodFilter]);

    const handleVerification = (order: Order, status: 'Verified' | 'Rejected') => {
        if (status === 'Verified') {
            updateOrderStatus(order.id, 'Processing');
            alert(`Order #${order.id} approved. A notification has been sent to the customer.`);
        } else {
            updateOrderStatus(order.id, 'Cancelled');
            alert(`Order #${order.id} rejected. A notification has been sent to the customer.`);
        }
        setSelectedPayment(null);
    };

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
    
    const getMethodColor = (method?: string) => {
        switch (method) {
            case 'Bkash': return 'bg-pink-100 text-pink-800 dark:bg-pink-900/50 dark:text-pink-300';
            case 'Nagad': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300';
            case 'Rocket': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const handleExport = (type: 'pending' | 'history') => {
        const data = type === 'pending' ? pendingPayments : paymentHistory;
        const filename = type === 'pending' ? 'pending_payments.csv' : 'payment_history.csv';

        const dataToExport = data.map(p => ({
            orderId: p.id,
            customer: p.shippingDetails?.fullName,
            amount: p.total,
            method: p.paymentMethod,
            status: p.status,
            trxId: p.paymentDetails?.transactionId,
            senderNumber: p.paymentDetails?.senderNumber,
            date: p.date,
        }));
        exportToCsv(filename, dataToExport);
    };
    
    const VerificationModal = () => {
        if (!selectedPayment) return null;
        const mockScreenshotUrl = 'https://i.imgur.com/3su4J12.png';
        
        return (
             <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4 animate-fade-in" onClick={() => setSelectedPayment(null)}>
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl transform transition-all" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
                        <h2 className="text-xl font-bold">Verify Payment: #{selectedPayment.id}</h2>
                        <button onClick={() => setSelectedPayment(null)}><XIcon className="w-5 h-5"/></button>
                    </div>
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <h3 className="font-semibold mb-4">Payment Details</h3>
                            <div className="space-y-2 text-sm">
                                <p><strong>Customer:</strong> {selectedPayment.shippingDetails?.fullName}</p>
                                <p><strong>Amount:</strong> ৳{selectedPayment.total.toFixed(2)}</p>
                                <p><strong>Method:</strong> {selectedPayment.paymentMethod}</p>
                                <p><strong>Sender No:</strong> {selectedPayment.paymentDetails?.senderNumber}</p>
                                <p><strong>TrxID:</strong> {selectedPayment.paymentDetails?.transactionId}</p>
                                <p><strong>Order Date:</strong> {new Date(selectedPayment.date).toLocaleDateString()}</p>
                            </div>
                             <div className="mt-6 flex space-x-3">
                                <button onClick={() => handleVerification(selectedPayment, 'Verified')} className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition">Approve</button>
                                <button onClick={() => handleVerification(selectedPayment, 'Rejected')} className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition">Reject</button>
                            </div>
                        </div>
                        <div>
                             <h3 className="font-semibold mb-4">Submitted Screenshot</h3>
                             <a href={mockScreenshotUrl} target="_blank" rel="noopener noreferrer">
                                <img src={mockScreenshotUrl} alt="Payment Screenshot" className="w-full h-auto rounded-lg border dark:border-gray-600" />
                             </a>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Finance & Payments</h1>
             <div className="border-b dark:border-gray-700 mb-6">
                <nav className="flex space-x-4">
                    <button onClick={() => setActiveTab('pending')} className={`px-3 py-2 font-medium rounded-t-md ${activeTab === 'pending' ? 'border-b-2 border-primary-500 text-primary-500' : 'text-gray-500'}`}>Pending Verification ({pendingPayments.length})</button>
                    <button onClick={() => setActiveTab('history')} className={`px-3 py-2 font-medium rounded-t-md ${activeTab === 'history' ? 'border-b-2 border-primary-500 text-primary-500' : 'text-gray-500'}`}>Payment History</button>
                </nav>
            </div>
            
            {activeTab === 'pending' && (
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold">Pending Verifications</h2>
                        <button onClick={() => handleExport('pending')} className="bg-gray-200 dark:bg-gray-600 py-2 px-4 rounded-lg text-sm font-medium hover:bg-gray-300 dark:hover:bg-gray-500">Export CSV</button>
                    </div>
                    <ResponsiveTable<Order>
                        headers={['Order ID', 'Customer', 'Amount', 'Method', 'TrxID', 'Status', 'Actions']}
                        data={pendingPayments}
                        renderRow={(payment) => (
                            <tr key={payment.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{payment.id}</td>
                                <td className="px-6 py-4">{payment.shippingDetails?.fullName}</td>
                                <td className="px-6 py-4">৳{payment.total.toFixed(2)}</td>
                                <td className="px-6 py-4">
                                    <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${getMethodColor(payment.paymentMethod || '')}`}>{payment.paymentMethod}</span>
                                </td>
                                <td className="px-6 py-4 font-mono">{payment.paymentDetails?.transactionId}</td>
                                <td className="px-6 py-4">
                                    <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${getStatusColor(payment.status)}`}>{payment.status}</span>
                                </td>
                                <td className="px-6 py-4">
                                    <button onClick={() => setSelectedPayment(payment)} className="font-medium text-primary-600 dark:text-primary-500 hover:underline">View Details</button>
                                </td>
                            </tr>
                        )}
                    />
                    {pendingPayments.length === 0 && (
                        <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-lg shadow mt-4"><p>No pending payments to verify.</p></div>
                    )}
                </div>
            )}
            
            {activeTab === 'history' && (
                <div>
                    <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md mb-4 flex flex-col md:flex-row items-center gap-4">
                        <input type="text" placeholder="Search by Order ID or Customer..." value={historySearch} onChange={e => setHistorySearch(e.target.value)} className="flex-grow p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 w-full md:w-auto"/>
                        <select value={historyStatusFilter} onChange={e => setHistoryStatusFilter(e.target.value)} className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 w-full md:w-auto">
                            <option value="All">All Statuses</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                         <select value={historyMethodFilter} onChange={e => setHistoryMethodFilter(e.target.value)} className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 w-full md:w-auto">
                            <option value="All">All Methods</option>
                            <option value="Bkash">Bkash</option>
                            <option value="Nagad">Nagad</option>
                            <option value="Rocket">Rocket</option>
                        </select>
                        <button onClick={() => handleExport('history')} className="bg-gray-200 dark:bg-gray-600 py-2 px-4 rounded-lg text-sm font-medium hover:bg-gray-300 dark:hover:bg-gray-500 w-full md:w-auto">Export CSV</button>
                    </div>
                    <ResponsiveTable<Order>
                        headers={['Order ID', 'Customer', 'Amount', 'Method', 'Status', 'Date']}
                        data={paymentHistory}
                        renderRow={(payment) => (
                            <tr key={payment.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{payment.id}</td>
                                <td className="px-6 py-4">{payment.shippingDetails?.fullName}</td>
                                <td className="px-6 py-4">৳{payment.total.toFixed(2)}</td>
                                <td className="px-6 py-4">
                                    <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${getMethodColor(payment.paymentMethod || '')}`}>{payment.paymentMethod}</span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${getStatusColor(payment.status)}`}>{payment.status}</span>
                                </td>
                                <td className="px-6 py-4">{new Date(payment.date).toLocaleDateString()}</td>
                            </tr>
                        )}
                    />
                     {paymentHistory.length === 0 && (
                        <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-lg shadow mt-4"><p>No payment history found for the selected filters.</p></div>
                    )}
                </div>
            )}
            <VerificationModal />
        </div>
    );
};

export default FinancePage;