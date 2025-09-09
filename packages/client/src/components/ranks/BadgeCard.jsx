import React from 'react';

const BadgeCard = ({
  badge,
  isUnlocked,
  unlockedAt,
  showUnlockAnimation = false,
  onLockedClick,
}) => {
  const getCardStyles = () => {
    if (isUnlocked) {
      const rarityStyles = {
        common: 'from-yellow-50 to-orange-50 border-yellow-200',
        rare: 'from-blue-50 to-indigo-50 border-blue-200',
        epic: 'from-purple-50 to-pink-50 border-purple-200',
        legendary: 'from-amber-50 to-yellow-50 border-amber-300',
      };

      const rarity = badge.rarity || 'common';
      const baseStyle = rarityStyles[rarity] || rarityStyles.common;
      const animationStyle = showUnlockAnimation ? 'animate-bounce' : '';

      return `bg-gradient-to-br ${baseStyle} border shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-300 ${animationStyle}`;
    }
    return 'bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 opacity-75 hover:opacity-90 cursor-pointer hover:shadow-md transition-all duration-300';
  };

  const getIconStyles = () => {
    if (isUnlocked) {
      return 'text-4xl filter-none';
    }
    return 'text-4xl filter grayscale opacity-50';
  };

  const formatUnlockedDate = dateString => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleClick = () => {
    if (!isUnlocked && onLockedClick) {
      onLockedClick(badge);
    }
  };

  return (
    <div
      className={`relative p-4 rounded-lg transition-all duration-300 ${getCardStyles()}`}
      onClick={handleClick}
      title={!isUnlocked ? 'Click to see how to unlock this badge' : ''}
    >
      {/* Lock overlay for locked badges */}
      {!isUnlocked && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 bg-opacity-80 rounded-lg">
          <div className="text-center">
            <div className="text-2xl mb-1">🔒</div>
            <div className="text-xs font-medium text-gray-600">Locked</div>
          </div>
        </div>
      )}

      <div className="text-center">
        {/* Badge icon */}
        <div className={`mb-3 ${getIconStyles()}`}>{badge.icon || '🏆'}</div>

        {/* Badge name */}
        <h3
          className={`text-sm font-semibold mb-2 ${
            isUnlocked ? 'text-gray-900' : 'text-gray-600'
          }`}
        >
          {badge.name}
        </h3>

        {/* Badge description */}
        <p
          className={`text-xs leading-relaxed mb-3 ${
            isUnlocked ? 'text-gray-700' : 'text-gray-500'
          }`}
        >
          {badge.description}
        </p>

        {/* Badge rarity indicator */}
        {isUnlocked && badge.rarity && badge.rarity !== 'common' && (
          <div
            className={`text-xs font-bold mb-2 ${
              badge.rarity === 'rare'
                ? 'text-blue-600'
                : badge.rarity === 'epic'
                  ? 'text-purple-600'
                  : badge.rarity === 'legendary'
                    ? 'text-amber-600'
                    : 'text-gray-600'
            }`}
          >
            {badge.rarity.toUpperCase()}
          </div>
        )}

        {/* Unlock status */}
        {isUnlocked ? (
          <div className="text-xs text-green-600 font-medium">
            <div className="flex items-center justify-center space-x-1">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
              <span>Unlocked</span>
            </div>
            {unlockedAt && (
              <div className="mt-1 text-gray-500">
                {formatUnlockedDate(unlockedAt)}
              </div>
            )}
          </div>
        ) : (
          <div className="text-xs text-gray-500">
            <div>
              <span className="font-medium">Unlock by:</span>
              <br />
              {badge.unlockCriteria || 'Complete specific actions'}
            </div>
          </div>
        )}
      </div>

      {/* Shine effect for unlocked badges */}
      {isUnlocked && (
        <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-transparent via-white to-transparent opacity-20 transform -skew-x-12 animate-shine pointer-events-none"></div>
      )}
    </div>
  );
};

export default BadgeCard;
