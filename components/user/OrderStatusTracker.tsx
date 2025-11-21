
import React from 'react';
import CheckCircleIcon from '../icons/CheckCircleIcon';
import PackageIcon from '../icons/PackageIcon';

interface OrderStatusTrackerProps {
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled' | 'Pending Payment';
}

const OrderStatusTracker: React.FC<OrderStatusTrackerProps> = ({ status }) => {
    const steps = ['Confirmed', 'Processing', 'Shipped', 'Delivered'];
    
    let activeIndex = 0;
    if (status === 'Processing') activeIndex = 1;
    else if (status === 'Shipped') activeIndex = 2;
    else if (status === 'Delivered') activeIndex = 3;

    const Step: React.FC<{ index: number; title: string }> = ({ index, title }) => {
        const isCompleted = index < activeIndex;
        const isActive = index === activeIndex;

        return (
            <div className="relative flex-1 flex flex-col items-center text-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-500 z-10 ${
                    isCompleted ? 'bg-green-500 text-white' : 
                    isActive ? 'bg-primary-500 text-white ring-4 ring-primary-200 dark:ring-primary-500/50' : 
                    'bg-gray-200 dark:bg-gray-600 text-gray-500 dark:text-gray-300'
                }`}>
                    {isCompleted ? <CheckCircleIcon className="w-6 h-6"/> : <PackageIcon className="w-5 h-5"/>}
                </div>
                <p className={`text-xs mt-2 font-semibold ${isActive ? 'text-primary-600 dark:text-primary-400' : ''}`}>{title}</p>
            </div>
        );
    };

    return (
        <div className="w-full px-4 pt-2">
            <div className="flex items-center relative">
                <div className="absolute left-0 top-5 h-1 w-full bg-gray-200 dark:bg-gray-600">
                    <div className="h-1 bg-green-500 transition-all duration-500" style={{ width: `${(activeIndex / (steps.length - 1)) * 100}%` }}></div>
                </div>
                {steps.map((step, index) => (
                    <Step key={step} index={index} title={step} />
                ))}
            </div>
        </div>
    );
};

export default OrderStatusTracker;