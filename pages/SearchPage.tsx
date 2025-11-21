
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { useProducts } from '../hooks/useProducts';
import { Product } from '../types';
import SearchIcon from '../components/icons/SearchIcon';

const SearchPage: React.FC = () => {
    const { query } = useParams<{ query?: string }>();
    const { products } = useProducts();
    const [searchQuery, setSearchQuery] = useState(query || '');
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
    const [sortOption, setSortOption] = useState('relevance');

    useEffect(() => {
        setSearchQuery(query || '');
    }, [query]);

    useEffect(() => {
        if (!searchQuery.trim()) {
            setFilteredProducts([]);
            return;
        }

        const lowerCaseQuery = searchQuery.toLowerCase();
        // Filter only published products
        let searched = products.filter(p =>
            p.status === 'Published' && (
                p.name_en.toLowerCase().includes(lowerCaseQuery) ||
                p.category.toLowerCase().includes(lowerCaseQuery) ||
                p.description_en.toLowerCase().includes(lowerCaseQuery)
            )
        );

        // Sorting logic
        switch (sortOption) {
            case 'price-asc':
                searched.sort((a, b) => a.price - b.price);
                break;
            case 'price-desc':
                searched.sort((a, b) => b.price - a.price);
                break;
            case 'rating':
                searched.sort((a, b) => b.rating - a.rating);
                break;
            // 'relevance' is default
            default:
                break;
        }

        setFilteredProducts(searched);
    }, [searchQuery, sortOption, products]);

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex items-center gap-3 mb-6">
                <SearchIcon className="w-8 h-8"/>
                <h1 className="text-4xl font-bold">Search Results</h1>
            </div>
            {query && <p className="text-lg text-gray-500 mb-6">Showing results for: <span className="font-semibold text-gray-800 dark:text-gray-200">"{query}"</span></p>}
            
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
                        <option value="relevance">Relevance</option>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                        <option value="rating">Top Rated</option>
                    </select>
                </div>
            </div>

            {filteredProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {filteredProducts.map(product => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-lg">
                    <h2 className="text-2xl">No products found for "{searchQuery}".</h2>
                    <p className="text-gray-500 mt-2">Try searching for something else.</p>
                </div>
            )}
        </div>
    );
};

export default SearchPage;
