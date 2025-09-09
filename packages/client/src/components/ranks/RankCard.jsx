import React from 'react';

const RankCard = ({ rank, isUnlocked, isCurrent, xpToUnlock }) => {
  const getCardStyles = () => {
    if (isCurrent) {
      return 'bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-400 shadow-lg ring-4 ring-green-200 ring-opacity-50';
    }
    if (isUnlocked) {
      return 'bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 shadow-md hover:shadow-lg';
    }
    return 'bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 opacity-60';
  };

  const getTextStyles = () => {
    if (isCurrent) {
      return 'text-green-800';
    }
    if (isUnlocked) {
      return 'text-blue-800';
    }
    return 'text-gray-600';
  };

  const formatXPRange = () => {
    if (rank.maxXP) {
      return `${rank.minXP.toLocaleString()} - ${rank.maxXP.toLocaleString()} XP`;
    }
    return `${rank.minXP.toLocaleString()}+ XP`;
  };

  return (
    <div
      className={`relative p-6 rounded-xl transition-all duration-300 ${getCardStyles()}`}
    >
      {/* Current rank indicator */}
      {isCurrent && (
        <div className="absolute -top-3 -right-3 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg animate-pulse">
          Current Rank
        </div>
      )}

      {/* Lock overlay for locked ranks */}
      {!isUnlocked && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 bg-opacity-80 rounded-xl">
          <div className="text-center">
            <div className="text-4xl mb-2">🔒</div>
            <div className="text-sm font-medium text-gray-700">
              {xpToUnlock.toLocaleString()} XP to unlock
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center space-x-4 mb-4">
        {/* Rank icon */}
        <div className="text-4xl">{rank.icon}</div>

        {/* Rank info */}
        <div className="flex-1">
          <h3 className={`text-xl font-bold ${getTextStyles()}`}>
            {rank.name}
          </h3>
          <p className="text-sm text-gray-600 font-medium">{formatXPRange()}</p>
        </div>

        {/* Order badge */}
        <div className="flex items-center justify-center w-8 h-8 bg-white rounded-full shadow-sm border">
          <span className="text-sm font-bold text-gray-600">{rank.order}</span>
        </div>
      </div>

      {/* Description */}
      <p
        className={`text-sm leading-relaxed ${isUnlocked ? 'text-gray-700' : 'text-gray-500'}`}
      >
        {rank.description}
      </p>

      {/* Current rank glow effect */}
      {isCurrent && (
        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-green-400 to-blue-400 opacity-20 animate-pulse pointer-events-none"></div>
      )}
    </div>
  );
};

export default RankCard;
