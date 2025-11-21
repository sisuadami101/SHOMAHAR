
export interface ProductVariant {
  id: string;
  options: { [key: string]: string }; // e.g., { Size: 'M', Color: 'Red' }
  sku: string;
  price: number;
  stock: number; // Total Stock
  inventory?: { warehouseId: string; quantity: number }[]; // Per-warehouse breakdown
  lowStockThreshold?: number; // Per variant alert
  imageId: number | null; // Corresponds to an index in the main product images array
}


export interface Product {
  id: number;
  name: string; // Fallback name
  name_en: string;
  name_bn: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  images: string[];
  videos?: string[]; // New: Product Videos
  models?: string[]; // New: 3D Models (.glb, .gltf)
  description_en: string;
  description_bn: string;
  details?: string[];
  
  // Inventory Fields
  stock: number; // Master stock count (Sum of all warehouses)
  inventory?: { warehouseId: string; quantity: number }[]; // Per-warehouse breakdown
  trackQuantity: boolean;
  sku?: string;
  barcode?: string;
  lowStockThreshold: number; 

  status: 'Published' | 'Draft' | 'Archived' | 'Preview';
  variants: ProductVariant[];
  seo: {
    title: string;
    description: string;
  };
  tags?: string[];
  publishDate?: string;
  unpublishDate?: string;
}

export interface Category {
  id: string;
  name: string;
  name_bn?: string;
  image: string;
  children?: Category[];
  productCount?: number;
  status?: 'Active' | 'Hidden';
}

export interface CartItem extends Product {
  cartId: string; // A unique identifier for this specific item in the cart
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
}

export interface Review {
  id: number;
  productId: number;
  author: string;
  rating: number;
  comment: string;
  date: string;
  status: 'Approved' | 'Pending' | 'Rejected';
}

export interface Brand {
  id: string;
  name: string;
  logo: string;
}

export interface Order {
    id: string;
    date: string;
    status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled' | 'Pending Payment';
    total: number;
    items: {
        product: Product;
        quantity: number;
        selectedSize?: string;
        selectedColor?: string;
    }[];
    shippingDetails?: {
        fullName: string;
        phone: string;
        address: string;
        notes?: string;
    };
    shippingCost?: number;
    paymentMethod?: string;
    paymentDetails?: {
        senderNumber: string;
        transactionId: string;
    };
}

export interface AdminCategory extends Category {
    subCategoryCount: number;
    // productCount inherited
}

export interface AdminReview extends Review {
    productName: string; // Helper for admin display
}

export interface ShippingZone {
    id: number;
    zoneName: string;
    cost: number;
    courier: string;
    active: boolean;
}

export interface Coupon {
    id: string;
    code: string;
    discountType: 'percentage' | 'fixed';
    discountValue: number;
    minPurchase?: number;
    isActive: boolean;
    usageCount: number;
}

export interface ActivityLog {
    id: number;
    user: string;
    action: string;
    timestamp: string;
}

export interface User {
    id: string;
    name: string;
    email: string;
    role: 'user' | 'admin' | 'Staff' | 'VIP';
}

export interface AdminUser {
    id: number;
    name: string;
    email: string;
    avatar: string;
    role: 'Admin' | 'Staff' | 'Customer' | 'VIP';
    status: 'Active' | 'Suspended' | 'Inactive';
    membership: 'None' | 'Gold' | 'Platinum';
    loyaltyPoints: number;
    lastLogin: string;
    joinedDate: string;
    verification: {
        email: boolean;
        phone: boolean;
    };
    loginHistory: {
        id: number;
        timestamp: string;
        ip: string;
        device: string;
        location: string;
    }[];
    adminNotes: string;
}


export interface PromoBannerContent {
    title: string;
    subtitle: string;
    image: string;
    buttonText: string;
    link: string;
}

export interface FlashSaleConfig {
    title: string;
    subtitle: string;
    endTime: string;
    productIds: number[];
}


// --- Chatbot specific types ---

export type ChatMessageContent = 
  { type: 'text', text: string } |
  { type: 'language-select' } |
  { type: 'quick-replies', text: string, replies: { text: string, payload: string }[] } |
  { type: 'product-carousel', products: Product[] };

export interface ChatMessage {
  id: number;
  sender: 'user' | 'bot' | 'admin';
  timestamp: string;
  content: ChatMessageContent;
}

export interface AdminChatSession {
  id: string;
  customerName: string;
  customerEmail: string;
  status: 'active' | 'closed' | ' escalated';
  lastMessage: string;
  timestamp: string;
  messages: ChatMessage[];
  emotionTrend: { time: number; mood: 'happy' | 'neutral' | 'unhappy' }[];
  mood: 'happy' | 'neutral' | 'frustrated';
}

export interface ChatbotTrainingPair {
    id: number;
    intent: string;
    question: string;
    answer: string;
}

export interface AdminPaymentVerification {
    id: string; // Corresponds to order ID
    customerName: string;
    amount: number;
    method: 'Bkash' | 'Nagad' | 'Rocket';
    senderNumber: string;
    transactionId: string;
    screenshotUrl: string; // URL to the uploaded screenshot
    status: 'Pending' | 'Verified' | 'Rejected';
    orderDate: string;
}

// --- Logs & Analytics Types ---
export interface TrafficLog {
    id: number;
    timestamp: string;
    page: string;
    ip: string;
    location: string;
    device: 'Desktop' | 'Mobile';
}

export interface UserActivityLog {
    id: number;
    timestamp: string;
    user: string;
    action: 'Login' | 'Logout' | 'View Product' | 'Add to Cart' | 'Checkout' | 'Update Profile';
    details: string;
}

export interface AdminActivityLog {
    id: number;
    timestamp: string;
    admin: string;
    action: 'Verify Payment' | 'Update Order' | 'Edit Product' | 'Delete Product' | 'User Ban';
    target: string; // e.g., Order ID, Product ID
    isHighRisk: boolean;
}

export interface SecurityAlert {
    id: number;
    timestamp: string;
    type: 'Failed Logins' | 'Unusual Order' | 'Traffic Spike';
    details: string;
    severity: 'Low' | 'Medium' | 'High';
}

export interface PerformanceMetric {
    activeUsers: number;
    pageLoad: string; // e.g., "450ms"
    bounceRate: string; // e.g., "35.2%"
}

// --- Roles & Permissions Types ---
export type PermissionAction = 'view' | 'create' | 'edit' | 'delete' | 'publish' | 'export';

export interface PermissionModule {
    key: string;
    name: string;
    actions: { key: PermissionAction, description: string }[];
}

export interface Role {
    id: string;
    name: string;
    description: string;
    isCore: boolean;
    permissions: {
        [moduleKey: string]: PermissionAction[];
    };
}

// --- Developer Settings Types ---
export interface ApiKey {
    id: string;
    key: string;
    label: string;
    permissions: ('read' | 'write')[];
    lastUsed: string;
    created: string;
}

export interface Webhook {
    id: string;
    url: string;
    events: string[];
    status: 'Active' | 'Inactive';
}

// --- Multi-Warehouse Types ---
export interface Warehouse {
    id: string;
    name: string;
    location: string;
    contact: string;
    isDefault: boolean;
}

export interface StockTransfer {
    id: string;
    sourceWarehouseId: string;
    targetWarehouseId: string;
    items: {
        productId: number;
        variantId?: string; // if applicable
        quantity: number;
    }[];
    status: 'Pending' | 'Completed' | 'Cancelled';
    date: string;
    note?: string;
}
