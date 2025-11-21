import React from 'react';

const ProfilePage: React.FC = () => {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
            <h1 className="text-2xl font-bold mb-6 border-b dark:border-gray-700 pb-4">My Profile</h1>
            <form>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block mb-1 font-medium text-sm text-gray-600 dark:text-gray-400">Full Name</label>
                        <input type="text" defaultValue="Siam Ahmed" className="w-full p-3 border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition"/>
                    </div>
                     <div>
                        <label className="block mb-1 font-medium text-sm text-gray-600 dark:text-gray-400">Email Address</label>
                        <input type="email" defaultValue="siam@example.com" disabled className="w-full p-3 border rounded-md bg-gray-100 dark:bg-gray-900/50 dark:border-gray-600 cursor-not-allowed"/>
                    </div>
                    <div>
                        <label className="block mb-1 font-medium text-sm text-gray-600 dark:text-gray-400">Phone Number</label>
                        <input type="tel" defaultValue="+8801712345678" className="w-full p-3 border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition"/>
                    </div>
                </div>
                <div className="mt-8">
                     <button type="submit" className="bg-primary-600 text-white py-2.5 px-6 rounded-lg hover:bg-primary-700 transition font-semibold">Save Changes</button>
                </div>
            </form>
            <div className="mt-12 border-t pt-8 dark:border-gray-700">
                <h2 className="text-xl font-bold mb-4">Change Password</h2>
                 <form className="space-y-4 max-w-sm">
                     <div>
                        <label className="block mb-1 font-medium text-sm text-gray-600 dark:text-gray-400">Current Password</label>
                        <input type="password" placeholder="••••••••" className="w-full p-3 border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition"/>
                    </div>
                     <div>
                        <label className="block mb-1 font-medium text-sm text-gray-600 dark:text-gray-400">New Password</label>
                        <input type="password" placeholder="••••••••" className="w-full p-3 border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition"/>
                    </div>
                    <div>
                        <button type="submit" className="bg-gray-700 text-white py-2 px-5 rounded-lg hover:bg-gray-800 dark:bg-gray-600 dark:hover:bg-gray-500 transition font-semibold">Update Password</button>
                    </div>
                 </form>
            </div>
        </div>
    );
};

export default ProfilePage;