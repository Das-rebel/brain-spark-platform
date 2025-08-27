import React from 'react';
import { BrainSparkCard } from '../BrainSparkCard';

interface KPICardProps {
  title: string;
  value: string | number;
  change: string;
  icon: string;
  trend: 'up' | 'down' | 'neutral';
  subtitle?: string;
  className?: string;
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  change,
  icon,
  trend,
  subtitle,
  className = ''
}) => {
  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up':
        return 'text-green-600 bg-green-50';
      case 'down':
        return 'text-red-600 bg-red-50';
      case 'neutral':
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return '📈';
      case 'down':
        return '📉';
      case 'neutral':
      default:
        return '➡️';
    }
  };

  const formatChange = (change: string) => {
    if (change.startsWith('+') || change.startsWith('-')) {
      return change;
    }
    return `+${change}`;
  };

  return (
    <BrainSparkCard
      title={title}
      icon={icon}
      gradient="washi"
      className={`w-full ${className}`}
      role="region"
      aria-label={`${title} KPI card showing ${value} with ${change} change`}
    >
      <div className="mt-4 space-y-3">
        {/* Main Value */}
        <div className="flex items-end gap-2">
          <span className="text-3xl font-bold text-gray-800 leading-none">
            {value}
          </span>
          {subtitle && (
            <span className="text-sm text-gray-600 mb-1">
              {subtitle}
            </span>
          )}
        </div>

        {/* Change Indicator */}
        <div className="flex items-center justify-between">
          <div className={`
            inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium
            ${getTrendColor(trend)}
          `}>
            <span className="text-xs" aria-hidden="true">
              {getTrendIcon(trend)}
            </span>
            <span>
              {formatChange(change)}
            </span>
          </div>
          
          <span className="text-xs text-gray-500">
            vs last period
          </span>
        </div>

        {/* Progress Bar (optional, based on value type) */}
        {typeof value === 'string' && value.includes('%') && (
          <div className="w-full bg-gray-200 rounded-full h-1.5">
            <div 
              className="bg-gradient-to-r from-purple-500 to-indigo-600 h-1.5 rounded-full transition-all duration-1000 ease-out"
              style={{ 
                width: `${Math.min(parseInt(value.replace('%', '')), 100)}%` 
              }}
              aria-hidden="true"
            />
          </div>
        )}
      </div>
    </BrainSparkCard>
  );
};

export default KPICard;