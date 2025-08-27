import React, { useState, useEffect } from 'react';
import { BrainSparkCard, BrainSparkStatCard, BrainSparkFeatureCard, BrainSparkActionCard } from '../components/BrainSparkCard';

interface DashboardStats {
  totalItems: string;
  thisWeek: string;
  readingTime: string;
  aiTrained: string;
}

interface FeatureHighlight {
  id: string;
  title: string;
  description: string;
  icon: string;
  onClick: () => void;
}

export const BrainSparkDashboard: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Mock dashboard data
  const stats: DashboardStats = {
    totalItems: '2.8k',
    thisWeek: '47',
    readingTime: '24h',
    aiTrained: '94%'
  };

  const features: FeatureHighlight[] = [
    {
      id: 'collections',
      title: 'Smart Collections',
      description: 'AI-curated bookmark collections with learning paths and beautiful organization',
      icon: '📚',
      onClick: () => console.log('Navigate to collections')
    },
    {
      id: 'search',
      title: 'Semantic Search',
      description: 'Find anything with AI-powered natural language understanding and smart suggestions',
      icon: '🔍',
      onClick: () => console.log('Navigate to search')
    },
    {
      id: 'chat',
      title: 'AI Knowledge Assistant',
      description: 'Chat with your saved knowledge using natural language queries and get intelligent responses',
      icon: '🤖',
      onClick: () => console.log('Navigate to AI chat')
    },
    {
      id: 'analytics',
      title: 'Learning Analytics',
      description: 'Insights into your reading patterns, knowledge growth, and learning recommendations',
      icon: '📊',
      onClick: () => console.log('Navigate to analytics')
    }
  ];

  const quickActions = [
    {
      title: 'Add Bookmark',
      description: 'Save interesting content with AI tagging',
      icon: '➕',
      action: 'Add New',
      onClick: () => console.log('Add bookmark')
    },
    {
      title: 'Ask AI Assistant',
      description: 'Get answers from your knowledge base',
      icon: '💬',
      action: 'Start Chat',
      onClick: () => console.log('Start AI chat')
    }
  ];

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 300);
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, []);

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-pink-50">
      {/* Hero Section */}
      <div 
        className={`
          relative bg-gradient-to-br from-purple-600 via-indigo-700 to-purple-800 text-white
          transition-all duration-1000 ease-out
          ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
        `}
      >
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/5 via-transparent to-white/5" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.1),transparent)]" />
        
        <div className="relative max-w-4xl mx-auto px-6 py-12 text-center">
          {/* App Icons */}
          <div className="flex justify-center items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-pink-200/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-2xl">
              🧠
            </div>
            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-2xl">
              ✨
            </div>
          </div>
          
          {/* Title */}
          <h1 className="text-5xl font-light mb-3 tracking-wide">
            Brain Spark
          </h1>
          <p className="text-xl text-pink-200 mb-4 font-medium">
            Knowledge Management
          </p>
          <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto leading-relaxed">
            Your digital knowledge companion. Organize, discover, and connect your thoughts 
            with Japanese stationery elegance and modern AI intelligence.
          </p>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
            <button className="px-6 py-3 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-xl font-medium transition-all duration-200 hover:scale-105">
              🔗 Explore Knowledge
            </button>
            <button className="px-6 py-3 bg-pink-200/80 hover:bg-pink-200 text-pink-900 rounded-xl font-medium transition-all duration-200 hover:scale-105">
              📱 Quick Actions
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Greeting and Time */}
        <div className="mb-8">
          <h2 className="text-2xl font-medium text-gray-800 mb-2">
            {getGreeting()}! 🌟
          </h2>
          <p className="text-gray-600">
            {currentTime.toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>

        {/* Quick Stats */}
        <div className="mb-8">
          <h3 className="text-xl font-medium text-gray-800 mb-4">📊 Quick Overview</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <BrainSparkStatCard
              value={stats.totalItems}
              label="Total Items"
              change="+18%"
              icon="📚"
            />
            <BrainSparkStatCard
              value={stats.thisWeek}
              label="This Week"
              change="+8%"
              icon="⭐"
            />
            <BrainSparkStatCard
              value={stats.readingTime}
              label="Reading Time"
              change="+2.5h"
              icon="⏱️"
            />
            <BrainSparkStatCard
              value={stats.aiTrained}
              label="AI Trained"
              change="+5%"
              icon="🧠"
            />
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="mb-8">
          <h3 className="text-xl font-medium text-gray-800 mb-4">✨ Explore Features</h3>
          <div className="grid md:grid-cols-2 gap-6">
            {features.map((feature) => (
              <BrainSparkFeatureCard
                key={feature.id}
                title={feature.title}
                description={feature.description}
                icon={feature.icon}
                onClick={feature.onClick}
              />
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div>
            <h3 className="text-xl font-medium text-gray-800 mb-4">🚀 Quick Actions</h3>
            <div className="space-y-4">
              {quickActions.map((action, index) => (
                <BrainSparkActionCard
                  key={index}
                  title={action.title}
                  description={action.description}
                  icon={action.icon}
                  action={action.action}
                  onClick={action.onClick}
                />
              ))}
            </div>
          </div>

          {/* Japanese Quote Card */}
          <div>
            <h3 className="text-xl font-medium text-gray-800 mb-4">🎌 Wisdom</h3>
            <BrainSparkCard
              title="「知識は力なり」"
              description="Knowledge is power"
              gradient="gold"
              className="h-full"
            >
              <div className="flex justify-center mt-4">
                <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  智
                </div>
              </div>
            </BrainSparkCard>
          </div>
        </div>

        {/* AI Training Progress */}
        <div className="mb-8">
          <BrainSparkCard
            title="AI Training Progress"
            description="Your personal AI is learning your preferences and improving recommendations"
            icon="🤖"
            gradient="primary"
            className="w-full"
          >
            <div className="mt-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-white/90">Training Completion</span>
                <span className="text-white font-medium">{stats.aiTrained}</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-2">
                <div 
                  className="bg-white h-2 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: stats.aiTrained }}
                />
              </div>
            </div>
          </BrainSparkCard>
        </div>
      </div>
    </div>
  );
};

export default BrainSparkDashboard;