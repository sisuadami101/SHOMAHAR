
// This file contains mock data for the admin panel to simulate a backend.

import { AdminChatSession, ChatbotTrainingPair, ChatMessage, Product, AdminUser, AdminCategory, ShippingZone, AdminReview, ApiKey, Webhook, Warehouse, StockTransfer } from '../types';

export const adminDashboardStats = {
    totalRevenue: { value: '৳850,650', change: '+12.5%', changeType: 'increase' },
    totalOrders: { value: '1,250', change: '+8.2%', changeType: 'increase' },
    totalCustomers: { value: '860', change: '-1.5%', changeType: 'decrease' },
    conversionRate: { value: '2.45%', change: '+0.5%', changeType: 'increase' },
};

export const salesChartData = [
    { name: 'Jan', sales: 4000 },
    { name: 'Feb', sales: 3000 },
    { name: 'Mar', sales: 5000 },
    { name: 'Apr', sales: 4500 },
    { name: 'May', sales: 6000 },
    { name: 'Jun', sales: 5500 },
    { name: 'Jul', sales: 7000 },
];

// --- Warehouses & Transfers ---
export const adminWarehouses: Warehouse[] = [
    { id: 'wh_1', name: 'Dhaka Central', location: 'Tejgaon, Dhaka', contact: '01711111111', isDefault: true },
    { id: 'wh_2', name: 'Chittagong Hub', location: 'Agrabad, Chittagong', contact: '01822222222', isDefault: false },
    { id: 'wh_3', name: 'Sylhet Depot', location: 'Amberkhana, Sylhet', contact: '01933333333', isDefault: false },
];

export const adminTransfers: StockTransfer[] = [
    { 
        id: 'TRF-1001', 
        sourceWarehouseId: 'wh_1', 
        targetWarehouseId: 'wh_2', 
        items: [{ productId: 1, quantity: 50 }], 
        status: 'Completed', 
        date: '2023-10-01',
        note: 'Initial stock for CTG Hub'
    },
    { 
        id: 'TRF-1002', 
        sourceWarehouseId: 'wh_1', 
        targetWarehouseId: 'wh_3', 
        items: [{ productId: 4, quantity: 10 }], 
        status: 'Pending', 
        date: '2023-10-26',
        note: 'Restock request'
    }
];

const DEFAULT_WH_ID = 'wh_1';

export const adminProducts: Product[] = [
  {
    id: 1, name: 'Premium Cotton T-Shirt', name_en: 'Premium Cotton T-Shirt', name_bn: 'প্রিমিয়াম কটন টি-শার্ট', category: 'Fashion', price: 25.99, originalPrice: 35.00, rating: 4.5, reviewCount: 120,
    images: ['https://picsum.photos/id/1025/600/600', 'https://picsum.photos/id/1026/600/600', 'https://picsum.photos/id/1027/600/600'],
    description_en: 'A super soft and comfortable t-shirt made from 100% premium cotton. Perfect for everyday wear.',
    description_bn: 'একটি সুপার নরম এবং আরামদায়ক টি-শার্ট যা ১০০% প্রিমিয়াম কটন থেকে তৈরি। দৈনন্দিন পরিধানের জন্য উপযুক্ত।',
    stock: 150, status: 'Published',
    inventory: [{ warehouseId: 'wh_1', quantity: 100 }, { warehouseId: 'wh_2', quantity: 50 }],
    trackQuantity: true,
    lowStockThreshold: 10,
    variants: [
      { id: 'v1-s-blk', options: { Size: 'S', Color: 'Black' }, sku: 'PCT-S-BLK', price: 25.99, stock: 50, inventory: [{ warehouseId: 'wh_1', quantity: 30 }, { warehouseId: 'wh_2', quantity: 20 }], imageId: 1 },
      { id: 'v1-m-blk', options: { Size: 'M', Color: 'Black' }, sku: 'PCT-M-BLK', price: 25.99, stock: 50, inventory: [{ warehouseId: 'wh_1', quantity: 30 }, { warehouseId: 'wh_2', quantity: 20 }], imageId: 1 },
      { id: 'v1-l-wht', options: { Size: 'L', Color: 'White' }, sku: 'PCT-L-WHT', price: 25.99, stock: 50, inventory: [{ warehouseId: 'wh_1', quantity: 40 }, { warehouseId: 'wh_2', quantity: 10 }], imageId: 2 },
    ],
    seo: { title: 'Buy Premium Cotton T-Shirt Online | SOMAHAR', description: 'Get the best quality premium cotton t-shirt at SOMAHAR. Available in various sizes and colors.' }
  },
  {
    id: 2, name: 'Modern Smartwatch Series 8', name_en: 'Modern Smartwatch Series 8', name_bn: 'আধুনিক স্মার্টওয়াচ সিরিজ ৮', category: 'Electronics', price: 399.00, rating: 4.8, reviewCount: 250,
    images: ['https://picsum.photos/id/201/600/600', 'https://picsum.photos/id/202/600/600'],
    description_en: 'Stay connected and track your fitness with the latest Modern Smartwatch. Features a bright display and long battery life.',
    description_bn: 'সর্বশেষ আধুনিক স্মার্টওয়াচ দিয়ে সংযুক্ত থাকুন এবং আপনার ফিটনেস ট্র্যাক করুন। উজ্জ্বল ডিসপ্লে এবং দীর্ঘ ব্যাটারি লাইফ।',
    stock: 25, status: 'Published', variants: [],
    inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 25 }],
    trackQuantity: true,
    lowStockThreshold: 5,
    seo: { title: 'Modern Smartwatch Series 8 | SOMAHAR', description: 'Order the latest Modern Smartwatch Series 8 with advanced fitness tracking features.' }
  },
  {
    id: 3, name: 'Ergonomic Office Chair', name_en: 'Ergonomic Office Chair', name_bn: 'আর্গোনমিক অফিস চেয়ার', category: 'Home Decor', price: 180.50, originalPrice: 220.00, rating: 4.7, reviewCount: 88,
    images: ['https://picsum.photos/id/301/600/600', 'https://picsum.photos/id/302/600/600'],
    description_en: 'Improve your posture and comfort with this ergonomic office chair. Fully adjustable to fit your needs.',
    description_bn: 'এই আর্গোনমিক অফিস চেয়ার দিয়ে আপনার অঙ্গবিন্যাস এবং আরাম উন্নত করুন। আপনার প্রয়োজন অনুসারে সম্পূর্ণ সামঞ্জস্যযোগ্য।',
    stock: 0, status: 'Archived', variants: [],
    inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 0 }],
    trackQuantity: true,
    lowStockThreshold: 5,
    seo: { title: 'Ergonomic Office Chair for All-Day Comfort | SOMAHAR', description: 'Find the best ergonomic office chair at a great price. Improve your work-from-home setup.' }
  },
  {
    id: 4, name: 'Wireless Bluetooth Headphones', name_en: 'Wireless Bluetooth Headphones', name_bn: 'ওয়্যারলেস ব্লুটুথ হেডফোন', category: 'Gadgets', price: 99.99, rating: 4.6, reviewCount: 310,
    images: ['https://picsum.photos/id/401/600/600'],
    description_en: 'Immerse yourself in music with these high-fidelity wireless headphones.',
    description_bn: 'এই হাই-ফিডেলিটি ওয়্যারলেস হেডফোনগুলির সাথে সঙ্গীতে নিজেকে নিমজ্জিত করুন।',
    stock: 40, status: 'Draft', variants: [],
    inventory: [{ warehouseId: DEFAULT_WH_ID, quantity: 40 }],
    trackQuantity: true,
    lowStockThreshold: 10,
    seo: { title: 'High-Fidelity Wireless Bluetooth Headphones | SOMAHAR', description: 'Shop noise-cancelling wireless bluetooth headphones with long battery life.' }
  },
];


export const adminUsers: AdminUser[] = [
    { 
        id: 1, name: 'Admin User', email: 'admin@shomahar.com', avatar: 'https://i.pravatar.cc/150?u=admin@shomahar.com', 
        role: 'Admin', status: 'Active', membership: 'Platinum', loyaltyPoints: 5000, 
        lastLogin: '2024-05-28 10:30 AM', joinedDate: '2022-12-01',
        verification: { email: true, phone: true },
        loginHistory: [
            { id: 1, timestamp: '2024-05-28 10:30 AM', ip: '103.4.96.210', device: 'Chrome on Windows', location: 'Dhaka, BD' },
            { id: 2, timestamp: '2024-05-27 08:15 PM', ip: '103.4.96.210', device: 'Chrome on Windows', location: 'Dhaka, BD' },
        ],
        adminNotes: 'Primary administrator. Full access.'
    },
    { 
        id: 2, name: 'Siam Ahmed', email: 'siam@example.com', avatar: 'https://i.pravatar.cc/150?u=siam@example.com', 
        role: 'Customer', status: 'Active', membership: 'Gold', loyaltyPoints: 1250, 
        lastLogin: '2024-05-28 09:15 AM', joinedDate: '2023-01-15',
        verification: { email: true, phone: false },
        loginHistory: [
            { id: 1, timestamp: '2024-05-28 09:15 AM', ip: '118.179.99.54', device: 'Safari on iPhone', location: 'Chittagong, BD' },
        ],
        adminNotes: 'High-value customer. Frequently buys from the electronics category.'
    },
    { 
        id: 3, name: 'Joya Ahsan', email: 'joya@example.com', avatar: 'https://i.pravatar.cc/150?u=joya@example.com', 
        role: 'VIP', status: 'Active', membership: 'Platinum', loyaltyPoints: 3400, 
        lastLogin: '2024-05-27 11:00 PM', joinedDate: '2023-02-20',
        verification: { email: true, phone: true },
        loginHistory: [
             { id: 1, timestamp: '2024-05-27 11:00 PM', ip: '180.211.215.100', device: 'Chrome on macOS', location: 'Dhaka, BD' },
        ],
        adminNotes: 'Influencer. Needs to be handled with priority.'
    },
    { 
        id: 4, name: 'Staff Member', email: 'staff@shomahar.com', avatar: 'https://i.pravatar.cc/150?u=staff@shomahar.com', 
        role: 'Staff', status: 'Active', membership: 'None', loyaltyPoints: 0, 
        lastLogin: '2024-05-28 10:55 AM', joinedDate: '2024-01-01',
        verification: { email: true, phone: true },
        loginHistory: [],
        adminNotes: 'Manages orders and customer support.'
    },
     { 
        id: 5, name: 'Arifin Shuvoo', email: 'arifin@example.com', avatar: 'https://i.pravatar.cc/150?u=arifin@example.com', 
        role: 'Customer', status: 'Suspended', membership: 'None', loyaltyPoints: 150, 
        lastLogin: '2024-05-20 01:20 PM', joinedDate: '2023-03-10',
        verification: { email: true, phone: true },
        loginHistory: [],
        adminNotes: 'Account suspended due to policy violation (chargeback abuse). Needs review.'
    },
    { 
        id: 6, name: 'Inactive User', email: 'inactive@example.com', avatar: 'https://i.pravatar.cc/150?u=inactive@example.com', 
        role: 'Customer', status: 'Inactive', membership: 'None', loyaltyPoints: 50, 
        lastLogin: '2024-01-15 06:00 PM', joinedDate: '2023-08-01',
        verification: { email: false, phone: false },
        loginHistory: [],
        adminNotes: ''
    },
];

// --- Categories Mock Data ---
export const adminCategories: AdminCategory[] = [
    { id: '1', name: 'Fashion', subCategoryCount: 2, productCount: 150, status: 'Active', image: '' },
    { id: '2', name: 'Electronics', subCategoryCount: 3, productCount: 80, status: 'Active', image: '' },
    { id: '4', name: 'Gadgets', subCategoryCount: 0, productCount: 65, status: 'Hidden', image: '' },
    { id: '5', name: "Men's Fashion", subCategoryCount: 2, productCount: 75, status: 'Active', image: '' },
];

// --- Shipping Mock Data ---
export const adminShippingZones: ShippingZone[] = [
    { id: 1, zoneName: 'Inside Dhaka', cost: 60, courier: 'Pathao', active: true },
    { id: 2, zoneName: 'Dhaka Suburbs', cost: 80, courier: 'Pathao', active: true },
    { id: 3, zoneName: 'Outside Dhaka', cost: 120, courier: 'Sundarban', active: true },
    { id: 4, zoneName: 'Remote Areas', cost: 150, courier: 'Sundarban', active: true },
];

// --- Reviews Mock Data ---
export const adminReviews: AdminReview[] = [
    { id: 1, author: 'Siam Ahmed', productId: 1, productName: 'Premium Cotton T-Shirt', rating: 5, comment: 'Amazing quality!', date: '2023-10-25', status: 'Approved' },
    { id: 2, author: 'Joya Ahsan', productId: 2, productName: 'Modern Smartwatch', rating: 4, comment: 'Good, but battery could be better.', date: '2023-10-24', status: 'Approved' },
    { id: 3, author: 'Arifin Shuvoo', productId: 3, productName: 'Ergonomic Office Chair', rating: 5, comment: 'Very comfortable chair for work.', date: '2023-10-23', status: 'Pending' },
    { id: 4, author: 'Anonymous', productId: 4, productName: 'Wireless Headphones', rating: 2, comment: 'Did not work out of the box.', date: '2023-10-22', status: 'Rejected' },
];

// --- Developer Mock Data ---
export const adminApiKeys: ApiKey[] = [
    { id: 'key_1', key: 'sk_live_abc...xyz', label: 'Primary Live Key', permissions: ['read', 'write'], lastUsed: '2024-05-28 11:00 AM', created: '2023-01-01' },
    { id: 'key_2', key: 'pk_test_123...456', label: 'Mobile App Test Key', permissions: ['read'], lastUsed: '2024-05-27 08:30 PM', created: '2023-06-15' },
];

export const adminWebhooks: Webhook[] = [
    { id: 'hook_1', url: 'https://api.example.com/webhooks/orders', events: ['order.created', 'order.updated'], status: 'Active' },
    { id: 'hook_2', url: 'https://api.example.com/webhooks/inventory', events: ['product.stock_changed'], status: 'Inactive' },
];


// --- AI Chatbot Mock Data ---

const mockAdminMessages: ChatMessage[] = [
    { id: 1, sender: 'user', content: { type: 'text', text: 'Amar order ta kothay?' }, timestamp: '10:30 AM' },
    { id: 2, sender: 'bot', content: { type: 'text', text: 'আপনার অর্ডার আইডি টা কি বলতে পারবেন?' }, timestamp: '10:30 AM' },
    { id: 3, sender: 'user', content: { type: 'text', text: 'SOM-76192. It is not working!! Eto deri hocche keno?' }, timestamp: '10:31 AM' },
    { id: 4, sender: 'bot', content: { type: 'text', text: 'আমি আপনার সমস্যাটা বুঝতে পারছি। আমি সিয়ারা, আপনাকে সাহায্য করার জন্য এখানে আছি।' }, timestamp: '10:31 AM' },
    { id: 5, sender: 'bot', content: { type: 'text', text: 'আপনার অর্ডার #SOM-76192-এর স্ট্যাটাস এখন \'Shipped\'। এটি সর্বশেষ 2023-10-22-এ আপডেট করা হয়েছিল।' }, timestamp: '10:32 AM' },

];

export const adminChatSessions: AdminChatSession[] = [
    {
        id: 'CHAT-001',
        customerName: 'Rina Akter',
        customerEmail: 'rina.akter@email.com',
        status: 'active',
        lastMessage: 'Eto deri hocche keno?',
        timestamp: '2 mins ago',
        messages: mockAdminMessages,
        emotionTrend: [ { time: 1, mood: 'neutral' }, { time: 2, mood: 'neutral' }, { time: 3, mood: 'unhappy' }, { time: 4, mood: 'neutral' }, { time: 5, mood: 'neutral' } ],
        mood: 'frustrated',
    },
    {
        id: 'CHAT-002',
        customerName: 'Kamal Hasan',
        customerEmail: 'kamal.h@email.com',
        status: 'active',
        lastMessage: 'This is great! Do you have this in black?',
        timestamp: '5 mins ago',
        messages: [
            { id: 1, sender: 'user', content: { type: 'text', text: 'I love the Premium Cotton T-Shirt' }, timestamp: '11:00 AM' },
            { id: 2, sender: 'bot', content: { type: 'text', text: 'এটা আমাদের সবচেয়ে জনপ্রিয় টি-শার্ট! 😊' }, timestamp: '11:01 AM' },
            { id: 3, sender: 'user', content: { type: 'text', text: 'This is great! Do you have this in black?' }, timestamp: '11:02 AM' },
        ],
        emotionTrend: [ { time: 1, mood: 'happy' }, { time: 2, mood: 'happy' }, { time: 3, mood: 'happy' } ],
        mood: 'happy',
    },
     {
        id: 'CHAT-003',
        customerName: 'Faria Islam',
        customerEmail: 'faria.i@email.com',
        status: 'closed',
        lastMessage: 'Okay, thank you!',
        timestamp: '1 hour ago',
        messages: [
            { id: 1, sender: 'user', content: { type: 'text', text: 'Refund policy ki?' }, timestamp: '09:15 AM' },
            { id: 2, sender: 'bot', content: { type: 'text', text: 'আমাদের ৭ দিনের সহজ রিফান্ড পলিসি রয়েছে। পণ্য হাতে পাওয়ার ৭ দিনের মধ্যে আপনি রিফান্ডের জন্য আবেদন করতে পারবেন।' }, timestamp: '09:16 AM' },
            { id: 3, sender: 'user', content: { type: 'text', text: 'Okay, thank you!' }, timestamp: '09:17 AM' },
        ],
        emotionTrend: [ { time: 1, mood: 'neutral' }, { time: 2, mood: 'happy' } ],
        mood: 'neutral',
    }
];

export const chatbotTrainingData: { [key: string]: ChatbotTrainingPair[] } = {
    en: [
        { id: 1, intent: 'greeting', question: 'Hello', answer: 'Hi there! How can I help you today?' },
        { id: 3, intent: 'product_query', question: 'T-shirt available?', answer: 'Yes, we have a wide range of T-shirts. You can check them in the "Fashion" section.' },
        { id: 4, intent: 'order_tracking', question: 'Track my order', answer: 'Sure, please provide your order ID.' },
        { id: 6, intent: 'payment_method', question: 'What are the payment options?', answer: 'You can pay using Cash on Delivery, bKash, Nagad, or Rocket.' },
        { id: 11, intent: 'bargain', question: 'Can you lower the price?', answer: 'Sorry, all our prices are fixed to ensure fairness for everyone. You can check our Flash Sale for the best deals!' },
        { id: 12, intent: 'authenticity', question: 'Is this an original product?', answer: 'Absolutely! We guarantee 100% authentic products sourced directly from brands.' },
        { id: 13, intent: 'delivery_time', question: 'How long for delivery outside Dhaka?', answer: 'Deliveries outside Dhaka usually take 3 to 5 business days to arrive.' },
        { id: 14, intent: 'bkash_payment', question: 'How do I pay with bKash?', answer: 'At checkout, select bKash and use our Merchant number for payment. Please use your Order ID as the reference.' },
        { id: 15, intent: 'payment_confirmation', question: 'I have sent the money via bKash.', answer: 'Thank you! Our team will verify the payment and you will receive a confirmation SMS shortly.' },
        { id: 26, intent: 'stock_query', question: 'Is the smartwatch in stock?', answer: 'Let me check that for you. Which color are you interested in?' },
        { id: 27, intent: 'complaint', question: 'The product I received is damaged.', answer: 'I am very sorry to hear that. Please go to the "My Orders" page to initiate a return or replacement.' },
        { id: 28, intent: 'human_agent', question: 'Can I talk to a human?', answer: 'Of course. Our customer service agents are available from 9 AM to 6 PM. Would you like me to connect you?' },
    ],
    bn: [
        { id: 2, intent: 'greeting', question: 'কেমন আছেন?', answer: 'আমি ভালো আছি, ধন্যবাদ! আপনার জন্য কি করতে পারি?' },
        { id: 5, intent: 'delivery_info', question: 'ঢাকার বাইরে ডেলিভারি চার্জ কত?', answer: 'ঢাকার বাইরে ডেলিভারি চার্জ ৳120 এবং ডেলিভারি হতে ৩-৫ দিন সময় লাগতে পারে।' },
        { id: 7, intent: 'return_policy', question: 'ফেরত দেয়ার নিয়ম কি?', answer: 'আমাদের ৭ দিনের সহজ রিটার্ন পলিসি আছে। পণ্যটি অব্যবহৃত থাকতে হবে।' },
        { id: 16, intent: 'bargain', question: 'দাম কমানো যাবে?', answer: 'দুঃখিত, আমাদের সকল পণ্যের মূল্য নির্ধারিত। তবে সেরা ডিলের জন্য আপনি আমাদের \'ফ্ল্যাশ সেল\' বিভাগটি দেখতে পারেন!' },
        { id: 17, intent: 'authenticity', question: 'পণ্যটি কি আসল? টিকবে তো?', answer: 'অবশ্যই! আমরা ১০০% আসল পণ্যের নিশ্চয়তা দিচ্ছি। প্রতিটি পণ্য খুবই উন্নত মানের।' },
        { id: 18, intent: 'delivery_time', question: 'কয় দিনে ডেলিভারি পাবো?', answer: 'ঢাকার ভেতরে সাধারণত ২-৩ দিন এবং ঢাকার বাইরে ৫-৭ দিনের মধ্যে ডেলিভারি সম্পন্ন হয়।' },
        { id: 19, intent: 'bkash_payment', question: 'বিকাশ পেমেন্ট কিভাবে করবো?', answer: 'চেকআউটের সময় bKash সিলেক্ট করে আমাদের মার্চেন্ট নম্বরে পেমেন্ট করুন। রেফারেন্সে আপনার অর্ডার আইডি ব্যবহার করতে ভুলবেন না।' },
        { id: 20, intent: 'payment_confirmation', question: 'টাকা পাঠিয়েছি।', answer: 'ধন্যবাদ! আমাদের টিম পেমেন্ট যাচাই করে আপনাকে খুব শীঘ্রই একটি কনফার্মেশন SMS পাঠাবে।' },
        { id: 29, intent: 'stock_query', question: 'এই শার্টের কি অন্য রঙ হবে?', answer: 'আমি চেক করে জানাচ্ছি। এক মুহূর্ত অপেক্ষা করুন।' },
        { id: 30, intent: 'complaint', question: 'ভুল প্রডাক্ট পাঠিয়েছেন।', answer: 'আপনার অসুবিধার জন্য আমরা আন্তরিকভাবে দুঃখিত। দয়া করে আপনার অর্ডার পেজ থেকে রিটার্নের জন্য আবেদন করুন।' },
        { id: 31, intent: 'human_agent', question: 'এজেন্টের সাথে কথা বলতে চাই।', answer: 'অবশ্যই। আমাদের কাস্টমার সার্ভিস সকাল ৯টা থেকে সন্ধ্যা ৬টা পর্যন্ত খোলা থাকে। আমি কি আপনাকে সংযোগ করে দিব?' },
    ],
    bn_en: [
        { id: 8, intent: 'greeting', question: 'Assalamualaikum bhai', answer: 'Walaikum Assalam. How can I assist you?' },
        { id: 9, intent: 'product_query', question: 'ei T-shirt tar price koto?', answer: 'Sir, this T-shirt is ৳550. It\'s made of premium cotton.' },
        { id: 10, intent: 'order_tracking', question: 'amar order ta koi?', answer: 'Of course, I can help. Apnar order ID-ta bolen please.' },
        { id: 21, intent: 'bargain', question: 'dam kom hobe bhai?', answer: 'Sorry bhai, price fixed. Tobe best deal er jonno \'Flash Sale\' section ta dekhte paren.' },
        { id: 22, intent: 'authenticity', question: 'original toh?', answer: '100% original, bhai. Direct brand theke anano hoy. Quality niye kono chinta korben na.' },
        { id: 23, intent: 'delivery_time', question: 'Dhakar baire koto din lagbe?', answer: 'Dhakar baire delivery pete 3 to 5 din shomoy lage.' },
        { id: 24, intent: 'bkash_payment', question: 'bkash korbo kivabe?', answer: 'Checkout er shomoy bKash select kore amader Merchant number e payment korun. Reference hishebe Order ID ta diben.' },
        { id: 25, intent: 'payment_confirmation', question: 'taka pathaisi.', answer: 'Thank you! Amader team payment check kore apnake ektu por confirmation SMS diye dibe.' },
        { id: 32, intent: 'stock_query', question: 'smartwatch ta stock e ase?', answer: 'Let me check. Kon color ta lagbe apnar?' },
        { id: 33, intent: 'complaint', question: 'product ta nosto.', answer: 'Oh, I am very sorry. Please "My Orders" page theke return request koren.' },
        { id: 34, intent: 'human_agent', question: 'manusher sathe kotha bolbo.', answer: 'Sure. Amader agent ra shokal 9ta theke shondha 6ta porjonto available. Connect korbo?' },
    ],
};


export const chatbotReportStats = {
    totalChats: { value: '2,150', change: '+5.1%', changeType: 'increase' },
    resolvedChats: { value: '1,980', change: '+7.2%', changeType: 'increase' },
    avgResponseTime: { value: '25s', change: '-3.5%', changeType: 'increase' }, // increase is good here (less time)
    salesFromBot: { value: '৳55,200', change: '+15.0%', changeType: 'increase' },
};
