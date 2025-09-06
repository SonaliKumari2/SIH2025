import React from 'react';

const Stat = ({
  number,
  label,
  description,
  icon,
  className = '',
  ...props
}) => {
  return (
    <div className={`text-center ${className}`} {...props}>
      {icon && (
        <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
          {icon}
        </div>
      )}
      <div className="text-3xl md:text-4xl font-bold text-primary-600 mb-2">
        {number}
      </div>
      <div className="text-lg font-semibold text-neutral-900 mb-2">{label}</div>
      {description && (
        <div className="text-sm text-neutral-600">{description}</div>
      )}
    </div>
  );
};

export default Stat;
