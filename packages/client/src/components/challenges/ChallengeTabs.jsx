import React from 'react';

const ChallengeTabs = ({ activeTab, onTabChange, counts }) => {
  const tabs = [
    {
      id: 'available',
      label: 'Available',
      icon: '✨',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
    },
    {
      id: 'inProgress',
      label: 'In Progress',
      icon: '🚀',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200',
    },
    {
      id: 'submitted',
      label: 'Submitted',
      icon: '⏳',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
    },
    {
      id: 'completed',
      label: 'Completed',
      icon: '✅',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
    },
  ];

  return (
    <div className="border-b border-gray-200 mb-8">
      <nav className="-mb-px flex space-x-8 overflow-x-auto">
        {tabs.map(tab => {
          const isActive = activeTab === tab.id;
          const count = counts[tab.id] || 0;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`
                group relative min-w-0 flex-1 overflow-hidden py-4 px-1 text-center text-sm font-medium transition-all duration-200 ease-in-out
                ${
                  isActive
                    ? `${tab.color} border-b-2 ${tab.borderColor.replace('border-', 'border-b-')}`
                    : 'text-gray-500 hover:text-gray-700 hover:border-gray-300 border-b-2 border-transparent'
                }
              `}
            >
              <div className="flex items-center justify-center space-x-2">
                <span className="text-lg">{tab.icon}</span>
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
                {count > 0 && (
                  <span
                    className={`
                      inline-flex items-center justify-center px-2 py-1 text-xs font-bold rounded-full min-w-[20px] h-5
                      ${
                        isActive
                          ? `${tab.bgColor} ${tab.color}`
                          : 'bg-gray-100 text-gray-600'
                      }
                    `}
                  >
                    {count}
                  </span>
                )}
              </div>

              {/* Active indicator line */}
              {isActive && (
                <div
                  className={`absolute bottom-0 left-0 right-0 h-0.5 ${tab.bgColor} transform transition-transform duration-200`}
                />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default ChallengeTabs;

