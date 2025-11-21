
import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useOrders } from '../../hooks/useOrders';
import { Order } from '../../types';
import ChevronLeftIcon from '../../components/icons/ChevronLeftIcon';
import PackageIcon from '../../components/icons/PackageIcon';
import UserIcon from '../../components/icons/UserIcon';
import MapPinIcon from '../../components/icons/MapPinIcon';
import CheckCircleIcon from '../../components/icons/CheckCircleIcon';
import AlertCircleIcon from '../../components/icons/AlertCircleIcon';
import TruckIcon from '../../components/icons/TruckIcon';

const OrderDetailsPage: React.FC = () => {
    const { orderId } = useParams<{ orderId: string }>();
    const { getOrder, updateOrderStatus } = useOrders();
    const navigate = useNavigate();
    const [order, setOrder] = useState<Order | undefined>(undefined);
    
    // Local State for Management
    const [adminNote, setAdminNote] = useState('');
    const [trackingNumber, setTrackingNumber] = useState('');
    const [selectedCourier, setSelectedCourier] = useState('Pathao');
    const [isNoteSaved, setIsNoteSaved] = useState(false);

    useEffect(() => {
        if (orderId) {
            const foundOrder = getOrder(orderId);
            setOrder(foundOrder);
        }
    }, [orderId, getOrder]);

    if (!order) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh]">
                <h2 className="text-2xl font-bold mb-4">Order Not Found</h2>
                <Link to="/admin/orders" className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">Back to Orders</Link>
            </div>
        );
    }

    const handleStatusChange = (newStatus: Order['status']) => {
        if (window.confirm(`Are you sure you want to change status to ${newStatus}? Customer will be notified.`)) {
            updateOrderStatus(order.id, newStatus);
            setOrder({ ...order, status: newStatus });
        }
    };

    const handleSaveNote = () => {
        setIsNoteSaved(true);
        setTimeout(() => setIsNoteSaved(false), 2000);
    };

    const handleVerifyPayment = () => {
        if (window.confirm("Verify this payment manually?")) {
            handleStatusChange('Processing');
        }
    };

    const getStatusColor = (status: Order['status']) => {
        switch (status) {
            case 'Delivered': return 'bg-green-500 text-white';
            case 'Shipped': return 'bg-blue-500 text-white';
            case 'Processing': return 'bg-yellow-500 text-white';
            case 'Cancelled': return 'bg-red-500 text-white';
            case 'Pending Payment': return 'bg-orange-500 text-white';
            default: return 'bg-gray-500 text-white';
        }
    };

    // Mock Timeline Data
    const timelineEvents = [
        { title: 'Order Placed', date: order.date, completed: true },
        { title: 'Payment Verified', date: order.status !== 'Pending Payment' ? 'Verified' : null, completed: order.status !== 'Pending Payment' && order.status !== 'Cancelled' },
        { title: 'Processing', date: 'In Progress', completed: ['Processing', 'Shipped', 'Delivered'].includes(order.status) },
        { title: 'Shipped', date: 'Pending', completed: ['Shipped', 'Delivered'].includes(order.status) },
        { title: 'Delivered', date: 'Pending', completed: order.status === 'Delivered' },
    ];

    return (
        <div className="pb-10">
            {/* Top Bar */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 border-b dark:border-gray-700 pb-4">
                <div className="flex items-center gap-3">
                    <Link to="/admin/orders" className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition">
                        <ChevronLeftIcon className="w-6 h-6" />
                    </Link>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-3xl font-bold">#{order.id}</h1>
                            <span className={`text-sm font-bold px-3 py-1 rounded-full shadow-sm ${getStatusColor(order.status)}`}>
                                {order.status}
                            </span>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                            {new Date(order.date).toLocaleString()} • IP: 103.45.22.11 (Dhaka)
                        </p>
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <select 
                        value={order.status} 
                        onChange={(e) => handleStatusChange(e.target.value as Order['status'])}
                        className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 font-medium focus:ring-2 focus:ring-primary-500"
                    >
                        <option disabled>Change Status</option>
                        <option value="Pending Payment">Pending Payment</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                    </select>
                    <button onClick={() => window.print()} className="flex items-center gap-2 bg-white dark:bg-gray-700 border dark:border-gray-600 text-gray-700 dark:text-gray-200 py-2 px-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition font-medium shadow-sm">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
                        Invoice
                    </button>
                    {order.status !== 'Cancelled' && (
                        <button onClick={() => handleStatusChange('Cancelled')} className="text-red-600 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 py-2 px-4 rounded-lg transition font-medium">
                            Cancel Order
                        </button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* LEFT COLUMN (2/3) */}
                <div className="lg:col-span-2 space-y-6">
                    
                    {/* Order Items */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
                        <div className="p-4 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-900/30 flex justify-between items-center">
                            <h3 className="font-bold flex items-center gap-2 text-lg">
                                <PackageIcon className="w-5 h-5 text-primary-500"/>
                                Order Items <span className="text-gray-500 text-sm font-normal">({order.items.length})</span>
                            </h3>
                            <button className="text-sm text-primary-600 hover:underline">Edit Items</button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 uppercase text-xs">
                                    <tr>
                                        <th className="px-6 py-3">Product Details</th>
                                        <th className="px-6 py-3 text-center">Cost</th>
                                        <th className="px-6 py-3 text-center">Qty</th>
                                        <th className="px-6 py-3 text-right">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y dark:divide-gray-700">
                                    {order.items.map((item, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-12 w-12 rounded-md border dark:border-gray-600 overflow-hidden flex-shrink-0">
                                                        <img src={item.product.images[0]} alt={item.product.name} className="h-full w-full object-cover"/>
                                                    </div>
                                                    <div>
                                                        <Link to={`/product/${item.product.id}`} className="font-medium text-gray-900 dark:text-white hover:text-primary-600">{item.product.name}</Link>
                                                        <div className="text-xs text-gray-500 mt-0.5 flex gap-2">
                                                            {item.selectedSize && <span className="bg-gray-100 dark:bg-gray-700 px-1.5 rounded">Size: {item.selectedSize}</span>}
                                                            {item.selectedColor && <span className="bg-gray-100 dark:bg-gray-700 px-1.5 rounded">Color: {item.selectedColor}</span>}
                                                            <span>SKU: {item.product.variants[0]?.sku || 'N/A'}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center">৳{item.product.price.toFixed(2)}</td>
                                            <td className="px-6 py-4 text-center font-mono">{item.quantity}</td>
                                            <td className="px-6 py-4 text-right font-bold">৳{(item.product.price * item.quantity).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {/* Totals */}
                        <div className="p-6 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900/30 flex justify-end">
                            <div className="w-full md:w-1/2 space-y-2 text-sm">
                                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                    <span>Subtotal</span>
                                    <span>৳{(order.total - (order.shippingCost || 0)).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                    <span>Shipping Cost</span>
                                    <span>৳{order.shippingCost?.toFixed(2) || '0.00'}</span>
                                </div>
                                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                    <span>Discount</span>
                                    <span className="text-green-500">-৳0.00</span>
                                </div>
                                <div className="flex justify-between border-t dark:border-gray-600 pt-2 mt-2 text-lg font-bold text-gray-900 dark:text-white">
                                    <span>Grand Total</span>
                                    <span>৳{order.total.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Payment Verification */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
                        <div className="p-4 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-900/30">
                            <h3 className="font-bold text-lg">Payment & Verification</h3>
                        </div>
                        <div className="p-6">
                            <div className="flex flex-col md:flex-row gap-6">
                                <div className="flex-1 space-y-3">
                                    <div className="flex justify-between py-2 border-b dark:border-gray-700">
                                        <span className="text-gray-500">Payment Method</span>
                                        <span className="font-semibold">{order.paymentMethod || 'COD'}</span>
                                    </div>
                                    <div className="flex justify-between py-2 border-b dark:border-gray-700">
                                        <span className="text-gray-500">Sender Number</span>
                                        <span className="font-mono">{order.paymentDetails?.senderNumber || 'N/A'}</span>
                                    </div>
                                    <div className="flex justify-between py-2 border-b dark:border-gray-700">
                                        <span className="text-gray-500">Transaction ID</span>
                                        <span className="font-mono bg-yellow-100 dark:bg-yellow-900/30 px-2 rounded">{order.paymentDetails?.transactionId || 'N/A'}</span>
                                    </div>
                                </div>
                                <div className="flex-1 flex flex-col justify-center items-center border-l dark:border-gray-700 pl-6">
                                    {order.status === 'Pending Payment' ? (
                                        <>
                                            <AlertCircleIcon className="w-12 h-12 text-orange-500 mb-2"/>
                                            <p className="text-orange-500 font-bold mb-4">Verification Needed</p>
                                            <div className="flex gap-3 w-full">
                                                <button onClick={handleVerifyPayment} className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 shadow-md font-medium">Verify Payment</button>
                                                <button className="flex-1 bg-red-100 text-red-700 py-2 rounded-lg hover:bg-red-200 font-medium">Reject</button>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircleIcon className="w-12 h-12 text-green-500 mb-2"/>
                                            <p className="text-green-500 font-bold">Payment Verified</p>
                                            <p className="text-xs text-gray-400 mt-1">Verified by Admin on {new Date().toLocaleDateString()}</p>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Notes System */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
                            <h3 className="font-bold mb-2 text-gray-700 dark:text-gray-300">Customer Note</h3>
                            <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-md border dark:border-gray-700 min-h-[100px] text-sm italic text-gray-600 dark:text-gray-400">
                                {order.shippingDetails?.notes || "No notes provided by customer."}
                            </div>
                        </div>
                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
                            <div className="flex justify-between items-center mb-2">
                                <h3 className="font-bold text-gray-700 dark:text-gray-300">Admin Note (Internal)</h3>
                                {isNoteSaved && <span className="text-xs text-green-500 font-bold animate-pulse">Saved!</span>}
                            </div>
                            <textarea 
                                value={adminNote}
                                onChange={(e) => setAdminNote(e.target.value)}
                                className="w-full bg-white dark:bg-gray-700 p-3 rounded-md border dark:border-gray-600 min-h-[100px] text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                                placeholder="Write internal notes here..."
                            />
                            <button onClick={handleSaveNote} className="mt-2 text-xs bg-gray-200 dark:bg-gray-600 px-3 py-1 rounded hover:bg-gray-300 dark:hover:bg-gray-500 transition">Save Note</button>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN (1/3) */}
                <div className="space-y-6">
                    
                    {/* Customer Card */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
                        <div className="p-4 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-900/30">
                            <h3 className="font-bold flex items-center gap-2">
                                <UserIcon className="w-5 h-5 text-primary-500"/>
                                Customer
                            </h3>
                        </div>
                        <div className="p-4 flex items-center gap-4">
                            <img src={`https://i.pravatar.cc/150?u=${order.id}`} alt="Customer" className="w-14 h-14 rounded-full border-2 border-white shadow-sm"/>
                            <div>
                                <p className="font-bold text-lg">{order.shippingDetails?.fullName}</p>
                                <p className="text-sm text-gray-500">1 Order • Registered Member</p>
                            </div>
                        </div>
                        <div className="px-4 pb-4 space-y-2 text-sm">
                            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                                user@example.com
                            </div>
                            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                                {order.shippingDetails?.phone}
                            </div>
                        </div>
                        <div className="p-4 border-t dark:border-gray-700">
                            <h4 className="font-bold text-xs uppercase text-gray-400 mb-2">Shipping Address</h4>
                            <div className="flex gap-2">
                                <MapPinIcon className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5"/>
                                <p className="text-sm leading-relaxed">
                                    {order.shippingDetails?.address}
                                </p>
                            </div>
                            <a href={`https://maps.google.com/?q=${order.shippingDetails?.address}`} target="_blank" rel="noreferrer" className="block mt-3 text-xs text-primary-600 hover:underline text-right">View on Map</a>
                        </div>
                    </div>

                    {/* Shipping Management */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
                        <div className="p-4 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-900/30">
                            <h3 className="font-bold flex items-center gap-2">
                                <TruckIcon className="w-5 h-5 text-primary-500"/>
                                Fulfillment
                            </h3>
                        </div>
                        <div className="p-4 space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Courier Service</label>
                                <select 
                                    value={selectedCourier} 
                                    onChange={(e) => setSelectedCourier(e.target.value)} 
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                                >
                                    <option>Pathao</option>
                                    <option>RedX</option>
                                    <option>Steadfast</option>
                                    <option>Sundarban</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Tracking Number</label>
                                <input 
                                    type="text" 
                                    placeholder="e.g. P-12345678" 
                                    value={trackingNumber}
                                    onChange={(e) => setTrackingNumber(e.target.value)}
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 font-mono"
                                />
                            </div>
                            <button className="w-full bg-gray-800 text-white py-2 rounded hover:bg-black dark:bg-gray-600 dark:hover:bg-gray-500 transition">
                                Generate Label & Update
                            </button>
                        </div>
                    </div>

                    {/* Timeline */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
                        <div className="p-4 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-900/30">
                            <h3 className="font-bold">Activity Timeline</h3>
                        </div>
                        <div className="p-4">
                            <ul className="space-y-0 relative">
                                {timelineEvents.map((event, index) => (
                                    <li key={index} className="relative pl-6 pb-6 last:pb-0 border-l-2 border-gray-200 dark:border-gray-700 last:border-l-0">
                                        <span className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 border-white dark:border-gray-800 ${event.completed ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}></span>
                                        <p className={`text-sm font-bold ${event.completed ? 'text-gray-800 dark:text-white' : 'text-gray-400'}`}>{event.title}</p>
                                        {event.date && <p className="text-xs text-gray-500">{event.date}</p>}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Risk Analysis */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
                        <div className="p-4 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-900/30">
                            <h3 className="font-bold text-red-600 flex items-center gap-2">
                                <AlertCircleIcon className="w-5 h-5"/>
                                Risk Analysis
                            </h3>
                        </div>
                        <div className="p-4 text-sm space-y-2">
                            <div className="flex justify-between">
                                <span className="text-gray-600 dark:text-gray-400">Fraud Score</span>
                                <span className="font-bold text-green-500">Low</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600 dark:text-gray-400">IP Address</span>
                                <span>103.45.22.11</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600 dark:text-gray-400">Location Match</span>
                                <span className="text-green-500">Yes</span>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default OrderDetailsPage;
