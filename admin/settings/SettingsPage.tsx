
import React, { useState } from 'react';
import { useSettings } from '../../hooks/useSettings';
import { PaymentMethod } from '../../context/SettingsContext';
import RolesPermissions from './RolesPermissions';

const SettingsPage: React.FC = () => {
    const { paymentMethods, updatePaymentMethod } = useSettings();
    const [activeTab, setActiveTab] = useState('general');
    // Deep copy for local edits to avoid mutating context state directly
    const [localMethods, setLocalMethods] = useState<PaymentMethod[]>(JSON.parse(JSON.stringify(paymentMethods)));

    const handleMethodChange = (name: PaymentMethod['name'], field: keyof Omit<PaymentMethod, 'name'>, value: string | boolean) => {
        setLocalMethods(prev => 
            prev.map(method => 
                method.name === name ? { ...method, [field]: value } : method
            )
        );
    };

    const savePaymentSettings = () => {
        localMethods.forEach(method => {
            updatePaymentMethod(method.name, method);
        });
        alert('Payment settings saved!');
    };

    const PaymentSettings = () => (
        <div className="space-y-6">
            <p className="text-sm text-gray-500">Enable or disable payment methods and update account numbers for checkout.</p>
            {localMethods.map(method => (
                <div key={method.name} className="border p-4 rounded-lg dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold">{method.name}</h3>
                        <label htmlFor={`${method.name}-toggle`} className="flex items-center cursor-pointer">
                             <div className="ml-3 text-gray-700 dark:text-gray-300 text-sm font-medium">
                                {method.enabled ? 'Enabled' : 'Disabled'}
                            </div>
                            <div className="relative ml-2">
                                <input type="checkbox" id={`${method.name}-toggle`} className="sr-only" checked={method.enabled} onChange={e => handleMethodChange(method.name, 'enabled', e.target.checked)} />
                                <div className="block bg-gray-200 dark:bg-gray-600 w-10 h-6 rounded-full"></div>
                                <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition ${method.enabled ? 'translate-x-full bg-primary-500' : ''}`}></div>
                            </div>
                        </label>
                    </div>
                    {method.enabled && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
                            <div>
                                <label className="block mb-1 text-sm font-medium">Account Number</label>
                                <input type="text" value={method.accountNumber} onChange={e => handleMethodChange(method.name, 'accountNumber', e.target.value)} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"/>
                            </div>
                            <div>
                                <label className="block mb-1 text-sm font-medium">Account Type</label>
                                <select value={method.accountType} onChange={e => handleMethodChange(method.name, 'accountType', e.target.value)} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600">
                                    <option>Personal</option>
                                    <option>Merchant</option>
                                </select>
                            </div>
                        </div>
                    )}
                </div>
            ))}
            <div className="text-right mt-8">
                <button onClick={savePaymentSettings} className="bg-primary-600 text-white py-2 px-6 rounded-lg hover:bg-primary-700 transition font-semibold">Save Payment Settings</button>
            </div>
        </div>
    );
    
    const renderContent = () => {
        switch (activeTab) {
            case 'general':
                return (
                    <form className="space-y-4 max-w-lg">
                        <div>
                            <label className="block mb-1 font-medium">Store Name</label>
                            <input type="text" defaultValue="SOMAHAR" className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"/>
                        </div>
                        <div>
                            <label className="block mb-1 font-medium">Store Email</label>
                            <input type="email" defaultValue="contact@somahar.com" className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"/>
                        </div>
                        <button type="submit" className="bg-primary-600 text-white py-2 px-4 rounded-lg">Save Settings</button>
                    </form>
                );
            case 'payment':
                return <PaymentSettings />;
            case 'roles':
                 return <RolesPermissions />;
            default:
                return null;
        }
    }

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Settings</h1>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
                <div className="border-b dark:border-gray-700">
                    <nav className="flex space-x-1 md:space-x-4 p-2 md:p-4">
                        <button onClick={() => setActiveTab('general')} className={`px-3 py-2 font-medium rounded-md text-sm ${activeTab === 'general' ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/50' : ''}`}>General</button>
                        <button onClick={() => setActiveTab('payment')} className={`px-3 py-2 font-medium rounded-md text-sm ${activeTab === 'payment' ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/50' : ''}`}>Payment Methods</button>
                        <button onClick={() => setActiveTab('roles')} className={`px-3 py-2 font-medium rounded-md text-sm ${activeTab === 'roles' ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/50' : ''}`}>Roles & Permissions</button>
                    </nav>
                </div>
                <div className="p-6">
                    {renderContent()}
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;
