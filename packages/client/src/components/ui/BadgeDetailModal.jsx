import React from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

const BadgeDetailModal = ({ badge, isOpen, onClose }) => {
  if (!isOpen || !badge) return null;

  const getRarityColor = rarity => {
    const colors = {
      common: 'text-yellow-600 bg-yellow-100 border-yellow-200',
      rare: 'text-blue-600 bg-blue-100 border-blue-200',
      epic: 'text-purple-600 bg-purple-100 border-purple-200',
      legendary: 'text-amber-600 bg-amber-100 border-amber-200',
    };
    return colors[rarity] || colors.common;
  };

  const getRequirementSteps = badge => {
    const steps = [];

    switch (badge.criteriaType) {
      case 'xp_threshold':
        steps.push(`Earn ${badge.criteriaValue} total XP`);
        steps.push('Complete environmental tasks to gain XP');
        steps.push('Submit high-quality work for bonus XP');
        break;

      case 'task_completion':
        steps.push(`Complete ${badge.criteriaValue} environmental tasks`);
        steps.push('Submit proof of your environmental actions');
        steps.push('Get your submissions approved by teachers');
        break;

      case 'streak_days':
        steps.push(
          `Maintain activity for ${badge.criteriaValue} consecutive days`
        );
        steps.push('Log in and engage with tasks daily');
        steps.push('Keep your environmental momentum going');
        break;

      case 'rank_achievement':
        steps.push(`Reach the ${badge.criteriaValue} rank`);
        steps.push('Earn XP to progress through rank tiers');
        steps.push('Complete tasks and maintain consistency');
        break;

      case 'outstanding_count':
        steps.push(
          `Get ${badge.criteriaValue} submissions marked as outstanding`
        );
        steps.push('Submit high-quality, detailed work');
        steps.push('Go above and beyond in your environmental actions');
        break;

      case 'manual':
        if (badge.criteriaValue?.type === 'fast_completion') {
          steps.push(
            `Complete a task within ${badge.criteriaValue.hours} hours`
          );
          steps.push('Act quickly on new environmental challenges');
          steps.push('Maintain quality while working efficiently');
        } else if (badge.criteriaValue?.type === 'early_adopter') {
          steps.push('Be among the first 10 to complete new tasks');
          steps.push('Check for new challenges regularly');
          steps.push('Act fast when new opportunities arise');
        } else if (badge.criteriaValue?.type === 'collaboration') {
          steps.push('Participate in 3 collaborative environmental projects');
          steps.push('Work with classmates on group challenges');
          steps.push('Share knowledge and support others');
        } else {
          steps.push('Complete specific requirements for this special badge');
        }
        break;

      default:
        steps.push('Complete the required environmental actions');
        steps.push('Check your progress regularly');
    }

    return steps;
  };

  const requirementSteps = getRequirementSteps(badge);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-3">
            <span className="text-3xl">{badge.icon}</span>
            <div>
              <h3 className="text-xl font-bold text-gray-900">{badge.title}</h3>
              <div
                className={`inline-block px-2 py-1 rounded-full text-xs font-medium border ${getRarityColor(badge.rarity)}`}
              >
                {badge.rarity?.toUpperCase() || 'COMMON'}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Description */}
          <div className="mb-6">
            <h4 className="font-semibold text-gray-900 mb-2">Description</h4>
            <p className="text-gray-700 leading-relaxed">{badge.description}</p>
          </div>

          {/* How to Unlock */}
          <div className="mb-6">
            <h4 className="font-semibold text-gray-900 mb-3">How to Unlock</h4>
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <p className="text-blue-800 font-medium mb-3">
                {badge.unlockCriteria}
              </p>
              <div className="space-y-2">
                {requirementSteps.map((step, index) => (
                  <div key={index} className="flex items-start space-x-2">
                    <span className="flex-shrink-0 w-5 h-5 bg-blue-500 text-white rounded-full text-xs flex items-center justify-center font-medium mt-0.5">
                      {index + 1}
                    </span>
                    <p className="text-blue-700 text-sm">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className="mb-6">
            <h4 className="font-semibold text-gray-900 mb-3">💡 Tips</h4>
            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
              <ul className="text-yellow-800 text-sm space-y-1">
                <li>• Stay consistent with your environmental actions</li>
                <li>• Quality submissions often receive outstanding ratings</li>
                <li>• Check the platform regularly for new opportunities</li>
                {badge.rarity === 'legendary' && (
                  <li>• This is a rare achievement - keep pushing forward!</li>
                )}
              </ul>
            </div>
          </div>

          {/* Category */}
          <div className="text-center">
            <span className="text-xs text-gray-500 uppercase tracking-wide">
              {badge.category} Badge
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 rounded-b-xl">
          <button
            onClick={onClose}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Got it!
          </button>
        </div>
      </div>
    </div>
  );
};

export default BadgeDetailModal;
