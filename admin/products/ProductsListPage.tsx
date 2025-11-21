
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import ResponsiveTable from '../components/ResponsiveTable';
import { useProducts } from '../../hooks/useProducts'; // USE HOOK
import { Product } from '../../types';
import Pagination from '../components/Pagination';
import MoreVerticalIcon from '../../components/icons/MoreVerticalIcon';

const ITEMS_PER_PAGE = 5;

const ProductsListPage: React.FC = () => {
    const { products, deleteProduct, updateProduct } = useProducts(); // Get from Context
    const [currentPage, setCurrentPage] = useState(1);
    const [filters, setFilters] = useState({ 
        search: '', 
        category: 'All', 
        status: 'All',
        stockStatus: 'All',
        priceMin: '',
        priceMax: '',
        size: '',
        color: ''
    });
    const [sortConfig, setSortConfig] = useState<{ key: keyof Product | 'sku'; direction: 'asc' | 'desc' } | null>(null);
    const [editingCell, setEditingCell] = useState<{ id: number; field: 'price' | 'stock' } | null>(null);
    const [editValue, setEditValue] = useState<string | number>('');
    const [openActionMenu, setOpenActionMenu] = useState<number | null>(null);

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
        setCurrentPage(1); // Reset to first page on filter change
    };

    const requestSort = (key: keyof Product | 'sku') => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const filteredAndSortedProducts = useMemo(() => {
        let filtered = [...products];

        // Basic Filtering
        if (filters.search) {
            const searchTerm = filters.search.toLowerCase();
            filtered = filtered.filter(p =>
                p.name_en.toLowerCase().includes(searchTerm) ||
                p.category.toLowerCase().includes(searchTerm) ||
                p.variants.some(v => v.sku.toLowerCase().includes(searchTerm))
            );
        }
        if (filters.category !== 'All') {
            filtered = filtered.filter(p => p.category === filters.category);
        }
        if (filters.status !== 'All') {
            filtered = filtered.filter(p => p.status === filters.status);
        }

        // Advanced Filtering
        if (filters.stockStatus !== 'All') {
            if (filters.stockStatus === 'In Stock') {
                filtered = filtered.filter(p => p.stock > 0);
            } else if (filters.stockStatus === 'Out of Stock') {
                filtered = filtered.filter(p => p.stock === 0);
            } else if (filters.stockStatus === 'Low Stock') {
                filtered = filtered.filter(p => p.stock > 0 && p.stock <= (p.lowStockThreshold || 10));
            }
        }

        if (filters.priceMin) {
            filtered = filtered.filter(p => p.price >= Number(filters.priceMin));
        }
        if (filters.priceMax) {
            filtered = filtered.filter(p => p.price <= Number(filters.priceMax));
        }

        if (filters.size) {
            const s = filters.size.toLowerCase();
            filtered = filtered.filter(p => p.variants.some(v => v.options?.Size?.toLowerCase().includes(s)));
        }

        if (filters.color) {
            const c = filters.color.toLowerCase();
            filtered = filtered.filter(p => p.variants.some(v => v.options?.Color?.toLowerCase().includes(c)));
        }

        // Sorting
        if (sortConfig !== null) {
            filtered.sort((a, b) => {
                const aValue = a[sortConfig.key as keyof Product];
                const bValue = b[sortConfig.key as keyof Product];

                if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }
        return filtered;
    }, [products, filters, sortConfig]);

    const paginatedProducts = filteredAndSortedProducts.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );
    
    const handleStatusChange = (productId: number, newStatus: Product['status']) => {
        const product = products.find(p => p.id === productId);
        if (product) {
            updateProduct(productId, { ...product, status: newStatus });
        }
    };

    const handleInlineEditStart = (product: Product, field: 'price' | 'stock') => {
        setEditingCell({ id: product.id, field });
        setEditValue(product[field]);
    };

    const handleInlineEditSave = (productId: number, field: 'price' | 'stock') => {
        const product = products.find(p => p.id === productId);
        if (product) {
            updateProduct(productId, { ...product, [field]: Number(editValue) });
        }
        setEditingCell(null);
    };

    const handleDeleteProduct = (productId: number) => {
        if (window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
            deleteProduct(productId);
        }
        setOpenActionMenu(null);
    };
    
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Published': return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300';
            case 'Draft': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300';
            case 'Preview': return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300';
            case 'Archived': return 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300';
            default: return 'bg-gray-100 text-gray-800';
        }
    };
    
    const SortableHeader: React.FC<{ sortKey: keyof Product | 'sku', children: React.ReactNode }> = ({ sortKey, children }) => (
        <th scope="col" className="px-6 py-3 cursor-pointer" onClick={() => requestSort(sortKey)}>
            <div className="flex items-center">
                {children}
                {sortConfig?.key === sortKey && (sortConfig.direction === 'asc' ? ' ▲' : ' ▼')}
            </div>
        </th>
    );

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Products</h1>
                <Link to="/admin/products/edit/new" className="bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition">
                    Add Product
                </Link>
            </div>

             {/* Filters Section */}
            <div className="mb-6 p-5 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    <input 
                        type="text" 
                        placeholder="Search products, SKU..." 
                        name="search" 
                        value={filters.search} 
                        onChange={handleFilterChange} 
                        className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 w-full"
                    />
                    <select name="category" value={filters.category} onChange={handleFilterChange} className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 w-full">
                        <option value="All">All Categories</option>
                        <option value="Fashion">Fashion</option>
                        <option value="Electronics">Electronics</option>
                        <option value="Home Decor">Home Decor</option>
                        <option value="Gadgets">Gadgets</option>
                    </select>
                    <select name="status" value={filters.status} onChange={handleFilterChange} className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 w-full">
                        <option value="All">All Status</option>
                        <option value="Published">Published</option>
                        <option value="Draft">Draft</option>
                        <option value="Preview">Preview</option>
                        <option value="Archived">Archived</option>
                    </select>
                    <select name="stockStatus" value={filters.stockStatus} onChange={handleFilterChange} className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 w-full">
                        <option value="All">All Stock Status</option>
                        <option value="In Stock">In Stock</option>
                        <option value="Low Stock">Low Stock</option>
                        <option value="Out of Stock">Out of Stock</option>
                    </select>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="flex gap-2">
                        <input 
                            type="number" 
                            placeholder="Min Price" 
                            name="priceMin" 
                            value={filters.priceMin} 
                            onChange={handleFilterChange} 
                            className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 w-1/2"
                        />
                        <input 
                            type="number" 
                            placeholder="Max Price" 
                            name="priceMax" 
                            value={filters.priceMax} 
                            onChange={handleFilterChange} 
                            className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 w-1/2"
                        />
                    </div>
                    <input 
                        type="text" 
                        placeholder="Filter by Size (e.g. M)" 
                        name="size" 
                        value={filters.size} 
                        onChange={handleFilterChange} 
                        className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 w-full"
                    />
                    <input 
                        type="text" 
                        placeholder="Filter by Color (e.g. Red)" 
                        name="color" 
                        value={filters.color} 
                        onChange={handleFilterChange} 
                        className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 w-full"
                    />
                    <button 
                        onClick={() => setFilters({ search: '', category: 'All', status: 'All', stockStatus: 'All', priceMin: '', priceMax: '', size: '', color: '' })} 
                        className="bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 py-2 px-4 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition"
                    >
                        Clear Filters
                    </button>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <SortableHeader sortKey="name_en">Product Name</SortableHeader>
                            <SortableHeader sortKey="category">Category</SortableHeader>
                            <SortableHeader sortKey="price">Price</SortableHeader>
                            <SortableHeader sortKey="stock">Stock</SortableHeader>
                            <SortableHeader sortKey="status">Status</SortableHeader>
                            <th scope="col" className="px-6 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedProducts.map((product) => {
                            const isLowStock = product.stock > 0 && product.stock <= (product.lowStockThreshold || 10);
                            const isOutOfStock = product.stock === 0;
                            
                            return (
                                <tr key={product.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{product.name_en}</td>
                                    <td className="px-6 py-4">{product.category}</td>
                                    <td className="px-6 py-4" onDoubleClick={() => handleInlineEditStart(product, 'price')}>
                                        {editingCell?.id === product.id && editingCell.field === 'price' ? (
                                            <input type="number" value={editValue} onChange={(e) => setEditValue(e.target.value)} onBlur={() => handleInlineEditSave(product.id, 'price')} onKeyDown={e => e.key === 'Enter' && handleInlineEditSave(product.id, 'price')} autoFocus className="w-20 p-1 border rounded dark:bg-gray-700" />
                                        ) : `৳${product.price.toFixed(2)}`}
                                    </td>
                                    <td className="px-6 py-4" onDoubleClick={() => handleInlineEditStart(product, 'stock')}>
                                         {editingCell?.id === product.id && editingCell.field === 'stock' ? (
                                            <input type="number" value={editValue} onChange={(e) => setEditValue(e.target.value)} onBlur={() => handleInlineEditSave(product.id, 'stock')} onKeyDown={e => e.key === 'Enter' && handleInlineEditSave(product.id, 'stock')} autoFocus className="w-20 p-1 border rounded dark:bg-gray-700" />
                                        ) : (
                                            <span className={`${isOutOfStock ? 'text-red-600 font-bold' : (isLowStock ? 'text-yellow-600 font-bold' : '')}`}>
                                                {product.stock}
                                                {isLowStock && <span className="ml-1 text-[10px] uppercase bg-yellow-100 text-yellow-800 px-1 rounded">Low</span>}
                                                {isOutOfStock && <span className="ml-1 text-[10px] uppercase bg-red-100 text-red-800 px-1 rounded">Out</span>}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                       <select value={product.status} onChange={(e) => handleStatusChange(product.id, e.target.value as Product['status'])} className={`text-xs font-medium p-1 rounded-md border-transparent focus:outline-none focus:ring-2 focus:ring-primary-500 ${getStatusColor(product.status)}`}>
                                            <option value="Published">Published</option>
                                            <option value="Draft">Draft</option>
                                            <option value="Preview">Preview</option>
                                            <option value="Archived">Archived</option>
                                        </select>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="relative">
                                            <button onClick={() => setOpenActionMenu(openActionMenu === product.id ? null : product.id)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                                                <MoreVerticalIcon className="w-5 h-5" />
                                            </button>
                                            {openActionMenu === product.id && (
                                                <div onMouseLeave={() => setOpenActionMenu(null)} className="absolute right-0 mt-2 w-32 bg-white dark:bg-gray-700 border rounded-md shadow-lg z-10">
                                                    <ul>
                                                        <li><Link to={`/admin/products/edit/${product.id}`} className="block px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-600">Edit</Link></li>
                                                        <li><button onClick={() => handleDeleteProduct(product.id)} className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-600">Delete</button></li>
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                        {paginatedProducts.length === 0 && (
                            <tr>
                                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                                    No products found matching your filters.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
             <Pagination currentPage={currentPage} totalPages={Math.ceil(filteredAndSortedProducts.length / ITEMS_PER_PAGE)} onPageChange={setCurrentPage} />
        </div>
    );
};

export default ProductsListPage;
