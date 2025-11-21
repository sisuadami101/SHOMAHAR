
import React, { createContext, useState, ReactNode, useEffect } from 'react';
import { Category, ShippingZone, Coupon, Review } from '../types';
import { categories as initialCategories, reviews as initialReviews } from '../data/mockData';
import { adminShippingZones } from '../data/adminMockData';

interface ShopContextType {
    // Categories
    categories: Category[];
    addCategory: (category: Category) => void;
    updateCategory: (id: string, updatedCategory: Partial<Category>) => void;
    deleteCategory: (id: string) => void;
    
    // Shipping
    shippingZones: ShippingZone[];
    addShippingZone: (zone: ShippingZone) => void;
    updateShippingZone: (id: number, updatedZone: Partial<ShippingZone>) => void;
    deleteShippingZone: (id: number) => void;

    // Coupons
    coupons: Coupon[];
    addCoupon: (coupon: Coupon) => void;
    deleteCoupon: (id: string) => void;
    validateCoupon: (code: string, orderTotal: number) => { valid: boolean; discount: number; message: string };

    // Reviews
    reviews: Review[];
    addReview: (review: Review) => void;
    updateReviewStatus: (id: number, status: Review['status']) => void;
    deleteReview: (id: number) => void;
    getReviewsForProduct: (productId: number) => Review[];
}

export const ShopContext = createContext<ShopContextType | undefined>(undefined);

export const ShopProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    // --- Categories State ---
    const [categories, setCategories] = useState<Category[]>([]);
    // --- Shipping State ---
    const [shippingZones, setShippingZones] = useState<ShippingZone[]>([]);
    // --- Coupons State ---
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    // --- Reviews State ---
    const [reviews, setReviews] = useState<Review[]>([]);

    // Initial Load
    useEffect(() => {
        // Categories
        const savedCats = localStorage.getItem('somahar-categories');
        if (savedCats) setCategories(JSON.parse(savedCats));
        else setCategories(initialCategories);

        // Shipping
        const savedZones = localStorage.getItem('somahar-shipping-zones');
        if (savedZones) setShippingZones(JSON.parse(savedZones));
        else setShippingZones(adminShippingZones.map(z => ({ ...z, active: true })));

        // Coupons
        const savedCoupons = localStorage.getItem('somahar-coupons');
        if (savedCoupons) setCoupons(JSON.parse(savedCoupons));
        else setCoupons([
            { id: 'c1', code: 'SOMAHAR10', discountType: 'percentage', discountValue: 10, isActive: true, usageCount: 0, minPurchase: 500 }
        ]);

        // Reviews
        const savedReviews = localStorage.getItem('somahar-reviews');
        if (savedReviews) setReviews(JSON.parse(savedReviews));
        else {
            // Map mock reviews to have status and IDs
            const formattedReviews: Review[] = initialReviews.map(r => ({ 
                ...r, 
                status: 'Approved' 
            })); 
            setReviews(formattedReviews);
        }
    }, []);

    // Persist Changes
    useEffect(() => { if (categories.length > 0) localStorage.setItem('somahar-categories', JSON.stringify(categories)) }, [categories]);
    useEffect(() => { if (shippingZones.length > 0) localStorage.setItem('somahar-shipping-zones', JSON.stringify(shippingZones)) }, [shippingZones]);
    useEffect(() => { if (coupons.length > 0) localStorage.setItem('somahar-coupons', JSON.stringify(coupons)) }, [coupons]);
    useEffect(() => { if (reviews.length > 0) localStorage.setItem('somahar-reviews', JSON.stringify(reviews)) }, [reviews]);

    // --- Category Actions ---
    const addCategory = (category: Category) => setCategories(prev => [...prev, category]);
    const updateCategory = (id: string, updated: Partial<Category>) => {
        setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updated } : c));
    };
    const deleteCategory = (id: string) => setCategories(prev => prev.filter(c => c.id !== id));

    // --- Shipping Actions ---
    const addShippingZone = (zone: ShippingZone) => setShippingZones(prev => [...prev, zone]);
    const updateShippingZone = (id: number, updated: Partial<ShippingZone>) => {
        setShippingZones(prev => prev.map(z => z.id === id ? { ...z, ...updated } : z));
    };
    const deleteShippingZone = (id: number) => setShippingZones(prev => prev.filter(z => z.id !== id));

    // --- Coupon Actions ---
    const addCoupon = (coupon: Coupon) => setCoupons(prev => [...prev, coupon]);
    const deleteCoupon = (id: string) => setCoupons(prev => prev.filter(c => c.id !== id));
    
    const validateCoupon = (code: string, orderTotal: number) => {
        const coupon = coupons.find(c => c.code.toUpperCase() === code.toUpperCase() && c.isActive);
        if (!coupon) return { valid: false, discount: 0, message: 'Invalid coupon code.' };
        
        if (coupon.minPurchase && orderTotal < coupon.minPurchase) {
            return { valid: false, discount: 0, message: `Minimum purchase of ৳${coupon.minPurchase} required.` };
        }

        let discount = 0;
        if (coupon.discountType === 'percentage') {
            discount = (orderTotal * coupon.discountValue) / 100;
        } else {
            discount = coupon.discountValue;
        }

        // Increment usage count (simplified)
        setCoupons(prev => prev.map(c => c.id === coupon.id ? { ...c, usageCount: c.usageCount + 1 } : c));

        return { valid: true, discount, message: 'Coupon applied successfully!' };
    };

    // --- Review Actions ---
    const addReview = (review: Review) => setReviews(prev => [review, ...prev]);
    const updateReviewStatus = (id: number, status: Review['status']) => {
        setReviews(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    };
    const deleteReview = (id: number) => setReviews(prev => prev.filter(r => r.id !== id));
    
    const getReviewsForProduct = (productId: number) => {
        return reviews.filter(r => r.productId === productId && r.status === 'Approved');
    };

    return (
        <ShopContext.Provider value={{
            categories, addCategory, updateCategory, deleteCategory,
            shippingZones, addShippingZone, updateShippingZone, deleteShippingZone,
            coupons, addCoupon, deleteCoupon, validateCoupon,
            reviews, addReview, updateReviewStatus, deleteReview, getReviewsForProduct
        }}>
            {children}
        </ShopContext.Provider>
    );
};
