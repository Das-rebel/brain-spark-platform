import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BrainSparkCard, BrainSparkStatCard, BrainSparkFeatureCard, BrainSparkActionCard } from '../components/BrainSparkCard';
import { Navigation } from '../components/layout/Navigation';
import { useIntersectionObserver } from '../hooks/useIntersectionObserver';
import { useRAFAnimation, easings } from '../hooks/useRAFAnimation';
import { useTheme } from '../components/ThemeProvider';
import PerformanceMonitor from '../components/PerformanceMonitor';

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
  const [showPerfMonitor, setShowPerfMonitor] = useState(false);

  // Intersection Observer hooks
  const { elementRef: statsRef, isIntersecting: statsVisible } = useIntersectionObserver({
    threshold: 0.2,
    className: 'revealed'
  });

  const { elementRef: featuresRef, isIntersecting: featuresVisible } = useIntersectionObserver({
    threshold: 0.1,
    className: 'revealed'
  });

  const { elementRef: actionsRef, isIntersecting: actionsVisible } = useIntersectionObserver({
    threshold: 0.2,
    className: 'revealed'
  });

  // RAF Animation hook for smooth logo animation
  const logoAnimation = useRAFAnimation({
    duration: 2000,
    easing: easings.easeOutCubic,
    onUpdate: (progress) => {
      const scale = 1 + (progress * 0.1);
      const opacity = 0.7 + (progress * 0.3);
      // Animation logic would be applied to elements
    },
    autoStart: true
  });

  // Theme hook
  const { theme, toggleTheme, themes, setTheme } = useTheme();

  // Mock dashboard data
  const stats: DashboardStats = {
    totalItems: '2.8k',
    thisWeek: '47',
    readingTime: '24h',
    aiTrained: '94%'
  };

  const features: FeatureHighlight[] = [
    {
      id: 'bookmarks',
      title: 'Smart Bookmarks',
      description: 'AI-curated bookmark collections with learning paths and beautiful organization',
      icon: '📚',
      onClick: () => console.log('Navigate to bookmarks')
    },
    {
      id: 'search',
      title: 'Semantic Search',
      description: 'Find anything with AI-powered natural language understanding and smart suggestions',
      icon: '🔍',
      onClick: () => console.log('Navigate to search')
    },
    {
      id: 'smart-actions',
      title: 'AI Smart Actions',
      description: 'Chat with your saved knowledge using natural language queries and get intelligent responses',
      icon: '🤖',
      onClick: () => console.log('Navigate to smart actions')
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
    <div className="min-h-screen">
      <Navigation />

      {/* Enhanced Hero Section with Dynamic Gradients */}
      <div
        className={`
          relative brain-spark-gradient-animated text-white
          transition-all duration-1000 ease-out overflow-hidden brain-spark-performance
          ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
        `}
      >
        {/* Enhanced Background Effects */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/5 via-transparent to-white/5" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.1),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(233,30,99,0.15),transparent)]" />
        <div className="absolute inset-0 brain-spark-shimmer opacity-20" />

        {/* Floating particles effect */}
        <div className="absolute inset-0">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-white/20 rounded-full animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${2 + Math.random() * 2}s`
              }}
            />
          ))}
        </div>
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/5 via-transparent to-white/5" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.1),transparent)]" />
        
        <div className="relative max-w-4xl mx-auto px-6 py-12 text-center">
          {/* Enhanced App Icons with Advanced Effects */}
          <div className="flex justify-center items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-pink-200/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-2xl brain-spark-magnetic brain-spark-glow">
              🧠
            </div>
            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-2xl brain-spark-liquid">
              ✨
            </div>
          </div>
          
          {/* Enhanced Title */}
          <h1 className="brain-spark-typography-hero text-white mb-3 tracking-wide">
            Brain Spark
          </h1>
          <p className="brain-spark-typography-subtitle text-pink-200 mb-4">
            Knowledge Management
          </p>
          <p className="brain-spark-typography-body text-white/90 mb-8 max-w-2xl mx-auto">
            Your digital knowledge companion. Organize, discover, and connect your thoughts
            with Japanese stationery elegance and modern AI intelligence.
          </p>
          
          {/* Enhanced CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
            <Link
              to="/search"
              className="brain-spark-button-enhanced px-6 py-3 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-xl font-medium inline-block text-center"
            >
              🔗 Explore Knowledge
            </Link>
            <Link
              to="/smart-actions"
              className="brain-spark-button-enhanced px-6 py-3 bg-pink-200/80 hover:bg-pink-200 text-pink-900 rounded-xl font-medium inline-block text-center"
            >
              📱 Quick Actions
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 min-h-screen">
        {/* Enhanced Greeting and Time */}
        <div className="mb-8 stagger-animation">
          <h2 className="brain-spark-typography-title text-gray-800 mb-2">
            {getGreeting()}! 🌟
          </h2>
          <p className="brain-spark-typography-body text-gray-600">
            {currentTime.toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </p>
        </div>

        {/* Enhanced Quick Stats with Intersection Observer */}
        <div
          ref={statsRef}
          className="mb-8 stagger-animation brain-spark-reveal-scale"
        >
          <h3 className="brain-spark-typography-title text-gray-800 mb-4">📊 Quick Overview</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="stagger-animation">
              <BrainSparkStatCard
                value={stats.totalItems}
                label="Total Items"
                change="+18%"
                icon="📚"
                className="brain-spark-card-advanced"
              />
            </div>
            <div className="stagger-animation">
              <BrainSparkStatCard
                value={stats.thisWeek}
                label="This Week"
                change="+8%"
                icon="⭐"
                className="brain-spark-card-advanced"
              />
            </div>
            <div className="stagger-animation">
              <BrainSparkStatCard
                value={stats.readingTime}
                label="Reading Time"
                change="+2.5h"
                icon="⏱️"
                className="brain-spark-card-advanced"
              />
            </div>
            <div className="stagger-animation">
              <BrainSparkStatCard
                value={stats.aiTrained}
                label="AI Trained"
                change="+5%"
                icon="🧠"
                className="brain-spark-card-advanced"
              />
            </div>
          </div>
        </div>

        {/* Enhanced Feature Highlights with Intersection Observer */}
        <div
          ref={featuresRef}
          className="mb-8 stagger-animation brain-spark-reveal"
        >
          <h3 className="brain-spark-typography-title text-gray-800 mb-4">✨ Explore Features</h3>
          <div className="grid md:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <div key={feature.id} className="stagger-animation">
                <Link to={`/${feature.id}`}>
                  <BrainSparkFeatureCard
                    title={feature.title}
                    description={feature.description}
                    icon={feature.icon}
                    onClick={feature.onClick}
                    className="brain-spark-card-advanced glassmorphism-card"
                  />
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Enhanced Quick Actions with Intersection Observer */}
        <div
          ref={actionsRef}
          className="grid md:grid-cols-2 gap-6 mb-8 brain-spark-reveal-left"
        >
          <div className="stagger-animation">
            <h3 className="brain-spark-typography-title text-gray-800 mb-4">🚀 Quick Actions</h3>
            <div className="space-y-4">
              {quickActions.map((action, index) => (
                <div key={index} className="stagger-animation">
                  <BrainSparkActionCard
                    title={action.title}
                    description={action.description}
                    icon={action.icon}
                    action={action.action}
                    onClick={action.onClick}
                    className="brain-spark-card-advanced glassmorphism-card"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Enhanced Japanese Quote Card */}
          <div className="stagger-animation">
            <h3 className="brain-spark-typography-title text-gray-800 mb-4 brain-spark-neon">🎌 Wisdom</h3>
            <BrainSparkCard
              title="「知識は力なり」"
              description="Knowledge is power"
              gradient="gold"
              className="h-full brain-spark-card-advanced glassmorphism-enhanced washi-paper brain-spark-morphing-shadow"
            >
              <div className="flex justify-center mt-4">
                <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center text-white brain-spark-typography-title shadow-lg brain-spark-liquid">
                  智
                </div>
              </div>
            </BrainSparkCard>
          </div>
        </div>

        {/* Enhanced AI Training Progress */}
        <div className="mb-8 stagger-animation">
          <BrainSparkCard
            title="AI Training Progress"
            description="Your personal AI is learning your preferences and improving recommendations"
            icon="🤖"
            gradient="primary"
            className="w-full brain-spark-card-advanced glassmorphism-enhanced"
          >
            <div className="mt-4">
              <div className="flex justify-between mb-2">
                <span className="brain-spark-typography-caption text-white/90">Training Completion</span>
                <span className="brain-spark-typography-caption text-white font-medium">{stats.aiTrained}</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-pink-400 to-pink-600 h-3 rounded-full transition-all duration-1000 ease-out shadow-lg"
                  style={{ width: stats.aiTrained }}
                />
              </div>
            </div>
          </BrainSparkCard>
        </div>

        {/* Advanced Controls */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                Theme: <span className="font-semibold capitalize">{theme}</span>
              </div>
              <div className="flex space-x-2">
                {themes.map((themeOption) => (
                  <button
                    key={themeOption}
                    onClick={() => setTheme(themeOption)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${
                      theme === themeOption
                        ? 'bg-pink-500 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {themeOption}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowPerfMonitor(!showPerfMonitor)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors duration-200"
              >
                {showPerfMonitor ? 'Hide' : 'Show'} Performance
              </button>

              <button
                onClick={toggleTheme}
                className="px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-medium transition-colors duration-200"
              >
                🔄 Switch Theme
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Monitor */}
      <PerformanceMonitor
        isVisible={showPerfMonitor}
        position="top-right"
        showMemory={true}
        showRenderTime={true}
      />
    </div>
  );
};

export default BrainSparkDashboard;