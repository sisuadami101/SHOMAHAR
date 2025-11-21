import React from 'react';

const PaymentsPage: React.FC = () => {
    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Payments & Transactions</h1>
            <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md text-center">
                <h2 className="text-xl font-semibold">Payment Management</h2>
                <p className="text-gray-500 mt-2">This section will contain settings for payment gateways (Bkash, Nagad, Rocket) and a log of all transactions.</p>
                <p className="mt-4 font-mono text-primary-500">Feature coming soon.</p>
            </div>
        </div>
    );
};

export default PaymentsPage;
