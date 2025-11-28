import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'outline' | 'green' | 'red' | 'gray' | 'blue';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ 
  children, 
  variant = 'default',
  className = ''
}) => {
  const getVariantClasses = () => {
    switch (variant) {
      case 'outline':
        return 'border border-gray-300 text-gray-700 bg-white';
      case 'green':
        return 'bg-green-100 text-green-800 border border-green-200';
      case 'red':
        return 'bg-red-100 text-red-800 border border-red-200';
      case 'gray':
        return 'bg-gray-100 text-gray-800 border border-gray-200';
      case 'blue':
        return 'bg-blue-100 text-blue-800 border border-blue-200';
      default:
        return 'bg-blue-100 text-blue-800 border border-blue-200';
    }
  };

  return (
    <span 
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getVariantClasses()} ${className}`}
    >
      {children}
    </span>
  );
};