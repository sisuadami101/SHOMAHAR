
import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { adminUsers } from '../../data/adminMockData';
import { AdminUser } from '../../types';
import SaveIcon from '../../components/icons/SaveIcon';
import UploadCloudIcon from '../../components/icons/UploadCloudIcon';

const UserEditPage: React.FC = () => {
    const { userId } = useParams<{ userId: string }>();
    const navigate = useNavigate();
    const isNew = userId === 'new';
    
    const getInitialUserState = (): AdminUser => {
        if (!isNew) {
            const user = adminUsers.find(u => u.id === parseInt(userId || ''));
            if (user) return JSON.parse(JSON.stringify(user));
        }
        return {
            id: Date.now(), name: '', email: '', avatar: `https://i.pravatar.cc/150?u=new-${Date.now()}`, role: 'Customer',
            status: 'Active', membership: 'None', loyaltyPoints: 0, lastLogin: 'Never',
            joinedDate: new Date().toISOString().split('T')[0], verification: { email: false, phone: false },
            loginHistory: [], adminNotes: ''
        };
    };

    const [user, setUser] = useState<AdminUser>(getInitialUserState());

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setUser(prev => ({ ...prev, [name]: value }));
    };

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setUser(prev => ({ ...prev, avatar: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = () => {
        console.log('Saving user:', user);
        alert(`${user.name} saved successfully!`);
        navigate('/admin/users');
    };

    if (!isNew && !user.name) {
        return <div>User not found</div>;
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">{isNew ? 'Add New User' : `Edit User: ${user.name}`}</h1>
                <button onClick={handleSave} className="bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition flex items-center gap-2">
                    <SaveIcon className="w-5 h-5"/>
                    Save Changes
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                        <h2 className="text-xl font-bold mb-4">User Details</h2>
                        <div className="flex items-center gap-6">
                            <div className="relative">
                                <img src={user.avatar} alt={user.name} className="w-24 h-24 rounded-full"/>
                                <label htmlFor="avatar-upload" className="absolute bottom-0 right-0 bg-gray-700 text-white p-1.5 rounded-full cursor-pointer hover:bg-gray-600">
                                    <UploadCloudIcon className="w-4 h-4"/>
                                </label>
                                <input type="file" id="avatar-upload" className="hidden" onChange={handleAvatarChange} accept="image/*"/>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-grow">
                                <div>
                                    <label className="block mb-1 text-sm font-medium">Full Name</label>
                                    <input type="text" name="name" value={user.name} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"/>
                                </div>
                                 <div>
                                    <label className="block mb-1 text-sm font-medium">Email Address</label>
                                    <input type="email" name="email" value={user.email} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"/>
                                </div>
                            </div>
                        </div>
                    </div>
                     <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                        <h2 className="text-xl font-bold mb-4">Login & Activity History</h2>
                         <div className="overflow-x-auto max-h-60">
                            <table className="w-full text-sm">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th className="px-4 py-2">Timestamp</th>
                                        <th className="px-4 py-2">IP Address</th>
                                        <th className="px-4 py-2">Device</th>
                                        <th className="px-4 py-2">Location</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {user.loginHistory.map(log => (
                                        <tr key={log.id} className="border-b dark:border-gray-700">
                                            <td className="px-4 py-2">{log.timestamp}</td>
                                            <td className="px-4 py-2 font-mono">{log.ip}</td>
                                            <td className="px-4 py-2">{log.device}</td>
                                            <td className="px-4 py-2">{log.location}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                             {user.loginHistory.length === 0 && <p className="text-center p-4 text-gray-500">No login history found.</p>}
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                        <h2 className="text-xl font-bold mb-4">Account Management</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block mb-1 font-medium text-sm">Status</label>
                                <select name="status" value={user.status} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600">
                                    <option>Active</option><option>Suspended</option><option>Inactive</option>
                                </select>
                            </div>
                            <div>
                                <label className="block mb-1 font-medium text-sm">Role</label>
                                <select name="role" value={user.role} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600">
                                    <option>Customer</option><option>VIP</option><option>Staff</option><option>Admin</option>
                                </select>
                            </div>
                             <div>
                                <label className="block mb-1 font-medium text-sm">Membership Tier</label>
                                <select name="membership" value={user.membership} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600">
                                    <option>None</option><option>Gold</option><option>Platinum</option>
                                </select>
                            </div>
                            <div>
                                <label className="block mb-1 font-medium text-sm">Loyalty Points</label>
                                <input type="number" name="loyaltyPoints" value={user.loyaltyPoints} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"/>
                            </div>
                        </div>
                    </div>
                     <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                        <h2 className="text-xl font-bold mb-4">Admin Notes</h2>
                        <textarea name="adminNotes" value={user.adminNotes} onChange={handleInputChange} rows={4} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600" placeholder="Internal notes about this user..."></textarea>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserEditPage;
