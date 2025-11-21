
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { heroSlides } from '../data/mockData';
import ChevronLeftIcon from './icons/ChevronLeftIcon';
import ChevronRightIcon from './icons/ChevronRightIcon';
import { useLanguage } from '../hooks/useLanguage';

const HeroSlider: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const { language } = useLanguage();

  const nextSlide = useCallback(() => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % heroSlides.length);
  }, []);

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + heroSlides.length) % heroSlides.length);
  };
  
  useEffect(() => {
    const slideInterval = setInterval(nextSlide, 8000); 
    return () => clearInterval(slideInterval);
  }, [nextSlide]);

  return (
    <div className="relative w-full h-[65vh] md:h-[85vh] overflow-hidden group perspective-1000">
      {heroSlides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute top-0 left-0 w-full h-full transition-all duration-1000 ease-in-out transform ${index === currentIndex ? 'opacity-100 visible scale-100' : 'opacity-0 invisible scale-105'}`}
        >
          {/* Background Image with Ken Burns and Parallax-like feel */}
          <div className="absolute inset-0 overflow-hidden">
             <img 
                src={slide.image} 
                alt={slide.title} 
                className={`w-full h-full object-cover origin-center transition-transform duration-[20s] ease-linear ${index === currentIndex ? 'scale-110' : 'scale-100'}`} 
             />
          </div>
          
          {/* Refined Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>
          
          {/* Content Layer with Staggered Animations */}
          <div className="absolute inset-0 flex items-center container mx-auto px-6 md:px-12">
            <div className="max-w-3xl text-white relative z-10">
              {index === currentIndex && (
                  <>
                      <div className="overflow-hidden mb-2">
                          <p className="text-primary-400 font-bold tracking-[0.2em] uppercase text-sm md:text-base animate-slide-up opacity-0" style={{ animationDelay: '0.3s' }}>
                              Welcome to SOMAHAR
                          </p>
                      </div>
                      <h1 className="text-5xl md:text-7xl lg:text-8xl font-black mb-6 tracking-tight leading-[1.1] animate-slide-up opacity-0" style={{ animationDelay: '0.5s' }}>
                          {language === 'bn' ? (slide as any).title_bn : slide.title}
                      </h1>
                      <p className="text-lg md:text-2xl mb-10 font-light text-gray-200 max-w-xl animate-slide-up opacity-0" style={{ animationDelay: '0.7s' }}>
                          {language === 'bn' ? (slide as any).subtitle_bn : slide.subtitle}
                      </p>
                      <div className="animate-slide-up opacity-0 flex gap-4" style={{ animationDelay: '0.9s' }}>
                          <Link to={slide.link}>
                            <button className="group relative px-8 py-4 bg-white text-gray-900 font-bold rounded-full overflow-hidden transition-all hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] hover:scale-105">
                              <span className="relative z-10 flex items-center gap-2">
                                {language === 'bn' ? (slide as any).buttonText_bn : slide.buttonText}
                                <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                              </span>
                            </button>
                          </Link>
                      </div>
                  </>
              )}
            </div>
          </div>
        </div>
      ))}
      
      {/* Glassmorphic Controls */}
      <div className="absolute bottom-10 right-10 flex space-x-4 z-20">
          <button onClick={prevSlide} className="w-12 h-12 rounded-full border border-white/30 bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white hover:text-black transition-all duration-300 group">
            <ChevronLeftIcon className="w-6 h-6 group-hover:-translate-x-0.5 transition-transform" />
          </button>
          <button onClick={nextSlide} className="w-12 h-12 rounded-full border border-white/30 bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white hover:text-black transition-all duration-300 group">
            <ChevronRightIcon className="w-6 h-6 group-hover:translate-x-0.5 transition-transform" />
          </button>
      </div>

      {/* Progress Indicators */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex space-x-3 z-20">
        {heroSlides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`h-1 rounded-full transition-all duration-500 ${index === currentIndex ? 'bg-white w-16' : 'bg-white/30 w-8 hover:bg-white/60'}`}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroSlider;
