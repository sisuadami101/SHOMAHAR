
import React, { useState } from 'react';
import ResponsiveTable from '../components/ResponsiveTable';
import { chatbotTrainingData } from '../../data/adminMockData';
import { ChatbotTrainingPair } from '../../types';

type LanguageKey = 'en' | 'bn' | 'bn_en';

const langMap: { [key in LanguageKey]: string } = {
    en: 'English',
    bn: 'Bangla',
    bn_en: 'Banglish'
};

const ChatbotTrainingPage: React.FC = () => {
    const [trainingData, setTrainingData] = useState(chatbotTrainingData);
    const [activeLangTab, setActiveLangTab] = useState<LanguageKey>('en');
    const [isAdding, setIsAdding] = useState(false);
    const [newItem, setNewItem] = useState({ intent: '', question: '', answer: '' });

    const handleAddItem = () => {
        if(!newItem.intent || !newItem.question || !newItem.answer) return;
        const newEntry: ChatbotTrainingPair = { id: Date.now(), ...newItem };
        
        setTrainingData(prevData => ({
            ...prevData,
            [activeLangTab]: [newEntry, ...prevData[activeLangTab]]
        }));

        setNewItem({ intent: '', question: '', answer: '' });
        setIsAdding(false);
    };
    
    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">SIARA Training Panel</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content: Dataset Management */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold">Training Dataset (Q/A)</h2>
                            <button onClick={() => setIsAdding(!isAdding)} className="bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition">
                                {isAdding ? 'Cancel' : `Add to ${langMap[activeLangTab]}`}
                            </button>
                        </div>

                        {/* Language Tabs */}
                        <div className="border-b dark:border-gray-700 mb-4">
                            <nav className="flex space-x-2">
                                {(Object.keys(langMap) as LanguageKey[]).map(langKey => (
                                    <button
                                        key={langKey}
                                        onClick={() => setActiveLangTab(langKey)}
                                        className={`px-3 py-2 font-medium text-sm rounded-t-md ${activeLangTab === langKey ? 'border-b-2 border-primary-500 text-primary-500' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                                    >
                                        {langMap[langKey]}
                                    </button>
                                ))}
                            </nav>
                        </div>
                        
                        {isAdding && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 p-4 border rounded-lg dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                                <input type="text" placeholder="Intent (e.g., greeting)" value={newItem.intent} onChange={e => setNewItem({...newItem, intent: e.target.value})} className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600" />
                                <input type="text" placeholder="User Question" value={newItem.question} onChange={e => setNewItem({...newItem, question: e.target.value})} className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600" />
                                <input type="text" placeholder="Bot Answer" value={newItem.answer} onChange={e => setNewItem({...newItem, answer: e.target.value})} className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600" />
                                <div className="md:col-span-3 text-right">
                                    <button onClick={handleAddItem} className="bg-green-500 text-white py-2 px-4 rounded-lg">Save</button>
                                </div>
                            </div>
                        )}

                        <ResponsiveTable<ChatbotTrainingPair>
                            headers={['Intent', 'User Question', 'Bot Answer', 'Actions']}
                            data={trainingData[activeLangTab]}
                            renderRow={(item) => (
                                <tr key={item.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                    <td className="px-6 py-4">{item.intent}</td>
                                    <td className="px-6 py-4">{item.question}</td>
                                    <td className="px-6 py-4 truncate max-w-xs">{item.answer}</td>
                                    <td className="px-6 py-4 space-x-2">
                                        <button className="font-medium text-primary-600 dark:text-primary-500 hover:underline">Edit</button>
                                        <button className="font-medium text-red-600 dark:text-red-500 hover:underline">Delete</button>
                                    </td>
                                </tr>
                            )}
                        />
                    </div>
                     <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                        <h2 className="text-xl font-bold mb-4">Review & Learn</h2>
                        <p className="text-sm text-gray-500 mb-4">Approve new questions the bot learned from chats.</p>
                        <ul className="space-y-2">
                            <li className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                <span>"ফেরত দেওয়ার নিয়ম কি?"</span>
                                <div className="space-x-2">
                                    <button className="text-sm bg-green-500 text-white px-3 py-1 rounded">Approve</button>
                                    <button className="text-sm bg-red-500 text-white px-3 py-1 rounded">Reject</button>
                                </div>
                            </li>
                        </ul>
                     </div>
                </div>

                {/* Sidebar: Personality & Rules */}
                <div className="space-y-6">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                        <h2 className="text-xl font-bold mb-4">Personality Tuning</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block mb-1 font-medium text-sm">Friendliness</label>
                                <input type="range" min="0" max="100" defaultValue="80" className="w-full" />
                            </div>
                             <div>
                                <label className="block mb-1 font-medium text-sm">Humor</label>
                                <input type="range" min="0" max="100" defaultValue="30" className="w-full" />
                            </div>
                        </div>
                    </div>
                     <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                        <h2 className="text-xl font-bold mb-4">Forbidden Replies</h2>
                        <textarea rows={4} placeholder="Enter keywords or phrases the bot should never say..." className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"></textarea>
                    </div>
                     <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                        <h2 className="text-xl font-bold mb-4">Preferred Replies</h2>
                         <textarea rows={4} placeholder="Enter phrases the bot should prefer in certain situations..." className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"></textarea>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatbotTrainingPage;