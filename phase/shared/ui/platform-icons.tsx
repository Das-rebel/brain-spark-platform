/* Brain Spark Platform Icons - Platform-Specific Icons System */
/* Implementation for Task 16.3 - Dashboard & Bookmark Manager UI Integration */

import React from 'react';

export interface PlatformIconProps {
  platform: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const platformStyles = {
  // Learning Platforms
  'ai-fundamentals': {
    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
    color: 'white',
    icon: '🤖'
  },
  'web-development': {
    background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
    color: 'white', 
    icon: '💻'
  },
  'data-science': {
    background: 'linear-gradient(135deg, #7c2d12 0%, #92400e 100%)',
    color: 'white',
    icon: '📊'
  },
  
  // Social Platforms
  'twitter': {
    background: '#1da1f2',
    color: 'white',
    icon: '𝕏'
  },
  'github': {
    background: '#1f2937',
    color: 'white',
    icon: '⚡'
  },
  'reddit': {
    background: '#ff4500',
    color: 'white',
    icon: '🔴'
  },
  'medium': {
    background: '#000000',
    color: 'white',
    icon: '📝'
  },
  'linkedin': {
    background: '#0077b5',
    color: 'white',
    icon: '🔗'
  },
  'youtube': {
    background: '#dc2626',
    color: 'white',
    icon: '📺'
  },
  
  // Meta/LLM Platforms
  'llama': {
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    color: 'white',
    icon: '🦙'
  },
  'react': {
    background: 'linear-gradient(135deg, #61dafb 0%, #21d4fd 100%)',
    color: 'white',
    icon: '⚛️'
  },
  'best-sci-fi': {
    background: 'linear-gradient(135deg, #ea580c 0%, #dc2626 100%)',
    color: 'white',
    icon: '🚀'
  },
  
  // Default/Sample
  'sample': {
    background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
    color: 'white',
    icon: '📰'
  }
};

export const PlatformIcon: React.FC<PlatformIconProps> = ({ 
  platform, 
  size = 'md', 
  className = '' 
}) => {
  const platformKey = platform.toLowerCase().replace(/\s+/g, '-');
  const platformData = platformStyles[platformKey as keyof typeof platformStyles] || platformStyles.sample;
  
  const sizeClasses = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base', 
    lg: 'w-12 h-12 text-lg'
  };

  return (
    <div 
      className={`${sizeClasses[size]} rounded-lg flex items-center justify-center ${className}`}
      style={{ 
        background: platformData.background, 
        color: platformData.color 
      }}
    >
      {platformData.icon}
    </div>
  );
};

// Export platform icon mapping for CSS classes
export const getPlatformIconClass = (platform: string): string => {
  const platformKey = platform.toLowerCase().replace(/\s+/g, '-');
  return `bs-platform-icon ${platformKey}`;
};

export default PlatformIcon;