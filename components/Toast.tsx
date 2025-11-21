import React from 'react';
import { useCart } from '../hooks/useCart';
import CheckCircleIcon from './icons/CheckCircleIcon';

const Toast: React.FC = () => {
    const { toastMessage } = useCart();

    if (!toastMessage) return null;

    return (
        <div className="fixed top-24 right-5 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center animate-fade-in-down z-[100]">
            <CheckCircleIcon className="w-6 h-6 mr-3" />
            <span>{toastMessage}</span>
        </div>
    );
};

export default Toast;
