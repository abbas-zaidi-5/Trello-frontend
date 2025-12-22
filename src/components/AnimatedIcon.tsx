import React from 'react';

interface AnimatedIconProps {
  type?: 'chart' | 'upload';
  size?: 'sm' | 'md' | 'lg';
}

export const AnimatedIcon: React.FC<AnimatedIconProps> = ({ 
  type = 'chart',
  size = 'lg' 
}) => {
  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-20 h-20'
  };

  if (type === 'chart') {
    return (
      <div className={`${sizeClasses[size]} mx-auto mb-4 relative`}>
        <svg
          className="w-full h-full text-blue-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          {/* X and Y axes */}
          <line x1="4" y1="20" x2="20" y2="20" stroke="currentColor" strokeWidth="2" />
          <line x1="4" y1="20" x2="4" y2="4" stroke="currentColor" strokeWidth="2" />
          
          {/* Grid lines */}
          <line x1="4" y1="16" x2="20" y2="16" stroke="currentColor" strokeWidth="1" opacity="0.2" strokeDasharray="2,2" />
          <line x1="4" y1="12" x2="20" y2="12" stroke="currentColor" strokeWidth="1" opacity="0.2" strokeDasharray="2,2" />
          <line x1="4" y1="8" x2="20" y2="8" stroke="currentColor" strokeWidth="1" opacity="0.2" strokeDasharray="2,2" />
          
          {/* Empty bars - very small to show empty state */}
          <rect x="6" y="18" width="2.5" height="2" fill="currentColor" opacity="0.3" />
          <rect x="9.5" y="18" width="2.5" height="2" fill="currentColor" opacity="0.3" />
          <rect x="13" y="18" width="2.5" height="2" fill="currentColor" opacity="0.3" />
          <rect x="16.5" y="18" width="2.5" height="2" fill="currentColor" opacity="0.3" />
        </svg>
      </div>
    );
  }

  if (type === 'upload') {
    return (
      <div className={`${sizeClasses[size]} mx-auto mb-4`}>
        <svg
          className="w-full h-full text-blue-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
          />
        </svg>
      </div>
    );
  }

  return null;
};
