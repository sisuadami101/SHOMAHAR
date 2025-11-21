
import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { useCart } from '../hooks/useCart';
import { useWishlist } from '../hooks/useWishlist';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { useProducts } from '../hooks/useProducts';
import { useShop } from '../hooks/useShop';
import SunIcon from './icons/SunIcon';
import MoonIcon from './icons/MoonIcon';
import ShoppingCartIcon from './icons/ShoppingCartIcon';
import SearchIcon from './icons/SearchIcon';
import UserIcon from './icons/UserIcon';
import HeartIcon from './icons/HeartIcon';
import MenuIcon from './icons/MenuIcon';
import XIcon from './icons/XIcon';
import ChevronDownIcon from './icons/ChevronDownIcon';

// --- Editorial Content Map for Mega Menu ---
const CATEGORY_EDITORIALS: Record<string, { image: string, title: string, subtitle: string }> = {
    'Fashion': {
        image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070&auto=format&fit=crop',
        title: 'The Summer Edit',
        subtitle: 'Breezy fabrics for the heat.'
    },
    'Electronics': {
        image: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?q=80&w=2021&auto=format&fit=crop',
        title: 'Future Tech',
        subtitle: 'Upgrade your workspace.'
    },
    'Gadgets': {
        image: 'https://images.unsplash.com/photo-1550009158-9ebf690be656?q=80&w=2070&auto=format&fit=crop',
        title: 'Smart Living',
        subtitle: 'Connected home essentials.'
    },
    'Home Decor': {
        image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4f9d?q=80&w=2070&auto=format&fit=crop',
        title: 'Modern Sanctuary',
        subtitle: 'Minimalist interior trends.'
    }
};

// --- Components ---

const AnnouncementBar = () => {
    const messages = [
        "Complimentary Worldwide Shipping on Orders Over $200",
        "Exclusive: The Royal Collection is Now Live",
        "24/7 Concierge Service Available for VIP Members"
    ];
    const [index, setIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setIndex((prev) => (prev + 1) % messages.length);
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="bg-gray-950 dark:bg-black text-white h-10 flex items-center justify-center overflow-hidden relative z-[60]">
            {messages.map((msg, i) => (
                <div 
                    key={i} 
                    className={`absolute w-full text-center text-[10px] md:text-xs font-medium tracking-[0.15em] uppercase transition-all duration-700 ease-in-out ${
                        i === index ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
                    }`}
                >
                    {msg}
                </div>
            ))}
        </div>
    );
};

const Header: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { user, logout } = useAuth();
  const { products } = useProducts();
  const { categories } = useShop(); 
  const navigate = useNavigate();
  const location = useLocation();
  
  // --- State & Refs ---
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileExpandedCategory, setMobileExpandedCategory] = useState<string | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  
  // Debounce for menu closing
  const hoverTimeoutRef = useRef<any>(null);

  // --- Effects ---
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
      setMobileMenuOpen(false);
      setActiveMenu(null);
      setIsSearchFocused(false);
  }, [location]);

  // --- Handlers ---
  const handleMenuEnter = (categoryId: string) => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
      setActiveMenu(categoryId);
  };

  const handleMenuLeave = () => {
      hoverTimeoutRef.current = setTimeout(() => {
          setActiveMenu(null);
      }, 150); // Delay to prevent accidental closing
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search/${searchQuery.trim()}`);
      setSearchQuery('');
      setIsSearchFocused(false);
    }
  };

  const filteredSuggestions = products
    .filter(p => p.status === 'Published' && p.name_en.toLowerCase().includes(searchQuery.toLowerCase()))
    .slice(0, 4);

  const activeCategories = categories.filter(c => c.status !== 'Hidden');

  // Backdrop logic
  const showBackdrop = activeMenu !== null || isSearchFocused;

  return (
    <>
    <AnnouncementBar />

    {/* Cinematic Backdrop */}
    <div 
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-[40] transition-all duration-500 ease-in-out ${showBackdrop ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`}
        onClick={() => { setActiveMenu(null); setIsSearchFocused(false); }}
    />

    <header 
        className={`sticky top-0 z-[50] w-full transition-all duration-300 border-b ${
            scrolled || activeMenu || isSearchFocused || mobileMenuOpen
            ? 'bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 shadow-sm py-0' 
            : 'bg-white dark:bg-gray-950 border-transparent py-2'
        }`}
        onMouseLeave={handleMenuLeave}
    >
      <div className="container mx-auto px-4 md:px-8 relative">
        <div className="flex justify-between items-center h-16 md:h-20">
            
            {/* Mobile Trigger - Increased Touch Target */}
            <div className="flex items-center lg:hidden">
                <button 
                    onClick={() => setMobileMenuOpen(true)} 
                    className="p-3 -ml-3 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition"
                    aria-label="Open Menu"
                >
                    <MenuIcon className="w-6 h-6" />
                </button>
            </div>

            {/* Logo */}
            <div className="absolute left-1/2 transform -translate-x-1/2 lg:static lg:translate-x-0 lg:left-auto z-20 cursor-pointer" onClick={() => navigate('/')}>
                <div className="flex flex-col items-center lg:items-start group p-2">
                    <span className="font-serif text-2xl md:text-3xl font-bold tracking-tight text-gray-900 dark:text-white group-hover:text-primary-600 transition-colors">
                        SOMAHAR
                    </span>
                </div>
            </div>

            {/* Desktop Navigation - Centered */}
            <nav className="hidden lg:flex items-center justify-center flex-1 pl-12">
                <Link 
                    to="/" 
                    className="text-xs font-bold uppercase tracking-[0.15em] text-gray-900 dark:text-white hover:text-primary-600 transition-colors px-5 py-6"
                    onMouseEnter={() => handleMenuEnter('home')}
                >
                    {t('home')}
                </Link>
                
                {activeCategories.slice(0, 5).map(category => (
                    <div key={category.id}>
                        <Link 
                            to={`/category/${category.name}`}
                            className={`text-xs font-bold uppercase tracking-[0.15em] px-5 py-6 inline-block transition-colors relative group ${activeMenu === category.id ? 'text-primary-600' : 'text-gray-900 dark:text-white hover:text-primary-600'}`}
                            onMouseEnter={() => handleMenuEnter(category.id)}
                        >
                            {category.name}
                            <span className={`absolute bottom-5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary-600 opacity-0 transition-opacity duration-300 ${activeMenu === category.id ? 'opacity-100' : 'group-hover:opacity-100'}`}></span>
                        </Link>
                    </div>
                ))}
                <Link to="/category/Fashion" className="text-xs font-bold uppercase tracking-[0.15em] text-red-600 hover:text-red-700 transition-colors px-5 py-6">
                    Sale
                </Link>
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-1 lg:gap-2 justify-end">
                
                {/* Search (Expandable) */}
                <div className={`hidden md:flex items-center relative transition-all duration-300 ${isSearchFocused ? 'w-64' : 'w-40'}`}>
                    <form onSubmit={handleSearchSubmit} className="w-full">
                        <div className="relative group">
                            <input
                                type="text"
                                placeholder={t('search_placeholder')}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onFocus={() => setIsSearchFocused(true)}
                                onBlur={() => setTimeout(() => { if(!searchQuery) setIsSearchFocused(false) }, 200)}
                                className="w-full bg-gray-100 dark:bg-gray-900 border-none rounded-full py-2.5 pl-10 pr-4 text-xs focus:ring-2 focus:ring-primary-500 focus:bg-white dark:focus:bg-gray-800 transition-all dark:text-white placeholder-gray-500"
                            />
                            <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary-600 transition-colors" />
                        </div>
                    </form>
                    
                    {/* Search Results */}
                    {isSearchFocused && searchQuery && (
                        <div className="absolute top-full right-0 mt-3 w-80 bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden z-30 animate-fade-in-up">
                            {filteredSuggestions.length > 0 ? (
                                <div>
                                    <div className="p-3 bg-gray-50 dark:bg-gray-800/50 text-xs font-bold uppercase tracking-wider text-gray-500">Products</div>
                                    <ul>
                                        {filteredSuggestions.map(product => (
                                            <li key={product.id} onMouseDown={() => navigate(`/product/${product.id}`)} className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer border-b border-gray-100 dark:border-gray-800 last:border-0 transition-colors">
                                                <img src={product.images[0]} className="w-10 h-10 object-cover rounded" alt={product.name_en}/>
                                                <div>
                                                    <p className="text-sm font-bold text-gray-900 dark:text-white line-clamp-1">{product.name_en}</p>
                                                    <p className="text-xs text-primary-600 font-medium mt-0.5">৳{product.price}</p>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                    <div onMouseDown={handleSearchSubmit} className="p-3 text-center text-xs font-bold uppercase tracking-wider text-primary-600 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer border-t border-gray-100 dark:border-gray-800">
                                        View All Results
                                    </div>
                                </div>
                            ) : (
                                <div className="p-8 text-center text-sm text-gray-500">No results found.</div>
                            )}
                        </div>
                    )}
                </div>

                {/* Mobile Search Trigger (Visible only on mobile) */}
                <button onClick={() => setMobileMenuOpen(true)} className="md:hidden p-3 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition">
                    <SearchIcon className="w-6 h-6" />
                </button>

                <button onClick={toggleTheme} className="p-3 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition" aria-label="Toggle Theme">
                    {theme === 'light' ? <MoonIcon className="w-6 h-6" /> : <SunIcon className="w-6 h-6" />}
                </button>

                <Link to="/wishlist" className="hidden sm:flex p-3 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition relative group" aria-label="Wishlist">
                    <HeartIcon className="w-6 h-6 group-hover:text-red-500 transition-colors" />
                    {wishlistCount > 0 && <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white dark:ring-gray-950"></span>}
                </Link>
                
                <Link to="/cart" className="p-3 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition relative group" aria-label="Cart">
                    <ShoppingCartIcon className="w-6 h-6 group-hover:text-primary-600 transition-colors" />
                    {cartCount > 0 && (
                        <span className="absolute top-1 right-1 bg-primary-600 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full shadow-sm">
                            {cartCount}
                        </span>
                    )}
                </Link>

                {/* User Profile / Login */}
                <div className="relative" onMouseEnter={() => setShowUserMenu(true)} onMouseLeave={() => setShowUserMenu(false)}>
                    {user ? (
                        <button className="flex items-center gap-2 ml-1 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition">
                            <img src={`https://i.pravatar.cc/150?u=${user?.email}`} alt="Profile" className="w-8 h-8 rounded-full border border-gray-200 dark:border-gray-700 object-cover hover:ring-2 hover:ring-primary-500 transition" />
                        </button>
                    ) : (
                        <Link to="/login" className="hidden sm:block ml-2 px-6 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-bold uppercase tracking-wider rounded-full hover:opacity-90 transition shadow-lg">
                            {t('login')}
                        </Link>
                    )}

                    {/* Dropdown Menu */}
                    <div className={`absolute top-full right-0 pt-2 w-56 transition-all duration-200 origin-top-right ${showUserMenu ? 'opacity-100 visible scale-100' : 'opacity-0 invisible scale-95'}`}>
                        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
                            {user && (
                                <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                                    <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{user.name}</p>
                                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                                </div>
                            )}
                            <ul className="py-2">
                                {user ? (
                                    <>
                                        <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} onClick={() => setShowUserMenu(false)}>
                                            <li className="px-5 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer flex items-center gap-2">
                                                <UserIcon className="w-4 h-4"/> {user.role === 'admin' ? 'Admin Panel' : 'My Dashboard'}
                                            </li>
                                        </Link>
                                        <li onClick={() => { logout(); setShowUserMenu(false); }} className="px-5 py-3 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 cursor-pointer flex items-center gap-2">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                                            Sign Out
                                        </li>
                                    </>
                                ) : (
                                    <Link to="/login" onClick={() => setShowUserMenu(false)}>
                                        <li className="px-5 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer font-bold">
                                            Login / Register
                                        </li>
                                    </Link>
                                )}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>

      {/* MEGA MENU - DESKTOP */}
      {activeCategories.map(category => (
          <div 
            key={category.id}
            className={`absolute top-full left-0 w-full bg-white/95 dark:bg-gray-950/95 backdrop-blur-xl border-t border-gray-100 dark:border-gray-800 shadow-2xl overflow-hidden transition-all duration-300 ease-out origin-top ${activeMenu === category.id ? 'max-h-[550px] opacity-100 visible' : 'max-h-0 opacity-0 invisible'}`}
            onMouseEnter={() => handleMenuEnter(category.id)}
            onMouseLeave={handleMenuLeave}
          >
              <div className="container mx-auto px-8 py-10">
                  <div className="grid grid-cols-12 gap-8">
                      
                      {/* Column 1: Highlights */}
                      <div className="col-span-2 border-r border-gray-100 dark:border-gray-800 pr-6">
                          <h4 className="font-serif text-lg font-bold italic text-gray-900 dark:text-white mb-5">Highlights</h4>
                          <ul className="space-y-3">
                              <li><Link to={`/category/${category.name}`} className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-white transition-colors flex items-center group"><span className="w-0 group-hover:w-2 h-px bg-primary-600 mr-0 group-hover:mr-2 transition-all"></span>New Arrivals</Link></li>
                              <li><Link to={`/category/${category.name}`} className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-white transition-colors flex items-center group"><span className="w-0 group-hover:w-2 h-px bg-primary-600 mr-0 group-hover:mr-2 transition-all"></span>Best Sellers</Link></li>
                              <li><Link to={`/category/${category.name}`} className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-red-600 transition-colors flex items-center group"><span className="w-0 group-hover:w-2 h-px bg-red-600 mr-0 group-hover:mr-2 transition-all"></span>Sale & Offers</Link></li>
                          </ul>
                      </div>

                      {/* Column 2: Main Categories */}
                      <div className="col-span-3 pl-4">
                          <h4 className="font-serif text-lg font-bold italic text-gray-900 dark:text-white mb-5">Shop by Category</h4>
                          <ul className="space-y-3">
                              {category.children?.map(child => (
                                  <li key={child.id}>
                                      <Link to={`/category/${child.name}`} className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-white transition-colors block transform hover:translate-x-1 duration-200">
                                          {child.name}
                                      </Link>
                                  </li>
                              ))}
                              {!category.children?.length && <li className="text-sm text-gray-400">All {category.name}</li>}
                          </ul>
                      </div>

                      {/* Column 3: Curated / Trending */}
                      <div className="col-span-3">
                          <h4 className="font-serif text-lg font-bold italic text-gray-900 dark:text-white mb-5">Trending Now</h4>
                          <div className="flex flex-wrap gap-2">
                              {['Summer', 'Minimalist', 'Office', 'Weekend', 'Vintage', 'Sustainable'].map(tag => (
                                  <Link key={tag} to={`/search/${tag}`} className="px-3 py-1.5 border border-gray-200 dark:border-gray-700 rounded-full text-xs font-bold uppercase tracking-wider hover:bg-gray-900 hover:text-white dark:hover:bg-white dark:hover:text-gray-900 transition-colors">
                                      {tag}
                                  </Link>
                              ))}
                          </div>
                      </div>

                      {/* Column 4: Visual Campaign (Editorial) */}
                      <div className="col-span-4">
                          <div className="relative rounded-lg overflow-hidden h-64 group cursor-pointer shadow-lg" onClick={() => navigate(`/category/${category.name}`)}>
                              <img 
                                src={CATEGORY_EDITORIALS[category.name]?.image || category.image} 
                                alt={category.name} 
                                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                              />
                              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors"></div>
                              <div className="absolute bottom-0 left-0 p-6 text-white w-full bg-gradient-to-t from-black/80 to-transparent">
                                  <p className="text-xs font-bold uppercase tracking-widest mb-1 opacity-80">Editorial</p>
                                  <h3 className="font-serif text-2xl font-bold mb-1">{CATEGORY_EDITORIALS[category.name]?.title || `${category.name} Essentials`}</h3>
                                  <p className="text-sm opacity-90 mb-3">{CATEGORY_EDITORIALS[category.name]?.subtitle || 'Discover the new collection.'}</p>
                                  <span className="inline-block text-xs font-bold border-b border-white pb-0.5 hover:opacity-80 transition-opacity">Explore Now</span>
                              </div>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      ))}
    </header>

    {/* MOBILE MENU DRAWER */}
    <div className={`fixed inset-0 z-[100] lg:hidden transition-all duration-500 ${mobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`}>
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}></div>
        <div className={`absolute top-0 left-0 w-[85%] max-w-sm h-full bg-white dark:bg-gray-950 shadow-2xl transform transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col`}>
            
            {/* Header */}
            <div className="p-5 flex justify-between items-center border-b border-gray-100 dark:border-gray-800">
                <span className="font-serif text-2xl font-bold">SOMAHAR</span>
                <button onClick={() => setMobileMenuOpen(false)} className="p-3 -mr-2 bg-gray-100 dark:bg-gray-800 rounded-full hover:bg-gray-200 transition">
                    <XIcon className="w-5 h-5"/>
                </button>
            </div>

            {/* Search Mobile */}
            <div className="p-5 pb-0">
                <form onSubmit={(e) => { handleSearchSubmit(e); setMobileMenuOpen(false); }} className="relative">
                    <input 
                        type="text" 
                        placeholder="Search products..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-gray-100 dark:bg-gray-900 border-none rounded-lg py-3 pl-4 pr-10 text-sm focus:ring-2 focus:ring-primary-500 placeholder-gray-500"
                    />
                    <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 p-2"><SearchIcon className="w-5 h-5"/></button>
                </form>
            </div>

            {/* Links */}
            <div className="flex-1 overflow-y-auto p-5 space-y-2">
                <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block py-3 text-sm font-bold uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 text-gray-900 dark:text-white">
                    {t('home')}
                </Link>
                {activeCategories.map((category) => (
                    <div key={category.id} className="border-b border-gray-100 dark:border-gray-800">
                        <button 
                            className="w-full py-3 flex justify-between items-center text-sm font-bold uppercase tracking-widest text-left text-gray-800 dark:text-gray-200"
                            onClick={() => setMobileExpandedCategory(mobileExpandedCategory === category.id ? null : category.id)}
                        >
                            {category.name}
                            <ChevronDownIcon className={`w-5 h-5 transition-transform duration-300 ${mobileExpandedCategory === category.id ? 'rotate-180 text-primary-600' : ''}`}/>
                        </button>
                        <div className={`overflow-hidden transition-all duration-300 ease-in-out ${mobileExpandedCategory === category.id ? 'max-h-[500px] opacity-100 mb-4' : 'max-h-0 opacity-0'}`}>
                            <ul className="pl-4 space-y-3 border-l-2 border-gray-100 dark:border-gray-800 ml-1 mt-2">
                                <li><Link to={`/category/${category.name}`} onClick={() => setMobileMenuOpen(false)} className="text-sm text-primary-600 font-medium block py-1">All {category.name}</Link></li>
                                {category.children?.map(child => (
                                    <li key={child.id}>
                                        <Link to={`/category/${child.name}`} onClick={() => setMobileMenuOpen(false)} className="text-sm text-gray-600 dark:text-gray-400 block py-1 hover:text-black dark:hover:text-white">
                                            {child.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                ))}
                <Link to="/category/Fashion" onClick={() => setMobileMenuOpen(false)} className="block py-3 text-sm font-bold uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 text-red-600">
                    Sale
                </Link>
                {!user && (
                    <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="block py-3 text-sm font-bold uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 text-gray-500">
                        Login / Register
                    </Link>
                )}
            </div>

            {/* Footer Actions */}
            <div className="p-5 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
                <div className="flex justify-between text-sm font-medium text-gray-500">
                    <button onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')} className="uppercase hover:text-primary-600 transition p-2 -ml-2">{language === 'en' ? 'English' : 'বাংলা'}</button>
                    <button className="hover:text-primary-600 transition p-2 -mr-2">BDT ৳</button>
                </div>
            </div>
        </div>
    </div>
    </>
  );
};

export default Header;
