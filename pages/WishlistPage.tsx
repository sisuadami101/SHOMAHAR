import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../hooks/useWishlist';
import { useCart } from '../hooks/useCart';
import ProductCard from '../components/ProductCard';
import HeartIcon from '../components/icons/HeartIcon';

const WishlistPage: React.FC = () => {
    const { wishlistItems } = useWishlist();

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="flex items-center mb-8">
                <HeartIcon className="w-8 h-8 mr-3 text-red-500"/>
                <h1 className="text-3xl font-bold">Your Wishlist</h1>
            </div>

            {wishlistItems.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {wishlistItems.map(product => (
                       <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-20">
                    <h2 className="text-2xl">Your wishlist is empty.</h2>
                    <p className="text-gray-500 mt-2">Discover products and add them here to save for later.</p>
                    <Link to="/">
                        <button className="bg-primary-600 text-white py-3 px-6 mt-6 rounded-lg hover:bg-primary-700 transition">
                            Discover Products
                        </button>
                    </Link>
                </div>
            )}
        </div>
    );
};

export default WishlistPage;