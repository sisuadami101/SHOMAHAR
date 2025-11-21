
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { useProducts } from '../hooks/useProducts';
import { Product } from '../types';

const CategoryPage: React.FC = () => {
    const { category } = useParams<{ category: string }>();
    const { products } = useProducts(); // Use Live Data
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
    const [sortOption, setSortOption] = useState('default');

    useEffect(() => {
        // Filter only published products
        let categoryProducts = products.filter(p => 
            p.category.toLowerCase() === category?.toLowerCase() && 
            p.status === 'Published'
        );

        switch (sortOption) {
            case 'price-asc':
                categoryProducts.sort((a, b) => a.price - b.price);
                break;
            case 'price-desc':
                categoryProducts.sort((a, b) => b.price - a.price);
                break;
            case 'rating':
                categoryProducts.sort((a, b) => b.rating - a.rating);
                break;
            default:
                break;
        }

        setFilteredProducts(categoryProducts);
    }, [category, sortOption, products]);

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-4xl font-bold mb-6 capitalize">{category}</h1>

            {/* Filters and Sorting */}
            <div className="flex justify-between items-center mb-6 bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                <div>
                    <span className="font-semibold">{filteredProducts.length} Products Found</span>
                </div>
                <div>
                    <label htmlFor="sort" className="mr-2">Sort by:</label>
                    <select
                        id="sort"
                        value={sortOption}
                        onChange={(e) => setSortOption(e.target.value)}
                        className="p-2 rounded border-gray-300 dark:bg-gray-700 dark:border-gray-600"
                    >
                        <option value="default">Default</option>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                        <option value="rating">Top Rated</option>
                    </select>
                </div>
            </div>

            {/* Product Grid */}
            {filteredProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {filteredProducts.map(product => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-20">
                    <h2 className="text-2xl">No products found in this category.</h2>
                    <p className="text-gray-500 mt-2">Check back later or browse other categories!</p>
                </div>
            )}
        </div>
    );
};

export default CategoryPage;
