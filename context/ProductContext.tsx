
import React, { createContext, useState, ReactNode, useEffect } from 'react';
import { Product, Warehouse, StockTransfer } from '../types';
import { products as initialProducts } from '../data/mockData';
import { adminWarehouses, adminTransfers } from '../data/adminMockData';

interface ProductContextType {
  products: Product[];
  warehouses: Warehouse[];
  transfers: StockTransfer[];
  addProduct: (product: Product) => void;
  updateProduct: (id: number, updatedProduct: Product) => void;
  deleteProduct: (id: number) => void;
  getProduct: (id: number) => Product | undefined;
  reduceStock: (items: { id: number; quantity: number; variantId?: string }[]) => void;
  
  // Warehouse & Transfer Methods
  addWarehouse: (warehouse: Warehouse) => void;
  updateWarehouse: (id: string, updated: Partial<Warehouse>) => void;
  deleteWarehouse: (id: string) => void;
  createTransfer: (transfer: StockTransfer) => void;
  updateTransferStatus: (id: string, status: StockTransfer['status']) => void;
}

export const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [transfers, setTransfers] = useState<StockTransfer[]>([]);

  // Load Data
  useEffect(() => {
      try {
          const savedProducts = localStorage.getItem('somahar-products');
          if (savedProducts) {
              setProducts(JSON.parse(savedProducts));
          } else {
              setProducts(initialProducts);
          }

          const savedWarehouses = localStorage.getItem('somahar-warehouses');
          if (savedWarehouses) {
              setWarehouses(JSON.parse(savedWarehouses));
          } else {
              setWarehouses(adminWarehouses);
          }

          const savedTransfers = localStorage.getItem('somahar-transfers');
          if (savedTransfers) {
              setTransfers(JSON.parse(savedTransfers));
          } else {
              setTransfers(adminTransfers);
          }

      } catch (error) {
          console.error("Failed to load products data", error);
          setProducts(initialProducts);
          setWarehouses(adminWarehouses);
      }
  }, []);

  // Persist Data
  useEffect(() => { if (products.length > 0) localStorage.setItem('somahar-products', JSON.stringify(products)); }, [products]);
  useEffect(() => { if (warehouses.length > 0) localStorage.setItem('somahar-warehouses', JSON.stringify(warehouses)); }, [warehouses]);
  useEffect(() => { if (transfers.length > 0) localStorage.setItem('somahar-transfers', JSON.stringify(transfers)); }, [transfers]);

  const addProduct = (product: Product) => {
    const newProduct = { ...product, id: Date.now() }; // Ensure unique ID based on timestamp
    setProducts(prev => [newProduct, ...prev]);
  };

  const updateProduct = (id: number, updatedProduct: Product) => {
    setProducts(prev => prev.map(p => p.id === id ? updatedProduct : p));
  };

  const deleteProduct = (id: number) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const getProduct = (id: number) => {
    return products.find(p => p.id === id);
  };

  // Logic to reduce stock when an order is placed (Checkout)
  const reduceStock = (items: { id: number; quantity: number; variantId?: string }[]) => {
      setProducts(prevProducts => {
          const newProducts = [...prevProducts];
          const defaultWarehouse = warehouses.find(w => w.isDefault) || warehouses[0];
          if (!defaultWarehouse) return prevProducts; // Safety check

          items.forEach(item => {
              const productIndex = newProducts.findIndex(p => p.id === item.id);
              if (productIndex > -1) {
                  const product = { ...newProducts[productIndex] };
                  
                  // Helper to deduct inventory from specific warehouse list
                  const deductInventory = (inv: {warehouseId: string, quantity: number}[], qty: number) => {
                      let remaining = qty;
                      
                      // 1. Try Default Warehouse
                      const defaultEntry = inv.find(i => i.warehouseId === defaultWarehouse.id);
                      if (defaultEntry) {
                          const deduct = Math.min(defaultEntry.quantity, remaining);
                          defaultEntry.quantity -= deduct;
                          remaining -= deduct;
                      }

                      // 2. Spillover to others if needed
                      if (remaining > 0) {
                          for (const entry of inv) {
                              if (remaining <= 0) break;
                              if (entry.warehouseId !== defaultWarehouse.id) {
                                  const deduct = Math.min(entry.quantity, remaining);
                                  entry.quantity -= deduct;
                                  remaining -= deduct;
                              }
                          }
                      }
                      return inv; // Return updated inventory list
                  };

                  // Update Variant
                  if (item.variantId && product.variants) {
                      product.variants = product.variants.map(v => {
                          if (v.id === item.variantId) {
                              // Deduct from variant inventory
                              const newInv = deductInventory(v.inventory || [], item.quantity);
                              // Recalculate total variant stock
                              const newTotal = newInv.reduce((acc, curr) => acc + curr.quantity, 0);
                              return { ...v, inventory: newInv, stock: newTotal };
                          }
                          return v;
                      });
                      // Update master stock sum
                      product.stock = product.variants.reduce((acc, v) => acc + v.stock, 0);
                  } 
                  // Update Simple Product
                  else {
                      const newInv = deductInventory(product.inventory || [], item.quantity);
                      product.inventory = newInv;
                      product.stock = newInv.reduce((acc, curr) => acc + curr.quantity, 0);
                  }
                  
                  newProducts[productIndex] = product;
              }
          });
          return newProducts;
      });
  };

  // --- Warehouse Methods ---
  const addWarehouse = (warehouse: Warehouse) => setWarehouses(prev => [...prev, warehouse]);
  const updateWarehouse = (id: string, updated: Partial<Warehouse>) => setWarehouses(prev => prev.map(w => w.id === id ? { ...w, ...updated } : w));
  const deleteWarehouse = (id: string) => setWarehouses(prev => prev.filter(w => w.id !== id));

  // --- Transfer Methods ---
  const createTransfer = (transfer: StockTransfer) => {
      setTransfers(prev => [transfer, ...prev]);
      // Note: In a real app, 'Completed' status on creation would trigger stock movement immediately.
      // For now, we assume it starts as Pending.
  };

  const updateTransferStatus = (id: string, status: StockTransfer['status']) => {
      const transfer = transfers.find(t => t.id === id);
      if (!transfer || transfer.status === status) return;

      // Logic: If status changes to 'Completed', move the stock
      if (status === 'Completed' && transfer.status !== 'Completed') {
          setProducts(prevProducts => {
              const newProducts = [...prevProducts];
              
              transfer.items.forEach(item => {
                  const productIndex = newProducts.findIndex(p => p.id === item.productId);
                  if (productIndex === -1) return;
                  
                  const product = { ...newProducts[productIndex] };
                  
                  const moveInventory = (inv: {warehouseId: string, quantity: number}[]) => {
                      const sourceEntry = inv.find(i => i.warehouseId === transfer.sourceWarehouseId);
                      if (!sourceEntry || sourceEntry.quantity < item.quantity) {
                          console.warn(`Insufficient stock in source warehouse for transfer ${transfer.id}`);
                          // In robust system, throw error. Here, we force quantity to 0 or negative if critical.
                          if(sourceEntry) sourceEntry.quantity -= item.quantity;
                      } else {
                          sourceEntry.quantity -= item.quantity;
                      }

                      const targetEntry = inv.find(i => i.warehouseId === transfer.targetWarehouseId);
                      if (targetEntry) {
                          targetEntry.quantity += item.quantity;
                      } else {
                          inv.push({ warehouseId: transfer.targetWarehouseId, quantity: item.quantity });
                      }
                      return inv;
                  };

                  if (item.variantId) {
                      product.variants = product.variants.map(v => {
                          if (v.id === item.variantId) {
                              const newInv = moveInventory(v.inventory || []);
                              // Recalc total stock just in case (shouldn't change on transfer, but good for sanity)
                              return { ...v, inventory: newInv, stock: newInv.reduce((a, b) => a + b.quantity, 0) };
                          }
                          return v;
                      });
                  } else {
                      product.inventory = moveInventory(product.inventory || []);
                      product.stock = product.inventory.reduce((a, b) => a + b.quantity, 0);
                  }
                  newProducts[productIndex] = product;
              });
              return newProducts;
          });
      }

      setTransfers(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  };

  return (
    <ProductContext.Provider value={{ 
        products, addProduct, updateProduct, deleteProduct, getProduct, reduceStock,
        warehouses, addWarehouse, updateWarehouse, deleteWarehouse,
        transfers, createTransfer, updateTransferStatus
    }}>
      {children}
    </ProductContext.Provider>
  );
};
