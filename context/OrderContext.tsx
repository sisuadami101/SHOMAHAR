
import React, { createContext, useState, ReactNode, useEffect } from 'react';
import { Order, CartItem, Product } from '../types';
import { mockOrders } from '../data/mockData'; // Import initial orders

interface OrderContextType {
  orders: Order[];
  placeOrder: (
    cartDetails: { items: (CartItem | { product: Product, quantity: number, selectedSize?: string, selectedColor?: string })[], total: number, shippingCost: number }, 
    shippingDetails: { fullName: string; phone: string; address: string; notes?: string }, 
    paymentDetails: { paymentMethod: string; senderNumber: string; transactionId: string },
    userEmail?: string // To link order to user
  ) => string; // Returns the new order ID
  getOrder: (orderId: string) => Order | undefined;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
}

export const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [orders, setOrders] = useState<Order[]>([]);

    // Load from LocalStorage
    useEffect(() => {
        const savedOrders = localStorage.getItem('somahar-orders');
        if (savedOrders) {
            setOrders(JSON.parse(savedOrders));
        } else {
            setOrders(mockOrders);
        }
    }, []);

    // Save to LocalStorage
    useEffect(() => {
        if (orders.length > 0) {
            localStorage.setItem('somahar-orders', JSON.stringify(orders));
        }
    }, [orders]);

    const placeOrder = (cartDetails: any, shippingDetails: any, paymentDetails: any, userEmail?: string) => {
        const orderItems = cartDetails.items.map((item: any) => {
            // Handle both CartItem and buyNowItem structures.
            const productData = 'cartId' in item 
                ? (({ cartId, ...rest }) => rest)(item as CartItem) 
                : (item as any).product || item;

            return {
                product: productData as Product,
                quantity: item.quantity,
                selectedSize: item.selectedSize,
                selectedColor: item.selectedColor,
            };
        });
        
        const newOrder: Order = {
            id: `SOM-${Math.floor(10000 + Math.random() * 90000)}`,
            date: new Date().toISOString(),
            status: 'Pending Payment',
            total: cartDetails.total + cartDetails.shippingCost, // Total includes shipping
            items: orderItems,
            shippingDetails: {
                fullName: shippingDetails.fullName,
                phone: shippingDetails.phone,
                address: shippingDetails.address,
                notes: shippingDetails.notes,
            },
            shippingCost: cartDetails.shippingCost,
            paymentMethod: paymentDetails.paymentMethod,
            paymentDetails: {
                senderNumber: paymentDetails.senderNumber,
                transactionId: paymentDetails.transactionId,
            },
            // We attach email invisibly to the order for filtering, though strictly not in Type yet, 
            // in a real app Order type would have userId.
            // For now, we'll rely on filtering by email match if we wanted to, 
            // but since Order type is strict, we rely on local storage per user or global for admin.
        } as Order & { userEmail?: string }; 
        
        // @ts-ignore - attaching userEmail for filtering later
        newOrder.userEmail = userEmail;

        setOrders(prev => [newOrder, ...prev]);
        return newOrder.id;
    };

    const getOrder = (orderId: string) => {
        return orders.find(o => o.id === orderId);
    };

    const updateOrderStatus = (orderId: string, status: Order['status']) => {
        setOrders(prevOrders => 
            prevOrders.map(order => 
                order.id === orderId ? { ...order, status: status } : order
            )
        );
    };

    return (
        <OrderContext.Provider value={{ orders, placeOrder, getOrder, updateOrderStatus }}>
            {children}
        </OrderContext.Provider>
    );
};
