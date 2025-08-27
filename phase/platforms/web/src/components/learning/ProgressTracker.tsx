/* Brain Spark Knowledge Management Platform - Progress Tracking System */
import React, { useState, useEffect } from 'react';
import { cn } from '../../lib/utils';

interface ProgressData {
  current: number;
  total: number;
  percentage: number;
  label: string;
  color?: string;
}

interface Milestone {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  progress: number;
  icon: string;
  date?: string;
}

interface ProgressTrackerProps {
  pathId: string;
  pathTitle: string;
  overallProgress: ProgressData;
  milestones: Milestone[];
  className?: string;
  onMilestoneClick?: (milestone: Milestone) => void;
}

export const ProgressTracker: React.FC<ProgressTrackerProps> = ({
  pathId,
  pathTitle,
  overallProgress,
  milestones,
  className,
  onMilestoneClick
}) => {
  const [animatedProgress, setAnimatedProgress] = useState(0);
  const [visibleMilestones, setVisibleMilestones] = useState<string[]>([]);

  // Animate progress on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedProgress(overallProgress.percentage);
    }, 300);
    return () => clearTimeout(timer);
  }, [overallProgress.percentage]);

  // Stagger milestone animations
  useEffect(() => {
    milestones.forEach((_, index) => {
      setTimeout(() => {
        setVisibleMilestones(prev => [...prev, milestones[index].id]);
      }, index * 150);
    });
  }, [milestones]);

  const getProgressColor = (percentage: number) => {
    if (percentage >= 90) return 'from-green-500 to-emerald-600';
    if (percentage >= 70) return 'from-blue-500 to-indigo-600';
    if (percentage >= 50) return 'from-yellow-500 to-orange-600';
    if (percentage >= 25) return 'from-orange-500 to-red-600';
    return 'from-gray-400 to-gray-500';
  };

  const completedMilestones = milestones.filter(m => m.completed).length;
  const totalMilestones = milestones.length;

  return (
    <div className={cn("glassmorphism p-6 rounded-xl", className)}>
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-xl font-semibold text-primary mb-1">{pathTitle}</h3>
          <p className="text-sm text-gray-600">
            {completedMilestones} of {totalMilestones} milestones completed
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-actionable">
            {Math.round(animatedProgress)}%
          </div>
          <div className="text-xs text-gray-500">Complete</div>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Overall Progress</span>
          <span className="text-sm text-gray-500">
            {overallProgress.current} / {overallProgress.total} {overallProgress.label}
          </span>
        </div>
        <div className="relative h-3 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className={cn(
              "h-full bg-gradient-to-r transition-all duration-1000 ease-out",
              getProgressColor(animatedProgress)
            )}
            style={{ 
              width: `${animatedProgress}%`,
              transition: 'width 1s ease-out'
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
        </div>
      </div>

      {/* Milestones */}
      <div className="space-y-4">
        <h4 className="text-lg font-semibold text-gray-800 mb-4">Learning Milestones</h4>
        {milestones.map((milestone, index) => {
          const isVisible = visibleMilestones.includes(milestone.id);
          const isCompleted = milestone.completed;
          
          return (
            <div
              key={milestone.id}
              className={cn(
                "relative flex items-start space-x-4 p-4 rounded-lg transition-all duration-500 cursor-pointer",
                "hover:bg-white/50 hover:shadow-md",
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4",
                isCompleted ? "bg-green-50 border border-green-200" : "bg-gray-50 border border-gray-200"
              )}
              onClick={() => onMilestoneClick?.(milestone)}
              style={{
                transitionDelay: `${index * 100}ms`
              }}
            >
              {/* Milestone Icon */}
              <div className={cn(
                "flex items-center justify-center w-10 h-10 rounded-full text-lg transition-all duration-300",
                isCompleted 
                  ? "bg-green-500 text-white scale-110" 
                  : "bg-gray-300 text-gray-600"
              )}>
                {isCompleted ? '✓' : milestone.icon}
              </div>

              {/* Milestone Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h5 className={cn(
                    "font-medium transition-colors",
                    isCompleted ? "text-green-800" : "text-gray-800"
                  )}>
                    {milestone.title}
                  </h5>
                  {milestone.date && (
                    <span className="text-xs text-gray-500">{milestone.date}</span>
                  )}
                </div>
                
                <p className="text-sm text-gray-600 mb-2">{milestone.description}</p>
                
                {/* Individual Milestone Progress */}
                <div className="flex items-center space-x-2">
                  <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className={cn(
                        "h-full transition-all duration-1000 ease-out",
                        isCompleted 
                          ? "bg-green-500" 
                          : "bg-gradient-to-r from-blue-400 to-blue-600"
                      )}
                      style={{ 
                        width: `${milestone.progress}%`,
                        transitionDelay: `${index * 200}ms`
                      }}
                    />
                  </div>
                  <span className="text-xs text-gray-500 min-w-[40px]">
                    {milestone.progress}%
                  </span>
                </div>
              </div>

              {/* Completion Badge */}
              {isCompleted && (
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-xs animate-bounce">
                  ✓
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Achievement Summary */}
      <div className="mt-6 p-4 bg-gradient-to-r from-primary/5 to-actionable/5 rounded-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-primary to-actionable rounded-full flex items-center justify-center text-white text-sm">
              🎯
            </div>
            <div>
              <div className="font-medium text-gray-800">Keep Going!</div>
              <div className="text-sm text-gray-600">
                {totalMilestones - completedMilestones} more to complete this path
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold text-actionable">
              {Math.round((completedMilestones / totalMilestones) * 100)}%
            </div>
            <div className="text-xs text-gray-500">Milestones</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressTracker;