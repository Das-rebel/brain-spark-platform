import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { PlatformIcon } from './ui/platform-icons';

interface SearchResult {
  id: string;
  title: string;
  description: string;
  source: string;
  time: string;
  tags: string[];
  platform: 'arxiv' | 'twitter' | 'github' | 'medium';
  iconColor: string;
}

export function SearchInterface() {
  const [searchQuery, setSearchQuery] = useState('AI research papers from last month');
  const [activeFilter, setActiveFilter] = useState('All Content');

  const filters = [
    'All Content', 'Articles', 'Videos', 'Tweets', 'Code', 'Images', 'This Week', 'Bookmarked'
  ];

  const searchResults: SearchResult[] = [
    {
      id: '1',
      title: 'Attention Is All You Need - Transformer Architecture',
      description: 'Groundbreaking paper introducing the Transformer model that revolutionized NLP and became the foundation for GPT and BERT...',
      source: 'arxiv.org',
      time: '2 days ago',
      tags: ['AI Research', 'Deep Learning'],
      platform: 'arxiv',
      iconColor: 'bg-red-500'
    },
    {
      id: '2',
      title: 'Thread: Latest Breakthroughs in Neural Architecture Search',
      description: 'Comprehensive thread discussing recent advances in automated neural network design and optimization techniques...',
      source: 'twitter.com',
      time: '1 week ago',
      tags: ['Twitter Thread', 'NAS'],
      platform: 'twitter',
      iconColor: 'bg-blue-500'
    },
    {
      id: '3',
      title: 'PyTorch Implementation: Multi-Head Attention',
      description: 'Clean, well-documented implementation of multi-head attention mechanism with detailed comments and examples...',
      source: 'github.com',
      time: '3 days ago',
      tags: ['Code', 'PyTorch'],
      platform: 'github',
      iconColor: 'bg-gray-800'
    },
    {
      id: '4',
      title: 'The Future of AI: Multimodal Learning',
      description: 'Exploring how combining vision, language, and audio is creating more capable AI systems...',
      source: 'medium.com',
      time: '5 days ago',
      tags: ['AI Trends', 'Multimodal'],
      platform: 'medium',
      iconColor: 'bg-green-600'
    }
  ];

  const platformIcons = {
    arxiv: { icon: '📄', color: 'bg-red-500' },
    twitter: { icon: '🐦', color: 'bg-blue-500' },
    github: { icon: '🐙', color: 'bg-gray-800' },
    medium: { icon: '📝', color: 'bg-green-600' }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-white border-b p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center text-white">
              🔍
            </div>
            <h2 className="text-2xl font-semibold">Smart Search</h2>
          </div>
          
          {/* Enhanced Search Bar */}
          <div className="relative mb-4">
            <div className="flex items-center bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl p-4 border border-blue-100">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-white mr-4 shadow-md">
                🔍
              </div>
              <Input
                type="text"
                placeholder="Ask anything about your saved content..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border-none bg-transparent text-base flex-1 placeholder:text-blue-600/60"
              />
              {/* AI Suggestion Highlight */}
              <div className="flex items-center gap-2 text-xs text-green-600 bg-green-50 px-3 py-1 rounded-full border border-green-200">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                AI Enhanced
              </div>
            </div>
          </div>

          {/* Enhanced Content Type Filters */}
          <div className="flex gap-2 mb-6 flex-wrap">
            {filters.map((filter) => {
              const isActive = activeFilter === filter;
              return (
                <Button
                  key={filter}
                  variant={isActive ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveFilter(filter)}
                  className={`rounded-full text-sm transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md hover:shadow-lg' 
                      : 'bg-white hover:bg-gray-50 border-gray-200 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {filter === 'All Content' && isActive && <span className="mr-1">🌟</span>}
                  {filter}
                </Button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="p-6 max-w-4xl mx-auto">
        <div className="mb-4 text-sm text-muted-foreground">
          Found {searchResults.length} results for "{searchQuery}"
        </div>
        
        {/* Enhanced Search Results */}
        <div className="space-y-4">
          {searchResults.map((result, index) => {
            const platformIcon = platformIcons[result.platform];
            const isHighlighted = index === 0; // First result gets AI highlight
            
            return (
              <Card 
                key={result.id} 
                className={`group cursor-pointer transition-all duration-200 hover:shadow-md hover:-translate-y-1 ${
                  isHighlighted ? 'ring-2 ring-green-200 bg-green-50/50' : 'hover:bg-gray-50'
                }`}
              >
                <CardContent className="p-6">
                  <div className="flex gap-4">
                    {/* Platform Icon */}
                    <div className="relative">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-md ${platformIcon.color} group-hover:scale-105 transition-transform`}>
                        {platformIcon.icon}
                      </div>
                      {/* AI Enhancement Indicator */}
                      {isHighlighted && (
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center text-white text-xs animate-pulse">
                          ✨
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="text-lg font-semibold group-hover:text-blue-600 transition-colors">
                          {result.title}
                        </h4>
                        {isHighlighted && (
                          <Badge className="bg-green-100 text-green-800 border-green-200 text-xs">
                            <span className="mr-1">🤖</span>
                            AI Recommended
                          </Badge>
                        )}
                      </div>
                      
                      <p className="text-muted-foreground text-sm mb-4 leading-relaxed">
                        {result.description}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <span className={`w-2 h-2 rounded-full ${platformIcon.color}`}></span>
                            <span className="font-medium">{result.source}</span>
                          </div>
                          <span>•</span>
                          <span>{result.time}</span>
                          <span>•</span>
                          <div className="flex gap-1">
                            {result.tags.map((tag, tagIndex) => (
                              <Badge 
                                key={tag} 
                                variant="secondary" 
                                className={`text-xs hover:bg-primary/20 transition-colors ${
                                  tagIndex === 0 && tag.includes('Research') ? 'bg-pink-100 text-pink-700' :
                                  tagIndex === 0 && tag.includes('Twitter') ? 'bg-blue-100 text-blue-700' :
                                  tagIndex === 0 && tag.includes('Code') ? 'bg-gray-100 text-gray-700' :
                                  tagIndex === 0 && tag.includes('AI Trends') ? 'bg-green-100 text-green-700' : ''
                                }`}
                              >
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        
                        {/* Action buttons */}
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button size="sm" variant="ghost" className="h-8 px-3 text-xs">
                            📋 Save
                          </Button>
                          <Button size="sm" variant="ghost" className="h-8 px-3 text-xs">
                            🔗 Open
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Enhanced Load More */}
        <div className="text-center mt-8 space-y-4">
          <Button variant="outline" size="lg" className="bg-white hover:bg-gray-50 border-gray-200 hover:border-gray-300 transition-all">
            <span className="mr-2">📚</span>
            Load More Results
          </Button>
          
          {/* AI Search Tips */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4 max-w-2xl mx-auto">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-green-600">💡</span>
              <h4 className="text-sm font-medium text-green-800">AI Search Tips</h4>
            </div>
            <p className="text-xs text-green-700">
              Try asking: "Show me recent papers about transformers" or "Find code examples for attention mechanisms"
            </p>
          </div>
        </div>
      </div>

      {/* Floating AI Assistant */}
      <div className="fixed bottom-6 right-6 z-50">
        <Button 
          size="lg"
          className="w-14 h-14 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110"
        >
          <span className="text-2xl animate-pulse">⚡</span>
        </Button>
      </div>

      {/* AI Chat Bubble */}
      <div className="fixed bottom-24 right-6 z-40">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-4 max-w-xs transform scale-0 origin-bottom-right transition-transform duration-300 hover:scale-100">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center text-white animate-bounce">
              🤖
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-800 mb-2">
                💭 Need help finding something specific?
              </p>
              <Button size="sm" variant="outline" className="text-xs">
                Ask AI Assistant
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}