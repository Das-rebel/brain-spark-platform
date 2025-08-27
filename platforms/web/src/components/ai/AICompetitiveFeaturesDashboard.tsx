import React, { useState } from 'react';
import { LearningPathGenerator } from './LearningPathGenerator';
import { ContentRecommendations } from './ContentRecommendations';
import { SmartContentOrganization } from './SmartContentOrganization';
import { ContentAnalyticsDashboard } from './ContentAnalyticsDashboard';
import { CrossPlatformSync } from './CrossPlatformSync';
import { ExportImportData } from './ExportImportData';
import type { Bookmark } from '../../types';

interface AICompetitiveFeaturesDashboardProps {
  bookmarks: Bookmark[];
  onFeatureAction?: (feature: string, action: any) => void;
}

export const AICompetitiveFeaturesDashboard: React.FC<AICompetitiveFeaturesDashboardProps> = ({
  bookmarks,
  onFeatureAction
}) => {
  const [activeFeature, setActiveFeature] = useState<string>('overview');
  const [isExpanded, setIsExpanded] = useState(false);

  const features = [
    {
      id: 'learning-paths',
      name: 'AI Learning Paths',
      icon: '🧠',
      description: 'Generate personalized learning journeys from your bookmarks',
      color: 'blue',
      component: LearningPathGenerator,
      competitiveAdvantage: 'Beats GoodLinks with AI-powered learning path generation'
    },
    {
      id: 'content-recommendations',
      name: 'Smart Recommendations',
      icon: '🎯',
      description: 'AI-powered content suggestions and related bookmark discovery',
      color: 'green',
      component: ContentRecommendations,
      competitiveAdvantage: 'Surpasses Matter with intelligent content recommendations'
    },
    {
      id: 'smart-organization',
      name: 'Smart Organization',
      icon: '📁',
      description: 'Automatically organize and categorize your content with AI',
      color: 'purple',
      component: SmartContentOrganization,
      competitiveAdvantage: 'Outperforms Raindrop.io with intelligent auto-categorization'
    },
    {
      id: 'content-analytics',
      name: 'Content Analytics',
      icon: '📊',
      description: 'Deep insights into your reading patterns and learning progress',
      color: 'indigo',
      component: ContentAnalyticsDashboard,
      competitiveAdvantage: 'Exceeds Readwise with comprehensive learning analytics'
    },
    {
      id: 'cross-platform-sync',
      name: 'Cross-Platform Sync',
      icon: '🔄',
      description: 'Real-time synchronization across all your devices and platforms',
      color: 'teal',
      component: CrossPlatformSync,
      competitiveAdvantage: 'Beats Instapaper with real-time multi-platform sync'
    },
    {
      id: 'export-import',
      name: 'Export & Import',
      icon: '📤',
      description: 'Seamlessly migrate from other platforms or export your data',
      color: 'orange',
      component: ExportImportData,
      competitiveAdvantage: 'Superior to competitors with comprehensive migration tools'
    }
  ];

  const getColorClasses = (color: string) => {
    const colorMap: Record<string, string> = {
      blue: 'bg-blue-50 border-blue-200 text-blue-800',
      green: 'bg-green-50 border-green-200 text-green-800',
      purple: 'bg-purple-50 border-purple-200 text-purple-800',
      indigo: 'bg-indigo-50 border-indigo-200 text-indigo-800',
      teal: 'bg-teal-50 border-teal-200 text-teal-800',
      orange: 'bg-orange-50 border-orange-200 text-orange-800'
    };
    return colorMap[color] || 'bg-gray-50 border-gray-200 text-gray-800';
  };

  const getButtonColorClasses = (color: string) => {
    const colorMap: Record<string, string> = {
      blue: 'bg-blue-600 hover:bg-blue-700',
      green: 'bg-green-600 hover:bg-green-700',
      purple: 'bg-purple-600 hover:bg-purple-700',
      indigo: 'bg-indigo-600 hover:bg-indigo-700',
      teal: 'bg-teal-600 hover:bg-teal-700',
      orange: 'bg-orange-600 hover:bg-orange-700'
    };
    return colorMap[color] || 'bg-gray-600 hover:bg-gray-700';
  };

  const handleFeatureSelect = (featureId: string) => {
    setActiveFeature(featureId);
    setIsExpanded(true);
  };

  const handleBackToOverview = () => {
    setActiveFeature('overview');
    setIsExpanded(false);
  };

  const renderFeatureComponent = () => {
    const feature = features.find(f => f.id === activeFeature);
    if (!feature) return null;

    const Component = feature.component;
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="text-2xl">{feature.icon}</span>
            <h2 className="text-2xl font-bold text-gray-900">{feature.name}</h2>
          </div>
          <button
            onClick={handleBackToOverview}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            ← Back to Overview
          </button>
        </div>
        <p className="text-gray-600 text-lg">{feature.description}</p>
        <div className={`p-4 rounded-lg border ${getColorClasses(feature.color)}`}>
          <strong>Competitive Advantage:</strong> {feature.competitiveAdvantage}
        </div>
        <Component bookmarks={bookmarks} />
      </div>
    );
  };

  if (isExpanded && activeFeature !== 'overview') {
    return (
      <div className="ai-competitive-features-dashboard bg-white rounded-lg shadow-md p-6">
        {renderFeatureComponent()}
      </div>
    );
  }

  return (
    <div className="ai-competitive-features-dashboard bg-white rounded-lg shadow-md p-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-3">
          🚀 AI-Powered Competitive Features
        </h2>
        <p className="text-gray-600 text-lg">
          Discover how Brain Spark beats the competition with cutting-edge AI features
        </p>
        <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-2">🏆 Why Choose Brain Spark?</h3>
          <p className="text-blue-800 text-sm">
            Our AI-powered features give you a significant advantage over GoodLinks, Matter, Readwise, 
            and other competitors. Experience the future of knowledge management today.
          </p>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map(feature => (
          <div
            key={feature.id}
            className={`p-6 border rounded-lg hover:shadow-lg transition-all duration-200 cursor-pointer ${
              activeFeature === feature.id ? 'ring-2 ring-blue-500' : 'hover:border-gray-300'
            }`}
            onClick={() => handleFeatureSelect(feature.id)}
          >
            <div className="text-center mb-4">
              <span className="text-4xl mb-3 block">{feature.icon}</span>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.name}</h3>
              <p className="text-gray-600 text-sm mb-4">{feature.description}</p>
            </div>

            <div className={`p-3 rounded-lg border text-xs ${getColorClasses(feature.color)} mb-4`}>
              <strong>Competitive Edge:</strong> {feature.competitiveAdvantage}
            </div>

            <button
              className={`w-full py-2 px-4 text-white rounded-md transition-colors ${getButtonColorClasses(feature.color)}`}
              onClick={(e) => {
                e.stopPropagation();
                handleFeatureSelect(feature.id);
              }}
            >
              Explore Feature →
            </button>
          </div>
        ))}
      </div>

      {/* Competitive Analysis Summary */}
      <div className="mt-12 p-6 bg-gray-50 rounded-lg">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">
          📊 How We Beat the Competition
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-3">🎯 Key Advantages</h4>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-center">
                <span className="text-green-500 mr-2">✅</span>
                AI-powered learning path generation (GoodLinks doesn't have this)
              </li>
              <li className="flex items-center">
                <span className="text-green-500 mr-2">✅</span>
                Smart content organization with confidence scoring (Raindrop.io lacks this)
              </li>
              <li className="flex items-center">
                <span className="text-green-500 mr-2">✅</span>
                Real-time cross-platform sync with conflict resolution (Matter is limited)
              </li>
              <li className="flex items-center">
                <span className="text-green-500 mr-2">✅</span>
                Comprehensive content analytics and insights (Readwise is basic)
              </li>
              <li className="flex items-center">
                <span className="text-green-500 mr-2">✅</span>
                Seamless migration from any competitor platform
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-3">🚀 Innovation Features</h4>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-center">
                <span className="text-blue-500 mr-2">💡</span>
                TreeQuest AI orchestration for cost-effective development
              </li>
              <li className="flex items-center">
                <span className="text-blue-500 mr-2">💡</span>
                Multi-provider AI model support (11 providers)
              </li>
              <li className="flex items-center">
                <span className="text-blue-500 mr-2">💡</span>
                Intelligent duplicate detection and merging
              </li>
              <li className="flex items-center">
                <span className="text-blue-500 mr-2">💡</span>
                Predictive content recommendations
              </li>
              <li className="flex items-center">
                <span className="text-blue-500 mr-2">💡</span>
                Learning progress tracking and mastery assessment
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="mt-8 text-center p-6 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          Ready to Experience the Future?
        </h3>
        <p className="text-gray-600 mb-4">
          Click on any feature above to explore how Brain Spark can transform your knowledge management workflow.
        </p>
        <div className="flex justify-center space-x-4">
          {features.slice(0, 3).map(feature => (
            <button
              key={feature.id}
              onClick={() => handleFeatureSelect(feature.id)}
              className={`px-4 py-2 text-white rounded-md transition-colors ${getButtonColorClasses(feature.color)}`}
            >
              Try {feature.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AICompetitiveFeaturesDashboard;
