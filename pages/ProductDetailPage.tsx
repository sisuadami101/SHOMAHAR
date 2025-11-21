
import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts';
import { useCart } from '../hooks/useCart';
import { useWishlist } from '../hooks/useWishlist';
import { useLanguage } from '../hooks/useLanguage';
import { useShop } from '../hooks/useShop';
import StarIcon from '../components/icons/StarIcon';
import HeartIcon from '../components/icons/HeartIcon';
import TruckIcon from '../components/icons/TruckIcon';
import ShieldCheckIcon from '../components/icons/ShieldCheckIcon';

const ProductDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { products } = useProducts();
    const { addReview, getReviewsForProduct } = useShop();
    const product = products.find(p => p.id === parseInt(id || ''));
    
    const { addToCart } = useCart();
    const { addToWishlist, isInWishlist, removeFromWishlist } = useWishlist();
    const { language, t } = useLanguage();
    const navigate = useNavigate();

    const [quantity, setQuantity] = useState(1);
    const [selectedImage, setSelectedImage] = useState(product?.images[0]);
    const [selectedColor, setSelectedColor] = useState<string>();
    const [selectedSize, setSelectedSize] = useState<string>();
    
    // Review Form State
    const [newReview, setNewReview] = useState({ rating: 5, comment: '', author: '' });

    const reviews = useMemo(() => product ? getReviewsForProduct(product.id) : [], [product, getReviewsForProduct]);

    const { availableSizes, availableColors } = useMemo(() => {
        if (!product || !product.variants) return { availableSizes: [], availableColors: [] };
        const sizes = new Set<string>();
        const colors = new Set<string>();
        product.variants.forEach(variant => {
            if (variant.options.Size) sizes.add(variant.options.Size);
            if (variant.options.Color) colors.add(variant.options.Color);
        });
        return { availableSizes: Array.from(sizes), availableColors: Array.from(colors) };
    }, [product]);

    // Set defaults on load
    useMemo(() => {
        if (availableColors.length) setSelectedColor(availableColors[0]);
        if (availableSizes.length) setSelectedSize(availableSizes[0]);
    }, [availableColors, availableSizes]);

    if (!product) return <div className="text-center py-40 text-2xl font-light">Product not found</div>;

    const handleAddToCart = () => addToCart(product, quantity, selectedSize, selectedColor);
    
    const handleBuyNow = () => {
        addToCart(product, quantity, selectedSize, selectedColor);
        navigate('/checkout');
    };

    const handleSubmitReview = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newReview.author || !newReview.comment) return alert('Please fill all fields');
        
        addReview({
            id: Date.now(),
            productId: product.id,
            author: newReview.author,
            rating: newReview.rating,
            comment: newReview.comment,
            date: new Date().toISOString().split('T')[0],
            status: 'Pending'
        });
        alert('Review submitted for approval!');
        setNewReview({ rating: 5, comment: '', author: '' });
    };

    const isWishlisted = isInWishlist(product.id);
    const displayName = language === 'bn' ? (product.name_bn || product.name_en) : product.name_en;
    const description = language === 'bn' ? product.description_bn : product.description_en;

    return (
        <div className="bg-white dark:bg-gray-900 min-h-screen">
            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                    {/* Sticky Image Gallery */}
                    <div className="lg:sticky lg:top-24 h-fit space-y-4">
                        <div className="rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 shadow-lg relative aspect-[4/5] lg:aspect-square">
                            <img src={selectedImage || product.images[0]} alt={displayName} className="w-full h-full object-cover animate-fade-in" />
                        </div>
                        <div className="flex gap-3 overflow-x-auto py-2 scrollbar-hide">
                            {product.images.map((img, index) => (
                                <button 
                                    key={index} 
                                    onClick={() => setSelectedImage(img)} 
                                    className={`w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all duration-200 ${selectedImage === img ? 'border-primary-600 ring-2 ring-primary-100' : 'border-transparent hover:border-gray-300'}`}
                                >
                                    <img src={img} className="w-full h-full object-cover"/>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Product Info */}
                    <div className="flex flex-col justify-center">
                        <div className="mb-1">
                            <span className="text-sm font-bold tracking-widest uppercase text-primary-600">{product.category}</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4 leading-tight">{displayName}</h1>
                        
                        <div className="flex items-center gap-4 mb-8">
                            <div className="flex items-center gap-1 text-yellow-400">
                                {[...Array(5)].map((_, i) => <StarIcon key={i} className={`w-5 h-5 ${i < Math.round(product.rating) ? 'fill-current' : 'text-gray-300 dark:text-gray-600'}`} />)}
                            </div>
                            <span className="text-sm text-gray-500 font-medium border-l pl-4 border-gray-300 dark:border-gray-700">{reviews.length} verified reviews</span>
                        </div>

                        <div className="text-4xl font-light text-gray-900 dark:text-white mb-8 flex items-center gap-4">
                            ৳{product.price.toFixed(2)}
                            {product.originalPrice && <span className="text-2xl text-gray-400 line-through">৳{product.originalPrice.toFixed(2)}</span>}
                            {product.originalPrice && (
                                <span className="text-xs font-bold bg-red-100 text-red-600 px-2 py-1 rounded-full">
                                    SAVE {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                                </span>
                            )}
                        </div>

                        <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed mb-8 border-b border-gray-100 dark:border-gray-800 pb-8">
                            {description}
                        </p>
                        
                        {/* Selectors */}
                        <div className="space-y-6 mb-8">
                            {availableColors.length > 0 && (
                                <div>
                                    <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3 uppercase tracking-wide">Select Color</h3>
                                    <div className="flex flex-wrap gap-3">
                                        {availableColors.map(color => (
                                            <button 
                                                key={color} 
                                                onClick={() => setSelectedColor(color)} 
                                                className={`px-6 py-2 border rounded-full text-sm font-medium transition-all ${selectedColor === color ? 'border-primary-600 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300' : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'}`}
                                            >
                                                {color}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {availableSizes.length > 0 && (
                                <div>
                                    <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3 uppercase tracking-wide">Select Size</h3>
                                    <div className="flex flex-wrap gap-3">
                                        {availableSizes.map(size => (
                                            <button 
                                                key={size} 
                                                onClick={() => setSelectedSize(size)} 
                                                className={`w-12 h-12 flex items-center justify-center border rounded-full text-sm font-bold transition-all ${selectedSize === size ? 'bg-gray-900 text-white dark:bg-white dark:text-black border-transparent' : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'}`}
                                            >
                                                {size}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row gap-4 mb-10">
                            <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-full px-4 h-14 w-fit">
                                <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="text-xl px-2 text-gray-500 hover:text-gray-900 transition">-</button>
                                <span className="w-12 text-center font-bold text-lg">{quantity}</span>
                                <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))} className="text-xl px-2 text-gray-500 hover:text-gray-900 transition">+</button>
                            </div>
                            <button onClick={handleAddToCart} className="flex-1 h-14 bg-white dark:bg-gray-800 border border-gray-900 dark:border-white text-gray-900 dark:text-white rounded-full font-bold hover:bg-gray-50 dark:hover:bg-gray-700 transition uppercase tracking-widest">
                                {t('add_to_cart')}
                            </button>
                            <button onClick={handleBuyNow} className="flex-1 h-14 bg-primary-600 text-white rounded-full font-bold hover:bg-primary-700 shadow-lg hover:shadow-primary-500/30 transition uppercase tracking-widest">
                                {t('buy_now')}
                            </button>
                            <button onClick={() => isWishlisted ? removeFromWishlist(product.id) : addToWishlist(product)} className={`h-14 w-14 flex items-center justify-center rounded-full border transition ${isWishlisted ? 'border-red-500 text-red-500 bg-red-50' : 'border-gray-300 dark:border-gray-600 hover:border-gray-900 dark:hover:border-white'}`}>
                                <HeartIcon className={`w-6 h-6 ${isWishlisted ? 'fill-current' : ''}`}/>
                            </button>
                        </div>

                        {/* Features */}
                        <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-400">
                            <div className="flex items-center gap-3">
                                <TruckIcon className="w-6 h-6 text-primary-600"/>
                                <span>Free shipping over ৳2000</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <ShieldCheckIcon className="w-6 h-6 text-primary-600"/>
                                <span>100% Authentic</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs & Reviews */}
                 <div className="mt-24 max-w-4xl mx-auto">
                    <div className="border-b border-gray-200 dark:border-gray-700 mb-8">
                        <h2 className="text-2xl font-bold pb-4 border-b-2 border-gray-900 dark:border-white inline-block">Customer Reviews</h2>
                    </div>
                    
                    <div className="space-y-8">
                        {reviews.length > 0 ? reviews.map(review => (
                            <div key={review.id} className="bg-gray-50 dark:bg-gray-800 p-6 rounded-2xl">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <p className="font-bold text-lg">{review.author}</p>
                                        <div className="flex text-yellow-400 mt-1">
                                            {[...Array(5)].map((_, i) => <StarIcon key={i} className={`w-4 h-4 ${i < review.rating ? 'fill-current' : 'text-gray-300'}`} />)}
                                        </div>
                                    </div>
                                    <span className="text-sm text-gray-500">{review.date}</span>
                                </div>
                                <p className="text-gray-700 dark:text-gray-300 italic">"{review.comment}"</p>
                            </div>
                        )) : <p className="text-center text-gray-500 py-8">No reviews yet. Be the first!</p>}
                        
                        <form onSubmit={handleSubmitReview} className="mt-12 pt-8 border-t dark:border-gray-700">
                            <h3 className="text-xl font-bold mb-6">Write a Review</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <input type="text" placeholder="Your Name" value={newReview.author} onChange={e => setNewReview({...newReview, author: e.target.value})} className="p-4 bg-gray-100 dark:bg-gray-800 border-transparent rounded-xl focus:bg-white dark:focus:bg-gray-900 focus:ring-2 focus:ring-primary-500 outline-none transition"/>
                                <select value={newReview.rating} onChange={e => setNewReview({...newReview, rating: Number(e.target.value)})} className="p-4 bg-gray-100 dark:bg-gray-800 border-transparent rounded-xl focus:bg-white dark:focus:bg-gray-900 focus:ring-2 focus:ring-primary-500 outline-none transition">
                                    <option value="5">5 Stars - Excellent</option>
                                    <option value="4">4 Stars - Good</option>
                                    <option value="3">3 Stars - Average</option>
                                    <option value="2">2 Stars - Poor</option>
                                    <option value="1">1 Star - Terrible</option>
                                </select>
                            </div>
                            <textarea placeholder="Share your thoughts..." rows={4} value={newReview.comment} onChange={e => setNewReview({...newReview, comment: e.target.value})} className="w-full p-4 bg-gray-100 dark:bg-gray-800 border-transparent rounded-xl focus:bg-white dark:focus:bg-gray-900 focus:ring-2 focus:ring-primary-500 outline-none transition mb-6"></textarea>
                            <button type="submit" className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-8 py-3 rounded-full font-bold hover:scale-105 transition-transform">Submit Review</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetailPage;
