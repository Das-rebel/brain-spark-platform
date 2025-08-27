import React, { useState, useEffect } from 'react';
import { cn } from '../../lib/utils';
import GlassmorphismCard from '../ui/GlassmorphismCard';
import { LoadingSpinner, Skeleton, ProgressBar } from '../ui/MicroInteractions';

interface AIFeature {
  id: string;
  title: string;
  description: string;
  category: 'learning' | 'research' | 'organization' | 'follow-up';
  priority: 'high' | 'medium' | 'low';
  estimatedTime: string;
  tags: string[];
}

interface EnhancedAIFeaturesProps {
  className?: string;
  bookmarks?: any[];
  learningPaths?: any[];
  userId?: string;
}

const EnhancedAIFeatures: React.FC<EnhancedAIFeaturesProps> = ({
  className,
  bookmarks = [],
  learningPaths = [],
  userId
}) => {
  const [aiFeatures, setAiFeatures] = useState<AIFeature[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'priority' | 'time' | 'category'>('priority');

  // Simulate AI feature generation based on user data
  useEffect(() => {
    if (bookmarks.length > 0 || learningPaths.length > 0) {
      generateAIFeatures();
    }
  }, [bookmarks, learningPaths]);

  const generateAIFeatures = async () => {
    setLoading(true);
    
    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const generatedFeatures: AIFeature[] = [
      {
        id: '1',
        title: 'Create Learning Path from Recent Bookmarks',
        description: 'Based on your recent bookmarking activity, I can create a structured learning path covering React, TypeScript, and UI design principles.',
        category: 'learning',
        priority: 'high',
        estimatedTime: '2-3 hours',
        tags: ['React', 'TypeScript', 'UI Design', 'Learning Path']
      },
      {
        id: '2',
        title: 'Organize Bookmarks by Topic Clusters',
        description: 'AI-powered clustering of your bookmarks to identify common themes and create topic-based collections.',
        category: 'organization',
        priority: 'high',
        estimatedTime: '30 minutes',
        tags: ['Organization', 'Clustering', 'Collections', 'AI']
      },
      {
        id: '3',
        title: 'Research Paper Summary & Key Insights',
        description: 'Generate concise summaries and extract key insights from your research bookmarks for quick reference.',
        category: 'research',
        priority: 'medium',
        estimatedTime: '1 hour',
        tags: ['Research', 'Summary', 'Insights', 'Analysis']
      },
      {
        id: '4',
        title: 'Follow-up Task Generation',
        description: 'Create actionable follow-up tasks based on your learning progress and bookmark completion status.',
        category: 'follow-up',
        priority: 'medium',
        estimatedTime: '45 minutes',
        tags: ['Tasks', 'Follow-up', 'Productivity', 'Progress']
      },
      {
        id: '5',
        title: 'Personalized Content Recommendations',
        description: 'Get AI-curated content recommendations based on your learning history and current interests.',
        category: 'learning',
        priority: 'low',
        estimatedTime: '20 minutes',
        tags: ['Recommendations', 'Personalization', 'Discovery']
      }
    ];
    
    setAiFeatures(generatedFeatures);
    setLoading(false);
  };

  const filteredFeatures = aiFeatures.filter(feature => 
    selectedCategory === 'all' || feature.category === selectedCategory
  );

  const sortedFeatures = [...filteredFeatures].sort((a, b) => {
    switch (sortBy) {
      case 'priority':
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      case 'time':
        return a.estimatedTime.localeCompare(b.estimatedTime);
      case 'category':
        return a.category.localeCompare(b.category);
      default:
        return 0;
    }
  });

  const categoryColors = {
    learning: 'bg-blue-500/20 text-blue-700 border-blue-500/30',
    research: 'bg-green-500/20 text-green-700 border-green-500/30',
    organization: 'bg-purple-500/20 text-purple-700 border-purple-500/30',
    'follow-up': 'bg-orange-500/20 text-orange-700 border-orange-500/30'
  };

  const priorityColors = {
    high: 'bg-red-500 text-white',
    medium: 'bg-yellow-500 text-white',
    low: 'bg-gray-500 text-white'
  };

  if (loading) {
    return (
      <div className={cn('space-y-4', className)}>
        <div className="flex items-center space-x-2">
          <LoadingSpinner size="sm" />
          <span className="text-sm text-gray-600">Generating AI features...</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map(i => (
            <GlassmorphismCard key={i} variant="subtle">
              <Skeleton lines={3} height="md" />
            </GlassmorphismCard>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            AI-Powered Features
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Intelligent suggestions based on your learning patterns
          </p>
        </div>
        
        <button
          onClick={generateAIFeatures}
          className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl"
        >
          Refresh AI Features
        </button>
      </div>

      {/* Filters and Sorting */}
      <div className="flex flex-col sm:flex-row gap-4">
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Categories</option>
          <option value="learning">Learning</option>
          <option value="research">Research</option>
          <option value="organization">Organization</option>
          <option value="follow-up">Follow-up</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="priority">Sort by Priority</option>
          <option value="time">Sort by Time</option>
          <option value="category">Sort by Category</option>
        </select>
      </div>

      {/* AI Features Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {sortedFeatures.map((feature) => (
          <GlassmorphismCard
            key={feature.id}
            variant="elevated"
            className="hover:scale-105 transition-transform duration-300"
          >
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-lg leading-tight">
                    {feature.title}
                  </h3>
                </div>
                <span className={cn(
                  'px-2 py-1 text-xs font-medium rounded-full',
                  priorityColors[feature.priority]
                )}>
                  {feature.priority}
                </span>
              </div>

              {/* Description */}
              <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                {feature.description}
              </p>

              {/* Category and Time */}
              <div className="flex items-center justify-between">
                <span className={cn(
                  'px-3 py-1 text-xs font-medium rounded-full border',
                  categoryColors[feature.category]
                )}>
                  {feature.category}
                </span>
                <span className="text-xs text-gray-500">
                  {feature.estimatedTime}
                </span>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-2">
                {feature.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-md"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-2 pt-2">
                <button className="flex-1 px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors duration-200">
                  Implement
                </button>
                <button className="px-3 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition-colors duration-200">
                  Details
                </button>
              </div>
            </div>
          </GlassmorphismCard>
        ))}
      </div>

      {/* Empty State */}
      {sortedFeatures.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">🤖</div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No AI Features Available
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Add some bookmarks or learning paths to get personalized AI suggestions
          </p>
          <button
            onClick={generateAIFeatures}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
          >
            Generate Features
          </button>
        </div>
      )}
    </div>
  );
};

export default EnhancedAIFeatures;
