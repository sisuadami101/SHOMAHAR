
import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Product } from '../types';
import { useCart } from '../hooks/useCart';
import { useWishlist } from '../hooks/useWishlist';
import { useLanguage } from '../hooks/useLanguage';
import StarIcon from './icons/StarIcon';
import HeartIcon from './icons/HeartIcon';
import QuickAddModal from './QuickAddModal';
import ShoppingCartIcon from './icons/ShoppingCartIcon';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { addToWishlist, isInWishlist, removeFromWishlist } = useWishlist();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsQuickAddOpen(true);
  };
  
  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    const firstVariantOptions = product.variants.length > 0 ? product.variants[0].options : {};
    const defaultSize = firstVariantOptions.Size;
    const defaultColor = firstVariantOptions.Color;
    const buyNowItem = {
      product: { ...product },
      quantity: 1,
      selectedSize: defaultSize,
      selectedColor: defaultColor,
    };
    navigate('/checkout', { state: { buyNowItem } });
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isInWishlist(product.id)) {
        removeFromWishlist(product.id);
    } else {
        addToWishlist(product);
    }
  };

  const isWishlisted = isInWishlist(product.id);
  const displayName = language === 'bn' ? (product.name_bn || product.name_en) : product.name_en;
  
  // Use secondary image if available, else fallback to first
  const secondaryImage = product.images[1] || product.images[0];

  return (
    <>
      <div 
        className="group relative bg-white dark:bg-gray-800 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] border border-gray-100 dark:border-gray-700/50 h-full flex flex-col"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <Link to={`/product/${product.id}`} className="block relative overflow-hidden aspect-[4/5] bg-gray-100 dark:bg-gray-900">
            {/* Primary Image */}
            <img 
                src={product.images[0]} 
                alt={displayName} 
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${isHovered && product.images.length > 1 ? 'opacity-0' : 'opacity-100'}`} 
            />
            {/* Secondary Image (Reveal on Hover) */}
            <img 
                src={secondaryImage} 
                alt={displayName} 
                className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ${isHovered ? 'scale-105 opacity-100' : 'scale-100 opacity-0'}`} 
            />
            
            {/* Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                {product.originalPrice && (
                <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm uppercase tracking-wider">
                    -{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                </span>
                )}
                {product.stock <= 5 && product.stock > 0 && (
                    <span className="bg-orange-500 text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm uppercase tracking-wider">
                        Low Stock
                    </span>
                )}
            </div>

            {/* Action Buttons Overlay - Slide Up on Desktop, Always Visible on Mobile */}
            <div className="absolute inset-x-3 bottom-3 z-20 flex gap-2 transform translate-y-0 opacity-100 lg:translate-y-full lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 transition-all duration-300 ease-[cubic-bezier(0.2,1,0.3,1)]">
                  <button 
                      onClick={handleAddToCart}
                      className="flex-1 bg-white dark:bg-gray-800 text-gray-900 dark:text-white py-2.5 rounded-lg font-bold text-xs shadow-lg border border-gray-100 dark:border-gray-700 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors flex items-center justify-center gap-2 active:scale-95"
                  >
                      <ShoppingCartIcon className="w-3.5 h-3.5"/>
                      {t('add_to_cart')}
                  </button>
                  <button 
                      onClick={handleWishlistToggle}
                      className={`w-10 h-10 rounded-lg flex items-center justify-center shadow-lg border transition-colors active:scale-95 ${isWishlisted ? 'bg-red-50 border-red-100 text-red-500' : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-gray-900 dark:text-white hover:bg-gray-100'}`}
                  >
                      <HeartIcon className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`}/>
                  </button>
            </div>
        </Link>

        <div className="p-4 flex-grow flex flex-col">
          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">{product.category}</div>
          <h3 className="text-sm md:text-base font-bold text-gray-800 dark:text-white mb-2 line-clamp-2 leading-snug group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
            <Link to={`/product/${product.id}`}>{displayName}</Link>
          </h3>
          
          <div className="mt-auto pt-2 flex items-end justify-between border-t border-gray-50 dark:border-gray-700/50">
            <div className="flex flex-col">
              <div className="flex items-baseline gap-2">
                  <span className="text-lg font-bold text-gray-900 dark:text-white">৳{product.price.toFixed(0)}</span>
                  {product.originalPrice && (
                    <span className="text-xs text-gray-400 line-through decoration-red-400 decoration-1">৳{product.originalPrice.toFixed(0)}</span>
                  )}
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs font-medium text-gray-500">
                <StarIcon className="w-3 h-3 text-yellow-400 fill-current" />
                <span>{product.rating}</span>
            </div>
          </div>
        </div>
      </div>
      {isQuickAddOpen && (
          <QuickAddModal 
              product={product} 
              onClose={() => setIsQuickAddOpen(false)} 
          />
      )}
    </>
  );
};

export default ProductCard;
