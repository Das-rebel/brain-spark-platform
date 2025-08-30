import React from 'react';
import { Card } from '@/components/ui/Card/Card';
import { Progress } from '@/components/ui/progress';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { LearningStreakCard } from './LearningStreakCard';

export interface StatsGridProps {
  className?: string;
}

export const StatsGrid: React.FC<StatsGridProps> = ({ className }) => {
  const { 
    stats, 
    weeklyProgress, 
    focusScore, 
    isLoading 
  } = useDashboardStats();

  const StatCard: React.FC<{
    title: string;
    value: string | number;
    subtitle?: string;
    icon: string;
    progress?: number;
    color?: string;
  }> = ({ title, value, subtitle, icon, progress, color = 'pink' }) => (
    <Card className="p-4 glass-card backdrop-blur-md border border-pink-200/20 bg-gradient-to-br from-pink-50/80 to-pink-100/60 hover:shadow-lg transition-all duration-300">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-sm text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-navy-dark">{value}</p>
          {subtitle && (
            <p className="text-xs text-gray-500">{subtitle}</p>
          )}
        </div>
        <div className="text-2xl">{icon}</div>
      </div>
      {progress !== undefined && (
        <div className="mt-3">
          <Progress 
            value={progress} 
            className="h-2" 
            indicatorClassName={`bg-${color}-500`}
          />
        </div>
      )}
    </Card>
  );

  if (isLoading) {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 ${className}`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Card key={i} className="p-4 animate-pulse">
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-6 bg-gray-200 rounded w-1/2"></div>
              <div className="h-2 bg-gray-200 rounded"></div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 ${className}`}>
      {/* Learning Streak - Featured */}
      <LearningStreakCard className="md:col-span-1" />
      
      {/* This Week Progress */}
      <StatCard
        title="This Week"
        value={stats?.thisWeekBookmarks || 0}
        subtitle="bookmarks added"
        icon="📚"
        progress={weeklyProgress?.bookmarks}
        color="blue"
      />
      
      {/* Reading Time */}
      <StatCard
        title="Reading Time"
        value={`${Math.floor((stats?.thisWeekReadingTime || 0) / 60)}h ${(stats?.thisWeekReadingTime || 0) % 60}m`}
        subtitle="this week"
        icon="⏱️"
        progress={weeklyProgress?.readingTime}
        color="green"
      />
      
      {/* Average Progress */}
      <StatCard
        title="Avg. Progress"
        value={`${Math.round(focusScore * 100)}%`}
        subtitle="focus score"
        icon="📈"
        progress={focusScore * 100}
        color="purple"
      />
      
      {/* Collections */}
      <StatCard
        title="Collections"
        value={stats?.collectionsCount || 0}
        subtitle={`${stats?.unreadBookmarks || 0} unread`}
        icon="📁"
        color="yellow"
      />
    </div>
  );
};
