import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Badge } from '../ui/Badge/Badge';
import { Input } from '../ui/Input/Input';
import { Textarea } from '../ui/Textarea';
import { useAIFeatures } from './AIFeaturesProvider';
import { cn } from '../../lib/utils';

export interface SmartAction {
  id: string;
  title: string;
  description: string;
  category: 'learning' | 'organization' | 'productivity' | 'research' | 'health' | 'social';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  confidence: number; // 0-100
  estimatedImpact: number; // 0-100
  estimatedTime: string;
  relatedItems: string[]; // IDs of related bookmarks, tasks, etc.
  suggestedBy: string; // AI model that suggested this
  prerequisites: string[];
  tags: string[];
  createdAt: Date;
  expiresAt?: Date;
}

interface SmartActionsEngineProps {
  className?: string;
  contextItems?: any[]; // bookmarks, tasks, etc.
  onActionExecute?: (action: SmartAction) => void;
  onActionDismiss?: (action: SmartAction) => void;
}

const categoryConfig = {
  learning: {
    color: 'from-blue-500 to-cyan-500',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    icon: '🎓'
  },
  organization: {
    color: 'from-purple-500 to-indigo-500',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
    icon: '📋'
  },
  productivity: {
    color: 'from-green-500 to-emerald-500',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    icon: '⚡'
  },
  research: {
    color: 'from-orange-500 to-red-500',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200',
    icon: '🔬'
  },
  health: {
    color: 'from-pink-500 to-rose-500',
    bgColor: 'bg-pink-50',
    borderColor: 'border-pink-200',
    icon: '🏥'
  },
  social: {
    color: 'from-yellow-500 to-amber-500',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200',
    icon: '👥'
  }
};

export const SmartActionsEngine: React.FC<SmartActionsEngineProps> = ({
  className,
  contextItems = [],
  onActionExecute,
  onActionDismiss
}) => {
  const { aiStatus } = useAIFeatures();
  const [actions, setActions] = useState<SmartAction[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [customPrompt, setCustomPrompt] = useState('');
  const [showCustomPrompt, setShowCustomPrompt] = useState(false);

  // Generate AI-powered smart actions based on context
  const generateSmartActions = async () => {
    setLoading(true);
    try {
      // Simulate AI processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      const mockActions: SmartAction[] = [
        {
          id: '1',
          title: 'Optimize Learning Schedule',
          description: 'Based on your reading patterns, you should allocate more time to technical content during your peak focus hours (9-11 AM).',
          category: 'productivity',
          priority: 'high',
          confidence: 89,
          estimatedImpact: 75,
          estimatedTime: '15 minutes',
          relatedItems: ['bookmark-1', 'bookmark-2'],
          suggestedBy: 'Claude-3.5-Sonnet',
          prerequisites: [],
          tags: ['time-management', 'learning-optimization'],
          createdAt: new Date(),
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
        },
        {
          id: '2',
          title: 'Create Research Collection',
          description: 'You have 12 unread bookmarks about React performance. Create a dedicated collection to organize and track your learning progress.',
          category: 'organization',
          priority: 'medium',
          confidence: 92,
          estimatedImpact: 60,
          estimatedTime: '10 minutes',
          relatedItems: ['bookmark-3', 'bookmark-4', 'bookmark-5'],
          suggestedBy: 'GPT-4o',
          prerequisites: [],
          tags: ['collection-management', 'react'],
          createdAt: new Date(),
          expiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
        },
        {
          id: '3',
          title: 'Deep Dive Session',
          description: 'You\'ve been collecting AI-related content for 2 weeks. Schedule a 2-hour focused reading session to synthesize your learnings.',
          category: 'learning',
          priority: 'high',
          confidence: 85,
          estimatedImpact: 80,
          estimatedTime: '120 minutes',
          relatedItems: ['bookmark-6', 'bookmark-7', 'bookmark-8', 'bookmark-9'],
          suggestedBy: 'Claude-3.5-Sonnet',
          prerequisites: ['Complete current reading queue'],
          tags: ['deep-work', 'ai-research'],
          createdAt: new Date(),
          expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
        },
        {
          id: '4',
          title: 'Weekly Review Ritual',
          description: 'Set up a weekly review process to reflect on your learning, identify knowledge gaps, and plan next week\'s focus areas.',
          category: 'productivity',
          priority: 'medium',
          confidence: 78,
          estimatedImpact: 70,
          estimatedTime: '30 minutes',
          relatedItems: [],
          suggestedBy: 'Perplexity-Sonar',
          prerequisites: [],
          tags: ['weekly-review', 'reflection'],
          createdAt: new Date(),
          expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
        },
        {
          id: '5',
          title: 'Knowledge Health Check',
          description: 'Your bookmark collection shows gaps in cloud architecture knowledge. Consider adding 3-5 resources to balance your learning portfolio.',
          category: 'research',
          priority: 'low',
          confidence: 73,
          estimatedImpact: 45,
          estimatedTime: '20 minutes',
          relatedItems: [],
          suggestedBy: 'Claude-3.5-Sonnet',
          prerequisites: [],
          tags: ['knowledge-gaps', 'cloud-architecture'],
          createdAt: new Date(),
          expiresAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000)
        }
      ];

      setActions(mockActions);
    } catch (error) {
      console.error('Failed to generate smart actions:', error);
    } finally {
      setLoading(false);
    }
  };

  // Generate custom action from user prompt
  const generateCustomAction = async () => {
    if (!customPrompt.trim()) return;

    setLoading(true);
    try {
      // Simulate AI processing
      await new Promise(resolve => setTimeout(resolve, 1500));

      const customAction: SmartAction = {
        id: `custom-${Date.now()}`,
        title: 'Custom Action',
        description: `AI-generated action based on: "${customPrompt}"`,
        category: 'productivity',
        priority: 'medium',
        confidence: 65,
        estimatedImpact: 50,
        estimatedTime: 'TBD',
        relatedItems: [],
        suggestedBy: 'Claude-3.5-Sonnet',
        prerequisites: [],
        tags: ['custom'],
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      };

      setActions(prev => [customAction, ...prev]);
      setCustomPrompt('');
      setShowCustomPrompt(false);
    } catch (error) {
      console.error('Failed to generate custom action:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter and sort actions
  const filteredActions = useMemo(() => {
    let filtered = actions;

    if (filterCategory !== 'all') {
      filtered = filtered.filter(action => action.category === filterCategory);
    }

    if (filterPriority !== 'all') {
      filtered = filtered.filter(action => action.priority === filterPriority);
    }

    // Sort by priority and confidence
    return filtered.sort((a, b) => {
      const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      return b.confidence - a.confidence;
    });
  }, [actions, filterCategory, filterPriority]);

  // Auto-generate actions on mount
  useEffect(() => {
    if (contextItems.length > 0) {
      generateSmartActions();
    }
  }, [contextItems]);

  const getPriorityColor = (priority: SmartAction['priority']) => {
    switch (priority) {
      case 'urgent': return 'border-red-500 bg-red-50';
      case 'high': return 'border-orange-500 bg-orange-50';
      case 'medium': return 'border-yellow-500 bg-yellow-50';
      case 'low': return 'border-green-500 bg-green-50';
      default: return 'border-gray-500 bg-gray-50';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 90) return 'text-green-600';
    if (confidence >= 75) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 opacity-10 blur-3xl"></div>
        <Card className="relative border-0 shadow-2xl bg-white/80 backdrop-blur-sm">
          <CardHeader className="text-center pb-2">
            <div className="flex items-center justify-center space-x-4 mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg">
                🧠
              </div>
              <div>
                <CardTitle className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Smart Actions Engine
                </CardTitle>
                <p className="text-gray-600 mt-1 text-lg">
                  AI-powered task suggestions and productivity recommendations
                </p>
              </div>
            </div>

            {/* AI Status */}
            <div className="flex items-center justify-center space-x-2">
              <div className={cn(
                "w-3 h-3 rounded-full animate-pulse",
                aiStatus === 'online' && "bg-green-500",
                aiStatus === 'processing' && "bg-blue-500",
                aiStatus === 'offline' && "bg-red-500"
              )}></div>
              <span className="text-sm text-gray-600 font-medium">
                AI Status: {aiStatus === 'online' ? 'Online' : aiStatus === 'processing' ? 'Processing...' : 'Offline'}
              </span>
            </div>
          </CardHeader>
        </Card>
      </div>

      {/* Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Filters */}
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">Category:</label>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All Categories</option>
                <option value="learning">Learning</option>
                <option value="organization">Organization</option>
                <option value="productivity">Productivity</option>
                <option value="research">Research</option>
                <option value="health">Health</option>
                <option value="social">Social</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">Priority:</label>
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All Priorities</option>
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            {/* Action Buttons */}
            <Button
              onClick={generateSmartActions}
              disabled={loading}
              className="flex items-center space-x-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <span>🔄</span>
                  <span>Generate Actions</span>
                </>
              )}
            </Button>

            <Button
              onClick={() => setShowCustomPrompt(!showCustomPrompt)}
              variant="outline"
              className="flex items-center space-x-2"
            >
              <span>💡</span>
              <span>Custom Prompt</span>
            </Button>
          </div>

          {/* Custom Prompt Section */}
          {showCustomPrompt && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <Textarea
                placeholder="Describe what you want the AI to suggest actions for..."
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                className="mb-3"
                rows={3}
              />
              <div className="flex justify-end space-x-2">
                <Button
                  onClick={() => setShowCustomPrompt(false)}
                  variant="outline"
                  size="sm"
                >
                  Cancel
                </Button>
                <Button
                  onClick={generateCustomAction}
                  disabled={!customPrompt.trim() || loading}
                  size="sm"
                >
                  Generate Action
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Actions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredActions.map((action) => {
          const config = categoryConfig[action.category];

          return (
            <Card
              key={action.id}
              className={cn(
                "transition-all duration-300 hover:shadow-xl hover:scale-[1.02]",
                getPriorityColor(action.priority)
              )}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl shadow-lg",
                      `bg-gradient-to-br ${config.color}`
                    )}>
                      {config.icon}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{action.title}</CardTitle>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge variant="secondary" className="text-xs">
                          {action.category}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {action.priority}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={cn("text-xs", getConfidenceColor(action.confidence))}
                        >
                          {action.confidence}% confidence
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">
                      Impact: {action.estimatedImpact}%
                    </div>
                    <div className="text-xs text-gray-500">
                      ⏱️ {action.estimatedTime}
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="text-gray-700">{action.description}</p>

                {/* Prerequisites */}
                {action.prerequisites.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-gray-900 mb-2">Prerequisites:</div>
                    <div className="flex flex-wrap gap-1">
                      {action.prerequisites.map((prereq, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {prereq}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tags */}
                {action.tags.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-gray-900 mb-2">Tags:</div>
                    <div className="flex flex-wrap gap-1">
                      {action.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          #{tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Related Items */}
                {action.relatedItems.length > 0 && (
                  <div className="text-sm text-gray-600">
                    Related to {action.relatedItems.length} item{action.relatedItems.length !== 1 ? 's' : ''}
                  </div>
                )}

                {/* AI Attribution */}
                <div className="text-xs text-gray-500 border-t pt-2">
                  Suggested by {action.suggestedBy}
                  {action.expiresAt && (
                    <span className="ml-2">
                      • Expires {action.expiresAt.toLocaleDateString()}
                    </span>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-2 pt-2">
                  <Button
                    onClick={() => onActionDismiss?.(action)}
                    variant="outline"
                    size="sm"
                  >
                    Dismiss
                  </Button>
                  <Button
                    onClick={() => onActionExecute?.(action)}
                    className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                    size="sm"
                  >
                    Execute Action
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredActions.length === 0 && !loading && (
        <Card className="text-center py-12">
          <CardContent>
            <div className="text-6xl mb-4">🤖</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {actions.length === 0 ? 'No Smart Actions Yet' : 'No Actions Match Filters'}
            </h3>
            <p className="text-gray-600 mb-6">
              {actions.length === 0
                ? 'Generate AI-powered action suggestions based on your data and habits.'
                : 'Try adjusting your filters to see more actions.'
              }
            </p>
            {actions.length === 0 && (
              <Button onClick={generateSmartActions}>
                Generate Smart Actions
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Statistics */}
      {actions.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-indigo-600">{actions.length}</div>
              <p className="text-sm text-gray-600">Total Actions</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-red-600">
                {actions.filter(a => a.priority === 'urgent' || a.priority === 'high').length}
              </div>
              <p className="text-sm text-gray-600">High Priority</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-green-600">
                {Math.round(actions.reduce((acc, a) => acc + a.confidence, 0) / actions.length)}
              </div>
              <p className="text-sm text-gray-600">Avg Confidence</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-purple-600">
                {Math.round(actions.reduce((acc, a) => acc + a.estimatedImpact, 0) / actions.length)}
              </div>
              <p className="text-sm text-gray-600">Avg Impact</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default SmartActionsEngine;
