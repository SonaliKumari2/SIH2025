import React from 'react';

const SectionHeader = ({
  title,
  subtitle,
  description,
  centered = true,
  className = '',
  ...props
}) => {
  const containerClasses = centered ? 'text-center' : '';

  return (
    <div className={`${containerClasses} ${className}`} {...props}>
      {subtitle && (
        <p className="text-sm font-semibold text-primary-600 uppercase tracking-wide mb-2">
          {subtitle}
        </p>
      )}
      <h2 className="text-3xl md:text-4xl font-bold text-neutral-900 mb-4">
        {title}
      </h2>
      {description && (
        <p className="text-xl text-neutral-600 max-w-3xl mx-auto">
          {description}
        </p>
      )}
    </div>
  );
};

export default SectionHeader;
