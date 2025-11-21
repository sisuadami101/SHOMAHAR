
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { useShop } from '../hooks/useShop';
import XIcon from '../components/icons/XIcon';
import ShoppingCartIcon from '../components/icons/ShoppingCartIcon';

const CartPage: React.FC = () => {
    const { cartItems, removeFromCart, updateQuantity, totalPrice, cartCount } = useCart();
    const { validateCoupon } = useShop();
    const [couponCode, setCouponCode] = useState('');
    const [discount, setDiscount] = useState(0);
    const [couponMessage, setCouponMessage] = useState('');

    const handleApplyCoupon = () => {
        const result = validateCoupon(couponCode, totalPrice);
        setCouponMessage(result.message);
        if (result.valid) {
            setDiscount(result.discount);
        } else {
            setDiscount(0);
        }
    };
    
    const shippingCost = totalPrice > 0 ? 60.00 : 0;
    const finalTotal = totalPrice + shippingCost - discount;

    return (
        <div className="container mx-auto px-4 py-8 md:py-12 pb-32 lg:pb-12">
            <div className="flex items-center mb-8">
                <ShoppingCartIcon className="w-8 h-8 mr-3 text-primary-500" />
                <h1 className="text-3xl font-bold">Your Shopping Cart</h1>
            </div>
            {cartCount > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    {/* Cart Items Table */}
                    <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 dark:bg-gray-700/50">
                                    <tr>
                                        <th className="p-4 font-semibold">Product</th>
                                        <th className="p-4 font-semibold text-center">Price</th>
                                        <th className="p-4 font-semibold text-center">Quantity</th>
                                        <th className="p-4 font-semibold text-right">Total</th>
                                        <th className="p-4"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {cartItems.map(item => (
                                        <tr key={item.cartId} className="border-t dark:border-gray-700">
                                            <td className="p-4 flex items-center">
                                                <img src={item.images[0]} alt={item.name} className="w-16 h-16 object-cover rounded-md mr-4 hidden sm:block"/>
                                                <div>
                                                    <Link to={`/product/${item.id}`} className="font-semibold hover:text-primary-500">{item.name}</Link>
                                                    {(item.selectedSize || item.selectedColor) && (
                                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                                            {item.selectedSize}{item.selectedSize && item.selectedColor && ', '}{item.selectedColor}
                                                        </p>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="p-4 text-center">৳{item.price.toFixed(2)}</td>
                                            <td className="p-4">
                                                <div className="flex items-center justify-center">
                                                    <button onClick={() => updateQuantity(item.cartId, item.quantity - 1)} className="px-3 py-1 border dark:border-gray-600 rounded-l-md hover:bg-gray-100 dark:hover:bg-gray-700">-</button>
                                                    <span className="px-4 py-1 border-t border-b dark:border-gray-600">{item.quantity}</span>
                                                    <button onClick={() => updateQuantity(item.cartId, item.quantity + 1)} className="px-3 py-1 border dark:border-gray-600 rounded-r-md hover:bg-gray-100 dark:hover:bg-gray-700">+</button>
                                                </div>
                                            </td>
                                            <td className="p-4 font-bold text-right">৳{(item.price * item.quantity).toFixed(2)}</td>
                                            <td className="p-4 text-right">
                                                <button onClick={() => removeFromCart(item.cartId)} className="text-gray-400 hover:text-red-500">
                                                    <XIcon className="w-5 h-5" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    {/* Order Summary */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md h-fit lg:sticky lg:top-24">
                        <h2 className="text-xl font-bold border-b pb-4 mb-4 dark:border-gray-700">Order Summary</h2>
                        <div className="space-y-2">
                             <div className="flex justify-between">
                                <span>Subtotal ({cartCount} items)</span>
                                <span>৳{totalPrice.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Shipping (Est.)</span>
                                <span>৳{shippingCost.toFixed(2)}</span>
                            </div>
                            {discount > 0 && (
                                <div className="flex justify-between text-green-500 font-medium">
                                    <span>Discount</span>
                                    <span>- ৳{discount.toFixed(2)}</span>
                                </div>
                            )}
                        </div>
                       
                        <div className="flex justify-between font-bold text-lg border-t pt-4 mt-4 dark:border-gray-700">
                            <span>Total</span>
                            <span>৳{finalTotal.toFixed(2)}</span>
                        </div>

                        <div className="mt-6">
                            <label htmlFor="coupon" className="font-semibold text-sm">Have a coupon?</label>
                            <div className="flex mt-1">
                                <input type="text" id="coupon" placeholder="Enter coupon code" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-l-md focus:outline-none dark:bg-gray-700 dark:border-gray-600"/>
                                <button onClick={handleApplyCoupon} className="bg-gray-200 dark:bg-gray-600 font-semibold px-4 py-2 rounded-r-md hover:bg-gray-300 dark:hover:bg-gray-500 text-sm">Apply</button>
                            </div>
                            {couponMessage && <p className={`text-xs mt-1 ${discount > 0 ? 'text-green-500' : 'text-red-500'}`}>{couponMessage}</p>}
                        </div>

                        <Link to="/checkout" className="hidden lg:block">
                            <button className="w-full bg-primary-600 text-white py-3 mt-6 rounded-lg hover:bg-primary-700 transition font-bold text-lg">
                                Proceed to Checkout
                            </button>
                        </Link>
                    </div>
                    
                    {/* Mobile Sticky Footer */}
                    <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 p-4 border-t dark:border-gray-700 shadow-[0_-2px_5px_rgba(0,0,0,0.1)]">
                        <div className="flex justify-between items-center mb-2">
                            <div>
                                <span className="font-semibold">Total</span>
                                <p className="font-bold text-lg">৳{finalTotal.toFixed(2)}</p>
                            </div>
                             <Link to="/checkout" className="block text-center bg-primary-600 text-white py-3 px-8 rounded-lg hover:bg-primary-700 transition font-bold">
                                Checkout
                            </Link>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                    <h2 className="text-2xl">Your cart is empty.</h2>
                    <p className="text-gray-500 dark:text-gray-400 mt-2">Looks like you haven't added anything to your cart yet.</p>
                    <Link to="/">
                        <button className="bg-primary-600 text-white py-3 px-6 mt-6 rounded-lg hover:bg-primary-700 transition font-bold">
                            Continue Shopping
                        </button>
                    </Link>
                </div>
            )}
        </div>
    );
};

export default CartPage;
