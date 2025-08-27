/* Brain Spark Knowledge Management Platform - Learning Stats Grid */
/* Implementation based on TreeQuest Agent 3 recommendations */

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Badge } from '../ui/Badge/Badge';

interface LearningStatsGridProps {
  stats: {
    totalBookmarks: number;
    favoriteBookmarks: number;
    totalLearningPaths: number;
    activePaths: number;
    completedPaths: number;
    pendingActionables: number;
  };
}

interface StatCardProps {
  title: string;
  value: number;
  subtitle: string;
  icon: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color: 'primary' | 'actionable' | 'secondary' | 'default';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, subtitle, icon, trend, color }) => {
  const colorClasses = {
    primary: 'border-primary/20 bg-primary/5 text-primary',
    actionable: 'border-actionable/20 bg-actionable/5 text-actionable',
    secondary: 'border-secondary/20 bg-secondary/5 text-secondary',
    default: 'border-border bg-card text-foreground',
  };

  return (
    <Card
      variant={color === 'default' ? 'glassmorphism' : 'default'}
      className={`brain-spark-hover animate-scale-in ${
        color !== 'default' ? colorClasses[color] : ''
      }`}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <div className={`p-2 rounded-lg ${
                color === 'primary' ? 'bg-primary text-primary-foreground' :
                color === 'actionable' ? 'bg-actionable text-white' :
                color === 'secondary' ? 'bg-secondary text-secondary-foreground' :
                'bg-muted text-muted-foreground'
              }`}>
                {icon}
              </div>
              <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
            </div>
            
            <div className="space-y-1">
              <div className="text-2xl font-bold">{value.toLocaleString()}</div>
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            </div>

            {trend && (
              <div className="flex items-center mt-3">
                <Badge
                  variant={trend.isPositive ? 'success' : 'warning'}
                  size="sm"
                  className="flex items-center space-x-1"
                >
                  {trend.isPositive ? (
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                    </svg>
                  ) : (
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 13l-5 5m0 0l-5-5m5 5V6" />
                    </svg>
                  )}
                  <span>{Math.abs(trend.value)}%</span>
                </Badge>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export const LearningStatsGrid: React.FC<LearningStatsGridProps> = ({ stats }) => {
  const progressPercentage = stats.totalLearningPaths > 0 
    ? Math.round((stats.completedPaths / stats.totalLearningPaths) * 100)
    : 0;

  const favoritePercentage = stats.totalBookmarks > 0
    ? Math.round((stats.favoriteBookmarks / stats.totalBookmarks) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-foreground">Learning Overview</h2>
        <Badge variant="outline" size="sm">
          Updated just now
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {/* Knowledge Collection */}
        <StatCard
          title="Knowledge Collection"
          value={stats.totalBookmarks}
          subtitle={`${stats.favoriteBookmarks} favorites (${favoritePercentage}%)`}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14-7l2 2m0 0l2 2m-2-2v6a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2z" />
            </svg>
          }
          trend={{ value: 12, isPositive: true }}
          color="primary"
        />

        {/* Active Learning */}
        <StatCard
          title="Active Learning"
          value={stats.activePaths}
          subtitle={`of ${stats.totalLearningPaths} total paths`}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          }
          trend={{ value: 8, isPositive: true }}
          color="actionable"
        />

        {/* Completion Rate */}
        <StatCard
          title="Completion Rate"
          value={progressPercentage}
          subtitle={`${stats.completedPaths} paths completed`}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          trend={{ value: 15, isPositive: true }}
          color="secondary"
        />

        {/* Pending Tasks */}
        <div className="md:col-span-2 xl:col-span-1">
          <StatCard
            title="Smart Tasks"
            value={stats.pendingActionables}
            subtitle="AI-generated actionables"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
            }
            color="default"
          />
        </div>

        {/* Learning Streak */}
        <div className="md:col-span-1 xl:col-span-1">
          <Card variant="glassmorphism" className="brain-spark-hover animate-scale-in">
            <CardContent className="p-6">
              <div className="text-center space-y-3">
                <div className="p-3 mx-auto w-fit bg-gradient-to-br from-primary to-actionable text-white rounded-full">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <div className="text-3xl font-bold text-foreground">7</div>
                  <p className="text-sm text-muted-foreground">Day Streak</p>
                </div>
                <Badge variant="actionable" size="sm" className="animate-brain-spark-glow">
                  Keep it up! 🔥
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Weekly Goal */}
        <div className="md:col-span-1 xl:col-span-1">
          <Card variant="glassmorphism" className="brain-spark-hover animate-scale-in">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium text-muted-foreground">Weekly Goal</h4>
                  <Badge variant="success" size="sm">78%</Badge>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">7/9 modules</span>
                  </div>
                  
                  {/* Progress bar */}
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-actionable to-primary h-2 rounded-full transition-all duration-500 animate-pulse"
                      style={{ width: '78%' }}
                    />
                  </div>
                </div>
                
                <p className="text-xs text-muted-foreground">
                  2 more modules to reach your goal!
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};