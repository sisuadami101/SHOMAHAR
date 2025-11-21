
import { Product, Category, Review, Brand, Order } from '../types';

const DEFAULT_WH_ID = 'wh_1'; // Main Warehouse

export const products: Product[] = [
  {
    id: 1,
    name: 'Premium Cotton T-Shirt',
    name_en: 'Premium Cotton T-Shirt',
    name_bn: 'প্রিমিয়াম কটন টি-শার্ট',
    category: 'Fashion',
    price: 25.99,
    originalPrice: 35.00,
    rating: 4.5,
    reviewCount: 120,
    images: ['https://picsum.photos/id/1025/600/600', 'https://picsum.photos/id/1026/600/600'],
    description_en: 'A super soft and comfortable t-shirt made from 100% premium cotton. Perfect for everyday wear.',
    description_bn: 'একটি সুপার নরম এবং আরামদায়ক টি-শার্ট যা ১০০% প্রিমিয়াম কটন থেকে তৈরি। দৈনন্দিন পরিধানের জন্য উপযুক্ত।',
    stock: 50,
    inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 50 }],
    trackQuantity: true,
    lowStockThreshold: 10,
    sku: 'PCT-BASE-001',
    status: 'Published',
    variants: [
        { id: '1-s-black', options: { Size: 'S', Color: 'Black' }, sku: 'P1-S-BLK', price: 25.99, stock: 10, inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 10 }], lowStockThreshold: 5, imageId: 0 },
        { id: '1-m-black', options: { Size: 'M', Color: 'Black' }, sku: 'P1-M-BLK', price: 25.99, stock: 15, inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 15 }], lowStockThreshold: 5, imageId: 0 },
        { id: '1-l-white', options: { Size: 'L', Color: 'White' }, sku: 'P1-L-WHT', price: 25.99, stock: 15, inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 15 }], lowStockThreshold: 5, imageId: 1 },
        { id: '1-xl-navy', options: { Size: 'XL', Color: 'Navy' }, sku: 'P1-XL-NVY', price: 25.99, stock: 10, inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 10 }], lowStockThreshold: 5, imageId: 0 },
    ],
    seo: { title: 'Premium Cotton T-Shirt', description: 'A super soft t-shirt.' }
  },
  {
    id: 2,
    name: 'Modern Smartwatch Series 8',
    name_en: 'Modern Smartwatch Series 8',
    name_bn: 'আধুনিক স্মার্টওয়াচ সিরিজ ৮',
    category: 'Electronics',
    price: 399.00,
    rating: 4.8,
    reviewCount: 250,
    images: ['https://picsum.photos/id/201/600/600', 'https://picsum.photos/id/202/600/600'],
    description_en: 'Stay connected and track your fitness with the latest Modern Smartwatch. Features a bright display and long battery life.',
    description_bn: 'সর্বশেষ আধুনিক স্মার্টওয়াচ দিয়ে সংযুক্ত থাকুন এবং আপনার ফিটনেস ট্র্যাক করুন। উজ্জ্বল ডিসপ্লে এবং দীর্ঘ ব্যাটারি লাইফ।',
    stock: 25,
    inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 25 }],
    trackQuantity: true,
    lowStockThreshold: 5,
    sku: 'MSW-S8-BASE',
    status: 'Published',
    variants: [
        { id: '2-midnight', options: { Color: 'Midnight' }, sku: 'P2-MID', price: 399.00, stock: 10, inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 10 }], lowStockThreshold: 2, imageId: 0 },
        { id: '2-starlight', options: { Color: 'Starlight' }, sku: 'P2-STAR', price: 399.00, stock: 10, inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 10 }], lowStockThreshold: 2, imageId: 1 },
        { id: '2-silver', options: { Color: 'Silver' }, sku: 'P2-SIL', price: 399.00, stock: 5, inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 5 }], lowStockThreshold: 2, imageId: 0 },
    ],
    seo: { title: 'Modern Smartwatch Series 8', description: 'Stay connected and track your fitness.' }
  },
  {
    id: 3,
    name: 'Ergonomic Office Chair',
    name_en: 'Ergonomic Office Chair',
    name_bn: 'আর্গোনমিক অফিস চেয়ার',
    category: 'Home Decor',
    price: 180.50,
    originalPrice: 220.00,
    rating: 4.7,
    reviewCount: 88,
    images: ['https://picsum.photos/id/301/600/600', 'https://picsum.photos/id/302/600/600'],
    description_en: 'Improve your posture and comfort with this ergonomic office chair. Fully adjustable to fit your needs.',
    description_bn: 'এই আর্গোনমিক অফিস চেয়ার দিয়ে আপনার অঙ্গবিন্যাস এবং আরাম উন্নত করুন। আপনার প্রয়োজন অনুসারে সম্পূর্ণ সামঞ্জস্যযোগ্য।',
    stock: 15,
    inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 15 }],
    trackQuantity: true,
    lowStockThreshold: 5,
    sku: 'EOC-001',
    status: 'Published',
    variants: [],
    seo: { title: 'Ergonomic Office Chair', description: 'Improve your posture and comfort.' }
  },
  {
    id: 4,
    name: 'Wireless Bluetooth Headphones',
    name_en: 'Wireless Bluetooth Headphones',
    name_bn: 'ওয়্যারলেস ব্লুটুথ হেডফোন',
    category: 'Gadgets',
    price: 99.99,
    rating: 4.6,
    reviewCount: 310,
    images: ['https://picsum.photos/id/401/600/600', 'https://picsum.photos/id/402/600/600'],
    description_en: 'Immerse yourself in music with these high-fidelity wireless headphones. Noise-cancelling technology for an uninterrupted experience.',
    description_bn: 'এই হাই-ফিডেলিটি ওয়্যারলেস হেডফোনগুলির সাথে সঙ্গীতে নিজেকে নিমজ্জিত করুন। নিরবচ্ছিন্ন অভিজ্ঞতার জন্য শব্দ-বাতিল প্রযুক্তি।',
    stock: 40,
    inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 40 }],
    trackQuantity: true,
    lowStockThreshold: 10,
    sku: 'WBH-ANC-001',
    status: 'Published',
    variants: [
      { id: '4-sg', options: { Color: 'Space Gray' }, sku: 'P4-SG', price: 99.99, stock: 20, inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 20 }], lowStockThreshold: 5, imageId: 0 },
      { id: '4-rg', options: { Color: 'Rose Gold' }, sku: 'P4-RG', price: 99.99, stock: 20, inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 20 }], lowStockThreshold: 5, imageId: 1 },
    ],
    seo: { title: 'Wireless Bluetooth Headphones', description: 'Immerse yourself in music.' }
  },
   {
    id: 5,
    name: 'Classic Leather Jacket',
    name_en: 'Classic Leather Jacket',
    name_bn: 'ক্লাসিক লেদার জ্যাকেট',
    category: 'Fashion',
    price: 150.00,
    rating: 4.9,
    reviewCount: 95,
    images: ['https://picsum.photos/id/501/600/600', 'https://picsum.photos/id/502/600/600'],
    description_en: 'A timeless leather jacket that adds style to any outfit. Made from genuine high-quality leather.',
    description_bn: 'একটি নিরবধি চামড়ার জ্যাকেট যা যেকোনো পোশাকে স্টাইল যোগ করে। আসল উচ্চ মানের চামড়া থেকে তৈরি।',
    stock: 20,
    inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 20 }],
    trackQuantity: true,
    lowStockThreshold: 5,
    sku: 'CLJ-GEN-001',
    status: 'Published',
    variants: [
        { id: '5-m', options: { Size: 'M' }, sku: 'P5-M', price: 150.00, stock: 10, inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 10 }], lowStockThreshold: 3, imageId: 0 },
        { id: '5-l', options: { Size: 'L' }, sku: 'P5-L', price: 150.00, stock: 5, inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 5 }], lowStockThreshold: 3, imageId: 0 },
        { id: '5-xl', options: { Size: 'XL' }, sku: 'P5-XL', price: 150.00, stock: 5, inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 5 }], lowStockThreshold: 3, imageId: 0 },
    ],
    seo: { title: 'Classic Leather Jacket', description: 'A timeless leather jacket.' }
  },
  {
    id: 6,
    name: '4K Ultra HD Smart TV',
    name_en: '4K Ultra HD Smart TV',
    name_bn: '৪কে আল্ট্রা এইচডি স্মার্ট টিভি',
    category: 'Electronics',
    price: 799.00,
    originalPrice: 950.00,
    rating: 4.8,
    reviewCount: 180,
    images: ['https://picsum.photos/id/601/600/600', 'https://picsum.photos/id/602/600/600'],
    description_en: 'Experience stunning visuals with this 55-inch 4K Smart TV. Access all your favorite streaming apps in one place.',
    description_bn: 'এই ৫৫ ইঞ্চি ৪কে স্মার্ট টিভির সাথে অত্যাশ্চর্য ভিজ্যুয়াল উপভোগ করুন। আপনার সমস্ত প্রিয় স্ট্রিমিং অ্যাপ এক জায়গায় অ্যাক্সেস করুন।',
    stock: 10,
    inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 10 }],
    trackQuantity: true,
    lowStockThreshold: 3,
    sku: 'TV-4K-55',
    status: 'Published',
    variants: [],
    seo: { title: '4K Ultra HD Smart TV', description: 'Experience stunning visuals.' }
  },
  {
    id: 7,
    name: 'Minimalist Wall Clock',
    name_en: 'Minimalist Wall Clock',
    name_bn: 'মিনিমালিস্ট ওয়াল ক্লক',
    category: 'Home Decor',
    price: 45.00,
    rating: 4.4,
    reviewCount: 50,
    images: ['https://picsum.photos/id/701/600/600', 'https://picsum.photos/id/702/600/600'],
    description_en: 'A sleek and silent wall clock that complements any modern interior design.',
    description_bn: 'একটি মসৃণ এবং নীরব প্রাচীর ঘড়ি যা যেকোনো আধুনিক অভ্যন্তরীণ নকশার পরিপূরক।',
    stock: 100,
    inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 100 }],
    trackQuantity: true,
    lowStockThreshold: 15,
    sku: 'MWC-001',
    status: 'Published',
    variants: [],
    seo: { title: 'Minimalist Wall Clock', description: 'A sleek and silent wall clock.' }
  },
  {
    id: 8,
    name: 'Portable Power Bank',
    name_en: 'Portable Power Bank',
    name_bn: 'পোর্টেবল পাওয়ার ব্যাংক',
    category: 'Gadgets',
    price: 39.99,
    rating: 4.7,
    reviewCount: 450,
    images: ['https://picsum.photos/id/801/600/600', 'https://picsum.photos/id/802/600/600'],
    description_en: 'Charge your devices on the go with this 20,000mAh portable power bank. Fast charging supported.',
    description_bn: 'এই ২০,০০০mAh পোর্টেবল পাওয়ার ব্যাংক দিয়ে চলতে চলতে আপনার ডিভাইস চার্জ করুন। দ্রুত চার্জিং সমর্থিত।',
    stock: 80,
    inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 80 }],
    trackQuantity: true,
    lowStockThreshold: 10,
    sku: 'PB-20K',
    status: 'Published',
    variants: [],
    seo: { title: 'Portable Power Bank', description: 'Charge your devices on the go.' }
  },
];

export const categories: Category[] = [
    { 
        id: 'fashion', 
        name: 'Fashion', 
        name_bn: 'ফ্যাশন',
        image: 'https://picsum.photos/id/103/400/300',
        children: [
            { id: 'mens-fashion', name: "Men's Fashion", name_bn: 'ছেলেদের ফ্যাশন', image: '', children: [
                { id: 'mens-tshirts', name: "T-Shirts", name_bn: 'টি-শার্ট', image: '' },
                { id: 'mens-shirts', name: "Shirts", name_bn: 'শার্ট', image: '' },
            ]},
            { id: 'womens-fashion', name: "Women's Fashion", name_bn: 'মেয়েদের ফ্যাশন', image: '', children: [
                 { id: 'womens-dresses', name: "Dresses", name_bn: 'ড্রেস', image: '' },
                 { id: 'womens-tops', name: "Tops", name_bn: 'টপস', image: '' },
            ]},
        ]
    },
    { 
        id: 'electronics', 
        name: 'Electronics', 
        name_bn: 'ইলেকট্রনিক্স',
        image: 'https://picsum.photos/id/104/400/300',
        children: [
            { id: 'smartphones', name: "Smartphones", name_bn: 'স্মার্টফোন', image: '' },
            { id: 'laptops', name: "Laptops", name_bn: 'ল্যাপটপ', image: '' },
            { id: 'tvs', name: "Televisions", name_bn: 'টিভি', image: '' },
        ]
    },
    { id: 'gadgets', name: 'Gadgets', name_bn: 'গ্যাজেট', image: 'https://picsum.photos/id/106/400/300' },
];

export const heroSlides = [
    {
      id: 1,
      title: "Mega Fashion Sale",
      title_bn: "মেগা ফ্যাশন সেল",
      subtitle: "Up to 70% Off On All Apparel",
      subtitle_bn: "সব পোশাকে ৭০% পর্যন্ত ছাড়",
      image: "https://picsum.photos/id/237/1920/800",
      buttonText: "Shop Now",
      buttonText_bn: "এখনই কিনুন",
      link: "/category/Fashion"
    },
    {
      id: 2,
      title: "Latest Tech Gadgets",
      title_bn: "লেটেস্ট টেক গ্যাজেট",
      subtitle: "Discover the Future of Technology",
      subtitle_bn: "প্রযুক্তির ভবিষ্যৎ আবিষ্কার করুন",
      image: "https://picsum.photos/id/238/1920/800",
      buttonText: "Explore Electronics",
      buttonText_bn: "ইলেকট্রনিক্স দেখুন",
      link: "/category/Electronics"
    }
];

export const reviews: Review[] = [
    { id: 1, productId: 1, author: 'Siam Ahmed', rating: 5, comment: 'Amazing quality and fast delivery! Highly recommended.', date: '2023-10-15', status: 'Approved' },
    { id: 2, productId: 2, author: 'Joya Ahsan', rating: 4, comment: 'Good product, but the packaging could be better.', date: '2023-10-12', status: 'Approved' },
    { id: 3, productId: 1, author: 'Arifin Shuvoo', rating: 5, comment: 'SOMAHAR never disappoints! Excellent customer service.', date: '2023-10-10', status: 'Approved' }
];

export const brands: Brand[] = [
    { id: '1', name: 'Brand A', logo: 'https://via.placeholder.com/150x80/cccccc/000000?text=Brand+A' },
    { id: '2', name: 'Brand B', logo: 'https://via.placeholder.com/150x80/cccccc/000000?text=Brand+B' },
    { id: '3', name: 'Brand C', logo: 'https://via.placeholder.com/150x80/cccccc/000000?text=Brand+C' },
    { id: '4', name: 'Brand D', logo: 'https://via.placeholder.com/150x80/cccccc/000000?text=Brand+D' },
    { id: '5', name: 'Brand E', logo: 'https://via.placeholder.com/150x80/cccccc/000000?text=Brand+E' },
    { id: '6', name: 'Brand F', logo: 'https://via.placeholder.com/150x80/cccccc/000000?text=Brand+F' }
];

export const mockOrders: Order[] = [
    {
        id: 'SOM-76384',
        date: '2023-10-25',
        status: 'Delivered',
        total: 424.99,
        items: [
            { product: products[1], quantity: 1 },
        ]
    },
    {
        id: 'SOM-76192',
        date: '2023-10-22',
        status: 'Shipped',
        total: 150.00,
        items: [
            { product: products[4], quantity: 1 },
        ]
    },
     {
        id: 'SOM-75833',
        date: '2023-10-18',
        status: 'Processing',
        total: 51.98,
        items: [
            { product: products[0], quantity: 2 },
        ]
    }
];
