import React, { useState, useEffect } from 'react';

interface DashboardStatCardProps {
    title: string;
    value: number;
    icon: React.ReactNode;
}

const useCountUp = (end: number, duration = 1500) => {
  const [count, setCount] = useState(0);
  const frameRate = 1000 / 60;
  const totalFrames = Math.round(duration / frameRate);

  useEffect(() => {
    let frame = 0;
    const counter = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      const currentCount = Math.round(end * progress);
      setCount(currentCount);

      if (frame === totalFrames) {
        clearInterval(counter);
        setCount(end); // Ensure it ends on the exact number
      }
    }, frameRate);
    
    return () => clearInterval(counter);
  }, [end, duration, frameRate, totalFrames]);

  return count;
};


const DashboardStatCard: React.FC<DashboardStatCardProps> = ({ title, value, icon }) => {
    const animatedValue = useCountUp(value);
    
    return (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-lg flex items-center justify-between transition-transform transform hover:-translate-y-1 hover:shadow-xl">
            <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
                <p className="text-2xl font-bold mt-1">{animatedValue}</p>
            </div>
            <div className="bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-300 p-3 rounded-full">
                {icon}
            </div>
        </div>
    );
};

export default DashboardStatCard;
