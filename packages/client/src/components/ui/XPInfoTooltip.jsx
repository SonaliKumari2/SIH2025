import React, { useState } from 'react';
import Button from './Button';

const XPInfoTooltip = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);

  const xpInfo = {
    title: 'How XP works',
    content: [
      'Earn XP by completing eco-actions:',
      '• Start a task: +10 XP',
      '• Submit proof: +20 XP',
      '• Teacher approval: +50 XP',
      '• Outstanding submission: +30 XP',
      '• Peer validations: +5 XP (max +25/week)',
      '',
      'Level formula: level = floor(sqrt(XP / 100)) + 1',
      'Ranks unlock at fixed XP thresholds (see left column).',
    ],
  };

  // Check if device is mobile (simplified check)
  const isMobile = window.innerWidth <= 768;

  const handleInfoClick = () => {
    if (isMobile) {
      setIsModalOpen(true);
    }
  };

  const handleMouseEnter = () => {
    if (!isMobile) {
      setIsTooltipVisible(true);
    }
  };

  const handleMouseLeave = () => {
    if (!isMobile) {
      setIsTooltipVisible(false);
    }
  };

  const handleKeyDown = e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleInfoClick();
    }
    if (e.key === 'Escape') {
      setIsTooltipVisible(false);
      setIsModalOpen(false);
    }
  };

  return (
    <>
      {/* Info Icon with Tooltip */}
      <div className="relative inline-block">
        <button
          onClick={handleInfoClick}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onKeyDown={handleKeyDown}
          className="inline-flex items-center justify-center w-5 h-5 ml-2 text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 rounded-full transition-colors"
          aria-label="Learn how XP works"
          aria-describedby={isTooltipVisible ? 'xp-tooltip' : undefined}
          aria-expanded={isTooltipVisible}
        >
          <svg
            className="w-4 h-4"
            fill="currentColor"
            viewBox="0 0 20 20"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        {/* Desktop Tooltip */}
        {isTooltipVisible && !isMobile && (
          <div
            id="xp-tooltip"
            role="tooltip"
            className="absolute z-50 px-4 py-3 text-sm bg-gray-900 text-white rounded-lg shadow-lg -top-2 left-8 w-80 transform"
            style={{ transform: 'translateY(-100%)' }}
          >
            <div className="font-semibold mb-2">{xpInfo.title}</div>
            <div className="space-y-1 text-xs leading-relaxed">
              {xpInfo.content.map((line, index) => (
                <div key={index} className={line === '' ? 'h-1' : ''}>
                  {line}
                </div>
              ))}
            </div>

            {/* Tooltip Arrow */}
            <div className="absolute top-full left-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-gray-900"></div>

            {/* Learn More Link */}
            <div className="mt-2 pt-2 border-t border-gray-700">
              <button
                onClick={() => setIsModalOpen(true)}
                className="text-blue-300 hover:text-blue-200 text-xs underline"
              >
                Learn more
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  {xpInfo.title}
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
                  aria-label="Close modal"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <div className="space-y-2 text-sm text-gray-700 leading-relaxed">
                {xpInfo.content.map((line, index) => (
                  <div key={index} className={line === '' ? 'h-2' : ''}>
                    {line}
                  </div>
                ))}
              </div>

              {/* Expanded Information for Modal */}
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">
                  Additional Tips:
                </h4>
                <div className="text-sm text-blue-800 space-y-1">
                  <div>• Complete tasks consistently to maintain streaks</div>
                  <div>• Outstanding submissions get bonus XP and points</div>
                  <div>
                    • Higher ranks unlock exclusive badges and recognition
                  </div>
                  <div>• XP helps you climb the leaderboards</div>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <Button
                  onClick={() => setIsModalOpen(false)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Got it!
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default XPInfoTooltip;
