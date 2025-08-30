import React from 'react';
import { Card } from '@/components/ui/Card/Card';
import { Button } from '@/components/ui/Button/Button';
import { Badge } from '@/components/ui/Badge/Badge';
import { useSmartActionables } from '@/hooks/useSmartActionables';
import { SmartActionable } from '@/types/database';

export interface SmartActionablesProps {
  className?: string;
}

const ActionableCard: React.FC<{
  actionable: SmartActionable;
  onComplete: () => void;
  onDismiss: () => void;
}> = ({ actionable, onComplete, onDismiss }) => {
  const getActionIcon = (type: string) => {
    switch (type) {
      case 'create_learning_path': return '🛤️';
      case 'organize_collection': return '📁';
      case 'review_content': return '👀';
      case 'explore_topic': return '🔍';
      case 'connect_ideas': return '🔗';
      case 'optimize_workflow': return '⚡';
      default: return '💡';
    }
  };

  const getPriorityColor = (score: number) => {
    if (score >= 0.8) return 'destructive';
    if (score >= 0.6) return 'default';
    return 'secondary';
  };

  return (
    <Card className="p-4 border border-green-200/30 bg-gradient-to-br from-green-50/80 to-emerald-100/60 hover:shadow-md transition-all duration-300">
      <div className="flex items-start justify-between gap-3">
        <div className="flex gap-3 flex-1">
          <div className="text-2xl">{getActionIcon(actionable.action_type)}</div>
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-navy-dark">{actionable.title}</h4>
              <Badge variant={getPriorityColor(actionable.priority_score)} className="text-xs">
                {Math.round(actionable.priority_score * 100)}% match
              </Badge>
            </div>
            <p className="text-sm text-gray-600">{actionable.description}</p>
            {actionable.ai_reasoning && (
              <p className="text-xs text-gray-500">
                AI Insight: {actionable.ai_reasoning.trigger || 'Pattern detected'}
              </p>
            )}
          </div>
        </div>
        
        <div className="flex flex-col gap-2">
          <Button 
            onClick={onComplete}
            size="sm"
            className="bg-green-500 hover:bg-green-600 text-white"
          >
            Do it
          </Button>
          <Button 
            onClick={onDismiss}
            size="sm"
            variant="ghost"
            className="text-gray-500"
          >
            Later
          </Button>
        </div>
      </div>
    </Card>
  );
};

export const SmartActionables: React.FC<SmartActionablesProps> = ({ className }) => {
  const { 
    actionables, 
    completeAction, 
    dismissAction, 
    generateMore,
    isLoading 
  } = useSmartActionables();

  if (isLoading) {
    return (
      <div className={`space-y-4 ${className}`}>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">⚡ Smart Actions</h3>
          <div className="w-20 h-6 bg-gray-200 animate-pulse rounded"></div>
        </div>
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="p-4 animate-pulse">
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-gray-200 rounded"></div>
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-full"></div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <span>⚡</span> Smart Actions
        </h3>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            {actionables.length} suggestions
          </Badge>
          <Button 
            onClick={generateMore}
            size="sm"
            variant="ghost"
            className="text-green-600 hover:text-green-700"
          >
            Refresh
          </Button>
        </div>
      </div>
      
      <p className="text-sm text-gray-600">
        AI-generated task suggestions based on your bookmarks and learning patterns.
      </p>
      
      <div className="space-y-3">
        {actionables.length === 0 ? (
          <Card className="p-6 text-center border-dashed border-2 border-gray-200">
            <div className="space-y-2">
              <div className="text-2xl">🎯</div>
              <p className="text-gray-600">No smart actions available right now.</p>
              <p className="text-sm text-gray-500">
                Keep using Brain Spark and we'll suggest helpful actions based on your patterns.
              </p>
              <Button 
                onClick={generateMore}
                variant="outline"
                size="sm"
                className="mt-2"
              >
                Check for suggestions
              </Button>
            </div>
          </Card>
        ) : (
          actionables.map(actionable => (
            <ActionableCard
              key={actionable.id}
              actionable={actionable}
              onComplete={() => completeAction(actionable.id)}
              onDismiss={() => dismissAction(actionable.id)}
            />
          ))
        )}
      </div>
    </div>
  );
};
