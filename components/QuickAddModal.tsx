
import React, { useState, useMemo } from 'react';
import { Product } from '../types';
import { useCart } from '../hooks/useCart';
import XIcon from './icons/XIcon';
import StarIcon from './icons/StarIcon';

interface QuickAddModalProps {
  product: Product;
  onClose: () => void;
}

const QuickAddModal: React.FC<QuickAddModalProps> = ({ product, onClose }) => {
    const { addToCart } = useCart();
    const [quantity, setQuantity] = useState(1);
    
    // FIX: Derive available options from the variants array.
    const { availableSizes, availableColors } = useMemo(() => {
        if (!product || !product.variants) {
            return { availableSizes: [], availableColors: [] };
        }
        const sizes = new Set<string>();
        const colors = new Set<string>();
        product.variants.forEach(variant => {
            if (variant.options.Size) sizes.add(variant.options.Size);
            if (variant.options.Color) colors.add(variant.options.Color);
        });
        return { availableSizes: Array.from(sizes), availableColors: Array.from(colors) };
    }, [product]);

    // FIX: Initialize state with derived options.
    const [selectedColor, setSelectedColor] = useState(availableColors?.[0]);
    const [selectedSize, setSelectedSize] = useState(availableSizes?.[0]);

    const handleAddToCart = () => {
        addToCart(product, quantity, selectedSize, selectedColor);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-[100] flex justify-center items-center p-4" onClick={onClose}>
            <div 
                className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl transform transition-all relative animate-fade-in-down" 
                onClick={(e) => e.stopPropagation()}
            >
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 z-10 p-2">
                    <XIcon className="w-6 h-6" />
                </button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-4 md:p-0">
                        <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover rounded-l-lg" />
                    </div>
                    <div className="p-6">
                        <h2 className="text-2xl font-bold mb-2">{product.name}</h2>
                        
                        <div className="flex justify-between items-center mb-4">
                             <p className="text-2xl font-light text-primary-600 dark:text-primary-400">
                                ৳{product.price.toFixed(2)}
                            </p>
                            <div className="flex items-center">
                                <StarIcon className="w-5 h-5 text-yellow-400 fill-current" />
                                <span className="ml-1 text-gray-600 dark:text-gray-300">{product.rating}</span>
                            </div>
                        </div>
                        
                        {/* FIX: Iterate over derived available sizes */}
                        {availableSizes.length > 0 && (
                             <div className="mb-4">
                                <h3 className="text-sm font-bold mb-2">Size: <span className="font-normal">{selectedSize}</span></h3>
                                <div className="flex flex-wrap gap-2">
                                    {availableSizes.map(size => (
                                        <button 
                                            key={size} 
                                            onClick={() => setSelectedSize(size)} 
                                            className={`px-4 py-2 border rounded-md text-sm transition-all ${selectedSize === size ? 'border-primary-500 ring-2 ring-primary-500' : 'dark:border-gray-600 hover:border-primary-400'}`}
                                        >
                                            {size}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                        {/* FIX: Iterate over derived available colors */}
                        {availableColors.length > 0 && (
                             <div className="mb-6">
                                <h3 className="text-sm font-bold mb-2">Color: <span className="font-normal">{selectedColor}</span></h3>
                                <div className="flex flex-wrap gap-2">
                                    {availableColors.map(color => (
                                        <button 
                                            key={color} 
                                            onClick={() => setSelectedColor(color)} 
                                            className={`px-4 py-2 border rounded-md text-sm transition-all ${selectedColor === color ? 'border-primary-500 ring-2 ring-primary-500' : 'dark:border-gray-600 hover:border-primary-400'}`}
                                        >
                                            {color}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                        
                         <div className="flex items-center space-x-4">
                            <div className="flex items-center border rounded-md dark:border-gray-600">
                                <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-4 py-2 font-bold hover:bg-gray-100 dark:hover:bg-gray-700 rounded-l-md">-</button>
                                <span className="px-4 py-2 border-l border-r dark:border-gray-600">{quantity}</span>
                                <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))} className="px-4 py-2 font-bold hover:bg-gray-100 dark:hover:bg-gray-700 rounded-r-md">+</button>
                            </div>
                             <button 
                                onClick={handleAddToCart} 
                                className="flex-grow bg-primary-600 text-white py-3 px-6 rounded-lg hover:bg-primary-700 transition font-bold"
                            >
                                Add to Cart
                            </button>
                        </div>
                        <p className="text-xs text-gray-500 mt-2 text-right">{product.stock} items in stock</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QuickAddModal;
