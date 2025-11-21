
import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import HeroSlider from '../components/HeroSlider';
import ProductCard from '../components/ProductCard';
import CountdownTimer from '../components/CountdownTimer';
import { categories, brands } from '../data/mockData'; 
import StarIcon from '../components/icons/StarIcon';
import ChevronLeftIcon from '../components/icons/ChevronLeftIcon';
import ChevronRightIcon from '../components/icons/ChevronRightIcon';
import { useCms } from '../context/CmsContext';
import { useProducts } from '../hooks/useProducts';
import WhyChooseUs from '../components/WhyChooseUs';
import PromoBanner from '../components/PromoBanner';

// --- 1. Scroll Reveal Hook ---
// Triggers a smooth fade-up animation when elements enter the viewport.
const useScrollReveal = (delay = 0) => {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Small timeout to allow stagger effects if needed
                    setTimeout(() => {
                        entry.target.classList.add('opacity-100', 'translate-y-0');
                        entry.target.classList.remove('opacity-0', 'translate-y-20');
                    }, delay);
                    observer.unobserve(entry.target); // Only animate once
                }
            });
        }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, [delay]);
    return ref;
};

// --- 2. Premium Section Header ---
// Standardizes the luxury typography across the homepage.
const SectionHeader: React.FC<{ title: string, subtitle?: string, center?: boolean, action?: React.ReactNode }> = ({ title, subtitle, center, action }) => {
    const ref = useScrollReveal();
    return (
        <div ref={ref} className={`mb-16 opacity-0 translate-y-20 transition-all duration-1000 ease-out flex flex-col ${center ? 'items-center text-center' : 'items-start justify-between md:flex-row md:items-end'}`}>
            <div className="relative">
                <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-gray-900 dark:text-white mb-4 relative inline-block">
                    {title}
                </h2>
                {subtitle && <p className="text-base md:text-lg text-gray-500 dark:text-gray-400 font-light max-w-2xl leading-relaxed tracking-wide">{subtitle}</p>}
                {/* Decorative Underline */}
                <div className={`h-1.5 w-24 bg-primary-600 mt-4 rounded-full ${center ? 'mx-auto' : ''}`}></div>
            </div>
            {action && <div className="mt-8 md:mt-0">{action}</div>}
        </div>
    );
}

const HomePage: React.FC = () => {
    const { liveContent } = useCms();
    const { products } = useProducts();
    
    const featuredProducts = products.filter(p => liveContent.featuredProductIds.includes(p.id) && p.status === 'Published');
    const newArrivals = [...products].filter(p => p.status === 'Published').sort((a,b) => b.id - a.id).slice(0, 8);
    const bestSelling = [...products].filter(p => p.status === 'Published').sort((a,b) => b.reviewCount - a.reviewCount).slice(0, 4);
    const flashSaleProducts = products.filter(p => liveContent.flashSale.productIds?.includes(p.id) && p.status === 'Published');
    
    const scrollContainer = (id: string, direction: 'left' | 'right') => {
        const container = document.getElementById(id);
        if (container) {
            const scrollAmount = direction === 'left' ? -400 : 400;
            container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    // Reveal refs for main sections
    const categoriesRef = useScrollReveal();
    const newArrivalsRef = useScrollReveal();
    const brandsRef = useScrollReveal();

    const sectionComponents: { [key: string]: React.ReactNode } = {
        hero: <HeroSlider />,
        
        // --- Floating 'Why Choose Us' Section ---
        why_choose_us: (
            <div className="relative z-30 -mt-20 container mx-auto px-4 mb-24">
                <div className="bg-white dark:bg-gray-800 rounded-[2rem] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.15)] dark:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] p-8 md:p-12 border border-gray-100 dark:border-gray-700 backdrop-blur-xl">
                    <WhyChooseUs />
                </div>
            </div>
        ),
        
        // --- Bento Grid Categories ---
        categories: (
            <section className="py-20 bg-gray-50 dark:bg-gray-900/50 relative overflow-hidden">
                <div className="container mx-auto px-4 relative z-10">
                    <SectionHeader 
                        title="Curated Collections" 
                        subtitle="Explore our premium categories designed for the modern lifestyle." 
                        action={
                            <Link to="/category/Fashion" className="group flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-primary-600 hover:text-primary-700 transition-colors">
                                View All Collections
                                <ChevronRightIcon className="w-4 h-4 transform group-hover:translate-x-1 transition-transform"/>
                            </Link>
                        }
                    />
                    
                    <div ref={categoriesRef} className="grid grid-cols-1 md:grid-cols-3 gap-6 h-auto md:h-[600px] opacity-0 translate-y-20 transition-all duration-1000 ease-out">
                        {categories.slice(0, 4).map((category, idx) => (
                             <Link 
                                key={category.id} 
                                to={`/category/${category.name}`} 
                                className={`group relative block rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-700 ${
                                    idx === 0 ? 'md:col-span-2 md:row-span-2' : 'md:col-span-1 md:row-span-1'
                                }`}
                            >
                                {/* Image Scale Effect */}
                                <div className="absolute inset-0 bg-gray-200">
                                    <img 
                                        src={category.image} 
                                        alt={category.name} 
                                        className="w-full h-full object-cover transition-transform duration-[2000ms] ease-out group-hover:scale-110" 
                                    />
                                </div>
                                
                                {/* Gradient Overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-60 group-hover:opacity-50 transition-opacity duration-500"></div>
                                
                                {/* Text Content */}
                                <div className="absolute bottom-0 left-0 p-8 md:p-10 w-full flex flex-col justify-end h-full transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                                    <span className="text-xs font-bold text-primary-400 uppercase tracking-[0.2em] mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">
                                        Collection
                                    </span>
                                    <h3 className={`font-bold text-white mb-2 leading-none tracking-tight ${idx === 0 ? 'text-4xl md:text-6xl' : 'text-2xl md:text-3xl'}`}>
                                        {category.name}
                                    </h3>
                                    {/* Animated Underline */}
                                    <div className="h-1 w-0 group-hover:w-20 bg-white transition-all duration-700 ease-out mb-4"></div>
                                    
                                    <div className="flex items-center gap-3 text-white opacity-0 group-hover:opacity-100 transition-all duration-500 delay-200 translate-y-4 group-hover:translate-y-0">
                                        <span className="text-sm font-bold uppercase tracking-widest">Shop Now</span>
                                        <div className="bg-white text-black rounded-full p-1.5">
                                            <ChevronRightIcon className="w-3 h-3"/>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>
        ),
        
        // --- Midnight Luxe Flash Sale ---
        flash_sale: (
            <div className="relative overflow-hidden bg-gray-950 text-white py-32 my-12">
                {/* Animated Ambient Background */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary-600/20 rounded-full blur-[150px] animate-blob"></div>
                    <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[150px] animate-blob animation-delay-2000"></div>
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20"></div>
                </div>

                <div className="container mx-auto px-4 relative z-10">
                    <div className="flex flex-col lg:flex-row items-center gap-16">
                        
                        {/* Content Side */}
                        <div className="flex-1 text-center lg:text-left space-y-10 relative">
                            <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-xs font-bold uppercase tracking-[0.2em] text-primary-300 shadow-xl">
                                <span className="relative flex h-2.5 w-2.5">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                                </span>
                                Limited Time Offer
                            </div>
                            
                            <h2 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] text-transparent bg-clip-text bg-gradient-to-b from-white to-white/50 drop-shadow-2xl">
                                FLASH<br/>
                                <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-purple-400">SALE</span>
                            </h2>
                            
                            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 max-w-lg mx-auto lg:mx-0 shadow-2xl">
                                <p className="text-xl text-gray-300 font-light mb-8 border-l-2 border-primary-500 pl-4">
                                    {liveContent.flashSale.subtitle}
                                </p>
                                <div className="flex justify-center lg:justify-start">
                                    <CountdownTimer targetDate={liveContent.flashSale.endTime} />
                                </div>
                            </div>
                            
                            <div className="pt-4">
                                <Link to="/category/Fashion" className="group inline-flex items-center justify-center px-10 py-4 text-sm font-bold text-gray-900 transition-all duration-300 bg-white rounded-full hover:bg-gray-100 hover:scale-105 shadow-[0_0_30px_rgba(255,255,255,0.3)]">
                                    Explore All Deals
                                    <ChevronRightIcon className="w-4 h-4 ml-2 transform group-hover:translate-x-1 transition-transform"/>
                                </Link>
                            </div>
                        </div>

                        {/* Product Carousel Side */}
                        <div className="flex-1 w-full lg:w-auto">
                            {flashSaleProducts.length > 0 ? (
                                <div className="relative">
                                    <div id="flash-sale-container" className="flex gap-6 overflow-x-auto scrollbar-hide py-12 px-4 snap-x snap-mandatory mask-gradient">
                                        {flashSaleProducts.map(product => (
                                            <div key={product.id} className="min-w-[280px] md:min-w-[340px] snap-center transform transition-transform duration-500 hover:-translate-y-4">
                                                <div className="bg-white dark:bg-gray-900 rounded-2xl p-3 shadow-2xl">
                                                    <ProductCard product={product} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="w-full h-64 flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-3xl bg-white/5 backdrop-blur-md">
                                    <span className="text-4xl mb-4">⏳</span>
                                    <p className="text-white/50 font-medium uppercase tracking-widest">Deals Loading...</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        ),
        
        featured_products: (
            <section className="py-32 bg-white dark:bg-gray-900">
                <div className="container mx-auto px-4">
                    <SectionHeader title="Featured Collection" subtitle="Handpicked essentials for the modern connoisseur." center />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-16">
                        {featuredProducts.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </div>
            </section>
        ),
        
        promo_banner: (
            <div className="py-20 container mx-auto px-4"><PromoBanner /></div>
        ),
        
        new_arrivals: (
            <section ref={newArrivalsRef} className="py-32 bg-gray-50 dark:bg-gray-900/50 border-y border-gray-100 dark:border-gray-800 opacity-0 translate-y-20 transition-all duration-1000 ease-out">
                <div className="container mx-auto px-4">
                    <div className="flex justify-between items-end mb-12">
                        <div>
                            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white tracking-tight">New Arrivals</h2>
                            <p className="text-gray-500 mt-4 font-light text-lg">Fresh looks just landed.</p>
                        </div>
                        <div className="flex gap-4">
                             <button onClick={() => scrollContainer('new-arrivals-container', 'left')} className="w-14 h-14 rounded-full border border-gray-200 dark:border-gray-700 flex items-center justify-center hover:bg-white dark:hover:bg-gray-800 hover:shadow-xl transition-all hover:border-primary-500 text-gray-600 dark:text-gray-300"><ChevronLeftIcon className="w-6 h-6"/></button>
                             <button onClick={() => scrollContainer('new-arrivals-container', 'right')} className="w-14 h-14 rounded-full border border-gray-200 dark:border-gray-700 flex items-center justify-center hover:bg-white dark:hover:bg-gray-800 hover:shadow-xl transition-all hover:border-primary-500 text-gray-600 dark:text-gray-300"><ChevronRightIcon className="w-6 h-6"/></button>
                        </div>
                    </div>
                    
                    <div className="-mx-4 px-4 overflow-hidden">
                        <div id="new-arrivals-container" className="flex gap-8 overflow-x-auto scrollbar-hide pb-16 snap-x snap-mandatory">
                            {newArrivals.map(product => (
                                <div key={product.id} className="min-w-[280px] sm:min-w-[340px] snap-start">
                                    <ProductCard product={product} />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        ),
        
        best_selling: (
             <section className="py-32 bg-white dark:bg-gray-900">
                <div className="container mx-auto px-4">
                    <SectionHeader title="Best Sellers" center subtitle="Our most loved items by customers like you."/>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {bestSelling.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </div>
            </section>
        ),
        
        brands: (
            <section ref={brandsRef} className="py-24 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 opacity-0 translate-y-20 transition-all duration-1000 ease-out">
                <div className="container mx-auto px-4 text-center">
                    <p className="text-xs font-bold uppercase tracking-[0.3em] text-gray-400 mb-16">Trusted by World-Class Brands</p>
                     <div className="flex flex-wrap justify-center items-center gap-16 md:gap-32 opacity-60 grayscale hover:grayscale-0 transition-all duration-700">
                        {[...brands].map((brand, index) => (
                            <div key={`${brand.id}-${index}`} className="w-32 transition transform hover:scale-110 duration-500 cursor-pointer">
                                <img src={brand.logo} alt={brand.name} className="max-w-full h-auto drop-shadow-md" />
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        ),
        
        testimonials: (
            <section className="py-32 bg-gray-50 dark:bg-gray-800 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/diagmonds-light.png')] opacity-[0.03]"></div>
                {/* Large quote mark decoration */}
                <div className="absolute top-10 left-10 text-[15rem] font-serif text-gray-200 dark:text-gray-700 opacity-50 pointer-events-none leading-none">“</div>
                
                <div className="container mx-auto px-4 relative z-10">
                    <SectionHeader title="What Our Customers Say" subtitle="Real stories from our community." center />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
                        {liveContent.testimonials.map((review, idx) => (
                            <div key={review.id} className="bg-white dark:bg-gray-900 p-10 rounded-[2rem] shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 relative group border border-gray-100 dark:border-gray-700 flex flex-col h-full">
                                <div className="mb-8">
                                    <div className="flex text-yellow-400 gap-1 mb-4">
                                        {[...Array(5)].map((_, i) => (
                                            <StarIcon key={i} className={`w-5 h-5 ${i < review.rating ? 'fill-current' : 'text-gray-200 dark:text-gray-700'}`} />
                                        ))}
                                    </div>
                                    <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-3">"Exceptional Quality"</h4>
                                    <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed flex-grow font-light italic">
                                        "{review.comment}"
                                    </p>
                                </div>
                                
                                <div className="mt-auto pt-6 border-t border-gray-100 dark:border-gray-800 flex items-center gap-4">
                                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900 dark:to-gray-800 flex items-center justify-center font-bold text-primary-700 dark:text-primary-300 text-2xl shadow-inner">
                                        {review.author.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900 dark:text-white text-lg">{review.author}</p>
                                        <div className="flex items-center gap-1.5 mt-1">
                                            <span className="relative flex h-2 w-2">
                                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                            </span>
                                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Verified Buyer</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        ),
    };

    return (
        <div className="overflow-x-hidden bg-white dark:bg-gray-950 min-h-screen">
            {liveContent.homePageSections.map(sectionKey => (
                 <React.Fragment key={sectionKey}>
                    {sectionComponents[sectionKey]}
                </React.Fragment>
            ))}
        </div>
    );
};

export default HomePage;
