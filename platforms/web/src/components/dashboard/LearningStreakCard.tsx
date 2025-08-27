import React from 'react';
import { Card } from '@/components/ui/card';
import { useLearningStreak } from '@/hooks/useLearningStreak';

export interface LearningStreakCardProps {
  className?: string;
}

export const LearningStreakCard: React.FC<LearningStreakCardProps> = ({ className }) => {
  const { 
    currentStreak, 
    longestStreak, 
    isStreakActive, 
    isLoading 
  } = useLearningStreak();

  if (isLoading) {
    return (
      <Card className={`p-6 animate-pulse ${className}`}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gray-200 rounded"></div>
          <div className="space-y-2">
            <div className="w-12 h-6 bg-gray-200 rounded"></div>
            <div className="w-20 h-4 bg-gray-200 rounded"></div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className={`
      p-6 glass-card backdrop-blur-md 
      border border-pink-200/20 bg-gradient-to-br from-pink-50/80 to-pink-100/60
      hover:shadow-lg transition-all duration-300
      ${className}
    `}>
      <div className="flex items-center gap-3">
        <div className="text-2xl animate-bounce">
          {isStreakActive ? '🔥' : '⭐'}
        </div>
        <div className="space-y-1">
          <div className="text-2xl font-bold text-navy-dark">
            {currentStreak}
          </div>
          <div className="text-sm text-gray-600">
            Learning Streak
          </div>
          {longestStreak > currentStreak && (
            <div className="text-xs text-gray-500">
              Best: {longestStreak} days
            </div>
          )}
        </div>
      </div>
      
      {/* Streak status indicator */}
      <div className="mt-4 flex items-center gap-2">
        <div className={`
          w-2 h-2 rounded-full 
          ${isStreakActive ? 'bg-green-500' : 'bg-yellow-500'}
        `} />
        <span className="text-xs text-gray-600">
          {isStreakActive ? 'Active today' : 'Add content to continue'}
        </span>
      </div>
    </Card>
  );
};
