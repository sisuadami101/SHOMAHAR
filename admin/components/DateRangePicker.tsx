import React, { useState } from 'react';

interface DateRangePickerProps {
    onRangeChange: (range: string) => void;
}

const DateRangePicker: React.FC<DateRangePickerProps> = ({ onRangeChange }) => {
    const [activeRange, setActiveRange] = useState('7d');

    const handleRangeClick = (range: string) => {
        setActiveRange(range);
        onRangeChange(range);
    };

    const ranges = [
        { key: '7d', label: 'Last 7 Days' },
        { key: '30d', label: 'Last 30 Days' },
        { key: 'all', label: 'All Time' },
    ];

    return (
        <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-lg p-1 text-sm">
            {ranges.map(range => (
                <button 
                    key={range.key}
                    onClick={() => handleRangeClick(range.key)}
                    className={`px-3 py-1 rounded-md transition-colors ${
                        activeRange === range.key 
                        ? 'bg-white dark:bg-gray-900 shadow font-semibold' 
                        : 'text-gray-600 dark:text-gray-300'
                    }`}
                >
                    {range.label}
                </button>
            ))}
        </div>
    );
};

export default DateRangePicker;
