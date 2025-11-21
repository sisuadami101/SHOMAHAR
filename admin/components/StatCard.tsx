import React from 'react';

interface StatCardProps {
    title: string;
    value: string;
    change: string;
    changeType: 'increase' | 'decrease';
    icon: React.ReactNode;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, change, changeType, icon }) => {
    const changeColor = changeType === 'increase' ? 'text-green-500' : 'text-red-500';
    const changeIcon = changeType === 'increase' ? '↑' : '↓';

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md flex items-center justify-between">
            <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
                <p className="text-2xl font-bold mt-1">{value}</p>
                <p className={`text-xs mt-1 ${changeColor}`}>
                    <span>{changeIcon}</span> {change} vs last month
                </p>
            </div>
            <div className="bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-300 p-3 rounded-full">
                {icon}
            </div>
        </div>
    );
};

export default StatCard;
