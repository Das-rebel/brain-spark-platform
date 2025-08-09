/* Brain Spark Knowledge Management Platform - Learning Path Card */
/* Implementation based on Figma design specifications */

import React from 'react';
import { Card, CardContent, CardHeader } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Badge } from '../ui/Badge/Badge';

interface LearningPathItem {
  id: string;
  title: string;
  type: 'article' | 'video' | 'course' | 'book' | 'project';
  completed: boolean;
  estimatedTime: number; // in minutes
}

interface LearningPath {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  totalItems: number;
  completedItems: number;
  estimatedTime: number; // in hours
  category: string;
  tags: string[];
  items: LearningPathItem[];
  lastAccessed?: Date;
  isActive?: boolean;
}

interface LearningPathCardProps {
  path: LearningPath;
  onPathClick?: (path: LearningPath) => void;
  onItemClick?: (item: LearningPathItem) => void;
  onResume?: (path: LearningPath) => void;
  variant?: 'default' | 'compact' | 'detailed';
}

export const LearningPathCard: React.FC<LearningPathCardProps> = ({
  path,
  onPathClick,
  onItemClick,
  onResume,
  variant = 'default'
}) => {
  const progress = (path.completedItems / path.totalItems) * 100;
  
  const getDifficultyColor = (difficulty: LearningPath['difficulty']) => {
    const colors = {
      beginner: 'bg-sage-default/20 text-sage-default border-sage-default/30',
      intermediate: 'bg-primary/20 text-primary border-primary/30',
      advanced: 'bg-navy-default/20 text-navy-default border-navy-default/30'
    };
    return colors[difficulty];
  };

  const getDifficultyIcon = (difficulty: LearningPath['difficulty']) => {
    const icons = {
      beginner: '🌱',
      intermediate: '🚀',
      advanced: '⚡'
    };
    return icons[difficulty];
  };

  const getTypeIcon = (type: LearningPathItem['type']) => {
    const icons = {
      article: '📄',
      video: '🎥',
      course: '🎓',
      book: '📚',
      project: '💻'
    };
    return icons[type];
  };

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  const handleResume = (e: React.MouseEvent) => {
    e.stopPropagation();
    onResume?.(path);
  };

  if (variant === 'compact') {
    return (
      <Card
        variant="glassmorphism"
        interactive
        className={`transition-all duration-300 hover:scale-105 ${
          path.isActive ? 'ring-2 ring-primary/50' : ''
        }`}
        onClick={() => onPathClick?.(path)}
      >
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <span className="text-lg">{getDifficultyIcon(path.difficulty)}</span>
              <h3 className="font-semibold text-sm truncate">{path.title}</h3>
            </div>
            <Badge variant="outline" className={getDifficultyColor(path.difficulty)}>
              {path.difficulty}
            </Badge>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{path.completedItems}/{path.totalItems} items</span>
              <span>{formatTime(path.estimatedTime * 60)}</span>
            </div>
            
            <div className="w-full bg-muted rounded-full h-2">
              <div
                className="bg-gradient-to-r from-primary to-actionable h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      variant="glassmorphism"
      interactive
      className={`transition-all duration-300 hover:scale-105 ${
        path.isActive ? 'ring-2 ring-primary/50' : ''
      }`}
      onClick={() => onPathClick?.(path)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/10 to-actionable/10 flex items-center justify-center">
              <span className="text-2xl">{getDifficultyIcon(path.difficulty)}</span>
            </div>
            <div>
              <h3 className="font-semibold text-lg">{path.title}</h3>
              <p className="text-sm text-muted-foreground">{path.description}</p>
            </div>
          </div>
          <Badge variant="outline" className={getDifficultyColor(path.difficulty)}>
            {path.difficulty}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Progress Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Progress</span>
            <span className="text-sm text-muted-foreground">
              {path.completedItems} of {path.totalItems} completed
            </span>
          </div>
          
          <div className="relative">
            <div className="w-full bg-muted rounded-full h-3">
              <div
                className="bg-gradient-to-r from-primary to-actionable h-3 rounded-full transition-all duration-500 relative overflow-hidden"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
              </div>
            </div>
            <div className="absolute -top-1 right-0 text-xs font-medium text-primary">
              {Math.round(progress)}%
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <div className="text-lg font-semibold text-primary">{path.totalItems}</div>
            <div className="text-xs text-muted-foreground">Total Items</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <div className="text-lg font-semibold text-actionable">{formatTime(path.estimatedTime * 60)}</div>
            <div className="text-xs text-muted-foreground">Est. Time</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <div className="text-lg font-semibold text-sage-default">{path.category}</div>
            <div className="text-xs text-muted-foreground">Category</div>
          </div>
        </div>

        {/* Tags */}
        {path.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {path.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
            {path.tags.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{path.tags.length - 3} more
              </Badge>
            )}
          </div>
        )}

        {/* Recent Items Preview */}
        {variant === 'detailed' && path.items.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Recent Items</h4>
            <div className="space-y-1">
              {path.items.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center space-x-2 p-2 rounded-md hover:bg-muted/50 cursor-pointer transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    onItemClick?.(item);
                  }}
                >
                  <span className="text-sm">{getTypeIcon(item.type)}</span>
                  <span className={`text-sm flex-1 ${item.completed ? 'line-through text-muted-foreground' : ''}`}>
                    {item.title}
                  </span>
                  <span className="text-xs text-muted-foreground">{formatTime(item.estimatedTime)}</span>
                  {item.completed && (
                    <svg className="w-4 h-4 text-actionable" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center space-x-2">
            {path.lastAccessed && (
              <span className="text-xs text-muted-foreground">
                Last accessed {path.lastAccessed.toLocaleDateString()}
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            {path.isActive && (
              <Button
                variant="actionable"
                size="sm"
                onClick={handleResume}
                className="relative overflow-hidden group"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Resume
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-500" />
              </Button>
            )}
            
            <Button
              variant="outline"
              size="sm"
              className="glassmorphism-light"
            >
              View Details
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default LearningPathCard;
