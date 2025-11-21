
import React from 'react';
import { Link } from 'react-router-dom';
import { useCms } from '../context/CmsContext';

const PromoBanner: React.FC = () => {
    const { liveContent } = useCms();
    const { promoBanner } = liveContent;

    return (
        <div className="rounded-lg overflow-hidden relative h-80 bg-cover bg-center flex items-center shadow-lg" style={{ backgroundImage: `url(${promoBanner.image})` }}>
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/30"></div>
            <div className="relative container mx-auto px-8 text-white">
                <h2 className="text-4xl font-extrabold mb-3">{promoBanner.title}</h2>
                <p className="text-lg max-w-lg mb-6">{promoBanner.subtitle}</p>
                <Link to={promoBanner.link}>
                    <button className="bg-white text-primary-600 font-bold py-3 px-8 rounded-full hover:bg-gray-200 transition duration-300 transform hover:scale-105 shadow-md">
                        {promoBanner.buttonText}
                    </button>
                </Link>
            </div>
        </div>
    );
};

export default PromoBanner;
