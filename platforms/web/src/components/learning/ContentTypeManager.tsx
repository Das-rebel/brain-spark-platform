/* Brain Spark Knowledge Management Platform - Content Type Manager */
/* Component for managing and filtering different types of learning content */

import React from 'react';
import { Button } from '../../../../../shared/components/ui/Button/Button';
import { Badge } from '../../../../../shared/components/ui/Badge/Badge';
import { Card, CardContent } from '../../../../../shared/components/ui/Card/Card';

export interface ContentType {
  key: 'article' | 'video' | 'course' | 'project' | 'exercise' | 'quiz';
  label: string;
  description: string;
  icon: string;
  color: string;
  estimatedDuration: string;
}

export interface ContentTypeManagerProps {
  selectedTypes: string[];
  onSelectionChange: (types: string[]) => void;
  allowMultiple?: boolean;
  showDescriptions?: boolean;
  showAsFilter?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'button' | 'card' | 'checkbox';
}

const contentTypes: ContentType[] = [
  {
    key: 'article',
    label: 'Articles',
    description: 'In-depth written content and documentation',
    icon: '📄',
    color: 'bg-blue-500',
    estimatedDuration: '5-15 min'
  },
  {
    key: 'video',
    label: 'Videos',
    description: 'Video tutorials and recorded lectures',
    icon: '🎥',
    color: 'bg-red-500',
    estimatedDuration: '10-60 min'
  },
  {
    key: 'course',
    label: 'Courses',
    description: 'Structured multi-lesson learning programs',
    icon: '🎓',
    color: 'bg-purple-500',
    estimatedDuration: '2-8 hours'
  },
  {
    key: 'project',
    label: 'Projects',
    description: 'Hands-on practical implementation work',
    icon: '🔧',
    color: 'bg-green-500',
    estimatedDuration: '1-4 hours'
  },
  {
    key: 'exercise',
    label: 'Exercises',
    description: 'Interactive practice and skill-building activities',
    icon: '💪',
    color: 'bg-orange-500',
    estimatedDuration: '15-30 min'
  },
  {
    key: 'quiz',
    label: 'Quizzes',
    description: 'Knowledge assessment and testing',
    icon: '❓',
    color: 'bg-yellow-500',
    estimatedDuration: '5-10 min'
  }
];

export const ContentTypeManager: React.FC<ContentTypeManagerProps> = ({
  selectedTypes,
  onSelectionChange,
  allowMultiple = true,
  showDescriptions = false,
  showAsFilter = false,
  size = 'md',
  variant = 'button'
}) => {
  const handleSelection = (contentType: string) => {
    if (allowMultiple) {
      const newSelection = selectedTypes.includes(contentType)
        ? selectedTypes.filter(t => t !== contentType)
        : [...selectedTypes, contentType];
      onSelectionChange(newSelection);
    } else {
      onSelectionChange(selectedTypes.includes(contentType) ? [] : [contentType]);
    }
  };

  if (variant === 'checkbox') {
    return (
      <Card variant="glassmorphism">
        <CardContent className="p-4">
          <h4 className="text-sm font-medium text-foreground mb-3">
            {showAsFilter ? 'Filter by Content Type' : 'Select Content Types'}
          </h4>
          <div className="space-y-2">
            {contentTypes.map((type) => {
              const isSelected = selectedTypes.includes(type.key);
              return (
                <label
                  key={type.key}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent/50 cursor-pointer transition-all duration-200"
                >
                  <input
                    type={allowMultiple ? 'checkbox' : 'radio'}
                    name="contentType"
                    checked={isSelected}
                    onChange={() => handleSelection(type.key)}
                    className="w-4 h-4 text-actionable bg-background border-muted-foreground rounded focus:ring-actionable focus:ring-2"
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{type.icon}</span>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-foreground">{type.label}</div>
                      {showDescriptions && (
                        <div className="text-xs text-muted-foreground">{type.description}</div>
                      )}
                    </div>
                    <Badge variant="outline" size="sm" className="text-xs">
                      {type.estimatedDuration}
                    </Badge>
                  </div>
                </label>
              );
            })}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (variant === 'card') {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-foreground">
          {showAsFilter ? 'Filter by Content Type' : 'Select Content Types'}
        </h3>
        <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          {contentTypes.map((type) => {
            const isSelected = selectedTypes.includes(type.key);
            return (
              <Card
                key={type.key}
                className={`cursor-pointer transition-all duration-300 ${
                  isSelected
                    ? 'border-actionable bg-actionable/5 shadow-md'
                    : 'border-muted hover:border-muted-foreground/30 hover:bg-accent/50'
                }`}
                onClick={() => handleSelection(type.key)}
              >
                <CardContent className="p-3 text-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-lg mx-auto mb-2 ${type.color}`}>
                    {type.icon}
                  </div>
                  <div className="text-sm font-medium text-foreground">{type.label}</div>
                  {showDescriptions && (
                    <div className="text-xs text-muted-foreground mt-1">{type.estimatedDuration}</div>
                  )}
                  {isSelected && (
                    <Badge variant="actionable" size="sm" className="mt-2 animate-brain-spark-glow">
                      Selected
                    </Badge>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // Default button variant
  const buttonSizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-sm'
  };

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-foreground">
        {showAsFilter ? 'Content Types' : 'Select Content Types'}
        {allowMultiple && (
          <span className="text-muted-foreground ml-1">(select multiple)</span>
        )}
      </label>
      
      <div className="flex flex-wrap gap-2">
        {contentTypes.map((type) => {
          const isSelected = selectedTypes.includes(type.key);
          return (
            <Button
              key={type.key}
              variant={isSelected ? 'default' : 'outline'}
              size={size}
              className={`${buttonSizeClasses[size]} transition-all duration-200 ${
                isSelected
                  ? 'bg-actionable hover:bg-actionable/90 text-white border-actionable'
                  : 'hover:bg-accent'
              }`}
              onClick={() => handleSelection(type.key)}
            >
              <span className="mr-1.5">{type.icon}</span>
              {type.label}
              {size !== 'sm' && (
                <Badge 
                  variant="outline" 
                  size="sm" 
                  className="ml-2 text-xs border-current/30"
                >
                  {type.estimatedDuration}
                </Badge>
              )}
            </Button>
          );
        })}
      </div>

      {showDescriptions && selectedTypes.length > 0 && (
        <div className="space-y-2 text-sm text-muted-foreground">
          <h4 className="font-medium text-foreground">Selected Types:</h4>
          {selectedTypes.map(typeKey => {
            const type = contentTypes.find(t => t.key === typeKey);
            return type ? (
              <div key={typeKey} className="flex items-start gap-2">
                <span>{type.icon}</span>
                <div>
                  <strong>{type.label}:</strong> {type.description}
                </div>
              </div>
            ) : null;
          })}
        </div>
      )}

      {allowMultiple && selectedTypes.length > 0 && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{selectedTypes.length} content type{selectedTypes.length !== 1 ? 's' : ''} selected</span>
          {selectedTypes.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onSelectionChange([])}
              className="text-xs h-auto p-1 hover:text-destructive"
            >
              Clear All
            </Button>
          )}
        </div>
      )}

      {/* Content Type Stats */}
      {showAsFilter && selectedTypes.length === 0 && (
        <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
          <div className="text-center">
            <div className="font-medium">📄</div>
            <div>Articles</div>
          </div>
          <div className="text-center">
            <div className="font-medium">🎥</div>
            <div>Videos</div>
          </div>
          <div className="text-center">
            <div className="font-medium">🔧</div>
            <div>Projects</div>
          </div>
        </div>
      )}
    </div>
  );
};