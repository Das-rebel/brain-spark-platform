/* Brain Spark Knowledge Management Platform - Difficulty Level Selector */
/* Component for selecting learning difficulty levels with Brain Spark styling */

import React from 'react';
import { Button } from '../../../../../shared/components/ui/Button/Button';
import { Badge } from '../../../../../shared/components/ui/Badge/Badge';

export interface DifficultyLevel {
  key: 'Beginner' | 'Intermediate' | 'Advanced';
  label: string;
  description: string;
  icon: string;
  color: string;
  estimatedTime: string;
}

export interface DifficultyLevelSelectorProps {
  selectedDifficulties: string[];
  onSelectionChange: (difficulties: string[]) => void;
  allowMultiple?: boolean;
  showDescriptions?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'button' | 'card' | 'compact';
}

const difficultyLevels: DifficultyLevel[] = [
  {
    key: 'Beginner',
    label: 'Beginner',
    description: 'Perfect for those new to the subject. No prior experience required.',
    icon: '🌱',
    color: 'bg-green-500',
    estimatedTime: '2-4 weeks'
  },
  {
    key: 'Intermediate',
    label: 'Intermediate',
    description: 'For learners with basic knowledge. Some experience recommended.',
    icon: '🌿',
    color: 'bg-yellow-500',
    estimatedTime: '4-8 weeks'
  },
  {
    key: 'Advanced',
    label: 'Advanced',
    description: 'Challenging content for experienced learners. Strong foundation needed.',
    icon: '🌳',
    color: 'bg-red-500',
    estimatedTime: '8-12 weeks'
  }
];

export const DifficultyLevelSelector: React.FC<DifficultyLevelSelectorProps> = ({
  selectedDifficulties,
  onSelectionChange,
  allowMultiple = false,
  showDescriptions = false,
  size = 'md',
  variant = 'button'
}) => {
  const handleSelection = (difficulty: string) => {
    if (allowMultiple) {
      const newSelection = selectedDifficulties.includes(difficulty)
        ? selectedDifficulties.filter(d => d !== difficulty)
        : [...selectedDifficulties, difficulty];
      onSelectionChange(newSelection);
    } else {
      onSelectionChange(selectedDifficulties.includes(difficulty) ? [] : [difficulty]);
    }
  };

  if (variant === 'compact') {
    return (
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Difficulty Level</label>
        <div className="flex flex-wrap gap-2">
          {difficultyLevels.map((level) => {
            const isSelected = selectedDifficulties.includes(level.key);
            return (
              <Badge
                key={level.key}
                variant={isSelected ? 'default' : 'outline'}
                className={`cursor-pointer transition-all duration-200 ${
                  isSelected 
                    ? level.key === 'Beginner' 
                      ? 'bg-green-500 text-white hover:bg-green-600' 
                      : level.key === 'Intermediate'
                        ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                        : 'bg-red-500 text-white hover:bg-red-600'
                    : 'hover:bg-accent'
                }`}
                onClick={() => handleSelection(level.key)}
              >
                <span className="mr-1">{level.icon}</span>
                {level.label}
              </Badge>
            );
          })}
        </div>
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-foreground">Choose Difficulty Level</h3>
        <div className="grid gap-4 md:grid-cols-3">
          {difficultyLevels.map((level) => {
            const isSelected = selectedDifficulties.includes(level.key);
            return (
              <div
                key={level.key}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-300 ${
                  isSelected
                    ? 'border-actionable bg-actionable/5 shadow-md'
                    : 'border-muted hover:border-muted-foreground/30 hover:bg-accent/50'
                }`}
                onClick={() => handleSelection(level.key)}
              >
                <div className="text-center space-y-3">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white text-xl mx-auto ${level.color}`}>
                    {level.icon}
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-foreground">{level.label}</h4>
                    {showDescriptions && (
                      <p className="text-sm text-muted-foreground mt-1">{level.description}</p>
                    )}
                    <div className="text-xs text-muted-foreground mt-2">
                      ⏱️ {level.estimatedTime}
                    </div>
                  </div>

                  {isSelected && (
                    <Badge variant="actionable" size="sm" className="animate-brain-spark-glow">
                      Selected
                    </Badge>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Default button variant
  const buttonSizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base'
  };

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-foreground">
        Difficulty Level
        {allowMultiple && (
          <span className="text-muted-foreground ml-1">(select multiple)</span>
        )}
      </label>
      
      <div className="flex flex-wrap gap-2">
        {difficultyLevels.map((level) => {
          const isSelected = selectedDifficulties.includes(level.key);
          return (
            <Button
              key={level.key}
              variant={isSelected ? 'default' : 'outline'}
              size={size}
              className={`${buttonSizeClasses[size]} transition-all duration-200 ${
                isSelected
                  ? level.key === 'Beginner'
                    ? 'bg-green-500 hover:bg-green-600 text-white border-green-500'
                    : level.key === 'Intermediate'
                      ? 'bg-yellow-500 hover:bg-yellow-600 text-white border-yellow-500'
                      : 'bg-red-500 hover:bg-red-600 text-white border-red-500'
                  : 'hover:bg-accent'
              }`}
              onClick={() => handleSelection(level.key)}
            >
              <span className="mr-2">{level.icon}</span>
              {level.label}
              {showDescriptions && size !== 'sm' && (
                <div className="ml-2 text-xs opacity-75">
                  ({level.estimatedTime})
                </div>
              )}
            </Button>
          );
        })}
      </div>

      {showDescriptions && (
        <div className="space-y-2 text-sm text-muted-foreground">
          {selectedDifficulties.map(difficulty => {
            const level = difficultyLevels.find(l => l.key === difficulty);
            return level ? (
              <div key={difficulty} className="flex items-start gap-2">
                <span>{level.icon}</span>
                <div>
                  <strong>{level.label}:</strong> {level.description}
                </div>
              </div>
            ) : null;
          })}
        </div>
      )}

      {allowMultiple && selectedDifficulties.length > 1 && (
        <div className="text-xs text-muted-foreground">
          {selectedDifficulties.length} difficulties selected
        </div>
      )}
    </div>
  );
};