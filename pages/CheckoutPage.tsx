
import React, { useState, useMemo, useEffect } from 'react';
import { useCart } from '../hooks/useCart';
import { useShop } from '../hooks/useShop'; // Live data
import { Link, useNavigate, useLocation } from 'react-router-dom';
import ClipboardCopyIcon from '../components/icons/ClipboardCopyIcon';
import ChevronDownIcon from '../components/icons/ChevronDownIcon';
import { useOrders } from '../hooks/useOrders';
import UploadCloudIcon from '../components/icons/UploadCloudIcon';
import ShoppingCartIcon from '../components/icons/ShoppingCartIcon';
import { Product } from '../types';
import { useSettings } from '../hooks/useSettings';
import { useAuth } from '../hooks/useAuth';
import { useProducts } from '../hooks/useProducts';

type CheckoutStep = 'shipping' | 'delivery' | 'payment';
type CheckoutItem = { product: Product, quantity: number, selectedSize?: string, selectedColor?: string, cartId?: string };

const CheckoutPage: React.FC = () => {
    const { cartItems: mainCartItems, totalPrice: mainCartTotal, cartCount: mainCartCount, clearCart, updateQuantity: updateCartQuantity, removeFromCart: removeFromMainCart } = useCart();
    const { shippingZones } = useShop();
    const { placeOrder } = useOrders();
    const { paymentMethods } = useSettings();
    const { user } = useAuth();
    const { reduceStock } = useProducts();
    const navigate = useNavigate();
    const location = useLocation();

    const enabledPaymentMethods = useMemo(() => paymentMethods.filter(p => p.enabled), [paymentMethods]);
    
    const isBuyNow = !!location.state?.buyNowItem;
    const [buyNowItem, setBuyNowItem] = useState<CheckoutItem | null>(location.state?.buyNowItem);

    const itemsToCheckout = useMemo(() => isBuyNow && buyNowItem ? [buyNowItem] : mainCartItems, [isBuyNow, buyNowItem, mainCartItems]);
    const cartCount = useMemo(() => itemsToCheckout.reduce((sum, item) => sum + item.quantity, 0), [itemsToCheckout]);
    const subtotal = useMemo(() => itemsToCheckout.reduce((sum, item) => sum + ('product' in item ? item.product.price : item.price) * item.quantity, 0), [itemsToCheckout]);
    
    const [step, setStep] = useState<CheckoutStep>('shipping');
    // Dynamic Shipping Logic
    const [selectedZoneId, setSelectedZoneId] = useState<number>(shippingZones[0]?.id || 0);
    const shippingCost = useMemo(() => shippingZones.find(z => z.id === selectedZoneId)?.cost || 0, [selectedZoneId, shippingZones]);

    const [paymentMethod, setPaymentMethod] = useState(enabledPaymentMethods[0]?.name || '');
    const [isPlacingOrder, setIsPlacingOrder] = useState(false);
    const [isSummaryOpen, setIsSummaryOpen] = useState(false);
    const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        fullName: user?.name || '',
        phone: '',
        address: '',
        notes: '',
        senderNumber: '',
        transactionId: '',
        paymentScreenshot: null as File | null,
    });
    
    const [errors, setErrors] = useState({
        phone: '',
        paymentScreenshot: ''
    });

    useEffect(() => {
        if (!isBuyNow && mainCartCount === 0) {
            navigate('/cart');
        }
    }, [mainCartCount, isBuyNow, navigate]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (name === 'phone') validatePhone(value);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        setScreenshotPreview(null);

        if (file) {
            const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
            if (!allowedTypes.includes(file.type)) {
                setErrors(prev => ({ ...prev, paymentScreenshot: 'Invalid file type. Use JPG, PNG, or PDF.' }));
                return;
            }
            if (file.size > 5 * 1024 * 1024) { // 5MB
                setErrors(prev => ({ ...prev, paymentScreenshot: 'File is too large. Max size is 5MB.' }));
                return;
            }
            if (file.type.startsWith('image/')) {
                setScreenshotPreview(URL.createObjectURL(file));
            }
        }
        setErrors(prev => ({ ...prev, paymentScreenshot: '' }));
        setFormData(prev => ({ ...prev, paymentScreenshot: file }));
    };

    const validatePhone = (phone: string) => {
        if (!/^(01[3-9])\d{8}$/.test(phone)) {
            setErrors(prev => ({ ...prev, phone: 'Please enter a valid 11-digit Bangladeshi number.'}));
        } else {
            setErrors(prev => ({ ...prev, phone: ''}));
        }
    };

    const isShippingValid = useMemo(() => formData.fullName && formData.phone && formData.address && !errors.phone, [formData, errors.phone]);
    const isPaymentValid = useMemo(() => formData.senderNumber && formData.transactionId && formData.paymentScreenshot && !errors.paymentScreenshot, [formData, errors.paymentScreenshot]);
    const total = subtotal + shippingCost;

    const handlePlaceOrder = () => {
        if (!isPaymentValid || isPlacingOrder) return;
        
        setIsPlacingOrder(true);
        
        const itemsToProcess = itemsToCheckout.map(item => {
             const product = 'product' in item ? item.product : item;
             return {
                 id: product.id,
                 quantity: item.quantity,
             }
        });

        setTimeout(() => {
            const orderId = placeOrder(
                { items: itemsToCheckout, total: total, shippingCost: shippingCost },
                { fullName: formData.fullName, phone: formData.phone, address: formData.address, notes: formData.notes },
                { paymentMethod: paymentMethod, senderNumber: formData.senderNumber, transactionId: formData.transactionId },
                user?.email
            );

            reduceStock(itemsToProcess);

            if (!isBuyNow) {
                clearCart();
            }
            
            setIsPlacingOrder(false);
            navigate(`/order-success/${orderId}`);
        }, 2000);
    };
    
    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text).then(() => {
            alert('Copied to clipboard!');
        });
    };
    
    const PaymentDetails = () => {
        const selectedMethodDetails = paymentMethods.find(p => p.name === paymentMethod);
        if (!selectedMethodDetails) return null;

        return (
            <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 animate-fade-in">
                <p className="text-sm mb-2">Please send <strong>৳{total.toFixed(2)}</strong> to the following {selectedMethodDetails.accountType} number:</p>
                <div className="flex items-center justify-between bg-white dark:bg-gray-800 p-3 rounded border dark:border-gray-600 mb-4">
                    <span className="font-mono font-bold text-lg tracking-wider">{selectedMethodDetails.accountNumber}</span>
                    <button onClick={() => copyToClipboard(selectedMethodDetails.accountNumber)} className="text-gray-500 hover:text-primary-500">
                        <ClipboardCopyIcon className="w-5 h-5" />
                    </button>
                </div>
                
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Your {paymentMethod} Number</label>
                        <input type="text" name="senderNumber" placeholder="017XXXXXXXX" value={formData.senderNumber} onChange={handleInputChange} className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-600"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Transaction ID</label>
                        <input type="text" name="transactionId" placeholder="e.g., 9J7HG6..." value={formData.transactionId} onChange={handleInputChange} className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-600"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Payment Screenshot</label>
                        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center hover:border-primary-500 transition cursor-pointer relative">
                            <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFileChange} accept="image/*" />
                            {screenshotPreview ? (
                                <div className="flex flex-col items-center">
                                    <img src={screenshotPreview} alt="Preview" className="h-32 object-contain mb-2 rounded" />
                                    <span className="text-xs text-green-500">Click to change</span>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center text-gray-500">
                                    <UploadCloudIcon className="w-8 h-8 mb-2" />
                                    <span className="text-sm">Upload Screenshot</span>
                                </div>
                            )}
                        </div>
                        {errors.paymentScreenshot && <p className="text-red-500 text-xs mt-1">{errors.paymentScreenshot}</p>}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col lg:flex-row gap-8">
                <div className="flex-grow space-y-6">
                    {/* Step 1: Shipping */}
                    <div className={`bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md transition-opacity ${step !== 'shipping' ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                        <h2 className="text-xl font-bold mb-4 flex items-center"><span className="bg-primary-600 text-white w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">1</span> Shipping Details</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input type="text" name="fullName" placeholder="Full Name" value={formData.fullName} onChange={handleInputChange} className="p-3 border rounded dark:bg-gray-700 dark:border-gray-600"/>
                            <div>
                                <input type="tel" name="phone" placeholder="Phone Number" value={formData.phone} onChange={handleInputChange} className={`w-full p-3 border rounded dark:bg-gray-700 dark:border-gray-600 ${errors.phone ? 'border-red-500' : ''}`}/>
                                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                            </div>
                            <textarea name="address" placeholder="Full Address" rows={3} value={formData.address} onChange={handleInputChange} className="md:col-span-2 p-3 border rounded dark:bg-gray-700 dark:border-gray-600"></textarea>
                            <textarea name="notes" placeholder="Order Notes (Optional)" rows={2} value={formData.notes} onChange={handleInputChange} className="md:col-span-2 p-3 border rounded dark:bg-gray-700 dark:border-gray-600"></textarea>
                        </div>
                        {step === 'shipping' && (
                            <button onClick={() => setStep('delivery')} disabled={!isShippingValid} className="mt-4 bg-primary-600 text-white py-2 px-6 rounded disabled:opacity-50 hover:bg-primary-700 transition">Next: Delivery Method</button>
                        )}
                    </div>

                    {/* Step 2: Delivery Zone */}
                    <div className={`bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md transition-opacity ${step !== 'delivery' ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                        <h2 className="text-xl font-bold mb-4 flex items-center"><span className="bg-primary-600 text-white w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">2</span> Delivery Area</h2>
                        <div className="space-y-3">
                            {shippingZones.map(zone => (
                                <label key={zone.id} className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition ${selectedZoneId === zone.id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'dark:border-gray-600'}`}>
                                    <div className="flex items-center">
                                        <input type="radio" name="shipping" checked={selectedZoneId === zone.id} onChange={() => setSelectedZoneId(zone.id)} className="text-primary-600 focus:ring-primary-500"/>
                                        <span className="ml-3 font-medium">{zone.zoneName}</span>
                                    </div>
                                    <span className="font-bold">৳{zone.cost}</span>
                                </label>
                            ))}
                        </div>
                        {step === 'delivery' && (
                            <div className="mt-4 flex gap-3">
                                <button onClick={() => setStep('shipping')} className="px-4 py-2 border rounded hover:bg-gray-100 dark:hover:bg-gray-700">Back</button>
                                <button onClick={() => setStep('payment')} className="bg-primary-600 text-white py-2 px-6 rounded hover:bg-primary-700">Next: Payment</button>
                            </div>
                        )}
                    </div>

                    {/* Step 3: Payment */}
                    <div className={`bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md transition-opacity ${step !== 'payment' ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                        <h2 className="text-xl font-bold mb-4 flex items-center"><span className="bg-primary-600 text-white w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">3</span> Payment</h2>
                        <div className="flex gap-4 mb-4">
                            {enabledPaymentMethods.map(method => (
                                <button 
                                    key={method.name} 
                                    onClick={() => setPaymentMethod(method.name)}
                                    className={`flex-1 p-4 border rounded-lg font-bold transition ${paymentMethod === method.name ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/30' : 'dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                                >
                                    {method.name}
                                </button>
                            ))}
                        </div>
                        <PaymentDetails />
                        {step === 'payment' && (
                            <div className="mt-6 flex gap-3">
                                <button onClick={() => setStep('delivery')} className="px-4 py-3 border rounded hover:bg-gray-100 dark:hover:bg-gray-700">Back</button>
                                <button onClick={handlePlaceOrder} disabled={!isPaymentValid || isPlacingOrder} className="flex-grow bg-primary-600 text-white py-3 px-6 rounded font-bold text-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center">
                                    {isPlacingOrder ? <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"></span> : null}
                                    {isPlacingOrder ? 'Placing Order...' : `Place Order (৳${total.toFixed(2)})`}
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Summary Sidebar */}
                <div className="lg:w-1/3">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md sticky top-24 p-6">
                        <h3 className="text-lg font-bold mb-4 border-b pb-2 dark:border-gray-700">Order Summary</h3>
                        <ul className="space-y-3 mb-4 max-h-60 overflow-y-auto">
                            {itemsToCheckout.map((item, idx) => (
                                <li key={idx} className="flex justify-between items-center text-sm">
                                    <div className="flex items-center">
                                        <span className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-xs mr-2">{item.quantity}x</span>
                                        <span className="truncate max-w-[150px]">{ 'product' in item ? item.product.name : item.name }</span>
                                    </div>
                                    <span>৳{(( 'product' in item ? item.product.price : item.price ) * item.quantity).toFixed(2)}</span>
                                </li>
                            ))}
                        </ul>
                        <div className="space-y-2 border-t pt-4 dark:border-gray-700 text-sm">
                            <div className="flex justify-between"><span>Subtotal</span><span>৳{subtotal.toFixed(2)}</span></div>
                            <div className="flex justify-between"><span>Shipping</span><span>৳{shippingCost.toFixed(2)}</span></div>
                            <div className="flex justify-between font-bold text-lg border-t pt-2 mt-2 dark:border-gray-700"><span>Total</span><span>৳{total.toFixed(2)}</span></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;
