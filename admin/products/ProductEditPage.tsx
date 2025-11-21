
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useProducts } from '../../hooks/useProducts';
import { useShop } from '../../hooks/useShop';
import { Product, ProductVariant } from '../../types';
import SaveIcon from '../../components/icons/SaveIcon';
import XIcon from '../../components/icons/XIcon';
import CheckCircleIcon from '../../components/icons/CheckCircleIcon';
import ClipboardCopyIcon from '../../components/icons/ClipboardCopyIcon';
import UploadCloudIcon from '../../components/icons/UploadCloudIcon';
import StarIcon from '../../components/icons/StarIcon';
import TruckIcon from '../../components/icons/TruckIcon';

const ProductEditPage: React.FC = () => {
    const { productId } = useParams<{ productId: string }>();
    const { products, addProduct, updateProduct, warehouses, transfers } = useProducts();
    const { categories } = useShop();
    const navigate = useNavigate();
    const isNew = productId === 'new';
    
    const emptyProduct: Product = {
        id: 0, name: '', name_en: '', name_bn: '', category: 'Fashion', price: 0,
        originalPrice: undefined, rating: 0, reviewCount: 0, images: [], videos: [], models: [],
        description_en: '', description_bn: '', stock: 0, status: 'Draft',
        variants: [], seo: { title: '', description: '' }, tags: [],
        publishDate: '', unpublishDate: '', inventory: [],
        trackQuantity: true, sku: '', barcode: '', lowStockThreshold: 10
    };

    const [product, setProduct] = useState<Product>(emptyProduct);
    const [activeTab, setActiveTab] = useState<'details' | 'media' | 'variants'>('details');
    const [langTab, setLangTab] = useState<'en' | 'bn'>('en');
    const [mediaTab, setMediaTab] = useState<'images' | 'video' | '3d'>('images');
    
    // Image Drag & Drop
    const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
    
    // Upload Simulation
    const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
    const [isGeneratingSrcset, setIsGeneratingSrcset] = useState(false);

    // Tags State
    const [tagInput, setTagInput] = useState('');
    const [showTagSuggestions, setShowTagSuggestions] = useState(false);
    const suggestionsRef = useRef<HTMLUListElement>(null);

    // Variant Stock Editing State
    const [editingVariantId, setEditingVariantId] = useState<string | null>(null);
    const [activeVariantImageSelector, setActiveVariantImageSelector] = useState<string | null>(null);

    // Media Upload Refs
    const imageInputRef = useRef<HTMLInputElement>(null);
    const videoInputRef = useRef<HTMLInputElement>(null);
    const modelInputRef = useRef<HTMLInputElement>(null);

    // URL Inputs
    const [urlInput, setUrlInput] = useState('');

    useEffect(() => {
        if (!isNew) {
            const found = products.find(p => p.id === parseInt(productId || '0'));
            if (found) {
                const loadedProduct = JSON.parse(JSON.stringify(found));
                if (!loadedProduct.inventory) loadedProduct.inventory = [];
                if (!loadedProduct.videos) loadedProduct.videos = [];
                if (!loadedProduct.models) loadedProduct.models = [];
                setProduct(loadedProduct);
            }
        } else {
            setProduct({ ...emptyProduct, id: Date.now() });
        }
    }, [productId, products, isNew]);

    // --- Helpers ---
    const allAvailableTags = useMemo(() => {
        const tags = new Set<string>();
        products.forEach(p => p.tags?.forEach(t => tags.add(t)));
        return Array.from(tags).sort();
    }, [products]);

    const filteredTags = useMemo(() => {
        return allAvailableTags.filter(t => 
            t.toLowerCase().includes(tagInput.toLowerCase()) && 
            !product.tags?.includes(t)
        );
    }, [allAvailableTags, tagInput, product.tags]);

    // Filter Transfers involving this product
    const productTransfers = useMemo(() => {
        if (isNew) return [];
        return transfers.filter(t => t.items.some(i => i.productId === product.id));
    }, [transfers, product.id, isNew]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node) && !(event.target as Element).closest('.tag-input-container')) {
                setShowTagSuggestions(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
             setProduct(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
        } else {
             setProduct(prev => ({ ...prev, [name]: name === 'price' || name === 'originalPrice' || name === 'stock' || name === 'lowStockThreshold' ? Number(value) : value }));
        }
    };

    // --- Inventory Handlers ---
    const handleWarehouseStockChange = (warehouseId: string, newQuantity: number) => {
        setProduct(prev => {
            const currentInventory = prev.inventory || [];
            const existingEntryIndex = currentInventory.findIndex(i => i.warehouseId === warehouseId);
            let newInventory = [...currentInventory];
            if (existingEntryIndex >= 0) {
                newInventory[existingEntryIndex] = { warehouseId, quantity: newQuantity };
            } else {
                newInventory.push({ warehouseId, quantity: newQuantity });
            }
            const newTotalStock = newInventory.reduce((acc, curr) => acc + curr.quantity, 0);
            return { ...prev, inventory: newInventory, stock: newTotalStock };
        });
    };

    const handleVariantStockUpdate = (variantId: string, warehouseId: string, qty: number) => {
        setProduct(prev => ({
            ...prev,
            variants: prev.variants.map(v => {
                if (v.id !== variantId) return v;
                const currentInv = v.inventory ? [...v.inventory] : [];
                const existingIndex = currentInv.findIndex(i => i.warehouseId === warehouseId);
                if (existingIndex >= 0) {
                    currentInv[existingIndex] = { warehouseId, quantity: qty };
                } else {
                    currentInv.push({ warehouseId, quantity: qty });
                }
                const newTotal = currentInv.reduce((acc, i) => acc + i.quantity, 0);
                return { ...v, inventory: currentInv, stock: newTotal };
            })
        }));
    };

    // --- Tag Handlers ---
    const addTag = (tag: string) => {
        const trimmedTag = tag.trim();
        if (trimmedTag && !product.tags?.includes(trimmedTag)) {
            setProduct(prev => ({ ...prev, tags: [...(prev.tags || []), trimmedTag] }));
        }
        setTagInput('');
        setShowTagSuggestions(false);
    };

    const removeTag = (tagToRemove: string) => {
        setProduct(prev => ({ ...prev, tags: prev.tags?.filter(t => t !== tagToRemove) }));
    };

    const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addTag(tagInput);
        } else if (e.key === 'Backspace' && !tagInput && product.tags?.length) {
            const newTags = [...product.tags];
            newTags.pop();
            setProduct(prev => ({ ...prev, tags: newTags }));
        }
    };

    // --- Variant Handlers ---
    const handleVariantChange = (variantId: string, field: string, value: any) => {
        setProduct(prev => ({
            ...prev,
            variants: prev.variants.map(v => v.id === variantId ? { ...v, [field]: value } : v)
        }));
    };
    
    const handleVariantOptionChange = (variantId: string, optionKey: string, value: string) => {
        setProduct(prev => ({
            ...prev,
            variants: prev.variants.map(v => v.id === variantId ? { ...v, options: { ...v.options, [optionKey]: value } } : v)
        }));
    };
    
    const addVariant = () => {
        const newVariant: ProductVariant = {
            id: `var-${Date.now()}`, options: { Size: 'S', Color: 'Black' }, sku: '',
            price: product.price, stock: 0, imageId: null, lowStockThreshold: 5, inventory: []
        };
        setProduct(prev => ({ ...prev, variants: [...prev.variants, newVariant] }));
    };

    const removeVariant = (variantId: string) => {
        setProduct(prev => ({...prev, variants: prev.variants.filter(v => v.id !== variantId)}));
    };

    // --- Media Handlers ---
    
    const simulateUpload = (file: File, type: 'image' | 'video' | 'model') => {
        const id = Date.now() + Math.random().toString();
        setUploadProgress(prev => ({ ...prev, [id]: 0 }));
        
        if (type === 'image') setIsGeneratingSrcset(true);

        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15 + 5;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                setUploadProgress(prev => { const n = {...prev}; delete n[id]; return n; });
                
                const reader = new FileReader();
                reader.onloadend = () => {
                    const result = reader.result as string;
                    if (type === 'image') {
                        setProduct(prev => ({ ...prev, images: [...prev.images, result] }));
                        setIsGeneratingSrcset(false);
                    } else if (type === 'video') {
                        setProduct(prev => ({ ...prev, videos: [...(prev.videos || []), result] }));
                    } else if (type === 'model') {
                        setProduct(prev => ({ ...prev, models: [...(prev.models || []), result] }));
                    }
                };
                reader.readAsDataURL(file);
            } else {
                setUploadProgress(prev => ({ ...prev, [id]: progress }));
            }
        }, 300);
    };

    const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video' | 'model') => {
        const files = e.target.files;
        if (files) {
            Array.from(files).forEach(file => {
                // Validation could go here
                simulateUpload(file as File, type);
            });
        }
        // Reset input
        if (e.target) e.target.value = '';
    };

    const addUrl = (type: 'image' | 'video' | 'model') => {
        if (!urlInput.trim()) return;
        if (type === 'image') setProduct(prev => ({ ...prev, images: [...prev.images, urlInput] }));
        if (type === 'video') setProduct(prev => ({ ...prev, videos: [...(prev.videos || []), urlInput] }));
        if (type === 'model') setProduct(prev => ({ ...prev, models: [...(prev.models || []), urlInput] }));
        setUrlInput('');
    };

    const removeMedia = (index: number, type: 'image' | 'video' | 'model') => {
        if (type === 'image') {
            const newImages = [...product.images];
            newImages.splice(index, 1);
            setProduct(prev => ({ ...prev, images: newImages }));
        } else if (type === 'video') {
            const newVideos = [...(product.videos || [])];
            newVideos.splice(index, 1);
            setProduct(prev => ({ ...prev, videos: newVideos }));
        } else if (type === 'model') {
            const newModels = [...(product.models || [])];
            newModels.splice(index, 1);
            setProduct(prev => ({ ...prev, models: newModels }));
        }
    };

    const setPrimaryImage = (index: number) => {
        const newImages = [...product.images];
        const item = newImages[index];
        newImages.splice(index, 1);
        newImages.unshift(item);
        setProduct(prev => ({ ...prev, images: newImages }));
    };

    // Drag & Drop Handlers
    const handleDragStart = (e: React.DragEvent, index: number) => {
        setDraggingIndex(index);
        e.dataTransfer.effectAllowed = "move";
    };

    const handleDragEnter = (e: React.DragEvent, index: number) => {
        e.preventDefault();
        if (draggingIndex === null || draggingIndex === index) return;
        
        const newImages = [...product.images];
        const item = newImages[draggingIndex];
        newImages.splice(draggingIndex, 1);
        newImages.splice(index, 0, item);
        
        setDraggingIndex(index);
        setProduct(prev => ({ ...prev, images: newImages }));
    };

    const handleDragOver = (e: React.DragEvent) => e.preventDefault();
    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDraggingIndex(null);
    };

    const handleSave = () => {
        const finalProduct = { ...product, name: product.name_en };
        if (isNew) {
            addProduct(finalProduct);
            alert('Product created successfully!');
        } else {
            updateProduct(product.id, finalProduct);
            alert('Product updated successfully!');
        }
        navigate('/admin/products');
    };

    if (!isNew && product.id === 0) return <div>Loading...</div>;

    // --- Components ---

    const EditView = () => (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
                {/* Info Card */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <div className="flex justify-between items-center mb-4">
                       <h2 className="text-xl font-bold">Basic Information</h2>
                        <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-lg p-1 text-sm">
                            <button onClick={() => setLangTab('en')} className={`px-3 py-1 rounded-md ${langTab === 'en' ? 'bg-white dark:bg-gray-900 shadow' : ''}`}>English</button>
                            <button onClick={() => setLangTab('bn')} className={`px-3 py-1 rounded-md ${langTab === 'bn' ? 'bg-white dark:bg-gray-900 shadow' : ''}`}>Bangla</button>
                        </div>
                    </div>
                    {langTab === 'en' && (
                        <div className="space-y-4">
                            <div><label className="block mb-1 font-medium">Product Name (EN)</label><input type="text" name="name_en" value={product.name_en} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"/></div>
                            <div><label className="block mb-1 font-medium">Description (EN)</label><textarea rows={5} name="description_en" value={product.description_en} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"></textarea></div>
                        </div>
                    )}
                    {langTab === 'bn' && (
                         <div className="space-y-4">
                            <div><label className="block mb-1 font-medium">পণ্যের নাম (BN)</label><input type="text" name="name_bn" value={product.name_bn} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"/></div>
                            <div><label className="block mb-1 font-medium">পণ্যের বিবরণ (BN)</label><textarea rows={5} name="description_bn" value={product.description_bn} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"></textarea></div>
                        </div>
                    )}
                </div>
                
                {/* Inventory Card */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold">Inventory & Tracking</h2>
                        <Link to="/admin/inventory" className="text-sm text-primary-600 hover:underline flex items-center gap-1">
                            <TruckIcon className="w-4 h-4"/> Manage Transfers
                        </Link>
                    </div>
                    <div className="space-y-4">
                        <div className="flex justify-between">
                            <label className="flex items-center space-x-2">
                                <input type="checkbox" name="trackQuantity" checked={product.trackQuantity} onChange={handleInputChange} className="rounded text-primary-600 h-4 w-4"/>
                                <span className="font-medium">Track Quantity</span>
                            </label>
                            {product.variants.length > 0 && <span className="text-sm text-orange-500 font-semibold bg-orange-100 dark:bg-orange-900/30 px-2 py-1 rounded">Managed by Variants</span>}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div><label className="block mb-1 font-medium">SKU (Stock Keeping Unit)</label><input type="text" name="sku" value={product.sku || ''} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"/></div>
                            <div><label className="block mb-1 font-medium">Barcode (ISBN/UPC)</label><input type="text" name="barcode" value={product.barcode || ''} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"/></div>
                        </div>
                        {product.variants.length === 0 && (
                            <div className="mt-4 border dark:border-gray-700 rounded-lg overflow-hidden">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-gray-100 dark:bg-gray-700">
                                        <tr>
                                            <th className="px-4 py-2">Warehouse Location</th>
                                            <th className="px-4 py-2 text-right">Available Stock</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {warehouses.map(wh => {
                                            const qty = product.inventory?.find(i => i.warehouseId === wh.id)?.quantity || 0;
                                            return (
                                                <tr key={wh.id} className="border-b dark:border-gray-700">
                                                    <td className="px-4 py-3">{wh.name} <span className="text-gray-500 text-xs">{wh.isDefault ? '(Default)' : ''}</span></td>
                                                    <td className="px-4 py-3 text-right">
                                                        <input type="number" value={qty} onChange={e => handleWarehouseStockChange(wh.id, Number(e.target.value))} className="w-24 p-1 border rounded text-right dark:bg-gray-600" min="0"/>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                        <tr className="bg-gray-50 dark:bg-gray-900/30 font-bold">
                                            <td className="px-4 py-3">Total Inventory</td>
                                            <td className="px-4 py-3 text-right">{product.stock}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block mb-1 font-medium">Global Low Stock Alert</label>
                                <input type="number" name="lowStockThreshold" value={product.lowStockThreshold} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"/>
                                <p className="text-xs text-gray-500 mt-1">Global threshold. Variants can override this.</p>
                            </div>
                        </div>

                        {/* Active Transfers Feed */}
                        <div className="mt-6 pt-4 border-t dark:border-gray-700">
                            <h4 className="font-bold text-sm mb-3 text-gray-600 dark:text-gray-300 flex items-center gap-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
                                Stock Movements (Active Transfers)
                            </h4>
                            {productTransfers.length > 0 ? (
                                <ul className="space-y-2 max-h-40 overflow-y-auto pr-2">
                                    {productTransfers.map(t => {
                                        const source = warehouses.find(w => w.id === t.sourceWarehouseId)?.name;
                                        const target = warehouses.find(w => w.id === t.targetWarehouseId)?.name;
                                        const itemCount = t.items.filter(i => i.productId === product.id).reduce((acc, i) => acc + i.quantity, 0);
                                        return (
                                            <li key={t.id} className="text-xs flex justify-between items-center bg-gray-50 dark:bg-gray-900/50 p-2.5 rounded border dark:border-gray-700 hover:shadow-sm transition-shadow">
                                                <div className="flex flex-col">
                                                    <span className="font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-1">
                                                        {t.date} <span className="text-gray-400">•</span> {source} &rarr; {target}
                                                    </span>
                                                    <span className="text-gray-500">Moving <span className="font-bold">{itemCount}</span> units</span>
                                                </div>
                                                <div className="text-right">
                                                    <span className={`font-bold px-2 py-0.5 rounded ${t.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>{t.status}</span>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            ) : (
                                <p className="text-xs text-gray-400 italic">No active stock transfers for this product.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
                 <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border-t-4 border-primary-500">
                    <h2 className="text-xl font-bold mb-4">Availability</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block mb-1 font-medium">Status</label>
                            <select name="status" value={product.status} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 font-semibold">
                                <option value="Draft">Draft</option>
                                <option value="Preview">Preview</option>
                                <option value="Published">Published</option>
                                <option value="Archived">Archived</option>
                            </select>
                        </div>
                        <div><label className="block mb-1 font-medium text-sm">Publish Date</label><input type="datetime-local" name="publishDate" value={product.publishDate || ''} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 text-sm"/></div>
                    </div>
                </div>

                 <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-bold mb-4">Pricing</h2>
                    <div className="space-y-4">
                         <div><label className="block mb-1 font-medium">Price</label><input type="number" name="price" value={product.price} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"/></div>
                         <div><label className="block mb-1 font-medium">Sale Price</label><input type="number" name="originalPrice" value={product.originalPrice || ''} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"/></div>
                    </div>
                </div>
                
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-bold mb-4">Organization</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block mb-1 font-medium">Category</label>
                            <select name="category" value={product.category} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600">
                                 <option value="">Select Category</option>
                                 {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                            </select>
                        </div>
                        
                        <div className="tag-input-container relative">
                            <div className="flex justify-between items-end mb-1">
                                <label className="block font-medium">Tags</label>
                            </div>
                            <div className="flex flex-wrap gap-2 p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 bg-white dark:bg-gray-800">
                                {product.tags?.map(tag => (
                                    <span key={tag} className="bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 text-xs font-semibold px-2 py-1 rounded-full flex items-center">
                                        {tag}
                                        <button onClick={(e) => { e.stopPropagation(); removeTag(tag); }} className="ml-1 text-primary-600 dark:text-primary-400 hover:text-red-600"><XIcon className="w-3 h-3"/></button>
                                    </span>
                                ))}
                                <input
                                    type="text"
                                    value={tagInput}
                                    onChange={e => setTagInput(e.target.value)}
                                    onKeyDown={handleTagKeyDown}
                                    onFocus={() => setShowTagSuggestions(true)}
                                    placeholder={product.tags?.length ? "" : "Add tags..."}
                                    className="flex-grow bg-transparent outline-none min-w-[80px] text-sm"
                                />
                            </div>
                            {showTagSuggestions && (tagInput || filteredTags.length > 0) && (
                                <ul ref={suggestionsRef} className="absolute z-10 w-full bg-white dark:bg-gray-800 border dark:border-gray-600 rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto">
                                    {filteredTags.map(tag => (
                                        <li key={tag} onClick={() => addTag(tag)} className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-sm">{tag}</li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    const MediaView = () => (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h2 className="text-xl font-bold">Media Gallery</h2>
                    <p className="text-sm text-gray-500">Manage product images, videos, and 3D models.</p>
                </div>
                <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                    <button onClick={() => setMediaTab('images')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${mediaTab === 'images' ? 'bg-white dark:bg-gray-800 shadow' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>Images</button>
                    <button onClick={() => setMediaTab('video')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${mediaTab === 'video' ? 'bg-white dark:bg-gray-800 shadow' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>Video</button>
                    <button onClick={() => setMediaTab('3d')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${mediaTab === '3d' ? 'bg-white dark:bg-gray-800 shadow' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>3D Models</button>
                </div>
            </div>

            {/* Progress Bars */}
            {Object.keys(uploadProgress).length > 0 && (
                <div className="mb-6 space-y-2">
                    {Object.keys(uploadProgress).map(key => (
                        <div key={key} className="bg-gray-100 dark:bg-gray-700 rounded-full h-4 overflow-hidden relative">
                            <div className="bg-green-500 h-full transition-all duration-300" style={{ width: `${uploadProgress[key]}%` }}></div>
                            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-gray-600 dark:text-gray-300">Pushing to CDN... {Math.round(uploadProgress[key])}%</span>
                        </div>
                    ))}
                </div>
            )}
            {isGeneratingSrcset && (
                <div className="mb-6 p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-sm rounded flex items-center">
                    <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Generating responsive srcset variants...
                </div>
            )}

            {/* IMAGES TAB */}
            {mediaTab === 'images' && (
                <div>
                    <div className="flex flex-wrap gap-3 mb-6">
                        {product.images.map((img, index) => (
                            <div 
                                key={index}
                                draggable
                                onDragStart={(e) => handleDragStart(e, index)}
                                onDragEnter={(e) => handleDragEnter(e, index)}
                                onDragEnd={handleDrop}
                                onDragOver={handleDragOver}
                                className={`relative group w-40 h-40 rounded-xl overflow-hidden border-2 cursor-move transition-all duration-300 ${index === 0 ? 'border-primary-500 ring-2 ring-primary-200 dark:ring-primary-900' : 'border-gray-200 dark:border-gray-700 hover:border-primary-400'} ${draggingIndex === index ? 'opacity-50 scale-95' : 'opacity-100 scale-100'}`}
                            >
                                <img src={img} alt={`Product ${index}`} className="w-full h-full object-cover" />
                                
                                {/* Overlays */}
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                    <button onClick={() => setPrimaryImage(index)} className="bg-white p-2 rounded-full text-yellow-500 hover:scale-110 transition" title="Set as Primary">
                                        <StarIcon className={`w-4 h-4 ${index === 0 ? 'fill-current' : ''}`}/>
                                    </button>
                                    <button onClick={() => removeMedia(index, 'image')} className="bg-white p-2 rounded-full text-red-500 hover:scale-110 transition" title="Delete">
                                        <XIcon className="w-4 h-4"/>
                                    </button>
                                </div>
                                
                                {/* Badges */}
                                {index === 0 && (
                                    <span className="absolute top-2 left-2 bg-primary-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">Primary</span>
                                )}
                                <span className="absolute bottom-2 right-2 bg-black/50 text-white text-[10px] px-1.5 rounded">{index + 1}</span>
                            </div>
                        ))}
                        
                        {/* Upload Button */}
                        <div className="w-40 h-40 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition" onClick={() => imageInputRef.current?.click()}>
                            <UploadCloudIcon className="w-8 h-8 text-gray-400 mb-2" />
                            <span className="text-xs text-gray-500 font-medium">Add Image</span>
                            <input type="file" ref={imageInputRef} className="hidden" multiple accept="image/*" onChange={(e) => handleMediaUpload(e, 'image')}/>
                        </div>
                    </div>
                    
                    <div className="flex gap-2 max-w-xl">
                        <input type="text" placeholder="Add Image via URL" value={urlInput} onChange={e => setUrlInput(e.target.value)} className="flex-grow p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"/>
                        <button onClick={() => addUrl('image')} className="bg-gray-200 dark:bg-gray-600 px-4 py-2 rounded-lg">Add</button>
                    </div>
                </div>
            )}

            {/* VIDEO TAB */}
            {mediaTab === 'video' && (
                <div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        {product.videos?.map((vid, index) => (
                            <div key={index} className="relative group bg-gray-100 dark:bg-gray-900 rounded-lg overflow-hidden aspect-video flex items-center justify-center border dark:border-gray-700">
                                {vid.startsWith('data:') || vid.startsWith('blob:') ? (
                                    <video src={vid} controls className="w-full h-full object-contain" />
                                ) : (
                                    <div className="text-center p-4">
                                        <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-2">▶</div>
                                        <p className="text-xs truncate max-w-xs text-gray-600 dark:text-gray-400">{vid}</p>
                                    </div>
                                )}
                                <button onClick={() => removeMedia(index, 'video')} className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full shadow opacity-0 group-hover:opacity-100 transition">
                                    <XIcon className="w-4 h-4"/>
                                </button>
                            </div>
                        ))}
                        {(!product.videos || product.videos.length === 0) && (
                            <div className="col-span-full text-center py-12 text-gray-500 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg">
                                No videos added.
                            </div>
                        )}
                    </div>
                    
                    <div className="flex flex-col md:flex-row gap-4 items-start border-t dark:border-gray-700 pt-6">
                        <div className="flex-1 w-full">
                            <label className="block text-sm font-medium mb-1">Video URL (YouTube/Vimeo/MP4)</label>
                            <div className="flex gap-2">
                                <input type="text" placeholder="https://..." value={urlInput} onChange={e => setUrlInput(e.target.value)} className="flex-grow p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"/>
                                <button onClick={() => addUrl('video')} className="bg-primary-600 text-white px-4 py-2 rounded-lg">Add Link</button>
                            </div>
                        </div>
                        <div className="flex-1 w-full">
                             <label className="block text-sm font-medium mb-1">Upload Video File</label>
                             <input type="file" ref={videoInputRef} className="hidden" accept="video/*" onChange={(e) => handleMediaUpload(e, 'video')}/>
                             <button onClick={() => videoInputRef.current?.click()} className="w-full p-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700 transition flex items-center justify-center gap-2">
                                <UploadCloudIcon className="w-5 h-5"/> Upload MP4/WebM
                             </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 3D MODELS TAB */}
            {mediaTab === '3d' && (
                <div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
                        {product.models?.map((mod, index) => (
                            <div key={index} className="relative group bg-gray-100 dark:bg-gray-900 rounded-lg aspect-square flex flex-col items-center justify-center border dark:border-gray-700 p-4">
                                <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-3">
                                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-14L4 7m8 4v10M4 7v10l8 4"></path></svg>
                                </div>
                                <p className="text-xs text-center text-gray-500 truncate w-full">Model {index + 1}</p>
                                <button onClick={() => removeMedia(index, 'model')} className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full shadow opacity-0 group-hover:opacity-100 transition">
                                    <XIcon className="w-4 h-4"/>
                                </button>
                            </div>
                        ))}
                         {(!product.models || product.models.length === 0) && (
                            <div className="col-span-full text-center py-12 text-gray-500 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg">
                                No 3D models uploaded.
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col md:flex-row gap-4 items-start border-t dark:border-gray-700 pt-6">
                        <div className="flex-1 w-full">
                            <label className="block text-sm font-medium mb-1">Model URL (.glb/.gltf)</label>
                            <div className="flex gap-2">
                                <input type="text" placeholder="https://..." value={urlInput} onChange={e => setUrlInput(e.target.value)} className="flex-grow p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"/>
                                <button onClick={() => addUrl('model')} className="bg-primary-600 text-white px-4 py-2 rounded-lg">Add URL</button>
                            </div>
                        </div>
                        <div className="flex-1 w-full">
                             <label className="block text-sm font-medium mb-1">Upload Model File</label>
                             <input type="file" ref={modelInputRef} className="hidden" accept=".glb,.gltf" onChange={(e) => handleMediaUpload(e, 'model')}/>
                             <button onClick={() => modelInputRef.current?.click()} className="w-full p-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700 transition flex items-center justify-center gap-2">
                                <UploadCloudIcon className="w-5 h-5"/> Upload .GLB / .GLTF
                             </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );

    const VariantStockModal = () => {
        if (!editingVariantId) return null;
        const variant = product.variants.find(v => v.id === editingVariantId);
        if (!variant) return null;

        return (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center" onClick={() => setEditingVariantId(null)}>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold">Manage Inventory: {variant.sku || 'Variant'}</h3>
                        <button onClick={() => setEditingVariantId(null)}><XIcon className="w-5 h-5" /></button>
                    </div>
                    <div className="space-y-3 max-h-[60vh] overflow-y-auto">
                        {warehouses.map(wh => {
                            const qty = variant.inventory?.find(i => i.warehouseId === wh.id)?.quantity || 0;
                            return (
                                <div key={wh.id} className="flex justify-between items-center p-2 border rounded dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                                    <div>
                                        <p className="font-medium text-sm">{wh.name}</p>
                                        <p className="text-xs text-gray-500">{wh.location}</p>
                                    </div>
                                    <input 
                                        type="number" 
                                        min="0"
                                        value={qty}
                                        onChange={(e) => handleVariantStockUpdate(variant.id, wh.id, parseInt(e.target.value) || 0)}
                                        className="w-24 p-1 border rounded text-right dark:bg-gray-700 dark:border-gray-600"
                                    />
                                </div>
                            )
                        })}
                    </div>
                    <div className="mt-4 pt-3 border-t dark:border-gray-700 flex justify-between items-center font-bold">
                        <span>Total Stock</span>
                        <span className="text-xl text-primary-600">{variant.stock}</span>
                    </div>
                    <div className="mt-4 text-right">
                        <button onClick={() => setEditingVariantId(null)} className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">Done</button>
                    </div>
                </div>
            </div>
        );
    };

    const VariantsView = () => (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-4">
                <div>
                    <h2 className="text-xl font-bold">Variants</h2>
                    <p className="text-sm text-gray-500">Manage options like size, color, and stock levels.</p>
                </div>
                <button onClick={addVariant} className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition text-sm font-medium shadow-sm flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                    Add Variant
                </button>
            </div>
            
            {product.variants.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg">
                    <p className="text-gray-500">No variants added yet. Create one to get started.</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left border-collapse">
                        <thead className="bg-gray-50 dark:bg-gray-700/50 text-xs uppercase font-medium text-gray-500 dark:text-gray-400 border-b dark:border-gray-700">
                            <tr>
                                <th className="px-4 py-3 w-16 text-center">Image</th>
                                <th className="px-4 py-3">Size</th>
                                <th className="px-4 py-3">Color</th>
                                <th className="px-4 py-3">SKU</th>
                                <th className="px-4 py-3 w-32">Price</th>
                                <th className="px-4 py-3 w-24 text-center">Alert Limit</th>
                                <th className="px-4 py-3 w-24 text-center">Stock</th>
                                <th className="px-4 py-3 w-10"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y dark:divide-gray-700">
                            {product.variants.map(variant => {
                                const variantImage = (variant.imageId !== null && product.images[variant.imageId]) 
                                    ? product.images[variant.imageId] 
                                    : null;
                                const threshold = variant.lowStockThreshold || 5;
                                const isLowStock = variant.stock <= threshold && variant.stock > 0;
                                const isOutOfStock = variant.stock === 0;

                                return (
                                    <tr key={variant.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition group">
                                        {/* Image Selector Cell */}
                                        <td className="px-4 py-3 relative">
                                            <div className="flex justify-center">
                                                <button 
                                                    onClick={() => setActiveVariantImageSelector(activeVariantImageSelector === variant.id ? null : variant.id)}
                                                    className="w-10 h-10 rounded border dark:border-gray-600 bg-gray-100 dark:bg-gray-700 flex items-center justify-center overflow-hidden hover:ring-2 hover:ring-primary-500 transition"
                                                    title="Select Variant Image"
                                                >
                                                    {variantImage ? (
                                                        <img src={variantImage} alt="Variant" className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span className="text-xs text-gray-400">IMG</span>
                                                    )}
                                                </button>
                                            </div>
                                            
                                            {/* Popup Image Picker */}
                                            {activeVariantImageSelector === variant.id && (
                                                <div className="absolute top-full left-0 z-20 bg-white dark:bg-gray-800 p-3 shadow-xl rounded-lg border dark:border-gray-600 w-64 grid grid-cols-4 gap-2 mt-1">
                                                    <div className="col-span-4 flex justify-between items-center mb-2 border-b dark:border-gray-700 pb-1">
                                                        <span className="text-xs font-bold">Select Image</span>
                                                        <button onClick={() => setActiveVariantImageSelector(null)}><XIcon className="w-3 h-3"/></button>
                                                    </div>
                                                    {product.images.length > 0 ? product.images.map((img, idx) => (
                                                        <div 
                                                            key={idx} 
                                                            onClick={() => { handleVariantChange(variant.id, 'imageId', idx); setActiveVariantImageSelector(null); }}
                                                            className={`cursor-pointer border-2 rounded overflow-hidden h-12 w-12 ${variant.imageId === idx ? 'border-primary-500' : 'border-transparent hover:border-gray-300'}`}
                                                        >
                                                            <img src={img} className="w-full h-full object-cover"/>
                                                        </div>
                                                    )) : <div className="col-span-4 text-xs text-center text-gray-500 py-2">No product images available. Upload images in Media tab first.</div>}
                                                    <div 
                                                        onClick={() => { handleVariantChange(variant.id, 'imageId', null); setActiveVariantImageSelector(null); }}
                                                        className="cursor-pointer border border-dashed border-gray-300 rounded flex items-center justify-center h-12 w-12 text-xs text-gray-500 hover:bg-gray-50"
                                                        title="No Image"
                                                    >
                                                        None
                                                    </div>
                                                </div>
                                            )}
                                        </td>

                                        <td className="px-4 py-3">
                                            <input 
                                                type="text" 
                                                value={variant.options['Size'] || ''} 
                                                onChange={e => handleVariantOptionChange(variant.id, 'Size', e.target.value)} 
                                                placeholder="Size"
                                                className="w-full p-2 text-sm border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:ring-1 focus:ring-primary-500" 
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <input 
                                                type="text" 
                                                value={variant.options['Color'] || ''} 
                                                onChange={e => handleVariantOptionChange(variant.id, 'Color', e.target.value)} 
                                                placeholder="Color"
                                                className="w-full p-2 text-sm border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:ring-1 focus:ring-primary-500" 
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <input 
                                                type="text" 
                                                value={variant.sku} 
                                                onChange={e => handleVariantChange(variant.id, 'sku', e.target.value)} 
                                                placeholder="SKU"
                                                className="w-full p-2 text-sm border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:ring-1 focus:ring-primary-500 font-mono" 
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="relative">
                                                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500">৳</span>
                                                <input 
                                                    type="number" 
                                                    value={variant.price} 
                                                    onChange={e => handleVariantChange(variant.id, 'price', Number(e.target.value))} 
                                                    className="w-full pl-6 p-2 text-sm border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:ring-1 focus:ring-primary-500" 
                                                />
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <input 
                                                type="number" 
                                                value={threshold} 
                                                onChange={e => handleVariantChange(variant.id, 'lowStockThreshold', Number(e.target.value))} 
                                                className="w-full p-2 text-sm text-center border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:ring-1 focus:ring-primary-500" 
                                            />
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <button 
                                                onClick={() => setEditingVariantId(variant.id)} 
                                                className={`px-3 py-1.5 rounded text-sm font-medium border transition flex items-center justify-center gap-1 mx-auto w-20 ${
                                                    isOutOfStock ? 'bg-red-50 text-red-600 border-red-200' : 
                                                    isLowStock ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                                    'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600'
                                                }`}
                                                title="Manage Warehouse Stock"
                                            >
                                                {variant.stock}
                                                {isLowStock && <span className="absolute top-0 right-0 -mt-1 -mr-1 flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-yellow-500"></span></span>}
                                            </button>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <button 
                                                onClick={() => removeVariant(variant.id)} 
                                                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition"
                                                title="Remove Variant"
                                            >
                                                <XIcon className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">{isNew ? 'Add New Product' : `Edit: ${product.name_en}`}</h1>
                <div className="flex items-center gap-3">
                    <button onClick={handleSave} className="bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition flex items-center gap-2 shadow-md"><SaveIcon className="w-5 h-5"/> Save Product</button>
                </div>
            </div>
            <div className="border-b dark:border-gray-700 mb-6">
                <nav className="flex space-x-1 md:space-x-4">
                    <button onClick={() => setActiveTab('details')} className={`py-2 px-4 font-medium text-sm border-b-2 ${activeTab === 'details' ? 'border-primary-600 text-primary-600' : 'border-transparent hover:text-gray-600 dark:hover:text-gray-300'}`}>General Info</button>
                    <button onClick={() => setActiveTab('media')} className={`py-2 px-4 font-medium text-sm border-b-2 ${activeTab === 'media' ? 'border-primary-600 text-primary-600' : 'border-transparent hover:text-gray-600 dark:hover:text-gray-300'}`}>Media</button>
                    <button onClick={() => setActiveTab('variants')} className={`py-2 px-4 font-medium text-sm border-b-2 ${activeTab === 'variants' ? 'border-primary-600 text-primary-600' : 'border-transparent hover:text-gray-600 dark:hover:text-gray-300'}`}>Variants</button>
                </nav>
            </div>
            {activeTab === 'details' && <EditView />}
            {activeTab === 'media' && <MediaView />}
            {activeTab === 'variants' && <VariantsView />}
            <VariantStockModal />
        </div>
    );
};

export default ProductEditPage;
