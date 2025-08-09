/* Brain Spark Knowledge Management Platform - Active Learning Paths */
/* Implementation based on Figma design specifications */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Badge } from '../ui/Badge/Badge';
import { Progress } from '../ui/progress';

interface LearningPath {
  id: string;
  title: string;
  description: string;
  progress: number;
  totalModules: number;
  completedModules: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedTime: string;
  icon: string;
  color: string;
}

interface ActiveLearningPathsProps {
  learningPaths: LearningPath[];
}

export const ActiveLearningPaths: React.FC<ActiveLearningPathsProps> = ({ learningPaths }) => {
  if (learningPaths.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-4xl mb-4">📚</div>
        <h3 className="text-lg font-semibold text-foreground mb-2">No Active Learning Paths</h3>
        <p className="text-muted-foreground mb-4">Start a new learning journey to see your progress here.</p>
        <Button variant="actionable">Create Learning Path</Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {learningPaths.map((path) => (
        <Card key={path.id} className="glassmorphism-light hover:glassmorphism transition-all duration-300">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl ${path.color}`}>
                  {path.icon}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">{path.title}</h3>
                  <p className="text-sm text-muted-foreground">{path.description}</p>
                  <div className="flex items-center space-x-2 mt-2">
                    <Badge variant="outline" size="sm">{path.difficulty}</Badge>
                    <Badge variant="outline" size="sm">⏱️ {path.estimatedTime}</Badge>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <div className="text-sm font-medium text-foreground">
                    {path.completedModules}/{path.totalModules} modules
                  </div>
                  <div className="text-xs text-muted-foreground">{path.progress}% complete</div>
                </div>
                <Button variant="actionable" size="sm">Continue</Button>
              </div>
            </div>
            <div className="mt-4">
              <Progress value={path.progress} className="h-2" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
