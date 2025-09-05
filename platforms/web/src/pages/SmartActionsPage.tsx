import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Navigation } from '../components/layout/Navigation';
import GlassmorphismCard from '../components/ui/GlassmorphismCard';
import { Badge } from '../components/ui/Badge';

interface Message {
  id: string;
  content: string;
  type: 'user' | 'ai';
  timestamp: Date;
  suggestions?: string[];
}

const SmartActionsPage: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: 'Hello! I\'m your AI knowledge assistant. I can help you with:\n\n• Finding information in your bookmarks\n• Creating learning plans\n• Getting insights from your reading\n• Answering questions about your saved content\n\nWhat would you like to explore?',
      type: 'ai',
      timestamp: new Date(),
      suggestions: [
        'What are my top learning topics?',
        'Create a study plan for React',
        'Find articles about AI development',
        'Summarize my recent bookmarks'
      ]
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputMessage,
      type: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: generateAIResponse(inputMessage),
        type: 'ai',
        timestamp: new Date(),
        suggestions: getSuggestions(inputMessage)
      };

      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 2000);
  };

  const generateAIResponse = (userInput: string): string => {
    const responses = [
      "Based on your bookmarks, I found several relevant articles about that topic. Here are the most relevant ones:\n\n📚 React Performance Optimization\n📚 Advanced TypeScript Patterns\n📚 Modern JavaScript Frameworks\n\nWould you like me to summarize any of these?",
      "I can see you've been focusing on React development lately. Based on your reading patterns, I recommend exploring:\n\n🎯 Advanced React Hooks\n🎯 State Management Solutions\n🎯 React Performance Best Practices\n\nWould you like me to create a learning path for these topics?",
      "Your knowledge base contains excellent resources on AI and machine learning. I found these particularly relevant:\n\n🤖 Machine Learning Fundamentals\n🤖 Neural Networks Deep Dive\n🤖 AI Ethics and Applications\n\nShall I organize these into a study sequence?",
      "I notice you've saved content about web development, DevOps, and cloud technologies. Here's what I recommend:\n\n☁️ Cloud Architecture Patterns\n☁️ DevOps Best Practices\n☁️ Microservices Design\n\nWould you like me to create a comprehensive learning roadmap?"
    ];

    return responses[Math.floor(Math.random() * responses.length)];
  };

  const getSuggestions = (userInput: string): string[] => {
    return [
      'Show me related bookmarks',
      'Create a learning path',
      'Find similar content',
      'Get a summary'
    ];
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputMessage(suggestion);
  };

  const quickActions = [
    {
      icon: '📚',
      title: 'Explore Bookmarks',
      description: 'Browse your saved content',
      action: 'View All'
    },
    {
      icon: '🎯',
      title: 'Learning Goals',
      description: 'Set and track your objectives',
      action: 'Create Plan'
    },
    {
      icon: '📊',
      title: 'Analytics',
      description: 'View your learning insights',
      action: 'View Stats'
    },
    {
      icon: '🔍',
      title: 'Smart Search',
      description: 'Find content with AI',
      action: 'Search Now'
    }
  ];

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
            <div className="w-16 h-16 bg-green-500/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
              <span className="text-3xl">🤖</span>
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2">AI Knowledge Assistant</h1>
              <p className="text-xl text-green-200">Chat with your saved knowledge using natural language</p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <GlassmorphismCard variant="default" className="text-center">
              <div className="text-2xl font-bold text-green-400 mb-1">247</div>
              <div className="text-sm text-white/80">Bookmarks Indexed</div>
            </GlassmorphismCard>

            <GlassmorphismCard variant="default" className="text-center">
              <div className="text-2xl font-bold text-blue-400 mb-1">89</div>
              <div className="text-sm text-white/80">AI Interactions</div>
            </GlassmorphismCard>

            <GlassmorphismCard variant="default" className="text-center">
              <div className="text-2xl font-bold text-purple-400 mb-1">94%</div>
              <div className="text-sm text-white/80">Response Accuracy</div>
            </GlassmorphismCard>

            <GlassmorphismCard variant="default" className="text-center">
              <div className="text-2xl font-bold text-pink-400 mb-1">0.3s</div>
              <div className="text-sm text-white/80">Avg Response Time</div>
            </GlassmorphismCard>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8 bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 min-h-screen">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Chat Interface */}
          <div className="lg:col-span-2">
            <GlassmorphismCard variant="elevated" className="h-[600px] flex flex-col">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-800">💬 AI Conversation</h2>
                <p className="text-sm text-gray-600">Ask me anything about your knowledge base</p>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                        message.type === 'user'
                          ? 'bg-pink-500 text-white'
                          : 'bg-white text-gray-800 shadow-md'
                      }`}
                    >
                      <div className="text-sm whitespace-pre-line">{message.content}</div>
                      <div className="text-xs mt-2 opacity-70">
                        {message.timestamp.toLocaleTimeString()}
                      </div>
                      {message.suggestions && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {message.suggestions.map((suggestion, index) => (
                            <button
                              key={index}
                              onClick={() => handleSuggestionClick(suggestion)}
                              className="text-xs px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
                            >
                              {suggestion}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white text-gray-800 px-4 py-2 rounded-2xl shadow-md">
                      <div className="flex items-center space-x-2">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                        <span className="text-sm">AI is thinking...</span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-6 border-t border-gray-200">
                <div className="flex space-x-3">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Ask me anything about your knowledge..."
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!inputMessage.trim() || isTyping}
                    className="px-6 py-3 bg-pink-500 hover:bg-pink-600 text-white rounded-xl font-medium transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Send
                  </button>
                </div>
              </div>
            </GlassmorphismCard>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* AI Capabilities */}
            <GlassmorphismCard variant="elevated" className="p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">🧠 AI Capabilities</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-sm">🔍</span>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-800">Smart Search</div>
                    <div className="text-xs text-gray-600">Find content semantically</div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-sm">📝</span>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-800">Content Summaries</div>
                    <div className="text-xs text-gray-600">AI-generated summaries</div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <span className="text-sm">🎯</span>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-800">Learning Paths</div>
                    <div className="text-xs text-gray-600">Personalized recommendations</div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                    <span className="text-sm">📊</span>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-800">Analytics</div>
                    <div className="text-xs text-gray-600">Learning insights</div>
                  </div>
                </div>
              </div>
            </GlassmorphismCard>

            {/* Quick Actions */}
            <GlassmorphismCard variant="elevated" className="p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">⚡ Quick Actions</h3>
              <div className="space-y-3">
                {quickActions.map((action, index) => (
                  <Link key={index} to={`/${action.title.toLowerCase().replace(/\s+/g, '-')}`}>
                    <div className="flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors">
                      <div className="flex items-center space-x-3">
                        <span className="text-xl">{action.icon}</span>
                        <div>
                          <div className="text-sm font-medium text-gray-800">{action.title}</div>
                          <div className="text-xs text-gray-600">{action.description}</div>
                        </div>
                      </div>
                      <Badge className="bg-pink-100 text-pink-700 text-xs">{action.action}</Badge>
                    </div>
                  </Link>
                ))}
              </div>
            </GlassmorphismCard>

            {/* Recent Conversations */}
            <GlassmorphismCard variant="elevated" className="p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">💬 Recent Conversations</h3>
              <div className="space-y-3">
                {[
                  { topic: 'React Development', time: '2 hours ago' },
                  { topic: 'AI Learning Paths', time: '1 day ago' },
                  { topic: 'TypeScript Tips', time: '3 days ago' }
                ].map((conversation, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                    <span className="text-lg">💭</span>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-800">{conversation.topic}</div>
                      <div className="text-xs text-gray-600">{conversation.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </GlassmorphismCard>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartActionsPage;
