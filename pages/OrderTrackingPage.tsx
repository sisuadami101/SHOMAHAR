import React from 'react';
import { useParams } from 'react-router-dom';
import PackageIcon from '../components/icons/PackageIcon';

const OrderTrackingPage: React.FC = () => {
    const { orderId } = useParams<{ orderId: string }>();
    
    // Mock data for tracking steps
    const trackingSteps = [
        { status: 'Order Confirmed', date: 'Oct 22, 2023', completed: true },
        { status: 'Processing', date: 'Oct 23, 2023', completed: true },
        { status: 'Shipped', date: 'Oct 23, 2023', completed: true },
        { status: 'Out for Delivery', date: 'Oct 24, 2023', completed: false },
        { status: 'Delivered', date: '', completed: false },
    ];

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 border-b pb-4 dark:border-gray-700">
                    <div>
                        <h1 className="text-2xl font-bold">Track Order</h1>
                        <p className="text-gray-500">Order ID: {orderId}</p>
                    </div>
                    <div className="mt-4 md:mt-0 text-right">
                        <p className="font-semibold">Estimated Delivery:</p>
                        <p className="text-lg text-primary-600 dark:text-primary-400">October 25, 2023</p>
                    </div>
                </div>
                
                {/* Tracking Steps Visualizer */}
                <div className="relative">
                    {/* Dashed line */}
                    <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-gray-200 dark:bg-gray-600"></div>

                    {trackingSteps.map((step, index) => (
                        <div key={index} className="relative pl-12 py-4">
                            <div className={`absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center ${step.completed ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-gray-600'}`}>
                                {step.completed ? '✓' : <PackageIcon className="w-5 h-5"/>}
                            </div>
                            <div>
                                <p className="font-bold">{step.status}</p>
                                <p className="text-sm text-gray-500">{step.date}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default OrderTrackingPage;