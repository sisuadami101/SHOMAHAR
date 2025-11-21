import React, { useState, useRef, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { adminChatSessions, chatbotReportStats } from '../../data/adminMockData';
import { AdminChatSession, ChatMessage } from '../../types';
import StatCard from '../components/StatCard';
import SendIcon from '../../components/icons/SendIcon';
import MessageCircleIcon from '../../components/icons/MessageCircleIcon';
import PackageIcon from '../../components/icons/PackageIcon';


const ChatbotAdminPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState('monitor');
    const [sessions, setSessions] = useState<AdminChatSession[]>(adminChatSessions);
    const [selectedSession, setSelectedSession] = useState<AdminChatSession | null>(sessions[0] || null);
    const [adminMessage, setAdminMessage] = useState('');
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [selectedSession?.messages]);

    const handleSelectSession = (session: AdminChatSession) => {
        setSelectedSession(session);
    };
    
    const handleAdminSendMessage = () => {
        if (!adminMessage.trim() || !selectedSession) return;
        
        const newMessage: ChatMessage = {
            id: Date.now(),
            sender: 'admin',
            content: { type: 'text', text: adminMessage },
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        const updatedSession: AdminChatSession = {
            ...selectedSession,
            messages: [...selectedSession.messages, newMessage],
            lastMessage: adminMessage,
        };

        setSelectedSession(updatedSession);
        setSessions(sessions.map(s => s.id === updatedSession.id ? updatedSession : s));
        setAdminMessage('');
    };

    const getMoodEmoji = (mood: 'happy' | 'neutral' | 'frustrated') => {
        switch (mood) {
            case 'happy': return '😊';
            case 'neutral': return '😐';
            case 'frustrated': return '😠';
            default: return '😐';
        }
    };

    const MonitorTab = () => (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-200px)]">
            {/* Sessions List */}
            <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-y-auto">
                <div className="p-4 border-b dark:border-gray-700">
                    <h3 className="font-bold">Live Chats</h3>
                </div>
                <ul className="divide-y dark:divide-gray-700">
                    {sessions.filter(s => s.status === 'active').map(session => (
                        <li key={session.id} onClick={() => handleSelectSession(session)} className={`p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 ${selectedSession?.id === session.id ? 'bg-primary-50 dark:bg-primary-900/30' : ''}`}>
                            <p className="font-semibold truncate">
                                {getMoodEmoji(session.mood)} {session.customerName}
                            </p>
                            <p className="text-sm text-gray-500 truncate">{session.lastMessage}</p>
                            <p className="text-xs text-right text-gray-400">{session.timestamp}</p>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Chat Transcript */}
            {selectedSession ? (
            <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow-md flex flex-col">
                <div className="p-4 border-b dark:border-gray-700">
                    <h3 className="font-bold">{selectedSession.customerName}</h3>
                    <p className="text-sm text-gray-500">{selectedSession.customerEmail}</p>
                </div>
                <div className="flex-grow p-4 overflow-y-auto space-y-4">
                    {selectedSession.messages.map(msg => (
                        <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {msg.sender !== 'user' && <div className={`w-8 h-8 rounded-full flex-shrink-0 text-white flex items-center justify-center text-sm font-bold ${msg.sender === 'bot' ? 'bg-gray-400' : 'bg-primary-500'}`}>{msg.sender === 'bot' ? 'S' : 'A'}</div>}
                            <div className={`rounded-lg px-3 py-2 max-w-[80%] break-words ${msg.sender === 'user' ? 'bg-blue-500 text-white' : (msg.sender === 'admin' ? 'bg-primary-500 text-white' : 'bg-gray-200 dark:bg-gray-700')}`}>
                                {msg.content.type === 'text' && <p>{msg.content.text}</p>}
                                <p className="text-xs text-right opacity-70 mt-1">{msg.timestamp}</p>
                            </div>
                        </div>
                    ))}
                     <div ref={chatEndRef}></div>
                </div>
                <div className="p-4 border-t dark:border-gray-700 flex items-center gap-2">
                    <input type="text" value={adminMessage} onChange={(e) => setAdminMessage(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleAdminSendMessage()} placeholder="Override reply as Admin..." className="flex-grow p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"/>
                    <button onClick={handleAdminSendMessage} className="bg-primary-600 text-white p-2 rounded-lg"><SendIcon/></button>
                </div>
            </div>
            ) : (
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow-md flex items-center justify-center"><p>Select a chat to view</p></div>
            )}
            {/* AI Analysis */}
            {selectedSession && (
            <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 space-y-4 overflow-y-auto">
                <h3 className="font-bold border-b pb-2 dark:border-gray-700">AI Analysis</h3>
                <div>
                    <h4 className="font-semibold text-sm mb-1">Current Mood</h4>
                    <p className="text-2xl">{getMoodEmoji(selectedSession.mood)} <span className="capitalize text-lg">{selectedSession.mood}</span></p>
                </div>
                <div className="mb-4">
                    <h4 className="font-semibold text-sm mb-2">Emotion Trend</h4>
                    <ResponsiveContainer width="100%" height={100}>
                         <AreaChart data={selectedSession.emotionTrend.map(e => ({...e, moodValue: e.mood === 'happy' ? 1 : e.mood === 'neutral' ? 0 : -1}))}>
                             <Tooltip 
                                contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', border: 'none', color: '#fff', fontSize: '12px', padding: '5px' }} 
                                labelFormatter={() => ''}
                                formatter={(value: number) => [value === 1 ? 'Happy' : value === 0 ? 'Neutral' : 'Frustrated', 'Mood']}
                              />
                             <Area type="monotone" dataKey="moodValue" stroke="#4F46E5" fill="#4F46E5" fillOpacity={0.3} />
                         </AreaChart>
                    </ResponsiveContainer>
                </div>
                <div>
                    <h4 className="font-semibold text-sm mb-2">AI Suggestions</h4>
                    <ul className="text-sm space-y-2">
                        {selectedSession.mood === 'frustrated' && <li className="p-2 bg-yellow-100 dark:bg-yellow-900/50 rounded text-yellow-800 dark:text-yellow-300">Offer 10% discount coupon.</li>}
                        <li className="p-2 bg-gray-100 dark:bg-gray-700 rounded">Provide link to refund policy.</li>
                        <li className="p-2 bg-gray-100 dark:bg-gray-700 rounded">Escalate to human agent.</li>
                    </ul>
                </div>
            </div>
            )}
        </div>
    );
    
     const ReportsTab = () => (
        <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                 <StatCard title="Total Chats" value={chatbotReportStats.totalChats.value} change={chatbotReportStats.totalChats.change} changeType={chatbotReportStats.totalChats.changeType as any} icon={<MessageCircleIcon />} />
                 <StatCard title="Resolved by Bot" value={chatbotReportStats.resolvedChats.value} change={chatbotReportStats.resolvedChats.change} changeType={chatbotReportStats.resolvedChats.changeType as any} icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>} />
                 <StatCard title="Avg. Response Time" value={chatbotReportStats.avgResponseTime.value} change={chatbotReportStats.avgResponseTime.change} changeType={chatbotReportStats.avgResponseTime.changeType as any} icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>} />
                 <StatCard title="Sales from Bot" value={chatbotReportStats.salesFromBot.value} change={chatbotReportStats.salesFromBot.change} changeType={chatbotReportStats.salesFromBot.changeType as any} icon={<PackageIcon />} />
            </div>
             {/* Add charts here */}
        </div>
    );

    const renderContent = () => {
        switch (activeTab) {
            case 'monitor': return <MonitorTab />;
            case 'history': return <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-lg">Full chat history will be available here.</div>;
            case 'reports': return <ReportsTab />;
            default: return null;
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                 <h1 className="text-3xl font-bold">SIARA Management</h1>
            </div>
            <div className="border-b dark:border-gray-700 mb-6">
                <nav className="flex space-x-4">
                    <button onClick={() => setActiveTab('monitor')} className={`px-3 py-2 font-medium rounded-t-md ${activeTab === 'monitor' ? 'border-b-2 border-primary-500 text-primary-500' : 'text-gray-500'}`}>Live Monitor</button>
                    <button onClick={() => setActiveTab('history')} className={`px-3 py-2 font-medium rounded-t-md ${activeTab === 'history' ? 'border-b-2 border-primary-500 text-primary-500' : 'text-gray-500'}`}>Chat History</button>
                    <button onClick={() => setActiveTab('reports')} className={`px-3 py-2 font-medium rounded-t-md ${activeTab === 'reports' ? 'border-b-2 border-primary-500 text-primary-500' : 'text-gray-500'}`}>Reports & Analytics</button>
                </nav>
            </div>
            <div>
                {renderContent()}
            </div>
        </div>
    );
};

export default ChatbotAdminPage;
