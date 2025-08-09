/* Brain Spark Knowledge Management Platform - Learning Paths List Component */
/* Implementation for managing and displaying multiple learning paths */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../../shared/components/ui/Card/Card';
import { Button } from '../../../../../shared/components/ui/Button/Button';
import { Badge } from '../../../../../shared/components/ui/Badge/Badge';
import { ProgressTracker } from './ProgressTracker';
import { DifficultyLevelSelector } from './DifficultyLevelSelector';
import { ContentTypeManager } from './ContentTypeManager';

export interface LearningPathSummary {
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
  tags: string[];
  lastAccessed?: string;
  isActive: boolean;
}

export interface LearningPathsListProps {
  paths: LearningPathSummary[];
  onPathSelect?: (pathId: string) => void;
  onPathStart?: (pathId: string) => void;
  onPathContinue?: (pathId: string) => void;
  onCreateNew?: () => void;
}

export const LearningPathsList: React.FC<LearningPathsListProps> = ({
  paths,
  onPathSelect,
  onPathStart,
  onPathContinue,
  onCreateNew
}) => {
  const [selectedDifficulty, setSelectedDifficulty] = useState<string[]>([]);
  const [selectedContentTypes, setSelectedContentTypes] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'progress' | 'recent' | 'difficulty' | 'title'>('recent');

  const filteredAndSortedPaths = React.useMemo(() => {
    let filtered = paths;

    // Filter by difficulty
    if (selectedDifficulty.length > 0) {
      filtered = filtered.filter(path => selectedDifficulty.includes(path.difficulty));
    }

    // Sort paths
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'progress':
          return b.progress - a.progress;
        case 'recent':
          if (!a.lastAccessed && !b.lastAccessed) return 0;
          if (!a.lastAccessed) return 1;
          if (!b.lastAccessed) return -1;
          return new Date(b.lastAccessed).getTime() - new Date(a.lastAccessed).getTime();
        case 'difficulty':
          const difficultyOrder = { 'Beginner': 1, 'Intermediate': 2, 'Advanced': 3 };
          return difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty];
        case 'title':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    return filtered;
  }, [paths, selectedDifficulty, selectedContentTypes, sortBy]);

  const activePaths = paths.filter(path => path.isActive);
  const completedPaths = paths.filter(path => path.progress === 100);

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <Card variant="glassmorphism" className="brain-spark-hover">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                🎯 Learning Paths
                <Badge variant="outline" size="sm">
                  {paths.length} total
                </Badge>
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Track your learning journey across multiple subjects
              </p>
            </div>
            {onCreateNew && (
              <Button className="bg-actionable hover:bg-actionable/90" onClick={onCreateNew}>
                + Create New Path
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-4 text-center">
              <div className="text-2xl font-bold text-actionable">{activePaths.length}</div>
              <p className="text-sm text-muted-foreground">Active Paths</p>
            </Card>
            <Card className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{completedPaths.length}</div>
              <p className="text-sm text-muted-foreground">Completed</p>
            </Card>
            <Card className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">
                {Math.round(paths.reduce((acc, path) => acc + path.progress, 0) / paths.length) || 0}%
              </div>
              <p className="text-sm text-muted-foreground">Average Progress</p>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Filters and Controls */}
      <Card variant="glassmorphism">
        <CardHeader>
          <CardTitle className="text-lg">Filter & Sort</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-48">
              <DifficultyLevelSelector
                selectedDifficulties={selectedDifficulty}
                onSelectionChange={setSelectedDifficulty}
                allowMultiple={true}
              />
            </div>
            <div className="flex-1 min-w-48">
              <ContentTypeManager
                selectedTypes={selectedContentTypes}
                onSelectionChange={setSelectedContentTypes}
                showAsFilter={true}
              />
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Sort by:</span>
            <div className="flex gap-1">
              {[
                { key: 'recent', label: 'Recent' },
                { key: 'progress', label: 'Progress' },
                { key: 'difficulty', label: 'Difficulty' },
                { key: 'title', label: 'Title' }
              ].map(({ key, label }) => (
                <Button
                  key={key}
                  variant={sortBy === key ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setSortBy(key as any)}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Learning Paths Grid */}
      <div className="grid gap-6">
        {filteredAndSortedPaths.map((path) => (
          <Card
            key={path.id}
            variant="glassmorphism"
            className="brain-spark-hover cursor-pointer transition-all duration-300 hover:shadow-lg"
            onClick={() => onPathSelect?.(path.id)}
          >
            <CardContent className="p-6">
              <div className="flex items-start gap-6">
                {/* Path Icon */}
                <div className={`w-16 h-16 rounded-xl flex items-center justify-center text-white text-2xl ${path.color} shadow-lg animate-brain-spark-float flex-shrink-0`}>
                  {path.icon}
                </div>

                {/* Path Details */}
                <div className="flex-1 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <h3 className="text-lg font-semibold text-foreground">{path.title}</h3>
                      <p className="text-muted-foreground text-sm">{path.description}</p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={path.difficulty === 'Beginner' ? 'success' : path.difficulty === 'Intermediate' ? 'warning' : 'destructive'}
                        size="sm"
                      >
                        {path.difficulty}
                      </Badge>
                      {path.isActive && (
                        <Badge variant="actionable" size="sm" className="animate-brain-spark-glow">
                          Active
                        </Badge>
                      )}
                      {path.progress === 100 && (
                        <Badge variant="success" size="sm">
                          ✓ Complete
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Progress */}
                  <ProgressTracker
                    progress={path.progress}
                    totalItems={path.totalItems}
                    completedItems={path.completedItems}
                    size="sm"
                    showMilestones={false}
                  />

                  {/* Tags and Meta */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {path.tags.slice(0, 3).map((tag, index) => (
                        <Badge key={index} variant="outline" size="sm">
                          {tag}
                        </Badge>
                      ))}
                      {path.tags.length > 3 && (
                        <Badge variant="outline" size="sm">
                          +{path.tags.length - 3} more
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>⏱️ {path.estimatedTime}</span>
                      {path.lastAccessed && (
                        <span>• Last accessed {new Date(path.lastAccessed).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 pt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPathSelect?.(path.id);
                      }}
                    >
                      View Details
                    </Button>
                    
                    {path.progress > 0 ? (
                      <Button
                        size="sm"
                        className="bg-actionable hover:bg-actionable/90"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPathContinue?.(path.id);
                        }}
                      >
                        Continue Learning
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="default"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPathStart?.(path.id);
                        }}
                      >
                        Start Path
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredAndSortedPaths.length === 0 && (
        <Card variant="glassmorphism">
          <CardContent className="p-12 text-center">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No learning paths found</h3>
            <p className="text-muted-foreground mb-4">
              {selectedDifficulty.length > 0 || selectedContentTypes.length > 0
                ? 'Try adjusting your filters or create a new learning path.'
                : 'Create your first learning path to get started on your learning journey.'}
            </p>
            {onCreateNew && (
              <Button className="bg-actionable hover:bg-actionable/90" onClick={onCreateNew}>
                Create New Learning Path
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};