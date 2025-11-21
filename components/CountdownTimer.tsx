
import React, { useState, useEffect } from 'react';

interface CountdownTimerProps {
  targetDate: string;
}

const CountdownTimer: React.FC<CountdownTimerProps> = ({ targetDate }) => {
  const calculateTimeLeft = () => {
    const difference = +new Date(targetDate) - +new Date();
    let timeLeft: { [key: string]: number } = {};

    if (difference > 0) {
      timeLeft = {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    }
    return timeLeft;
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    const timer = setTimeout(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearTimeout(timer);
  });

  const TimeUnit: React.FC<{ value: number, label: string }> = ({ value, label }) => (
    <div className="flex flex-col items-center mx-2">
      <div className="relative bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-3 md:p-4 w-16 md:w-20 h-16 md:h-20 flex items-center justify-center shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] group overflow-hidden">
        {/* Shine Effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        <span className="text-2xl md:text-3xl font-bold text-white font-mono z-10 tabular-nums drop-shadow-md">
          {String(value || 0).padStart(2, '0')}
        </span>
      </div>
      <span className="text-[10px] md:text-xs font-bold text-purple-200 uppercase tracking-widest mt-2 shadow-black drop-shadow-sm">{label}</span>
    </div>
  );

  const Separator = () => (
    <div className="flex flex-col justify-start h-16 md:h-20 pt-2">
      <span className="text-2xl md:text-3xl text-white/60 font-light animate-pulse">:</span>
    </div>
  );

  if (Object.keys(timeLeft).length === 0) {
    return (
        <div className="bg-white/10 backdrop-blur-md px-8 py-3 rounded-full border border-white/20 text-white font-bold tracking-wider shadow-lg animate-pulse">
            SALE ENDED
        </div>
    );
  }

  return (
    <div className="flex items-start justify-center md:justify-start">
      <TimeUnit value={timeLeft.days || 0} label="Days" />
      <Separator />
      <TimeUnit value={timeLeft.hours || 0} label="Hours" />
      <Separator />
      <TimeUnit value={timeLeft.minutes || 0} label="Mins" />
      <Separator />
      <TimeUnit value={timeLeft.seconds || 0} label="Secs" />
    </div>
  );
};

export default CountdownTimer;
