import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Navigation } from '../components/layout/Navigation';
import GlassmorphismCard from '../components/ui/GlassmorphismCard';
import PlatformIcon from '../components/ui/PlatformIcon';
import { Badge } from '../components/ui/Badge';

const EnhancedSearchPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState({
    platforms: [] as string[],
    dateRange: 'all',
    contentType: 'all'
  });

  // Mock search results
  const mockResults = [
    {
      id: '1',
      title: 'Advanced React Hooks Patterns',
      platform: 'medium',
      url: 'https://medium.com/...',
      description: 'Deep dive into advanced React hooks patterns including custom hooks, performance optimization, and state management best practices.',
      tags: ['react', 'hooks', 'javascript', 'frontend'],
      relevanceScore: 95,
      aiSummary: 'This comprehensive guide covers advanced React hooks patterns that improve code reusability and performance.',
      dateAdded: '2 days ago',
      readingTime: '8 min'
    },
    {
      id: '2',
      title: 'TypeScript Advanced Types',
      platform: 'github',
      url: 'https://github.com/...',
      description: 'Exploring advanced TypeScript types including conditional types, mapped types, and template literal types.',
      tags: ['typescript', 'types', 'advanced'],
      relevanceScore: 89,
      aiSummary: 'Learn about TypeScript\'s powerful type system features that enable better type safety and developer experience.',
      dateAdded: '1 week ago',
      readingTime: '12 min'
    },
    {
      id: '3',
      title: 'AI in Software Development',
      platform: 'reddit',
      url: 'https://reddit.com/...',
      description: 'Discussion about how AI tools are transforming modern software development workflows and practices.',
      tags: ['ai', 'development', 'tools', 'future'],
      relevanceScore: 87,
      aiSummary: 'Community insights on AI\'s impact on development processes, from code generation to testing and deployment.',
      dateAdded: '3 days ago',
      readingTime: '5 min'
    },
    {
      id: '4',
      title: 'Node.js Performance Optimization',
      platform: 'dev-to',
      url: 'https://dev.to/...',
      description: 'Comprehensive guide to optimizing Node.js applications for better performance and scalability.',
      tags: ['nodejs', 'performance', 'backend', 'optimization'],
      relevanceScore: 82,
      aiSummary: 'Practical techniques for improving Node.js application performance including memory management and async patterns.',
      dateAdded: '5 days ago',
      readingTime: '15 min'
    }
  ];

  const handleSearch = async (query: string) => {
    if (!query.trim()) return;

    setIsSearching(true);
    setSearchQuery(query);

    // Simulate AI-powered search
    setTimeout(() => {
      setSearchResults(mockResults);
      setIsSearching(false);
    }, 1500);
  };

  const handleFilterChange = (filterType: string, value: string) => {
    setSelectedFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const quickSearches = [
    { label: 'React Patterns', query: 'react design patterns' },
    { label: 'AI Development', query: 'artificial intelligence software development' },
    { label: 'TypeScript Tips', query: 'typescript advanced techniques' },
    { label: 'Performance', query: 'web performance optimization' }
  ];

  return (
    <div className="min-h-screen">
      <Navigation />

      {/* Hero Section with Search */}
      <div className="relative bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-white/5 via-transparent to-white/5" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.1),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(233,30,99,0.15),transparent)]" />

        <div className="relative max-w-4xl mx-auto px-6 py-16">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-blue-500/20 backdrop-blur-sm rounded-3xl flex items-center justify-center mx-auto mb-6">
              <span className="text-4xl">🔍</span>
            </div>
            <h1 className="text-4xl font-bold mb-4">AI-Powered Semantic Search</h1>
            <p className="text-xl text-blue-200 max-w-2xl mx-auto">
              Find anything in your knowledge base with intelligent understanding and contextual results
            </p>
          </div>

          {/* Search Input */}
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <input
                type="text"
                placeholder="Ask anything about your saved content..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
                className="w-full px-6 py-4 text-lg bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              />
              <button
                onClick={() => handleSearch(searchQuery)}
                disabled={isSearching}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 px-6 py-2 bg-pink-500 hover:bg-pink-600 rounded-xl font-medium transition-colors duration-200 disabled:opacity-50"
              >
                {isSearching ? '🔄' : '🔍'} Search
              </button>
            </div>

            {/* Quick Search Suggestions */}
            <div className="flex flex-wrap justify-center gap-3 mt-6">
              {quickSearches.map((suggestion) => (
                <button
                  key={suggestion.label}
                  onClick={() => handleSearch(suggestion.query)}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-xl text-sm font-medium transition-colors duration-200"
                >
                  {suggestion.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8 bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 min-h-screen">
        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                🔍 Search Results ({searchResults.length})
              </h2>
              <Badge className="bg-blue-100 text-blue-700">
                AI-Powered Search
              </Badge>
            </div>

            <div className="space-y-4">
              {searchResults.map((result) => (
                <GlassmorphismCard
                  key={result.id}
                  variant="elevated"
                  className="cursor-pointer hover:scale-[1.01] transition-all duration-200"
                >
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0 mt-1">
                      <PlatformIcon platform={result.platform} size="md" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-800 mb-1 hover:text-pink-600 transition-colors">
                            {result.title}
                          </h3>
                          <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                            {result.description}
                          </p>
                          <div className="flex items-center space-x-4 text-xs text-gray-500 mb-3">
                            <span>{result.dateAdded}</span>
                            <span>{result.readingTime} read</span>
                            <div className="flex space-x-1">
                              {result.tags.slice(0, 3).map((tag: string) => (
                                <span key={tag} className="px-2 py-1 bg-pink-100 text-pink-700 rounded-full">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg mb-3">
                            <strong>AI Summary:</strong> {result.aiSummary}
                          </div>
                          <div className="flex items-center justify-between">
                            <Badge className="bg-green-100 text-green-700">
                              {result.relevanceScore}% relevant
                            </Badge>
                            <div className="flex space-x-2">
                              <button className="p-2 text-gray-400 hover:text-pink-500 transition-colors">
                                ⭐
                              </button>
                              <button className="p-2 text-gray-400 hover:text-blue-500 transition-colors">
                                🔗
                              </button>
                              <button className="p-2 text-gray-400 hover:text-green-500 transition-colors">
                                📖
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </GlassmorphismCard>
              ))}
            </div>
          </div>
        )}

        {/* AI Search Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <GlassmorphismCard variant="elevated" className="text-center p-6">
            <div className="space-y-4">
              <div className="text-4xl">🧠</div>
              <h3 className="text-lg font-semibold text-gray-800">Semantic Understanding</h3>
              <p className="text-sm text-gray-600">
                AI understands context and meaning, not just keywords
              </p>
              <div className="flex justify-center space-x-1">
                {['🔍', '🤖', '📊'].map((icon, i) => (
                  <span key={i} className="text-2xl">{icon}</span>
                ))}
              </div>
            </div>
          </GlassmorphismCard>

          <GlassmorphismCard variant="elevated" className="text-center p-6">
            <div className="space-y-4">
              <div className="text-4xl">⚡</div>
              <h3 className="text-lg font-semibold text-gray-800">Instant Results</h3>
              <p className="text-sm text-gray-600">
                Fast, relevant results with AI-powered ranking
              </p>
              <div className="text-xs text-gray-500">
                Average response: 0.3s
              </div>
            </div>
          </GlassmorphismCard>

          <GlassmorphismCard variant="elevated" className="text-center p-6">
            <div className="space-y-4">
              <div className="text-4xl">🎯</div>
              <h3 className="text-lg font-semibold text-gray-800">Personalized</h3>
              <p className="text-sm text-gray-600">
                Results tailored to your learning preferences
              </p>
              <div className="text-xs text-gray-500">
                Learns from your behavior
              </div>
            </div>
          </GlassmorphismCard>
        </div>

        {/* Recent Searches */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">🕐 Recent Searches</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              'React hooks patterns',
              'TypeScript advanced types',
              'Node.js performance',
              'AI development tools'
            ].map((search, index) => (
              <GlassmorphismCard
                key={index}
                variant="subtle"
                className="text-center cursor-pointer hover:scale-105 transition-transform duration-200"
              >
                <div className="p-4">
                  <div className="text-sm font-medium text-gray-800 mb-2">🔍</div>
                  <div className="text-sm text-gray-600">{search}</div>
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
                <p className="text-sm text-gray-600">Explore all your saved content</p>
              </div>
            </GlassmorphismCard>
          </Link>

          <Link to="/analytics">
            <GlassmorphismCard variant="elevated" className="text-center cursor-pointer hover:scale-105 transition-transform duration-200">
              <div className="space-y-3">
                <div className="text-3xl">📊</div>
                <h3 className="font-semibold text-gray-800">View Analytics</h3>
                <p className="text-sm text-gray-600">See your learning insights</p>
              </div>
            </GlassmorphismCard>
          </Link>

          <Link to="/smart-actions">
            <GlassmorphismCard variant="elevated" className="text-center cursor-pointer hover:scale-105 transition-transform duration-200">
              <div className="space-y-3">
                <div className="text-3xl">🤖</div>
                <h3 className="font-semibold text-gray-800">AI Actions</h3>
                <p className="text-sm text-gray-600">Get intelligent recommendations</p>
              </div>
            </GlassmorphismCard>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default EnhancedSearchPage;
