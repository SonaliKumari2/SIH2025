import React from 'react';
import Button from './Button';

const ComingSoonBanner = ({ className = '' }) => {
  return (
    <div
      className={`bg-gradient-to-r from-primary-600 to-green-600 text-white ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            🚀 EcoQuest App Coming Soon!
          </h2>
          <p className="text-lg text-primary-100 mb-6 max-w-2xl mx-auto">
            Get ready for the mobile app that will revolutionize how students
            track their environmental impact. Join our waitlist to be the first
            to know when it launches!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              variant="secondary"
              size="lg"
              onClick={() => {
                // Scroll to contact form
                document
                  .getElementById('contact-form')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Join Waitlist
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-white text-white hover:bg-white hover:text-primary-600"
            >
              Learn More
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComingSoonBanner;
