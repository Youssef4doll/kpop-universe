import React from 'react';
import { Link } from 'react-router-dom';

const SitemapPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <h1 className="text-4xl font-playfair text-gray-900 mb-8">Sitemap</h1>
      
      <div className="space-y-8">
        <section>
          <h2 className="text-2xl font-playfair text-gray-800 mb-4">Main Pages</h2>
          <ul className="space-y-2">
            <li>
              <Link 
                to="/" 
                className="text-yellow-600 hover:text-yellow-700 hover:underline"
              >
                Home
              </Link>
            </li>
            <li>
              <Link 
                to="/collection" 
                className="text-yellow-600 hover:text-yellow-700 hover:underline"
              >
                Collection
              </Link>
            </li>
            <li>
              <Link 
                to="/about" 
                className="text-yellow-600 hover:text-yellow-700 hover:underline"
              >
                About Us
              </Link>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-playfair text-gray-800 mb-4">Legal & Support</h2>
          <ul className="space-y-2">
            <li>
              <Link 
                to="/privacy-policy" 
                className="text-yellow-600 hover:text-yellow-700 hover:underline"
              >
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link 
                to="/terms" 
                className="text-yellow-600 hover:text-yellow-700 hover:underline"
              >
                Terms of Service
              </Link>
            </li>
          </ul>
        </section>
      </div>

      <div className="mt-12 p-4 bg-gray-50 rounded-lg">
        <p className="text-sm text-gray-600">
          Last updated: February 5, 2024
        </p>
      </div>
    </div>
  );
};

export default SitemapPage; 