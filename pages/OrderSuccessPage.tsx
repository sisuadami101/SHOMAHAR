import React from 'react';
import { Link, useParams } from 'react-router-dom';
import CheckCircleIcon from '../components/icons/CheckCircleIcon';

const OrderSuccessPage: React.FC = () => {
    const { orderId } = useParams<{ orderId: string }>();

    return (
        <div className="container mx-auto px-4 py-12 flex items-center justify-center min-h-[60vh]">
            <div className="bg-white dark:bg-gray-800 p-8 md:p-12 rounded-lg shadow-xl text-center max-w-2xl">
                <div className="flex justify-center mb-6">
                    <CheckCircleIcon className="w-20 h-20 text-green-500" />
                </div>
                <h1 className="text-3xl md:text-4xl font-bold mb-4">Thank You For Your Order!</h1>
                <p className="text-gray-600 dark:text-gray-300 mb-6">
                    Your order has been placed successfully. You will receive a confirmation email shortly. 
                    Once your payment is verified, we will start processing your order.
                </p>
                <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg inline-block">
                    <p className="text-sm">Your Order ID is:</p>
                    <p className="text-2xl font-mono font-bold text-primary-600 dark:text-primary-400">{orderId}</p>
                </div>
                <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
                    <Link
                        to="/"
                        className="bg-primary-600 text-white py-3 px-8 rounded-lg hover:bg-primary-700 transition font-semibold"
                    >
                        Continue Shopping
                    </Link>
                    <Link
                        to={`/track-order/${orderId}`}
                        className="bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 py-3 px-8 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition font-semibold"
                    >
                        Track Your Order
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default OrderSuccessPage;
