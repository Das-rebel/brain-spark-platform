/* Brain Spark Knowledge Management Platform - Learning Path Component */
/* Implementation based on TreeQuest Agent 4 recommendations and reference design */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../../shared/components/ui/Card/Card';
import { Button } from '../../../../../shared/components/ui/Button/Button';
import { Badge } from '../../../../../shared/components/ui/Badge/Badge';
import { ProgressTracker } from './ProgressTracker';

export interface LearningPathItem {
  id: string;
  title: string;
  type: 'article' | 'video' | 'course' | 'project';
  duration: string;
  completed: boolean;
  current: boolean;
  description: string;
}

export interface LearningPathProps {
  id: string;
  title: string;
  description: string;
  progress: number;
  totalItems: number;
  completedItems: number;
  estimatedTime: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  icon: string;
  color: string;
  items: LearningPathItem[];
  onItemClick?: (itemId: string) => void;
  onContinue?: () => void;
  onBack?: () => void;
}

const difficultyColors = {
  'Beginner': 'bg-green-500',
  'Intermediate': 'bg-yellow-500', 
  'Advanced': 'bg-red-500'
};

const typeIcons = {
  article: '📄',
  video: '🎥',
  course: '🎓',
  project: '🔧'
};

export const LearningPath: React.FC<LearningPathProps> = ({
  id,
  title,
  description,
  progress,
  totalItems,
  completedItems,
  estimatedTime,
  difficulty,
  icon,
  color,
  items,
  onItemClick,
  onContinue,
  onBack
}) => {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const toggleItemExpand = (itemId: string) => {
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Header */}
        <Card variant="glassmorphism" className="brain-spark-hover">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className={`w-16 h-16 rounded-xl flex items-center justify-center text-white text-2xl ${color} shadow-lg animate-brain-spark-float`}>
                  {icon}
                </div>
                <div className="space-y-2">
                  <h1 className="text-2xl font-bold text-foreground">{title}</h1>
                  <p className="text-muted-foreground">{description}</p>
                  <div className="flex items-center gap-3">
                    <Badge 
                      variant={difficulty === 'Beginner' ? 'success' : difficulty === 'Intermediate' ? 'warning' : 'destructive'}
                      size="sm"
                    >
                      {difficulty}
                    </Badge>
                    <Badge variant="outline" size="sm">
                      ⏱️ {estimatedTime}
                    </Badge>
                    <Badge variant="outline" size="sm">
                      {completedItems}/{totalItems} completed
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                {onBack && (
                  <Button variant="outline" onClick={onBack}>
                    ← Back to Paths
                  </Button>
                )}
                {onContinue && (
                  <Button className="bg-actionable hover:bg-actionable/90" onClick={onContinue}>
                    Continue Learning
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ProgressTracker 
              progress={progress}
              totalItems={totalItems}
              completedItems={completedItems}
              showMilestones={true}
            />
          </CardContent>
        </Card>

        {/* Learning Path Items */}
        <Card variant="glassmorphism">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              📚 Learning Journey
              <Badge variant="outline" size="sm">
                {items.length} items
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {items.map((item, index) => (
                <Card
                  key={item.id}
                  className={`transition-all duration-300 cursor-pointer brain-spark-hover ${
                    item.completed 
                      ? 'bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800' 
                      : item.current 
                        ? 'bg-actionable/5 border-actionable/30 shadow-md' 
                        : 'hover:bg-accent/50'
                  }`}
                  onClick={() => onItemClick?.(item.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      {/* Status Indicator */}
                      <div className="flex-shrink-0 pt-1">
                        {item.completed ? (
                          <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white animate-scale-in">
                            ✓
                          </div>
                        ) : item.current ? (
                          <div className="w-8 h-8 bg-actionable rounded-full flex items-center justify-center text-white animate-brain-spark-glow">
                            {index + 1}
                          </div>
                        ) : (
                          <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center text-muted-foreground">
                            {index + 1}
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <h3 className={`font-medium ${item.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                            {item.title}
                          </h3>
                          <Badge variant="outline" size="sm" className="flex items-center gap-1">
                            <span>{typeIcons[item.type]}</span>
                            {item.type}
                          </Badge>
                          <Badge variant="outline" size="sm">
                            {item.duration}
                          </Badge>
                        </div>

                        {expandedItems.has(item.id) && (
                          <div className="text-sm text-muted-foreground animate-fade-in">
                            <p>{item.description}</p>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleItemExpand(item.id);
                          }}
                        >
                          {expandedItems.has(item.id) ? '▲' : '▼'}
                        </Button>
                        {item.current && !item.completed && (
                          <Badge variant="actionable" size="sm" className="animate-brain-spark-glow">
                            Current
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Learning Stats */}
        <div className="grid md:grid-cols-3 gap-4">
          <Card variant="glassmorphism" className="brain-spark-hover">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">{completedItems}</div>
              <p className="text-sm text-muted-foreground">Completed Items</p>
            </CardContent>
          </Card>
          
          <Card variant="glassmorphism" className="brain-spark-hover">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-actionable">{progress}%</div>
              <p className="text-sm text-muted-foreground">Progress</p>
            </CardContent>
          </Card>
          
          <Card variant="glassmorphism" className="brain-spark-hover">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-foreground">{totalItems - completedItems}</div>
              <p className="text-sm text-muted-foreground">Remaining</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};