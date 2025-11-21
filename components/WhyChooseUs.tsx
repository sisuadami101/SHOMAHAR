
import React from 'react';
import TruckIcon from './icons/TruckIcon';
import ShieldCheckIcon from './icons/ShieldCheckIcon';
import HeadphonesIcon from './icons/HeadphonesIcon';
import PackageIcon from './icons/PackageIcon';

const features = [
  {
    icon: <TruckIcon className="w-8 h-8 text-primary-500" />,
    title: 'Fast & Free Delivery',
    description: 'Free delivery for all orders over ৳2000.'
  },
  {
    icon: <ShieldCheckIcon className="w-8 h-8 text-primary-500" />,
    title: 'Secure Payment',
    description: 'We ensure secure payment with PEV.'
  },
  {
    icon: <PackageIcon className="w-8 h-8 text-primary-500" />,
    title: 'Easy Returns',
    description: 'Return product within 7 days for any reason.'
  },
  {
    icon: <HeadphonesIcon className="w-8 h-8 text-primary-500" />,
    title: '24/7 Support',
    description: 'Contact us 24 hours a day, 7 days a week.'
  }
];

const WhyChooseUs: React.FC = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {features.map((feature, index) => (
        <div key={index} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex items-center space-x-4">
          <div className="flex-shrink-0 bg-primary-100 dark:bg-gray-700 p-4 rounded-full">
            {feature.icon}
          </div>
          <div>
            <h3 className="text-lg font-bold">{feature.title}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{feature.description}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default WhyChooseUs;
