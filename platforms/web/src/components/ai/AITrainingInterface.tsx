import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Input } from '../ui/Input/Input';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/Badge/Badge';
import { useAIFeatures } from './AIFeaturesProvider';
import { cn } from '../../lib/utils';

interface TrainingSession {
  id: string;
  title: string;
  description: string;
  status: 'idle' | 'training' | 'completed' | 'failed';
  progress: number;
  estimatedTime: number;
  startTime?: Date;
  endTime?: Date;
  metrics: {
    accuracy: number;
    loss: number;
    epoch: number;
    totalEpochs: number;
  };
}

interface AITrainingInterfaceProps {
  className?: string;
}

export const AITrainingInterface: React.FC<AITrainingInterfaceProps> = ({
  className
}) => {
  const { aiStatus } = useAIFeatures();
  const [trainingSessions, setTrainingSessions] = useState<TrainingSession[]>([
    {
      id: '1',
      title: 'Content Classification Model',
      description: 'Train AI to classify bookmark content by topic and difficulty',
      status: 'idle',
      progress: 0,
      estimatedTime: 15,
      metrics: {
        accuracy: 0,
        loss: 0,
        epoch: 0,
        totalEpochs: 10
      }
    },
    {
      id: '2',
      title: 'Smart Recommendations Engine',
      description: 'Enhance learning path and content recommendations',
      status: 'idle',
      progress: 0,
      estimatedTime: 20,
      metrics: {
        accuracy: 0,
        loss: 0,
        epoch: 0,
        totalEpochs: 15
      }
    },
    {
      id: '3',
      title: 'Search Optimization Model',
      description: 'Improve semantic search and content discovery',
      status: 'idle',
      progress: 0,
      estimatedTime: 12,
      metrics: {
        accuracy: 0,
        loss: 0,
        epoch: 0,
        totalEpochs: 8
      }
    }
  ]);

  const [selectedSession, setSelectedSession] = useState<TrainingSession | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');
  const [isTraining, setIsTraining] = useState(false);

  const startTraining = async (sessionId: string) => {
    const session = trainingSessions.find(s => s.id === sessionId);
    if (!session) return;

    setIsTraining(true);
    setSelectedSession(session);

    // Update session status
    setTrainingSessions(prev => prev.map(s =>
      s.id === sessionId
        ? { ...s, status: 'training' as const, startTime: new Date() }
        : s
    ));

    // Simulate training progress
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setIsTraining(false);

        setTrainingSessions(prev => prev.map(s =>
          s.id === sessionId
            ? {
                ...s,
                status: 'completed' as const,
                progress: 100,
                endTime: new Date(),
                metrics: {
                  ...s.metrics,
                  accuracy: Math.random() * 0.3 + 0.7, // 70-100%
                  loss: Math.random() * 0.1 // 0-0.1
                }
              }
            : s
        ));
      } else {
        setTrainingSessions(prev => prev.map(s =>
          s.id === sessionId
            ? {
                ...s,
                progress: Math.min(progress, 100),
                metrics: {
                  ...s.metrics,
                  epoch: Math.floor((progress / 100) * s.metrics.totalEpochs),
                  accuracy: Math.min(progress / 100, 0.95),
                  loss: Math.max(0.5 - (progress / 200), 0.05)
                }
              }
            : s
        ));
      }
    }, 1000);
  };

  const getStatusColor = (status: TrainingSession['status']) => {
    switch (status) {
      case 'idle': return 'bg-gray-100 text-gray-800';
      case 'training': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRocketAnimation = (status: TrainingSession['status']) => {
    if (status === 'training') {
      return 'animate-bounce';
    }
    if (status === 'completed') {
      return 'animate-pulse';
    }
    return '';
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header with Pink Rocket Design */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-pink-400 via-pink-500 to-pink-600 rounded-2xl opacity-20 blur-xl"></div>
        <Card className="relative border-pink-200 bg-gradient-to-br from-pink-50 to-white">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className={cn(
                "text-4xl transition-all duration-300",
                getRocketAnimation(selectedSession?.status || 'idle')
              )}>
                🚀
              </div>
              <div>
                <CardTitle className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-pink-400 bg-clip-text text-transparent">
                  AI Training Interface
                </CardTitle>
                <p className="text-gray-600 mt-1">
                  Train and optimize your AI models for better learning recommendations
                </p>
              </div>
            </div>

            {/* Status Indicator */}
            <div className="flex items-center justify-center space-x-2">
              <div className="w-3 h-3 bg-pink-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-pink-600 font-medium">
                {isTraining ? 'Training in Progress...' : 'Ready to Train'}
              </span>
            </div>
          </CardHeader>
        </Card>
      </div>

      {/* Training Sessions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {trainingSessions.map((session) => (
          <Card
            key={session.id}
            className={cn(
              "transition-all duration-300 hover:shadow-lg",
              session.status === 'training' && "ring-2 ring-pink-300 ring-opacity-50",
              session.status === 'completed' && "ring-2 ring-green-300 ring-opacity-50"
            )}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{session.title}</CardTitle>
                <Badge className={getStatusColor(session.status)}>
                  {session.status.toUpperCase()}
                </Badge>
              </div>
              <p className="text-sm text-gray-600">{session.description}</p>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span>{Math.round(session.progress)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={cn(
                      "h-2 rounded-full transition-all duration-500",
                      session.status === 'training' && "bg-gradient-to-r from-pink-400 to-pink-600",
                      session.status === 'completed' && "bg-gradient-to-r from-green-400 to-green-600",
                      session.status === 'idle' && "bg-gray-300"
                    )}
                    style={{ width: `${session.progress}%` }}
                  ></div>
                </div>
              </div>

              {/* Training Metrics */}
              {session.status === 'training' && (
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Epoch:</span>
                    <span className="ml-2 font-medium">
                      {session.metrics.epoch}/{session.metrics.totalEpochs}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">Accuracy:</span>
                    <span className="ml-2 font-medium">
                      {(session.metrics.accuracy * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">Loss:</span>
                    <span className="ml-2 font-medium">
                      {session.metrics.loss.toFixed(3)}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">ETA:</span>
                    <span className="ml-2 font-medium">
                      {Math.max(0, session.estimatedTime - (session.progress / 100 * session.estimatedTime))}min
                    </span>
                  </div>
                </div>
              )}

              {/* Action Button */}
              <Button
                onClick={() => startTraining(session.id)}
                disabled={session.status === 'training' || isTraining}
                className={cn(
                  "w-full transition-all duration-300",
                  session.status === 'idle' && "bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700",
                  session.status === 'training' && "bg-blue-500",
                  session.status === 'completed' && "bg-green-500"
                )}
              >
                {session.status === 'idle' && '🚀 Start Training'}
                {session.status === 'training' && '🔄 Training...'}
                {session.status === 'completed' && '✅ Retrain Model'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Custom Training Section */}
      <Card className="border-dashed border-pink-300 bg-pink-50">
        <CardHeader>
          <CardTitle className="text-pink-700">Custom Training Session</CardTitle>
          <p className="text-pink-600 text-sm">
            Create a custom training session with your own prompt and parameters
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Describe what you want the AI to learn or optimize..."
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            className="min-h-[100px] border-pink-200 focus:border-pink-400"
          />
          <div className="flex space-x-3">
            <Button
              disabled={!customPrompt.trim() || isTraining}
              className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700"
            >
              🎯 Start Custom Training
            </Button>
            <Button variant="outline" className="border-pink-300 text-pink-600 hover:bg-pink-50">
              📚 View Training History
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Training Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-pink-600">
              {trainingSessions.filter(s => s.status === 'completed').length}
            </div>
            <p className="text-sm text-gray-600">Completed Sessions</p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-blue-600">
              {trainingSessions.filter(s => s.status === 'training').length}
            </div>
            <p className="text-sm text-gray-600">Active Sessions</p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-green-600">
              {(trainingSessions
                .filter(s => s.status === 'completed')
                .reduce((acc, s) => acc + s.metrics.accuracy, 0) /
                Math.max(1, trainingSessions.filter(s => s.status === 'completed').length) * 100
              ).toFixed(1)}%
            </div>
            <p className="text-sm text-gray-600">Avg Accuracy</p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-purple-600">
              {trainingSessions.reduce((acc, s) => acc + s.estimatedTime, 0)}min
            </div>
            <p className="text-sm text-gray-600">Total Training Time</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AITrainingInterface;
