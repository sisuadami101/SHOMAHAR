import React from 'react';

const AddressesPage: React.FC = () => {
    // Mock data for addresses
    const addresses = [
        { id: 1, type: 'Home', details: '123/A, Dhanmondi, Dhaka - 1205', isDefault: true },
        { id: 2, type: 'Office', details: 'Level 5, ABC Tower, Gulshan 1, Dhaka', isDefault: false },
    ];

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
            <h1 className="text-2xl font-bold mb-6 border-b dark:border-gray-700 pb-4">My Addresses</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {addresses.map(address => (
                    <div key={address.id} className="border rounded-lg p-4 dark:border-gray-600 relative hover:shadow-md transition-shadow bg-gray-50 dark:bg-gray-700/50">
                        {address.isDefault && <span className="absolute top-3 right-3 text-xs bg-primary-100 text-primary-800 dark:bg-primary-900/50 dark:text-primary-300 font-medium px-2.5 py-1 rounded-full">Default</span>}
                        <h3 className="font-bold text-lg mb-1">{address.type}</h3>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">{address.details}</p>
                        <div className="mt-4 space-x-3">
                            <button className="text-sm font-semibold text-primary-500 hover:underline">Edit</button>
                            <button className="text-sm font-semibold text-red-500 hover:underline">Remove</button>
                        </div>
                    </div>
                ))}
            </div>

             <div className="mt-12 border-t pt-8 dark:border-gray-700">
                <h2 className="text-xl font-bold mb-4">Add New Address</h2>
                 <form className="space-y-4 max-w-lg">
                     <input type="text" placeholder="Full Address (e.g., 123/A, Dhanmondi)" required className="w-full p-3 border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition"/>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <input type="text" placeholder="City" required className="p-3 border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition"/>
                        <input type="text" placeholder="Postal Code" required className="p-3 border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition"/>
                     </div>
                    <div>
                        <button type="submit" className="bg-primary-600 text-white py-2.5 px-6 rounded-lg hover:bg-primary-700 transition font-semibold">Save Address</button>
                    </div>
                 </form>
            </div>

        </div>
    );
};

export default AddressesPage;