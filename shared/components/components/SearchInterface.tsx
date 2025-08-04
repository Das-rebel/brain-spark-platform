import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Button } from './ui/button';

interface SearchResult {
  id: string;
  title: string;
  description: string;
  source: string;
  time: string;
  tags: string[];
  icon: string;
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
      icon: '📄',
      iconColor: 'bg-red-500'
    },
    {
      id: '2',
      title: 'Thread: Latest Breakthroughs in Neural Architecture Search',
      description: 'Comprehensive thread discussing recent advances in automated neural network design and optimization techniques...',
      source: 'twitter.com',
      time: '1 week ago',
      tags: ['Twitter Thread', 'NAS'],
      icon: '🐦',
      iconColor: 'bg-blue-500'
    },
    {
      id: '3',
      title: 'PyTorch Implementation: Multi-Head Attention',
      description: 'Clean, well-documented implementation of multi-head attention mechanism with detailed comments and examples...',
      source: 'github.com',
      time: '3 days ago',
      tags: ['Code', 'PyTorch'],
      icon: '💻',
      iconColor: 'bg-gray-800'
    },
    {
      id: '4',
      title: 'The Future of AI: Multimodal Learning',
      description: 'Exploring how combining vision, language, and audio is creating more capable AI systems...',
      source: 'medium.com',
      time: '5 days ago',
      tags: ['AI Trends', 'Multimodal'],
      icon: '📝',
      iconColor: 'bg-green-600'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-white border-b p-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl mb-4">🔍 Smart Search</h2>
          
          {/* Search Bar */}
          <div className="flex items-center bg-muted rounded-full p-3 mb-4">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white mr-3">
              🔍
            </div>
            <Input
              type="text"
              placeholder="Ask anything about your saved content..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-none bg-transparent text-base flex-1"
            />
          </div>

          {/* Filters */}
          <div className="flex gap-2 mb-6 flex-wrap">
            {filters.map((filter) => (
              <Button
                key={filter}
                variant={activeFilter === filter ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveFilter(filter)}
                className={`rounded-full text-sm ${
                  activeFilter === filter 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-muted hover:bg-accent border-border'
                }`}
              >
                {filter}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-6 max-w-4xl mx-auto">
        <div className="mb-4 text-sm text-muted-foreground">
          Found {searchResults.length} results for "{searchQuery}"
        </div>
        
        {/* Search Results */}
        <div className="space-y-4">
          {searchResults.map((result) => (
            <Card key={result.id} className="brain-spark-hover cursor-pointer">
              <CardContent className="p-4">
                <div className="flex gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white ${result.iconColor}`}>
                    {result.icon}
                  </div>
                  <div className="flex-1">
                    <h4 className="mb-2 text-lg">{result.title}</h4>
                    <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
                      {result.description}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{result.source}</span>
                      <span>•</span>
                      <span>{result.time}</span>
                      <span>•</span>
                      <div className="flex gap-1">
                        {result.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Load More */}
        <div className="text-center mt-8">
          <Button variant="outline" size="lg">
            Load More Results
          </Button>
        </div>
      </div>
    </div>
  );
}