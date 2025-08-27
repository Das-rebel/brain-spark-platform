import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Badge } from '../ui/Badge/Badge';
import { Button } from '../ui/Button/Button';
import { useAuth } from '../../contexts/AuthContext';
import { 
  createActionable, 
  getUserActionables, 
  generateAIActionables, 
  markCompleted, 
  markDismissed 
} from '../../lib/smartActionablesAPI';

interface SmartActionable {
  id: string;
  user_id: string;
  title: string;
  description: string;
  action_type: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'completed' | 'dismissed';
  confidence_score: number;
  source_content?: string;
  created_at: string;
  updated_at: string;
}

export const SmartActionablesEnhanced: React.FC = () => {
  const { user } = useAuth();
  const [actionables, setActionables] = useState<SmartActionable[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedActionable, setSelectedActionable] = useState<SmartActionable | null>(null);

  useEffect(() => {
    if (user) {
      fetchUserActionables();
    }
  }, [user]);

  const fetchUserActionables = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const data = await getUserActionables(user.id);
      setActionables(data);
    } catch (error) {
      console.error('Error fetching actionables:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAI = async () => {
    if (!user || generating) return;

    try {
      setGenerating(true);
      const newActionables = await generateAIActionables(user.id);
      
      if (newActionables && newActionables.length > 0) {
        setActionables(prev => [...newActionables, ...prev]);
      }
    } catch (error) {
      console.error('Error generating AI actionables:', error);
    } finally {
      setGenerating(false);
    }
  };

  const handleMarkCompleted = async (id: string) => {
    try {
      await markCompleted(id);
      setActionables(prev => 
        prev.map(item => 
          item.id === id ? { ...item, status: 'completed' as const } : item
        )
      );
    } catch (error) {
      console.error('Error marking completed:', error);
    }
  };

  const handleMarkDismissed = async (id: string) => {
    try {
      await markDismissed(id);
      setActionables(prev => 
        prev.map(item => 
          item.id === id ? { ...item, status: 'dismissed' as const } : item
        )
      );
    } catch (error) {
      console.error('Error marking dismissed:', error);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'dismissed': return 'bg-gray-100 text-gray-800';
      case 'pending': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getActionTypeIcon = (actionType: string) => {
    switch (actionType) {
      case 'learning_path': return '🛤️';
      case 'content_organization': return '📁';
      case 'research': return '🔍';
      case 'practice': return '💪';
      case 'review': return '📖';
      case 'collaboration': return '🤝';
      default: return '💡';
    }
  };

  const filteredActionables = actionables.filter(item => item.status === 'pending');

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-6 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Generate Button */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl font-bold text-gray-800">
                🤖 Smart Actionables
              </CardTitle>
              <p className="text-sm text-gray-600">
                AI-powered suggestions to enhance your learning journey
              </p>
            </div>
            <Button
              onClick={handleGenerateAI}
              disabled={generating}
              className="bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700"
            >
              {generating ? 'Generating...' : '🎯 Generate AI Suggestions'}
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Actionables List */}
      {filteredActionables.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="text-4xl mb-4">🤖</div>
            <div className="text-lg font-medium text-gray-800 mb-2">
              No AI suggestions yet
            </div>
            <div className="text-gray-600 mb-4">
              Click "Generate AI Suggestions" to get personalized recommendations
            </div>
            <Button
              onClick={handleGenerateAI}
              disabled={generating}
              variant="outline"
            >
              {generating ? 'Generating...' : 'Generate First Suggestions'}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredActionables.map((actionable) => (
            <Card key={actionable.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <span className="text-2xl">{getActionTypeIcon(actionable.action_type)}</span>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800 text-lg">
                          {actionable.title}
                        </h3>
                        <p className="text-gray-600 text-sm">
                          {actionable.description}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3 mb-4">
                      <Badge className={getPriorityColor(actionable.priority)}>
                        {actionable.priority.charAt(0).toUpperCase() + actionable.priority.slice(1)} Priority
                      </Badge>
                      <Badge className={getStatusColor(actionable.status)}>
                        {actionable.status.charAt(0).toUpperCase() + actionable.status.slice(1)}
                      </Badge>
                      <div className="text-sm text-gray-500">
                        Confidence: {Math.round(actionable.confidence_score * 100)}%
                      </div>
                    </div>

                    {actionable.source_content && (
                      <div className="bg-gray-50 p-3 rounded-lg mb-4">
                        <div className="text-sm font-medium text-gray-700 mb-1">Based on:</div>
                        <div className="text-sm text-gray-600 line-clamp-2">
                          {actionable.source_content}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex space-x-2 pt-4 border-t border-gray-100">
                  <Button
                    onClick={() => handleMarkCompleted(actionable.id)}
                    size="sm"
                    className="bg-green-600 hover:bg-green-700"
                  >
                    ✅ Mark Complete
                  </Button>
                  <Button
                    onClick={() => handleMarkDismissed(actionable.id)}
                    size="sm"
                    variant="outline"
                    className="text-gray-600 border-gray-300 hover:bg-gray-50"
                  >
                    ❌ Dismiss
                  </Button>
                  <Button
                    onClick={() => setSelectedActionable(actionable)}
                    size="sm"
                    variant="outline"
                    className="text-blue-600 border-blue-300 hover:bg-blue-50"
                  >
                    📋 View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Completed/Dismissed Summary */}
      {actionables.some(item => item.status !== 'pending') && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-800">
              📊 Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {filteredActionables.length}
                </div>
                <div className="text-sm text-gray-600">Pending</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {actionables.filter(item => item.status === 'completed').length}
                </div>
                <div className="text-sm text-gray-600">Completed</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-600">
                  {actionables.filter(item => item.status === 'dismissed').length}
                </div>
                <div className="text-sm text-gray-600">Dismissed</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Detail Modal */}
      {selectedActionable && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-bold text-gray-800">
                  {selectedActionable.title}
                </CardTitle>
                <Button
                  onClick={() => setSelectedActionable(null)}
                  variant="outline"
                  size="sm"
                >
                  ✕
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="font-medium text-gray-700 mb-2">Description:</div>
                <p className="text-gray-600">{selectedActionable.description}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="font-medium text-gray-700 mb-1">Action Type:</div>
                  <Badge className="bg-blue-100 text-blue-800">
                    {selectedActionable.action_type.replace('_', ' ')}
                  </Badge>
                </div>
                <div>
                  <div className="font-medium text-gray-700 mb-1">Priority:</div>
                  <Badge className={getPriorityColor(selectedActionable.priority)}>
                    {selectedActionable.priority}
                  </Badge>
                </div>
              </div>

              {selectedActionable.source_content && (
                <div>
                  <div className="font-medium text-gray-700 mb-2">Source Content:</div>
                  <div className="bg-gray-50 p-3 rounded-lg text-sm text-gray-600">
                    {selectedActionable.source_content}
                  </div>
                </div>
              )}

              <div className="text-sm text-gray-500">
                Created: {new Date(selectedActionable.created_at).toLocaleDateString()}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
