
import React, { useState } from 'react';
import { adminApiKeys, adminWebhooks } from '../../data/adminMockData';
import { ApiKey, Webhook } from '../../types';

const DevelopersPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState('apiKeys');
    const [apiKeys, setApiKeys] = useState<ApiKey[]>(adminApiKeys);
    const [webhooks, setWebhooks] = useState<Webhook[]>(adminWebhooks);

    const ApiKeysTab = () => (
        <div>
            <div className="flex justify-end mb-4">
                <button className="bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition">Generate New Key</button>
            </div>
            {apiKeys.map(key => (
                <div key={key.id} className="p-4 mb-3 border rounded-lg dark:border-gray-700 flex justify-between items-center">
                    <div>
                        <p className="font-bold">{key.label}</p>
                        <p className="text-sm font-mono text-gray-500">{key.key}</p>
                        <p className="text-xs mt-1">Permissions: {key.permissions.join(', ')}</p>
                    </div>
                    <div>
                        <button className="text-sm text-primary-500">Copy Key</button>
                        <button className="text-sm text-red-500 ml-4">Revoke</button>
                    </div>
                </div>
            ))}
        </div>
    );
    
    const WebhooksTab = () => (
         <div>
            <div className="flex justify-end mb-4">
                <button className="bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition">Add Webhook</button>
            </div>
            {webhooks.map(hook => (
                <div key={hook.id} className="p-4 mb-3 border rounded-lg dark:border-gray-700">
                    <div className="flex justify-between items-center">
                        <p className="font-bold font-mono">{hook.url}</p>
                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${hook.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>{hook.status}</span>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                        <div className="flex flex-wrap gap-1">
                            {hook.events.map(e => <span key={e} className="text-xs bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded-full">{e}</span>)}
                        </div>
                        <div>
                             <button className="text-sm text-primary-500">Edit</button>
                             <button className="text-sm text-red-500 ml-4">Delete</button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Developer Settings</h1>
             <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
                <div className="border-b dark:border-gray-700">
                    <nav className="flex space-x-1 md:space-x-4 p-2 md:p-4">
                        <button onClick={() => setActiveTab('apiKeys')} className={`px-3 py-2 font-medium rounded-md text-sm ${activeTab === 'apiKeys' ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/50' : ''}`}>API Keys</button>
                        <button onClick={() => setActiveTab('webhooks')} className={`px-3 py-2 font-medium rounded-md text-sm ${activeTab === 'webhooks' ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/50' : ''}`}>Webhooks</button>
                    </nav>
                </div>
                <div className="p-6">
                    {activeTab === 'apiKeys' ? <ApiKeysTab /> : <WebhooksTab />}
                </div>
            </div>
        </div>
    );
};
export default DevelopersPage;
