
import React, { useState, useRef } from 'react';
import ResponsiveTable from '../components/ResponsiveTable';
import { useShop } from '../../hooks/useShop';
import { AdminCategory, Category } from '../../types';
import UploadCloudIcon from '../../components/icons/UploadCloudIcon';
import XIcon from '../../components/icons/XIcon';

const CategoriesPage: React.FC = () => {
    const { categories, addCategory, updateCategory, deleteCategory } = useShop();
    const [isAdding, setIsAdding] = useState(false);
    const [newCategory, setNewCategory] = useState({ name: '', name_bn: '' });
    const [newCategoryImage, setNewCategoryImage] = useState<string>('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) { // 2MB limit
                alert("File size too large (Max 2MB allowed for category images)");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                if (typeof reader.result === 'string') {
                    setNewCategoryImage(reader.result);
                }
            };
            reader.readAsDataURL(file);
        }
        // Reset
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleAddCategory = () => {
        if (!newCategory.name) return;
        const category: Category = {
            id: newCategory.name.toLowerCase().replace(/\s+/g, '-'),
            name: newCategory.name,
            name_bn: newCategory.name_bn || newCategory.name,
            image: newCategoryImage || 'https://via.placeholder.com/400x300',
            children: [],
            productCount: 0,
            status: 'Active'
        };
        addCategory(category);
        setIsAdding(false);
        setNewCategory({ name: '', name_bn: '' });
        setNewCategoryImage('');
    };

    const handleStatusChange = (categoryId: string, newStatus: 'Active' | 'Hidden') => {
        updateCategory(categoryId, { status: newStatus });
    };

    const handleDelete = (categoryId: string) => {
        if (window.confirm('Are you sure you want to delete this category?')) {
            deleteCategory(categoryId);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Categories</h1>
                <button onClick={() => setIsAdding(true)} className="bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition">
                    Add Category
                </button>
            </div>

            {isAdding && (
                <div className="mb-6 p-4 bg-white dark:bg-gray-800 rounded-lg shadow animate-fade-in">
                    <h3 className="font-bold mb-4">New Category</h3>
                    <div className="flex flex-col md:flex-row gap-4 items-start">
                        {/* Image Upload */}
                        <div className="flex-shrink-0">
                            <div className="w-32 h-24 bg-gray-100 dark:bg-gray-700 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex items-center justify-center relative overflow-hidden group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                {newCategoryImage ? (
                                    <>
                                        <img src={newCategoryImage} alt="Preview" className="w-full h-full object-cover" />
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); setNewCategoryImage(''); }}
                                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <XIcon className="w-3 h-3" />
                                        </button>
                                    </>
                                ) : (
                                    <div className="text-center text-gray-400">
                                        <UploadCloudIcon className="w-6 h-6 mx-auto mb-1" />
                                        <span className="text-xs">Upload</span>
                                    </div>
                                )}
                                <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                            </div>
                        </div>

                        {/* Inputs */}
                        <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                            <div>
                                <label className="block text-xs font-medium mb-1">Category Name (English)</label>
                                <input type="text" placeholder="e.g. Mens Fashion" value={newCategory.name} onChange={e => setNewCategory({...newCategory, name: e.target.value})} className="border p-2 rounded dark:bg-gray-700 w-full"/>
                            </div>
                            <div>
                                <label className="block text-xs font-medium mb-1">Category Name (Bangla)</label>
                                <input type="text" placeholder="e.g. ছেলেদের ফ্যাশন" value={newCategory.name_bn} onChange={e => setNewCategory({...newCategory, name_bn: e.target.value})} className="border p-2 rounded dark:bg-gray-700 w-full"/>
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 mt-4">
                        <button onClick={() => setIsAdding(false)} className="bg-gray-200 dark:bg-gray-700 px-4 py-2 rounded text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600">Cancel</button>
                        <button onClick={handleAddCategory} className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded font-medium">Save Category</button>
                    </div>
                </div>
            )}
            
            <ResponsiveTable<any>
                headers={['Image', 'Category Name', 'Status', 'Actions']}
                data={categories}
                renderRow={(category) => (
                     <tr key={category.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700">
                        <td className="px-6 py-4">
                            <img src={category.image} alt={category.name} className="w-16 h-12 object-cover rounded border dark:border-gray-600 bg-gray-50" />
                        </td>
                        <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                            {category.name} 
                            <div className="text-xs text-gray-500">{category.name_bn}</div>
                            <div className="text-xs text-gray-400 mt-1 font-mono">ID: {category.id}</div>
                        </td>
                        <td className="px-6 py-4">
                            <select value={category.status || 'Active'} onChange={(e) => handleStatusChange(category.id, e.target.value as 'Active')} className="p-1 rounded text-xs dark:bg-gray-700 dark:border-gray-600 border-transparent focus:ring-2 focus:ring-primary-500">
                                <option value="Active">Active</option>
                                <option value="Hidden">Hidden</option>
                            </select>
                        </td>
                        <td className="px-6 py-4 space-x-2">
                            <button onClick={() => handleDelete(category.id)} className="font-medium text-red-600 dark:text-red-500 hover:underline">Delete</button>
                        </td>
                    </tr>
                )}
            />
        </div>
    );
};

export default CategoriesPage;
