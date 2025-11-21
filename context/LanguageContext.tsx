
import React, { createContext, useState, ReactNode } from 'react';

export type Language = 'en' | 'bn';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations: Record<string, { en: string; bn: string }> = {
  'search_placeholder': { en: 'Search for products...', bn: 'পণ্য খুঁজুন...' },
  'free_shipping': { en: 'Free Shipping on Orders Over ৳2000!', bn: '২০০০ টাকার বেশি অর্ডারে ফ্রি ডেলিভারি!' },
  'login': { en: 'Login', bn: 'লগইন' },
  'dashboard': { en: 'Dashboard', bn: 'ড্যাশবোর্ড' },
  'logout': { en: 'Logout', bn: 'লগআউট' },
  'home': { en: 'Home', bn: 'হোম' },
  'shop': { en: 'Shop', bn: 'শপ' },
  'admin_panel': { en: 'Admin Panel', bn: 'অ্যাডমিন প্যানেল' },
  'add_to_cart': { en: 'Add to Cart', bn: 'কার্টে যোগ করুন' },
  'buy_now': { en: 'Buy Now', bn: 'এখনই কিনুন' },
  'description': { en: 'Description', bn: 'বিবরণ' },
  'reviews': { en: 'Reviews', bn: 'রিভিউ' },
  'qa': { en: 'Q&A', bn: 'প্রশ্ন ও উত্তর' },
  'size_guide': { en: 'Size Guide', bn: 'সাইজ গাইড' },
  'related_products': { en: 'Related Products', bn: 'সম্পর্কিত পণ্য' },
  'footer_about': { en: 'Your one-stop shop for fashion and lifestyle.', bn: 'ফ্যাশন এবং লাইফস্টাইলের জন্য আপনার বিশ্বস্ত শপ।' },
  'quick_links': { en: 'Quick Links', bn: 'প্রয়োজনীয় লিঙ্ক' },
  'customer_service': { en: 'Customer Service', bn: 'কাস্টমার সার্ভিস' },
  'contact_us': { en: 'Contact Us', bn: 'যোগাযোগ করুন' },
  'subscribe': { en: 'Subscribe', bn: 'সাবস্ক্রাইব' },
  'stay_connected': { en: 'Stay Connected', bn: 'সাথে থাকুন' },
  'sale': { en: 'SALE', bn: 'ছাড়' },
  'delivery_dhaka': { en: 'Dhaka City: 1-2 business days', bn: 'ঢাকা সিটি: ১-২ কার্যদিবস' },
  'delivery_outside': { en: 'Outside Dhaka: 3-5 business days', bn: 'ঢাকার বাইরে: ৩-৫ কার্যদিবস' },
  'delivery_estimate': { en: 'Delivery Estimate:', bn: 'ডেলিভারি সময়:' },
};

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  const t = (key: string) => {
    return translations[key]?.[language] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};
