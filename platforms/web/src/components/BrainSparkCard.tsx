import React from 'react';
import { cn } from '../lib/utils';

export interface BrainSparkCardProps {
  title: string;
  description?: string;
  icon?: string;
  iconColor?: string;
  gradient?: 'primary' | 'sakura' | 'washi' | 'gold' | 'bamboo';
  onClick?: () => void;
  className?: string;
  children?: React.ReactNode;
  role?: string;
  'aria-label'?: string;
}

export const BrainSparkCard: React.FC<BrainSparkCardProps> = ({
  title,
  description,
  icon,
  iconColor = '#2D3748',
  gradient = 'primary',
  onClick,
  className,
  children,
  role,
  'aria-label': ariaLabel
}) => {
  const getGradientClass = (type: string) => {
    switch (type) {
      case 'primary':
        return 'bg-gradient-to-br from-purple-600 to-indigo-700';
      case 'sakura':
        return 'bg-gradient-to-br from-pink-300 to-pink-400';
      case 'washi':
        return 'bg-gradient-to-br from-amber-50 to-amber-100';
      case 'gold':
        return 'bg-gradient-to-br from-yellow-300 to-yellow-400';
      case 'bamboo':
        return 'bg-gradient-to-br from-green-600 to-green-700';
      default:
        return 'bg-gradient-to-br from-purple-600 to-indigo-700';
    }
  };

  const getTextColor = (type: string) => {
    switch (type) {
      case 'primary':
      case 'bamboo':
        return 'text-white';
      case 'sakura':
      case 'washi':
      case 'gold':
        return 'text-gray-800';
      default:
        return 'text-white';
    }
  };

  const baseClasses = `
    relative overflow-hidden rounded-2xl shadow-lg transition-all duration-300 cubic-bezier(0.4, 0, 0.2, 1)
    ${onClick ? 'cursor-pointer brain-spark-card-advanced hover:shadow-xl hover:-translate-y-2' : ''}
    ${getGradientClass(gradient)}
  `;

  const handleClick = () => {
    if (onClick) {
      onClick();
    }
  };

  return (
    <div
      className={cn(baseClasses, className)}
      onClick={handleClick}
      role={role || (onClick ? 'button' : undefined)}
      tabIndex={onClick ? 0 : undefined}
      aria-label={ariaLabel}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      {/* Washi paper texture overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-white/5" />
      
      <div className="relative p-6">
        {/* Header with icon and title */}
        <div className="flex items-center gap-3 mb-3">
          {icon && (
            <div 
              className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
              style={{ 
                backgroundColor: iconColor + '1A', // 10% opacity
                color: iconColor 
              }}
            >
              {icon}
            </div>
          )}
          
          <h3 className={cn(
            "brain-spark-typography-body font-semibold flex-1",
            getTextColor(gradient)
          )}>
            {title}
          </h3>
        </div>
        
        {/* Enhanced Description */}
        {description && (
          <p className={cn(
            "brain-spark-typography-caption mb-4 opacity-90",
            getTextColor(gradient)
          )}>
            {description}
          </p>
        )}
        
        {/* Custom content */}
        {children && (
          <div className="mt-4">
            {children}
          </div>
        )}
      </div>
      
      {/* Hover effect overlay */}
      {onClick && (
        <div className="absolute inset-0 bg-white/5 opacity-0 hover:opacity-100 transition-opacity duration-200" />
      )}
    </div>
  );
};

// Pre-configured card variants for common use cases
export const BrainSparkFeatureCard: React.FC<{
  title: string;
  description: string;
  icon: string;
  onClick?: () => void;
}> = ({ title, description, icon, onClick }) => (
  <BrainSparkCard
    title={title}
    description={description}
    icon={icon}
    gradient="sakura"
    onClick={onClick}
    className="w-full"
  />
);

export const BrainSparkStatCard: React.FC<{
  value: string;
  label: string;
  change: string;
  icon: string;
}> = ({ value, label, change, icon }) => (
  <BrainSparkCard
    title={value}
    description={label}
    icon={icon}
    gradient="washi"
    className="min-w-[140px]"
  >
    <div className={cn(
      "inline-block px-2 py-1 rounded text-xs font-medium",
      change.startsWith('+') 
        ? "bg-green-100 text-green-800" 
        : "bg-red-100 text-red-800"
    )}>
      {change}
    </div>
  </BrainSparkCard>
);

export const BrainSparkActionCard: React.FC<{
  title: string;
  description: string;
  icon: string;
  action: string;
  onClick: () => void;
}> = ({ title, description, icon, action, onClick }) => (
  <BrainSparkCard
    title={title}
    description={description}
    icon={icon}
    gradient="primary"
    onClick={onClick}
    className="w-full"
  >
    <button className="mt-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg brain-spark-typography-caption font-medium text-white brain-spark-button-enhanced">
      {action}
    </button>
  </BrainSparkCard>
);