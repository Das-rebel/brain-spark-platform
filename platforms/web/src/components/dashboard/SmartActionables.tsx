/* Brain Spark Knowledge Management Platform - Smart Actionables */
/* Implementation based on Figma design specifications */

import * as React from 'react';
import { Card, CardContent } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Badge } from '../ui/Badge/Badge';

interface Actionable {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  category: string;
  estimatedTime: string;
  isCompleted: boolean;
  aiGenerated: boolean;
}

interface SmartActionablesProps {
  actionables: Actionable[];
}

const priorityColors = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-red-100 text-red-800'
};

const priorityIcons = {
  low: '🟢',
  medium: '🟡',
  high: '🔴'
};

export const SmartActionables: React.FC<SmartActionablesProps> = ({ actionables }) => {
  if (actionables.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-4xl mb-4">🤖</div>
        <h3 className="text-lg font-semibold text-foreground mb-2">No Smart Actionables</h3>
        <p className="text-muted-foreground">AI will suggest tasks based on your learning patterns.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {actionables.map((actionable) => (
        <Card key={actionable.id} className="glassmorphism-light hover:glassmorphism transition-all duration-300">
          <CardContent className="p-3">
            <div className="flex items-start space-x-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${priorityColors[actionable.priority]}`}>
                {priorityIcons[actionable.priority]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <h4 className="font-medium text-foreground text-sm truncate" title={actionable.title}>
                    {actionable.title}
                  </h4>
                  {actionable.aiGenerated && (
                    <Badge variant="outline" size="sm" className="text-xs">
                      AI
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                  {actionable.description}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" size="sm" className="text-xs">
                      {actionable.category}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      ⏱️ {actionable.estimatedTime}
                    </span>
                  </div>
                  <Button variant="actionable" size="sm" className="text-xs">
                    Start
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
