
import React, { useState } from 'react';
import ResponsiveTable from '../components/ResponsiveTable';
import { useShop } from '../../hooks/useShop';
import { ShippingZone } from '../../types';

const ShippingPage: React.FC = () => {
    const { shippingZones, addShippingZone, deleteShippingZone, updateShippingZone } = useShop();
    const [isAdding, setIsAdding] = useState(false);
    const [newZone, setNewZone] = useState<Partial<ShippingZone>>({ zoneName: '', cost: 0, courier: 'Pathao' });

    const handleAdd = () => {
        if (!newZone.zoneName) return;
        addShippingZone({
            id: Date.now(),
            zoneName: newZone.zoneName,
            cost: Number(newZone.cost),
            courier: newZone.courier || 'Pathao',
            active: true
        });
        setIsAdding(false);
        setNewZone({ zoneName: '', cost: 0, courier: 'Pathao' });
    };

    const handleDelete = (zoneId: number) => {
        if (window.confirm('Delete this shipping zone?')) {
            deleteShippingZone(zoneId);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Shipping Zones</h1>
                <button onClick={() => setIsAdding(true)} className="bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition">
                    Add Zone
                </button>
            </div>

            {isAdding && (
                <div className="mb-6 p-4 bg-white dark:bg-gray-800 rounded-lg shadow flex gap-4 items-end">
                    <div>
                        <label className="block text-xs mb-1">Zone Name</label>
                        <input type="text" value={newZone.zoneName} onChange={e => setNewZone({...newZone, zoneName: e.target.value})} className="p-2 border rounded dark:bg-gray-700"/>
                    </div>
                    <div>
                        <label className="block text-xs mb-1">Cost (৳)</label>
                        <input type="number" value={newZone.cost} onChange={e => setNewZone({...newZone, cost: Number(e.target.value)})} className="p-2 border rounded dark:bg-gray-700"/>
                    </div>
                    <div>
                        <label className="block text-xs mb-1">Courier</label>
                        <input type="text" value={newZone.courier} onChange={e => setNewZone({...newZone, courier: e.target.value})} className="p-2 border rounded dark:bg-gray-700"/>
                    </div>
                    <button onClick={handleAdd} className="bg-green-500 text-white py-2 px-4 rounded">Save</button>
                    <button onClick={() => setIsAdding(false)} className="bg-gray-400 text-white py-2 px-4 rounded">Cancel</button>
                </div>
            )}
            
             <ResponsiveTable<ShippingZone>
                headers={['Zone Name', 'Shipping Cost (৳)', 'Courier', 'Status', 'Actions']}
                data={shippingZones}
                renderRow={(zone) => (
                     <tr key={zone.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700">
                        <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{zone.zoneName}</td>
                        <td className="px-6 py-4 font-semibold">৳{zone.cost.toFixed(2)}</td>
                        <td className="px-6 py-4">{zone.courier}</td>
                        <td className="px-6 py-4">{zone.active ? 'Active' : 'Inactive'}</td>
                        <td className="px-6 py-4 space-x-2">
                            <button className="font-medium text-primary-600 dark:text-primary-500 hover:underline">Edit</button>
                            <button onClick={() => handleDelete(zone.id)} className="font-medium text-red-600 dark:text-red-500 hover:underline">Delete</button>
                        </td>
                    </tr>
                )}
            />
        </div>
    );
};

export default ShippingPage;
