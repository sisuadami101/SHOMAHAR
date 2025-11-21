
import React, { useState, useMemo } from 'react';
import ResponsiveTable from '../components/ResponsiveTable';
import { useProducts } from '../../hooks/useProducts';
import { Product, StockTransfer, Warehouse } from '../../types';
import Pagination from '../components/Pagination';
import StatCard from '../components/StatCard';
import PackageIcon from '../../components/icons/PackageIcon';
import SearchIcon from '../../components/icons/SearchIcon';
import AlertCircleIcon from '../../components/icons/AlertCircleIcon';
import TruckIcon from '../../components/icons/TruckIcon';
import MapPinIcon from '../../components/icons/MapPinIcon';

interface InventoryItem {
    id: string; // Composite ID: productID or productID-variantID
    productId: number;
    name: string;
    sku: string;
    price: number;
    totalStock: number;
    threshold: number;
    image: string;
    isVariant: boolean;
    variantInfo?: string;
    breakdown: { [warehouseId: string]: number };
}

const ITEMS_PER_PAGE = 10;

const InventoryPage: React.FC = () => {
    const { products, warehouses, transfers, addWarehouse, createTransfer, updateTransferStatus, updateProduct } = useProducts();
    const [activeTab, setActiveTab] = useState<'overview' | 'transfers' | 'warehouses'>('overview');
    
    // --- Overview Tab State ---
    const [currentPage, setCurrentPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    
    // Inline Editing State
    const [editingCell, setEditingCell] = useState<{ id: string; field: 'price' | 'totalStock' | 'threshold' } | null>(null);
    const [editValue, setEditValue] = useState<string | number>('');

    // --- Transfer Tab State ---
    const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
    const [newTransfer, setNewTransfer] = useState<Partial<StockTransfer>>({
        sourceWarehouseId: '',
        targetWarehouseId: '',
        items: [],
        status: 'Pending',
        note: ''
    });
    // Helper state for adding item to transfer
    const [transferItemInput, setTransferItemInput] = useState({ productId: 0, variantId: '', quantity: 0 });

    // --- Warehouse Tab State ---
    const [isWarehouseModalOpen, setIsWarehouseModalOpen] = useState(false);
    const [newWarehouse, setNewWarehouse] = useState<Partial<Warehouse>>({ name: '', location: '', contact: '', isDefault: false });

    // ------------------------------------------------------------------
    // Logic: Flatten Inventory for Overview Table
    // ------------------------------------------------------------------
    const inventoryList = useMemo(() => {
        let items: InventoryItem[] = [];
        
        products.forEach(product => {
            if (product.variants.length > 0) {
                product.variants.forEach(variant => {
                    const breakdown: {[key:string]: number} = {};
                    warehouses.forEach(w => breakdown[w.id] = 0); // Init 0
                    variant.inventory?.forEach(inv => breakdown[inv.warehouseId] = inv.quantity);

                    items.push({
                        id: `${product.id}-${variant.id}`,
                        productId: product.id,
                        name: product.name_en,
                        sku: variant.sku || 'N/A',
                        price: variant.price,
                        totalStock: variant.stock,
                        threshold: variant.lowStockThreshold || 5,
                        image: (variant.imageId !== null && product.images[variant.imageId]) ? product.images[variant.imageId] : product.images[0],
                        isVariant: true,
                        variantInfo: Object.values(variant.options).join(' / '),
                        breakdown
                    });
                });
            } else {
                const breakdown: {[key:string]: number} = {};
                warehouses.forEach(w => breakdown[w.id] = 0);
                product.inventory?.forEach(inv => breakdown[inv.warehouseId] = inv.quantity);

                items.push({
                    id: String(product.id),
                    productId: product.id,
                    name: product.name_en,
                    sku: product.sku || 'N/A',
                    price: product.price,
                    totalStock: product.stock,
                    threshold: product.lowStockThreshold || 10,
                    image: product.images[0],
                    isVariant: false,
                    breakdown
                });
            }
        });
        return items;
    }, [products, warehouses]);

    // Filtering Overview
    const filteredItems = useMemo(() => {
        return inventoryList.filter(item => {
            const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                  item.sku.toLowerCase().includes(searchQuery.toLowerCase());
            if (!matchesSearch) return false;
            if (filterStatus === 'Low Stock') return item.totalStock > 0 && item.totalStock <= item.threshold;
            if (filterStatus === 'Out of Stock') return item.totalStock === 0;
            return true;
        });
    }, [inventoryList, searchQuery, filterStatus]);

    const paginatedItems = filteredItems.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    // ------------------------------------------------------------------
    // Handlers
    // ------------------------------------------------------------------
    
    const handleAddWarehouse = () => {
        if (!newWarehouse.name || !newWarehouse.location) return;
        addWarehouse({
            id: `wh_${Date.now()}`,
            name: newWarehouse.name,
            location: newWarehouse.location,
            contact: newWarehouse.contact || '',
            isDefault: newWarehouse.isDefault || false
        });
        setIsWarehouseModalOpen(false);
        setNewWarehouse({});
    };

    const handleAddItemToTransfer = () => {
        if (!transferItemInput.productId || !transferItemInput.quantity) return;
        setNewTransfer(prev => ({
            ...prev,
            items: [...(prev.items || []), { 
                productId: Number(transferItemInput.productId), 
                variantId: transferItemInput.variantId, 
                quantity: Number(transferItemInput.quantity) 
            }]
        }));
        setTransferItemInput({ productId: 0, variantId: '', quantity: 0 });
    };

    const handleQuickTransfer = (item: InventoryItem) => {
        // Open modal and pre-fill item
        setTransferItemInput({
            productId: item.productId,
            variantId: item.isVariant ? item.id.split('-')[1] : '',
            quantity: 1
        });
        setIsTransferModalOpen(true);
    };

    const handleCreateTransfer = () => {
        if (!newTransfer.sourceWarehouseId || !newTransfer.targetWarehouseId || !newTransfer.items?.length) return;
        createTransfer({
            id: `TRF-${Date.now()}`,
            sourceWarehouseId: newTransfer.sourceWarehouseId,
            targetWarehouseId: newTransfer.targetWarehouseId,
            items: newTransfer.items,
            status: 'Pending',
            date: new Date().toISOString().split('T')[0],
            note: newTransfer.note
        });
        setIsTransferModalOpen(false);
        setNewTransfer({ items: [], status: 'Pending' });
    };

    // Inline Editing Handlers
    const startEditing = (item: InventoryItem, field: 'price' | 'totalStock' | 'threshold') => {
        setEditingCell({ id: item.id, field });
        setEditValue(item[field]);
    };

    const saveEditing = (item: InventoryItem, field: 'price' | 'totalStock' | 'threshold') => {
        const newValue = Number(editValue);
        if (isNaN(newValue)) {
            setEditingCell(null);
            return;
        }

        const productIndex = products.findIndex(p => p.id === item.productId);
        if (productIndex === -1) return;

        const updatedProduct = { ...products[productIndex] };
        const defaultWarehouseId = warehouses.find(w => w.isDefault)?.id || warehouses[0]?.id;

        if (item.isVariant) {
            // Handle Variant Update
            const variantId = item.id.split('-')[1];
            updatedProduct.variants = updatedProduct.variants.map(v => {
                if (v.id === variantId || (v.id.toString() === variantId)) { // Loose compare for safety
                    const updatedVariant = { ...v };
                    
                    if (field === 'price') updatedVariant.price = newValue;
                    if (field === 'threshold') updatedVariant.lowStockThreshold = newValue;
                    if (field === 'totalStock') {
                        // Diff logic for stock
                        const diff = newValue - v.stock;
                        if (diff !== 0 && defaultWarehouseId) {
                            const inv = v.inventory ? [...v.inventory] : [];
                            const existingWhIndex = inv.findIndex(i => i.warehouseId === defaultWarehouseId);
                            if (existingWhIndex >= 0) {
                                inv[existingWhIndex] = { ...inv[existingWhIndex], quantity: inv[existingWhIndex].quantity + diff };
                            } else {
                                inv.push({ warehouseId: defaultWarehouseId, quantity: diff });
                            }
                            updatedVariant.inventory = inv;
                            updatedVariant.stock = newValue;
                        }
                    }
                    return updatedVariant;
                }
                return v;
            });
            
            // Recalculate main product stock if variant stock changed
            if (field === 'totalStock') {
                updatedProduct.stock = updatedProduct.variants.reduce((acc, v) => acc + v.stock, 0);
            }

        } else {
            // Handle Simple Product Update
            if (field === 'price') updatedProduct.price = newValue;
            if (field === 'threshold') updatedProduct.lowStockThreshold = newValue;
            if (field === 'totalStock') {
                const diff = newValue - updatedProduct.stock;
                if (diff !== 0 && defaultWarehouseId) {
                    const inv = updatedProduct.inventory ? [...updatedProduct.inventory] : [];
                    const existingWhIndex = inv.findIndex(i => i.warehouseId === defaultWarehouseId);
                    if (existingWhIndex >= 0) {
                        inv[existingWhIndex] = { ...inv[existingWhIndex], quantity: inv[existingWhIndex].quantity + diff };
                    } else {
                        inv.push({ warehouseId: defaultWarehouseId, quantity: diff });
                    }
                    updatedProduct.inventory = inv;
                    updatedProduct.stock = newValue;
                }
            }
        }

        updateProduct(updatedProduct.id, updatedProduct);
        setEditingCell(null);
    };

    // ------------------------------------------------------------------
    // Renders
    // ------------------------------------------------------------------

    const renderOverviewTab = () => (
        <>
            {/* Filters */}
            <div className="mb-6 p-4 bg-white dark:bg-gray-800 rounded-lg shadow flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-grow w-full md:w-auto">
                    <input 
                        type="text" 
                        placeholder="Search Product Name or SKU..." 
                        value={searchQuery} 
                        onChange={(e) => setSearchQuery(e.target.value)} 
                        className="w-full pl-10 pr-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-primary-500 outline-none"
                    />
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                </div>
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 w-full md:w-auto">
                    <option value="All">All Inventory</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                </select>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <th className="px-6 py-3">Product</th>
                            <th className="px-6 py-3 text-center">Price (৳)</th>
                            <th className="px-6 py-3 text-center">Total Stock</th>
                            <th className="px-6 py-3 text-center">Threshold</th>
                            {warehouses.slice(0, 2).map(w => (
                                <th key={w.id} className="px-6 py-3 text-center border-l dark:border-gray-600 hidden md:table-cell">{w.name}</th>
                            ))}
                            <th className="px-6 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y dark:divide-gray-700">
                        {paginatedItems.map(item => (
                            <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-600 group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <img src={item.image} alt={item.name} className="w-10 h-10 rounded object-cover border dark:border-gray-600" />
                                        <div>
                                            <p className="font-semibold text-gray-900 dark:text-white">{item.name}</p>
                                            <p className="text-xs text-gray-500 font-mono">{item.sku} {item.isVariant && `• ${item.variantInfo}`}</p>
                                        </div>
                                    </div>
                                </td>
                                
                                {/* Editable Price */}
                                <td className="px-6 py-4 text-center cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700" onDoubleClick={() => startEditing(item, 'price')} title="Double click to edit">
                                    {editingCell?.id === item.id && editingCell.field === 'price' ? (
                                        <input 
                                            type="number" 
                                            value={editValue} 
                                            onChange={e => setEditValue(e.target.value)} 
                                            onBlur={() => saveEditing(item, 'price')}
                                            onKeyDown={e => e.key === 'Enter' && saveEditing(item, 'price')}
                                            className="w-20 p-1 text-center border rounded dark:bg-gray-700"
                                            autoFocus
                                        />
                                    ) : (
                                        <span>{item.price.toFixed(2)}</span>
                                    )}
                                </td>

                                {/* Editable Total Stock */}
                                <td className="px-6 py-4 text-center font-bold text-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 relative" onDoubleClick={() => startEditing(item, 'totalStock')} title="Double click to edit">
                                    {editingCell?.id === item.id && editingCell.field === 'totalStock' ? (
                                        <input 
                                            type="number" 
                                            value={editValue} 
                                            onChange={e => setEditValue(e.target.value)} 
                                            onBlur={() => saveEditing(item, 'totalStock')}
                                            onKeyDown={e => e.key === 'Enter' && saveEditing(item, 'totalStock')}
                                            className="w-20 p-1 text-center border rounded dark:bg-gray-700"
                                            autoFocus
                                        />
                                    ) : (
                                        <div className="flex items-center justify-center gap-2">
                                            <span>{item.totalStock}</span>
                                            {item.totalStock <= item.threshold && (
                                                <AlertCircleIcon className="w-4 h-4 text-red-500" title="Low Stock"/>
                                            )}
                                        </div>
                                    )}
                                </td>

                                {/* Editable Threshold */}
                                <td className="px-6 py-4 text-center cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700" onDoubleClick={() => startEditing(item, 'threshold')} title="Double click to edit">
                                    {editingCell?.id === item.id && editingCell.field === 'threshold' ? (
                                        <input 
                                            type="number" 
                                            value={editValue} 
                                            onChange={e => setEditValue(e.target.value)} 
                                            onBlur={() => saveEditing(item, 'threshold')}
                                            onKeyDown={e => e.key === 'Enter' && saveEditing(item, 'threshold')}
                                            className="w-16 p-1 text-center border rounded dark:bg-gray-700"
                                            autoFocus
                                        />
                                    ) : (
                                        <span className="text-gray-500 text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{item.threshold}</span>
                                    )}
                                </td>

                                {warehouses.slice(0, 2).map(w => (
                                    <td key={w.id} className="px-6 py-4 text-center border-l dark:border-gray-600 hidden md:table-cell text-xs">
                                        {item.breakdown[w.id] || 0}
                                    </td>
                                ))}
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        <button onClick={() => handleQuickTransfer(item)} className="text-xs bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400 px-2 py-1 rounded hover:bg-primary-200 transition flex items-center gap-1">
                                            <TruckIcon className="w-3 h-3"/> Transfer
                                        </button>
                                        {item.totalStock === 0 ? (
                                            <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded">Out</span>
                                        ) : item.totalStock <= item.threshold ? (
                                            <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded">Low</span>
                                        ) : (
                                            <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">OK</span>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Pagination currentPage={currentPage} totalPages={Math.ceil(filteredItems.length / ITEMS_PER_PAGE)} onPageChange={setCurrentPage} />
        </>
    );

    const renderTransfersTab = () => (
        <>
            <div className="flex justify-end mb-4">
                <button onClick={() => setIsTransferModalOpen(true)} className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition shadow-sm">
                    + New Stock Transfer
                </button>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 dark:bg-gray-700 text-xs uppercase">
                        <tr>
                            <th className="px-6 py-3">Transfer ID</th>
                            <th className="px-6 py-3">Date</th>
                            <th className="px-6 py-3">Source</th>
                            <th className="px-6 py-3">Target</th>
                            <th className="px-6 py-3 text-center">Items</th>
                            <th className="px-6 py-3">Status</th>
                            <th className="px-6 py-3 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y dark:divide-gray-700">
                        {transfers.map(t => {
                            const sourceName = warehouses.find(w => w.id === t.sourceWarehouseId)?.name || 'Unknown';
                            const targetName = warehouses.find(w => w.id === t.targetWarehouseId)?.name || 'Unknown';
                            return (
                                <tr key={t.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition">
                                    <td className="px-6 py-4 font-mono font-medium">{t.id}</td>
                                    <td className="px-6 py-4 text-xs text-gray-500">{t.date}</td>
                                    <td className="px-6 py-4">{sourceName}</td>
                                    <td className="px-6 py-4">{targetName}</td>
                                    <td className="px-6 py-4 text-center font-bold">{t.items.reduce((a, b) => a + b.quantity, 0)}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${t.status === 'Completed' ? 'bg-green-100 text-green-800' : t.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                                            {t.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {t.status === 'Pending' && (
                                            <button onClick={() => updateTransferStatus(t.id, 'Completed')} className="text-green-600 hover:underline font-medium text-xs bg-green-50 px-2 py-1 rounded">
                                                Mark Received
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                        {transfers.length === 0 && <tr><td colSpan={7} className="text-center p-8 text-gray-500">No transfers recorded yet.</td></tr>}
                    </tbody>
                </table>
            </div>
        </>
    );

    const renderWarehousesTab = () => (
        <>
            <div className="flex justify-end mb-4">
                <button onClick={() => setIsWarehouseModalOpen(true)} className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition shadow-sm">
                    + Add Warehouse
                </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {warehouses.map(w => (
                    <div key={w.id} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border-l-4 border-primary-500 hover:shadow-lg transition-shadow">
                        <div className="flex justify-between items-start">
                            <h3 className="font-bold text-lg">{w.name}</h3>
                            {w.isDefault && <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">Default</span>}
                        </div>
                        <div className="flex items-start mt-4 text-sm text-gray-600 dark:text-gray-300">
                            <MapPinIcon className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0 text-gray-400"/>
                            <p>{w.location}</p>
                        </div>
                        <div className="flex items-center mt-2 text-sm text-gray-600 dark:text-gray-300">
                            <span className="font-semibold mr-2 text-gray-500">Contact:</span> {w.contact}
                        </div>
                        <div className="mt-4 flex gap-2 justify-end border-t dark:border-gray-700 pt-3">
                            <button className="text-xs font-medium text-primary-600 hover:underline uppercase tracking-wide">Edit</button>
                        </div>
                    </div>
                ))}
            </div>
        </>
    );

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Inventory Management</h1>
            
            {/* KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <StatCard title="Total SKUs" value={String(inventoryList.length)} change="+2" changeType="increase" icon={<PackageIcon className="w-6 h-6"/>} />
                <StatCard title="Total Stock" value={String(inventoryList.reduce((acc, i) => acc + i.totalStock, 0))} change="Units" changeType="increase" icon={<AlertCircleIcon className="w-6 h-6"/>} />
                <StatCard title="Warehouses" value={String(warehouses.length)} change="Active Locations" changeType="increase" icon={<TruckIcon className="w-6 h-6"/>} />
            </div>

            {/* Navigation */}
            <div className="border-b dark:border-gray-700 mb-6">
                <nav className="flex space-x-4">
                    <button onClick={() => setActiveTab('overview')} className={`px-3 py-2 font-medium border-b-2 transition-colors ${activeTab === 'overview' ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Stock Overview</button>
                    <button onClick={() => setActiveTab('transfers')} className={`px-3 py-2 font-medium border-b-2 transition-colors ${activeTab === 'transfers' ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Stock Transfers</button>
                    <button onClick={() => setActiveTab('warehouses')} className={`px-3 py-2 font-medium border-b-2 transition-colors ${activeTab === 'warehouses' ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Warehouses</button>
                </nav>
            </div>

            {activeTab === 'overview' && renderOverviewTab()}
            {activeTab === 'transfers' && renderTransfersTab()}
            {activeTab === 'warehouses' && renderWarehousesTab()}

            {/* Modals */}
            {isWarehouseModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-96 animate-fade-in">
                        <h2 className="text-xl font-bold mb-4">Add Warehouse</h2>
                        <input type="text" placeholder="Name" className="w-full p-2 border rounded mb-3 dark:bg-gray-700" value={newWarehouse.name} onChange={e => setNewWarehouse({...newWarehouse, name: e.target.value})} />
                        <input type="text" placeholder="Location" className="w-full p-2 border rounded mb-3 dark:bg-gray-700" value={newWarehouse.location} onChange={e => setNewWarehouse({...newWarehouse, location: e.target.value})} />
                        <input type="text" placeholder="Contact" className="w-full p-2 border rounded mb-3 dark:bg-gray-700" value={newWarehouse.contact} onChange={e => setNewWarehouse({...newWarehouse, contact: e.target.value})} />
                        <label className="flex items-center gap-2 mb-4">
                            <input type="checkbox" checked={newWarehouse.isDefault} onChange={e => setNewWarehouse({...newWarehouse, isDefault: e.target.checked})} />
                            Set as Default
                        </label>
                        <div className="flex justify-end gap-2">
                            <button onClick={() => setIsWarehouseModalOpen(false)} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded text-sm font-medium">Cancel</button>
                            <button onClick={handleAddWarehouse} className="px-4 py-2 bg-primary-600 text-white rounded text-sm font-medium">Add</button>
                        </div>
                    </div>
                </div>
            )}

            {isTransferModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-2xl animate-fade-in">
                        <h2 className="text-xl font-bold mb-4">New Stock Transfer</h2>
                        <div className="grid grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className="block text-xs font-bold mb-1">Source Warehouse</label>
                                <select className="w-full p-2 border rounded dark:bg-gray-700" value={newTransfer.sourceWarehouseId} onChange={e => setNewTransfer({...newTransfer, sourceWarehouseId: e.target.value})}>
                                    <option value="">Select Source</option>
                                    {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold mb-1">Target Warehouse</label>
                                <select className="w-full p-2 border rounded dark:bg-gray-700" value={newTransfer.targetWarehouseId} onChange={e => setNewTransfer({...newTransfer, targetWarehouseId: e.target.value})}>
                                    <option value="">Select Target</option>
                                    {warehouses.filter(w => w.id !== newTransfer.sourceWarehouseId).map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                                </select>
                            </div>
                        </div>
                        
                        <div className="border-t border-b dark:border-gray-700 py-4 mb-4">
                            <h4 className="font-bold text-sm mb-2">Add Items</h4>
                            <div className="flex gap-2 items-end">
                                <div className="flex-1">
                                    <label className="block text-xs mb-1">Product</label>
                                    <select className="w-full p-2 border rounded dark:bg-gray-700 text-sm" value={transferItemInput.productId} onChange={e => setTransferItemInput({...transferItemInput, productId: Number(e.target.value)})}>
                                        <option value={0}>Select Product</option>
                                        {products.map(p => <option key={p.id} value={p.id}>{p.name_en}</option>)}
                                    </select>
                                </div>
                                <div className="w-24">
                                    <label className="block text-xs mb-1">Qty</label>
                                    <input type="number" className="w-full p-2 border rounded dark:bg-gray-700 text-sm" value={transferItemInput.quantity} onChange={e => setTransferItemInput({...transferItemInput, quantity: Number(e.target.value)})} />
                                </div>
                                <button onClick={handleAddItemToTransfer} className="bg-gray-200 dark:bg-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-300 font-medium">Add</button>
                            </div>
                            {/* List added items */}
                            <ul className="mt-3 space-y-1 text-sm">
                                {newTransfer.items?.map((item, idx) => (
                                    <li key={idx} className="flex justify-between bg-gray-50 dark:bg-gray-700/50 p-2 rounded border dark:border-gray-700">
                                        <span>{products.find(p => p.id === item.productId)?.name_en} {item.variantId ? '(Variant)' : ''}</span>
                                        <span className="font-bold">{item.quantity}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="flex justify-end gap-2">
                            <button onClick={() => setIsTransferModalOpen(false)} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded text-sm font-medium">Cancel</button>
                            <button onClick={handleCreateTransfer} className="px-4 py-2 bg-primary-600 text-white rounded text-sm font-bold">Create Transfer</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InventoryPage;
