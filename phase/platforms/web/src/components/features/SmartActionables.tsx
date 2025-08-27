/* Brain Spark Knowledge Management Platform - Smart Actionables */
/* Implementation based on Figma design specifications */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Badge } from '../ui/Badge/Badge';

interface ActionableTask {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: 'learning' | 'bookmark' | 'review' | 'create' | 'organize';
  estimatedTime: number; // in minutes
  dueDate?: Date;
  completed: boolean;
  source?: {
    type: 'bookmark' | 'learning-path' | 'ai-suggestion';
    id: string;
    title: string;
  };
  tags: string[];
  aiConfidence: number; // 0-100
}

interface SmartActionablesProps {
  tasks?: ActionableTask[];
  onTaskComplete?: (taskId: string) => void;
  onTaskClick?: (task: ActionableTask) => void;
  onGenerateMore?: () => void;
  maxTasks?: number;
}

export const SmartActionables: React.FC<SmartActionablesProps> = ({
  tasks = [],
  onTaskComplete,
  onTaskClick,
  onGenerateMore,
  maxTasks = 5
}) => {
  const [filter, setFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');

  const defaultTasks: ActionableTask[] = [
    {
      id: '1',
      title: 'Review React Hooks Tutorial',
      description: 'Complete the advanced React Hooks tutorial you bookmarked last week',
      priority: 'high',
      category: 'learning',
      estimatedTime: 45,
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
      completed: false,
      source: {
        type: 'bookmark',
        id: 'bookmark-1',
        title: 'React Hooks Deep Dive'
      },
      tags: ['react', 'javascript', 'tutorial'],
      aiConfidence: 95
    },
    {
      id: '2',
      title: 'Organize TypeScript Collection',
      description: 'Create a new collection for TypeScript resources and organize existing bookmarks',
      priority: 'medium',
      category: 'organize',
      estimatedTime: 20,
      completed: false,
      source: {
        type: 'ai-suggestion',
        id: 'ai-1',
        title: 'AI Suggestion'
      },
      tags: ['typescript', 'organization'],
      aiConfidence: 87
    },
    {
      id: '3',
      title: 'Create Learning Path for State Management',
      description: 'Build a comprehensive learning path covering Redux, Zustand, and Context API',
      priority: 'medium',
      category: 'create',
      estimatedTime: 30,
      completed: false,
      tags: ['state-management', 'redux', 'zustand'],
      aiConfidence: 92
    },
    {
      id: '4',
      title: 'Review Weekly Bookmarks',
      description: 'Go through all bookmarks from this week and add tags',
      priority: 'low',
      category: 'review',
      estimatedTime: 15,
      completed: false,
      tags: ['review', 'organization'],
      aiConfidence: 78
    },
    {
      id: '5',
      title: 'Complete CSS Grid Course',
      description: 'Finish the remaining 2 modules of the CSS Grid course',
      priority: 'high',
      category: 'learning',
      estimatedTime: 60,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
      completed: false,
      source: {
        type: 'learning-path',
        id: 'path-1',
        title: 'CSS Grid Mastery'
      },
      tags: ['css', 'grid', 'course'],
      aiConfidence: 89
    }
  ];

  const displayTasks = tasks.length > 0 ? tasks : defaultTasks;
  const filteredTasks = displayTasks
    .filter(task => filter === 'all' || task.priority === filter)
    .slice(0, maxTasks);

  const getPriorityColor = (priority: ActionableTask['priority']) => {
    const colors = {
      low: 'bg-sage-default/20 text-sage-default border-sage-default/30',
      medium: 'bg-primary/20 text-primary border-primary/30',
      high: 'bg-actionable/20 text-actionable border-actionable/30',
      urgent: 'bg-red-500/20 text-red-500 border-red-500/30'
    };
    return colors[priority];
  };

  const getPriorityIcon = (priority: ActionableTask['priority']) => {
    const icons = {
      low: '🌱',
      medium: '📋',
      high: '🔥',
      urgent: '⚡'
    };
    return icons[priority];
  };

  const getCategoryIcon = (category: ActionableTask['category']) => {
    const icons = {
      learning: '📚',
      bookmark: '🔖',
      review: '👀',
      create: '✨',
      organize: '🗂️'
    };
    return icons[category];
  };

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  const formatDueDate = (date: Date) => {
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Overdue';
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays <= 7) return `In ${diffDays} days`;
    return date.toLocaleDateString();
  };

  const handleTaskComplete = (taskId: string) => {
    onTaskComplete?.(taskId);
  };

  const handleTaskClick = (task: ActionableTask) => {
    onTaskClick?.(task);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Smart Actionables</h2>
          <p className="text-sm text-muted-foreground">AI-generated tasks from your content</p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFilter('all')}
            className={filter === 'all' ? 'bg-actionable/10 text-actionable border-actionable/30' : ''}
          >
            All
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFilter('high')}
            className={filter === 'high' ? 'bg-actionable/10 text-actionable border-actionable/30' : ''}
          >
            High
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFilter('medium')}
            className={filter === 'medium' ? 'bg-primary/10 text-primary border-primary/30' : ''}
          >
            Medium
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFilter('low')}
            className={filter === 'low' ? 'bg-sage-default/10 text-sage-default border-sage-default/30' : ''}
          >
            Low
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {filteredTasks.map((task) => (
          <Card
            key={task.id}
            variant="glassmorphism"
            interactive
            className={`transition-all duration-300 hover:scale-105 ${
              task.completed ? 'opacity-60' : ''
            }`}
            onClick={() => handleTaskClick(task)}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start space-x-3 flex-1">
                  {/* Priority Icon */}
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-actionable/10 to-actionable/20 flex items-center justify-center">
                    <span className="text-lg">{getPriorityIcon(task.priority)}</span>
                  </div>
                  
                  {/* Task Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className={`font-semibold text-sm ${task.completed ? 'line-through' : ''}`}>
                        {task.title}
                      </h3>
                      <Badge variant="outline" className={getPriorityColor(task.priority)}>
                        {task.priority}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {getCategoryIcon(task.category)} {task.category}
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-2">
                      {task.description}
                    </p>
                    
                    {/* Source Information */}
                    {task.source && (
                      <div className="flex items-center space-x-2 text-xs text-muted-foreground mb-2">
                        <span>From:</span>
                        <span className="bg-muted px-2 py-1 rounded">
                          {task.source.title}
                        </span>
                        <span className="text-actionable">
                          {task.aiConfidence}% confidence
                        </span>
                      </div>
                    )}
                    
                    {/* Tags */}
                    {task.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {task.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {task.tags.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{task.tags.length - 3}
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Action Buttons */}
                <div className="flex items-center space-x-2 ml-4">
                  <Button
                    variant={task.completed ? "outline" : "actionable"}
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTaskComplete(task.id);
                    }}
                    className="relative overflow-hidden group"
                  >
                    {task.completed ? (
                      <>
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Completed
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Complete
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-500" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
              
              {/* Task Metadata */}
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex items-center space-x-4">
                  <span>⏱️ {formatTime(task.estimatedTime)}</span>
                  {task.dueDate && (
                    <span className={`${task.dueDate < new Date() ? 'text-red-500' : ''}`}>
                      📅 {formatDueDate(task.dueDate)}
                    </span>
                  )}
                </div>
                
                <div className="flex items-center space-x-2">
                  <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-actionable to-primary transition-all duration-300"
                      style={{ width: `${task.aiConfidence}%` }}
                    />
                  </div>
                  <span>{task.aiConfidence}%</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Generate More Button */}
      <div className="text-center">
        <Button
          variant="outline"
          onClick={onGenerateMore}
          className="glassmorphism-light hover:glassmorphism"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Generate More Actionables
        </Button>
      </div>
    </div>
  );
};

export default SmartActionables;
