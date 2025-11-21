
import React, { createContext, useState, ReactNode, useEffect } from 'react';
import { CartItem, Product } from '../types';

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product, quantity: number, selectedSize?: string, selectedColor?: string) => void;
  removeFromCart: (cartId: string) => void;
  updateQuantity: (cartId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  totalPrice: number;
  toastMessage: string | null;
}

export const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('somahar-cart');
      if (savedCart) {
        setCartItems(JSON.parse(savedCart));
      }
    } catch (error) {
      console.error("Failed to load cart from localStorage", error);
      // If parsing fails, start with an empty cart
      setCartItems([]);
    }
  }, []);

  useEffect(() => {
    try {
      if (cartItems.length > 0) {
        localStorage.setItem('somahar-cart', JSON.stringify(cartItems));
      } else {
        localStorage.removeItem('somahar-cart');
      }
    } catch (error) {
      console.error("Failed to save cart to localStorage", error);
    }
  }, [cartItems]);
  
  const addToCart = (product: Product, quantity: number, selectedSize?: string, selectedColor?: string) => {
    // Check stock before adding
    const existingItemInCart = cartItems.find(item => 
        item.id === product.id && 
        item.selectedSize === selectedSize && 
        item.selectedColor === selectedColor
    );
    const currentQuantity = existingItemInCart ? existingItemInCart.quantity : 0;
    
    if (product.stock < currentQuantity + quantity) {
      setToastMessage(`Sorry, only ${product.stock} units of ${product.name} are available.`);
      setTimeout(() => setToastMessage(null), 4000);
      return;
    }

    setCartItems(prevItems => {
      if (existingItemInCart) {
        return prevItems.map(item =>
          item.cartId === existingItemInCart.cartId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        const newCartItem: CartItem = {
          ...product,
          quantity,
          selectedSize,
          selectedColor,
          cartId: `${product.id}-${selectedSize || ''}-${selectedColor || ''}-${Date.now()}` // Unique ID
        };
        return [...prevItems, newCartItem];
      }
    });
    setToastMessage(`${product.name} added to cart!`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const removeFromCart = (cartId: string) => {
    setCartItems(prevItems => prevItems.filter(item => item.cartId !== cartId));
  };

  const updateQuantity = (cartId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartId);
      return;
    }
    
    const itemToUpdate = cartItems.find(item => item.cartId === cartId);
    if (itemToUpdate && quantity > itemToUpdate.stock) {
        setToastMessage(`Sorry, only ${itemToUpdate.stock} units are available.`);
        setTimeout(() => setToastMessage(null), 4000);
        return;
    }

    setCartItems(prevItems =>
      prevItems.map(item =>
        item.cartId === cartId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);
  const totalPrice = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, totalPrice, toastMessage }}>
      {children}
    </CartContext.Provider>
  );
};
