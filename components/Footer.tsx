import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-100 dark:bg-gray-800 pt-12 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* About Section */}
          <div>
            <h3 className="text-xl font-bold mb-4 text-primary-600 dark:text-primary-400">SOMAHAR</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Your one-stop shop for fashion and lifestyle. We provide high-quality products with the best customer service.
            </p>
          </div>
          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-primary-500">Home</Link></li>
              <li><Link to="/category/Fashion" className="hover:text-primary-500">Shop</Link></li>
              <li><a href="#" className="hover:text-primary-500">About Us</a></li>
              <li><a href="#" className="hover:text-primary-500">Contact Us</a></li>
            </ul>
          </div>
          {/* Customer Service */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Customer Service</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/track-order/SOM-76192" className="hover:text-primary-500">Track Your Order</Link></li>
              <li><a href="#" className="hover:text-primary-500">FAQ</a></li>
              <li><a href="#" className="hover:text-primary-500">Shipping & Returns</a></li>
              <li><a href="#" className="hover:text-primary-500">Privacy Policy</a></li>
            </ul>
          </div>
          {/* Newsletter */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Stay Connected</h3>
            <p className="text-sm mb-4">Subscribe to our newsletter for the latest deals and updates.</p>
            <div className="flex">
              <input type="email" placeholder="Your Email" className="w-full px-3 py-2 text-sm rounded-l-md focus:outline-none dark:bg-gray-700" />
              <button className="bg-primary-600 text-white px-4 py-2 rounded-r-md hover:bg-primary-700">Subscribe</button>
            </div>
          </div>
        </div>

        {/* Payment Logos */}
        <div className="flex flex-col md:flex-row justify-between items-center border-t border-gray-200 dark:border-gray-700 pt-6">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 md:mb-0">&copy; {new Date().getFullYear()} SOMAHAR. All Rights Reserved.</p>
            <div className="flex items-center space-x-4">
                <p className="text-sm font-semibold">We Accept:</p>
                <img src="https://i.ibb.co/qj5REdF/bkash.png" alt="Bkash" className="h-8" />
                <img src="https://i.ibb.co/P9YqK8D/nagad.png" alt="Nagad" className="h-8" />
                <img src="https://i.ibb.co/3kCqsP5/rocket.png" alt="Rocket" className="h-8" />
            </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;