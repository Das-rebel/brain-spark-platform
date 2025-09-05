import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Navigation } from '../components/layout/Navigation';
import GlassmorphismCard from '../components/ui/GlassmorphismCard';
import { Badge } from '../components/ui/Badge';

interface LearningItem {
  id: string;
  title: string;
  description: string;
  type: 'article' | 'video' | 'course' | 'book';
  duration: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  completed: boolean;
  platform?: string;
}

interface LearningPath {
  id: string;
  title: string;
  description: string;
  items: LearningItem[];
  progress: number;
  totalItems: number;
  estimatedTime: string;
  category: string;
}

const LearningPathsPage: React.FC = () => {
  const [selectedPath, setSelectedPath] = useState<string | null>('react-mastery');

  const learningPaths: LearningPath[] = [
    {
      id: 'react-mastery',
      title: 'React Development Mastery',
      description: 'Complete journey from fundamentals to advanced patterns',
      progress: 65,
      totalItems: 24,
      estimatedTime: '40 hours',
      category: 'Frontend',
      items: [
        {
          id: '1',
          title: 'React Fundamentals',
          description: 'Components, props, state, and lifecycle',
          type: 'course',
          duration: '8h',
          difficulty: 'beginner',
          completed: true,
          platform: 'Udemy'
        },
        {
          id: '2',
          title: 'Advanced Hooks Patterns',
          description: 'Custom hooks, performance optimization',
          type: 'article',
          duration: '2h',
          difficulty: 'intermediate',
          completed: true,
          platform: 'Medium'
        },
        {
          id: '3',
          title: 'State Management with Zustand',
          description: 'Modern state management solutions',
          type: 'video',
          duration: '3h',
          difficulty: 'intermediate',
          completed: false,
          platform: 'YouTube'
        },
        {
          id: '4',
          title: 'React Performance Optimization',
          description: 'Memo, lazy loading, code splitting',
          type: 'course',
          duration: '6h',
          difficulty: 'advanced',
          completed: false,
          platform: 'Frontend Masters'
        }
      ]
    }
  ];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-700';
      case 'intermediate': return 'bg-yellow-100 text-yellow-700';
      case 'advanced': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'course': return '🎓';
      case 'video': return '🎥';
      case 'article': return '📄';
      case 'book': return '📚';
      default: return '📖';
    }
  };

  return (
    <div className="min-h-screen">
      <Navigation />

      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-white/5 via-transparent to-white/5" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.1),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(233,30,99,0.15),transparent)]" />

        <div className="relative max-w-6xl mx-auto px-6 py-12">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-16 h-16 bg-orange-500/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
              <span className="text-3xl">🎯</span>
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2">Learning Paths</h1>
              <p className="text-xl text-orange-200">AI-powered personalized learning journeys</p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <GlassmorphismCard variant="default" className="text-center">
              <div className="text-2xl font-bold text-orange-400 mb-1">8</div>
              <div className="text-sm text-white/80">Active Paths</div>
            </GlassmorphismCard>
            <GlassmorphismCard variant="default" className="text-center">
              <div className="text-2xl font-bold text-blue-400 mb-1">156</div>
              <div className="text-sm text-white/80">Learning Items</div>
            </GlassmorphismCard>
            <GlassmorphismCard variant="default" className="text-center">
              <div className="text-2xl font-bold text-green-400 mb-1">47h</div>
              <div className="text-sm text-white/80">Time Invested</div>
            </GlassmorphismCard>
            <GlassmorphismCard variant="default" className="text-center">
              <div className="text-2xl font-bold text-purple-400 mb-1">92%</div>
              <div className="text-sm text-white/80">Completion Rate</div>
            </GlassmorphismCard>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8 bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 min-h-screen">
        {/* Path Selection */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">📚 Your Learning Paths</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {learningPaths.map((path) => (
              <GlassmorphismCard
                key={path.id}
                variant="elevated"
                className={`cursor-pointer transition-all duration-200 hover:scale-105 ${
                  selectedPath === path.id ? 'ring-2 ring-pink-500' : ''
                }`}
                onClick={() => setSelectedPath(selectedPath === path.id ? null : path.id)}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-800 mb-2">{path.title}</h3>
                      <p className="text-sm text-gray-600 mb-3">{path.description}</p>
                      <Badge className="bg-blue-100 text-blue-700 text-xs">{path.category}</Badge>
                    </div>
                    <div className="text-2xl">📚</div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Progress</span>
                      <span className="font-medium text-gray-800">{path.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-orange-500 to-pink-500 h-2 rounded-full transition-all duration-1000"
                        style={{ width: `${path.progress}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>{Math.round((path.progress / 100) * path.totalItems)} / {path.totalItems} items</span>
                      <span>{path.estimatedTime}</span>
                    </div>
                  </div>
                </div>
              </GlassmorphismCard>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link to="/bookmarks">
            <GlassmorphismCard variant="elevated" className="text-center cursor-pointer hover:scale-105 transition-transform duration-200">
              <div className="space-y-3">
                <div className="text-3xl">📚</div>
                <h3 className="font-semibold text-gray-800">Browse Bookmarks</h3>
                <p className="text-sm text-gray-600">Find learning resources</p>
              </div>
            </GlassmorphismCard>
          </Link>
          <Link to="/analytics">
            <GlassmorphismCard variant="elevated" className="text-center cursor-pointer hover:scale-105 transition-transform duration-200">
              <div className="space-y-3">
                <div className="text-3xl">📊</div>
                <h3 className="font-semibold text-gray-800">View Analytics</h3>
                <p className="text-sm text-gray-600">Track your progress</p>
              </div>
            </GlassmorphismCard>
          </Link>
          <Link to="/smart-actions">
            <GlassmorphismCard variant="elevated" className="text-center cursor-pointer hover:scale-105 transition-transform duration-200">
              <div className="space-y-3">
                <div className="text-3xl">🤖</div>
                <h3 className="font-semibold text-gray-800">AI Assistant</h3>
                <p className="text-sm text-gray-600">Get personalized help</p>
              </div>
            </GlassmorphismCard>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LearningPathsPage;
