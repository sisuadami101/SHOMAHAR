
import React, { createContext, useState, ReactNode, useContext } from 'react';
import { heroSlides, reviews } from '../data/mockData';
import { Review, PromoBannerContent, FlashSaleConfig } from '../types';

interface HeroSlide {
    id: number;
    title: string;
    subtitle: string;
    image: string;
    buttonText: string;
    link: string;
}

interface CmsContent {
    heroSlides: HeroSlide[];
    featuredProductIds: number[];
    testimonials: Review[];
    promoBanner: PromoBannerContent;
    flashSale: FlashSaleConfig;
    homePageSections: string[];
}

interface CmsContextType {
    liveContent: CmsContent;
    draftContent: CmsContent;
    setDraftContent: React.Dispatch<React.SetStateAction<CmsContent>>;
    publishChanges: () => void;
}

const defaultContent: CmsContent = {
    heroSlides: heroSlides,
    featuredProductIds: [1, 2, 3, 4], // Default featured products by ID
    testimonials: reviews.slice(0, 3), // Default approved testimonials
    promoBanner: {
        title: 'Accessorize Your Style',
        subtitle: 'Get 25% off on all watches and bags. Limited time offer!',
        image: 'https://picsum.photos/id/12/1920/800',
        buttonText: 'Shop Accessories',
        link: '/category/Gadgets'
    },
    flashSale: {
        title: 'Flash Sale!',
        subtitle: 'Hurry up! The offer is ending soon.',
        endTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Default 24h from now
        productIds: [1, 3, 6] // Default flash sale items
    },
    homePageSections: [
        'hero',
        'why_choose_us',
        'categories',
        'flash_sale',
        'featured_products',
        'promo_banner',
        'new_arrivals',
        'best_selling',
        'brands',
        'testimonials'
    ],
};

export const CmsContext = createContext<CmsContextType | undefined>(undefined);

export const CmsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [liveContent, setLiveContent] = useState<CmsContent>(defaultContent);
    const [draftContent, setDraftContent] = useState<CmsContent>(defaultContent);

    const publishChanges = () => {
        setLiveContent(draftContent);
        // Here you would also make an API call to save the changes to the database
        alert('Homepage changes published!');
    };

    return (
        <CmsContext.Provider value={{ liveContent, draftContent, setDraftContent, publishChanges }}>
            {children}
        </CmsContext.Provider>
    );
};

export const useCms = () => {
    const context = useContext(CmsContext);
    if (context === undefined) {
        throw new Error('useCms must be used within a CmsProvider');
    }
    return context;
};