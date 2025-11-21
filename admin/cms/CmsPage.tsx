
import React, { useState, useRef } from 'react';
import { useCms } from '../../context/CmsContext';
import { products, reviews } from '../../data/mockData';
import GripVerticalIcon from '../../components/icons/GripVerticalIcon';
import SearchIcon from '../../components/icons/SearchIcon';

const CmsPage: React.FC = () => {
    const { draftContent, setDraftContent, publishChanges } = useCms();
    const [openSection, setOpenSection] = useState<string | null>('sections');
    const [flashSaleSearch, setFlashSaleSearch] = useState('');

    // Drag and Drop state
    const dragItem = useRef<number | null>(null);
    const dragOverItem = useRef<number | null>(null);

    const sectionNames: { [key: string]: string } = {
        hero: 'Hero Slider',
        why_choose_us: 'Why Choose Us Section',
        categories: 'Category Showcase',
        flash_sale: 'Flash Sale',
        featured_products: 'Featured Products (Top Deals)',
        promo_banner: 'Promotional Banner',
        new_arrivals: 'New Arrivals',
        best_selling: 'Best Selling',
        brands: 'Featured Brands',
        testimonials: 'Customer Testimonials'
    };
    
    const handleDragStart = (e: React.DragEvent<HTMLLIElement>, position: number) => {
        dragItem.current = position;
    };
    
    const handleDragEnter = (e: React.DragEvent<HTMLLIElement>, position: number) => {
        dragOverItem.current = position;
    };

    const handleDrop = (e: React.DragEvent<HTMLLIElement>) => {
        if (dragItem.current === null || dragOverItem.current === null) return;
        
        const newSections = [...draftContent.homePageSections];
        const dragItemContent = newSections[dragItem.current];
        newSections.splice(dragItem.current, 1);
        newSections.splice(dragOverItem.current, 0, dragItemContent);
        
        dragItem.current = null;
        dragOverItem.current = null;
        
        setDraftContent({ ...draftContent, homePageSections: newSections });
    };

    const handleHeroChange = (index: number, field: string, value: string) => {
        const newSlides = [...draftContent.heroSlides];
        newSlides[index] = { ...newSlides[index], [field]: value };
        setDraftContent({ ...draftContent, heroSlides: newSlides });
    };
    
    const handlePromoBannerChange = (field: string, value: string) => {
        setDraftContent(prev => ({
            ...prev,
            promoBanner: {
                ...prev.promoBanner,
                [field]: value
            }
        }));
    };

    const handleFlashSaleChange = (field: string, value: string) => {
        setDraftContent(prev => ({
            ...prev,
            flashSale: {
                ...prev.flashSale,
                [field]: value
            }
        }));
    };

    const handleFlashSaleProductToggle = (productId: number) => {
        const newIds = draftContent.flashSale.productIds ? [...draftContent.flashSale.productIds] : [];
        const index = newIds.indexOf(productId);
        if (index > -1) {
            newIds.splice(index, 1);
        } else {
            newIds.push(productId);
        }
        setDraftContent(prev => ({
            ...prev,
            flashSale: {
                ...prev.flashSale,
                productIds: newIds
            }
        }));
    };

    const handleFeaturedProductToggle = (productId: number) => {
        const newIds = [...draftContent.featuredProductIds];
        const index = newIds.indexOf(productId);
        if (index > -1) {
            newIds.splice(index, 1);
        } else {
            newIds.push(productId);
        }
        setDraftContent({ ...draftContent, featuredProductIds: newIds });
    };

    const handleTestimonialToggle = (reviewId: number) => {
        const newTestimonials = [...draftContent.testimonials];
        const review = reviews.find(r => r.id === reviewId);
        if (!review) return;

        const index = newTestimonials.findIndex(t => t.id === reviewId);
        if (index > -1) {
            newTestimonials.splice(index, 1);
        } else {
            newTestimonials.push(review);
        }
        setDraftContent({ ...draftContent, testimonials: newTestimonials });
    };

    // Filter products for Flash Sale selector
    const filteredFlashSaleProducts = products.filter(p => 
        p.name_en.toLowerCase().includes(flashSaleSearch.toLowerCase()) ||
        p.id.toString().includes(flashSaleSearch)
    );

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Homepage CMS</h1>
                <button 
                    onClick={publishChanges}
                    className="bg-green-600 text-white py-2 px-6 rounded-lg hover:bg-green-700 transition font-bold text-lg"
                >
                    Publish Changes
                </button>
            </div>

            <div className="space-y-4">
                {/* Section Order */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
                    <h2 onClick={() => setOpenSection(openSection === 'sections' ? null : 'sections')} className="text-xl font-bold p-4 cursor-pointer flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-700/30 transition">
                        Homepage Sections Order
                        <svg className={`w-5 h-5 transition-transform ${openSection === 'sections' ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </h2>
                    {openSection === 'sections' && (
                        <div className="p-4 border-t dark:border-gray-700">
                            <p className="text-sm text-gray-500 mb-4">Drag and drop to reorder the sections on your homepage.</p>
                            <ul>
                                {draftContent.homePageSections.map((sectionKey, index) => (
                                    <li 
                                        key={sectionKey}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, index)}
                                        onDragEnter={(e) => handleDragEnter(e, index)}
                                        onDragEnd={handleDrop}
                                        onDragOver={(e) => e.preventDefault()}
                                        className="flex items-center p-3 mb-2 bg-gray-100 dark:bg-gray-700 rounded-lg cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow"
                                    >
                                        <GripVerticalIcon className="w-5 h-5 mr-3 text-gray-400" />
                                        <span className="font-medium">{sectionNames[sectionKey] || sectionKey}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                {/* Hero Slider Editor */}
                 <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
                    <h2 onClick={() => setOpenSection(openSection === 'hero' ? null : 'hero')} className="text-xl font-bold p-4 cursor-pointer flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-700/30 transition">
                        Hero Slider
                        <svg className={`w-5 h-5 transition-transform ${openSection === 'hero' ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </h2>
                    {openSection === 'hero' && (
                        <div className="p-4 border-t dark:border-gray-700 space-y-4">
                            {draftContent.heroSlides.map((slide, index) => (
                                <div key={slide.id} className="p-4 border rounded-lg dark:border-gray-600 grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 dark:bg-gray-900/30">
                                    <h4 className="md:col-span-2 font-semibold text-sm text-gray-500 uppercase">Slide {index + 1}</h4>
                                    <input type="text" placeholder="Title" value={slide.title} onChange={e => handleHeroChange(index, 'title', e.target.value)} className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600"/>
                                    <input type="text" placeholder="Subtitle" value={slide.subtitle} onChange={e => handleHeroChange(index, 'subtitle', e.target.value)} className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600"/>
                                    <input type="text" placeholder="Image URL" value={slide.image} onChange={e => handleHeroChange(index, 'image', e.target.value)} className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600 md:col-span-2"/>
                                    <input type="text" placeholder="Button Text" value={slide.buttonText} onChange={e => handleHeroChange(index, 'buttonText', e.target.value)} className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600"/>
                                    <input type="text" placeholder="Link" value={slide.link} onChange={e => handleHeroChange(index, 'link', e.target.value)} className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600"/>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Flash Sale Editor */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border-l-4 border-purple-500 overflow-hidden">
                    <h2 onClick={() => setOpenSection(openSection === 'flash_sale' ? null : 'flash_sale')} className="text-xl font-bold p-4 cursor-pointer flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-700/30 transition bg-gray-50 dark:bg-gray-900/20">
                        <div className="flex items-center gap-2">
                            <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                            Flash Sale Configuration
                        </div>
                        <svg className={`w-5 h-5 transition-transform ${openSection === 'flash_sale' ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </h2>
                    {openSection === 'flash_sale' && (
                        <div className="p-6 border-t dark:border-gray-700 space-y-6 animate-fade-in">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block mb-1.5 text-sm font-semibold text-gray-700 dark:text-gray-300">Section Title</label>
                                    <input type="text" value={draftContent.flashSale.title} onChange={e => handleFlashSaleChange('title', e.target.value)} className="w-full p-2.5 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-purple-500 outline-none transition-shadow"/>
                                </div>
                                <div>
                                    <label className="block mb-1.5 text-sm font-semibold text-gray-700 dark:text-gray-300">End Time</label>
                                    <input 
                                        type="datetime-local" 
                                        value={draftContent.flashSale.endTime.slice(0, 16)} 
                                        onChange={e => handleFlashSaleChange('endTime', e.target.value)} 
                                        className="w-full p-2.5 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-purple-500 outline-none transition-shadow"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block mb-1.5 text-sm font-semibold text-gray-700 dark:text-gray-300">Subtitle</label>
                                    <input type="text" value={draftContent.flashSale.subtitle} onChange={e => handleFlashSaleChange('subtitle', e.target.value)} className="w-full p-2.5 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-purple-500 outline-none transition-shadow"/>
                                </div>
                            </div>

                            <div className="mt-6 border-t dark:border-gray-700 pt-6">
                                <div className="flex justify-between items-end mb-4">
                                    <label className="block text-sm font-bold text-gray-800 dark:text-gray-200">Select Products</label>
                                    <span className="text-xs font-medium px-2 py-1 bg-purple-100 text-purple-800 rounded-full dark:bg-purple-900/50 dark:text-purple-300">
                                        {draftContent.flashSale.productIds?.length || 0} Selected
                                    </span>
                                </div>
                                
                                {/* Search Filter */}
                                <div className="relative mb-4">
                                    <input 
                                        type="text" 
                                        placeholder="Search products by name, SKU, or ID..." 
                                        value={flashSaleSearch}
                                        onChange={(e) => setFlashSaleSearch(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2.5 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-purple-500 focus:outline-none shadow-sm"
                                    />
                                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-96 overflow-y-auto border p-4 rounded-xl dark:border-gray-600 bg-gray-50 dark:bg-gray-900/30 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600">
                                    {filteredFlashSaleProducts.map(product => {
                                        const isSelected = draftContent.flashSale.productIds?.includes(product.id);
                                        return (
                                            <label key={product.id} className={`relative flex flex-col p-3 rounded-xl cursor-pointer border-2 transition-all duration-200 group hover:shadow-md ${isSelected ? 'bg-purple-50 border-purple-500 dark:bg-purple-900/20 dark:border-purple-500' : 'bg-white dark:bg-gray-800 border-transparent hover:border-gray-300 dark:hover:border-gray-600'}`}>
                                                <div className="absolute top-3 right-3 z-10">
                                                    <input 
                                                        type="checkbox" 
                                                        checked={isSelected}
                                                        onChange={() => handleFlashSaleProductToggle(product.id)}
                                                        className="form-checkbox h-5 w-5 text-purple-600 rounded focus:ring-purple-500 transition duration-150 ease-in-out"
                                                    />
                                                </div>
                                                <div className="aspect-square rounded-lg overflow-hidden mb-3 bg-gray-200">
                                                    <img src={product.images[0]} alt="" className="w-full h-full object-cover transition-transform group-hover:scale-110"/>
                                                </div>
                                                <div className="mt-auto">
                                                    <p className="text-sm font-semibold truncate text-gray-800 dark:text-gray-200" title={product.name_en}>{product.name_en}</p>
                                                    <div className="flex justify-between items-center mt-1">
                                                        <span className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded">Qty: {product.stock}</span>
                                                        <span className="text-sm font-bold text-purple-600 dark:text-purple-400">৳{product.price}</span>
                                                    </div>
                                                </div>
                                            </label>
                                        );
                                    })}
                                    {filteredFlashSaleProducts.length === 0 && <div className="col-span-full flex flex-col items-center justify-center py-8 text-gray-500"><p>No products found matching "{flashSaleSearch}"</p></div>}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                 {/* Promo Banner Editor */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
                    <h2 onClick={() => setOpenSection(openSection === 'promo' ? null : 'promo')} className="text-xl font-bold p-4 cursor-pointer flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-700/30 transition">
                        Promotional Banner
                        <svg className={`w-5 h-5 transition-transform ${openSection === 'promo' ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </h2>
                    {openSection === 'promo' && (
                        <div className="p-4 border-t dark:border-gray-700 space-y-3">
                            <input type="text" placeholder="Title" value={draftContent.promoBanner.title} onChange={e => handlePromoBannerChange('title', e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"/>
                            <input type="text" placeholder="Subtitle" value={draftContent.promoBanner.subtitle} onChange={e => handlePromoBannerChange('subtitle', e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"/>
                            <input type="text" placeholder="Image URL" value={draftContent.promoBanner.image} onChange={e => handlePromoBannerChange('image', e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"/>
                            <input type="text" placeholder="Button Text" value={draftContent.promoBanner.buttonText} onChange={e => handlePromoBannerChange('buttonText', e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"/>
                            <input type="text" placeholder="Link" value={draftContent.promoBanner.link} onChange={e => handlePromoBannerChange('link', e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"/>
                        </div>
                    )}
                </div>

                {/* Featured Products Editor */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
                    <h2 onClick={() => setOpenSection(openSection === 'featured' ? null : 'featured')} className="text-xl font-bold p-4 cursor-pointer flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-700/30 transition">
                        Featured Products
                        <svg className={`w-5 h-5 transition-transform ${openSection === 'featured' ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </h2>
                     {openSection === 'featured' && (
                        <div className="p-4 border-t dark:border-gray-700 grid grid-cols-2 md:grid-cols-4 gap-4">
                            {products.map(product => (
                                <label key={product.id} className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer border border-transparent hover:border-gray-200">
                                    <input 
                                        type="checkbox" 
                                        checked={draftContent.featuredProductIds.includes(product.id)}
                                        onChange={() => handleFeaturedProductToggle(product.id)}
                                        className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                                    />
                                    <span className="truncate text-sm">{product.name}</span>
                                </label>
                            ))}
                        </div>
                    )}
                </div>

                {/* Testimonials Editor */}
                 <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
                    <h2 onClick={() => setOpenSection(openSection === 'testimonials' ? null : 'testimonials')} className="text-xl font-bold p-4 cursor-pointer flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-700/30 transition">
                        Customer Testimonials
                        <svg className={`w-5 h-5 transition-transform ${openSection === 'testimonials' ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </h2>
                    {openSection === 'testimonials' && (
                        <div className="p-4 border-t dark:border-gray-700 space-y-2">
                             {reviews.map(review => (
                                <div key={review.id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                    <div>
                                        <p className="font-semibold">{review.author}</p>
                                        <p className="text-sm text-gray-500 italic">"{review.comment}"</p>
                                    </div>
                                    <button 
                                        onClick={() => handleTestimonialToggle(review.id)}
                                        className={`py-1 px-3 rounded-full text-sm font-semibold text-white transition-colors ${draftContent.testimonials.some(t => t.id === review.id) ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-400 hover:bg-gray-500'}`}
                                    >
                                        {draftContent.testimonials.some(t => t.id === review.id) ? 'Approved' : 'Approve'}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default CmsPage;
