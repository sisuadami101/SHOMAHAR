
import React, { useState } from 'react';
import { useShop } from '../../hooks/useShop';
import ResponsiveTable from '../components/ResponsiveTable';
import { Coupon } from '../../types';

const MarketingPage: React.FC = () => {
    const { coupons, addCoupon, deleteCoupon } = useShop();
    const [isAdding, setIsAdding] = useState(false);
    const [newCoupon, setNewCoupon] = useState<Partial<Coupon>>({ 
        code: '', discountType: 'percentage', discountValue: 0, minPurchase: 0, isActive: true 
    });

    const handleAdd = () => {
        if (!newCoupon.code || !newCoupon.discountValue) return;
        addCoupon({
            id: Date.now().toString(),
            code: newCoupon.code.toUpperCase(),
            discountType: newCoupon.discountType as 'percentage' | 'fixed',
            discountValue: Number(newCoupon.discountValue),
            minPurchase: Number(newCoupon.minPurchase),
            isActive: true,
            usageCount: 0
        });
        setIsAdding(false);
        setNewCoupon({ code: '', discountType: 'percentage', discountValue: 0, minPurchase: 0, isActive: true });
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Marketing & Coupons</h1>
                <button onClick={() => setIsAdding(true)} className="bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition">
                    Create Coupon
                </button>
            </div>

            {isAdding && (
                <div className="mb-6 p-4 bg-white dark:bg-gray-800 rounded-lg shadow grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                    <div>
                        <label className="block text-sm mb-1">Code</label>
                        <input type="text" value={newCoupon.code} onChange={e => setNewCoupon({...newCoupon, code: e.target.value})} className="w-full p-2 border rounded dark:bg-gray-700"/>
                    </div>
                    <div>
                        <label className="block text-sm mb-1">Type</label>
                        <select value={newCoupon.discountType} onChange={e => setNewCoupon({...newCoupon, discountType: e.target.value as any})} className="w-full p-2 border rounded dark:bg-gray-700">
                            <option value="percentage">Percentage (%)</option>
                            <option value="fixed">Fixed Amount (৳)</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm mb-1">Value</label>
                        <input type="number" value={newCoupon.discountValue} onChange={e => setNewCoupon({...newCoupon, discountValue: Number(e.target.value)})} className="w-full p-2 border rounded dark:bg-gray-700"/>
                    </div>
                    <div>
                        <label className="block text-sm mb-1">Min Purchase</label>
                        <input type="number" value={newCoupon.minPurchase} onChange={e => setNewCoupon({...newCoupon, minPurchase: Number(e.target.value)})} className="w-full p-2 border rounded dark:bg-gray-700"/>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={handleAdd} className="bg-green-600 text-white py-2 px-4 rounded">Save</button>
                        <button onClick={() => setIsAdding(false)} className="bg-gray-400 text-white py-2 px-4 rounded">Cancel</button>
                    </div>
                </div>
            )}

             <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="px-6 py-3">Code</th>
                            <th className="px-6 py-3">Discount</th>
                            <th className="px-6 py-3">Min Purchase</th>
                            <th className="px-6 py-3">Usage</th>
                            <th className="px-6 py-3">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {coupons.map(coupon => (
                            <tr key={coupon.id} className="border-b dark:border-gray-700">
                                <td className="px-6 py-4 font-bold text-primary-600">{coupon.code}</td>
                                <td className="px-6 py-4">
                                    {coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `৳${coupon.discountValue}`}
                                </td>
                                <td className="px-6 py-4">৳{coupon.minPurchase}</td>
                                <td className="px-6 py-4">{coupon.usageCount}</td>
                                <td className="px-6 py-4">
                                    <button onClick={() => deleteCoupon(coupon.id)} className="text-red-500 hover:underline">Delete</button>
                                </td>
                            </tr>
                        ))}
                        {coupons.length === 0 && <tr><td colSpan={5} className="p-4 text-center">No coupons active.</td></tr>}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default MarketingPage;
