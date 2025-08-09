import React, { useState, useRef, useEffect } from 'react';
import { BrainSparkCard } from './BrainSparkCard';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  metadata?: {
    bookmarksReferenced?: string[];
    suggestedActions?: string[];
    confidence?: number;
    provider?: string;
    cost?: number;
  };
}

interface AIChatInterfaceProps {
  onSendMessage?: (message: string) => Promise<string>;
  className?: string;
}

export const AIChatInterface: React.FC<AIChatInterfaceProps> = ({
  onSendMessage,
  className = ''
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: "Hello! I'm your personal Brain Spark knowledge assistant. I can help you explore your saved content, find connections between ideas, and suggest new learning paths. What would you like to know?",
      timestamp: new Date(Date.now() - 300000)
    },
    {
      id: '2',
      type: 'user',
      content: "Show me all my AI research from the past month and group them by topic",
      timestamp: new Date(Date.now() - 240000)
    },
    {
      id: '3',
      type: 'ai',
      content: "I found 47 AI research items from the past month! Here's how they group by topic:\n\n🧠 **Neural Networks (18 items)**\n📊 **Machine Learning (12 items)**\n🔍 **Computer Vision (8 items)**\n💬 **Natural Language Processing (9 items)**\n\nWould you like me to show detailed results for any specific category?",
      timestamp: new Date(Date.now() - 180000),
      metadata: {
        bookmarksReferenced: ['bookmark1', 'bookmark2'],
        confidence: 0.95,
        provider: 'treequest-cerebras'
      }
    }
  ]);

  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const suggestedQueries = [
    "Find my bookmarks about React development",
    "What are the trending topics in my feed?", 
    "Show me connections between my AI and design collections",
    "Summarize my reading from this week"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: newMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setNewMessage('');
    setIsTyping(true);
    setIsLoading(true);

    try {
      // If onSendMessage handler is provided, use it (for TreeQuest integration)
      let aiResponse = '';
      if (onSendMessage) {
        aiResponse = await onSendMessage(newMessage);
      } else {
        // Simulate AI response
        await new Promise(resolve => setTimeout(resolve, 1500));
        aiResponse = "I'm analyzing your request. Let me search through your knowledge base and provide you with the most relevant information...";
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: aiResponse,
        timestamp: new Date(),
        metadata: {
          confidence: 0.88,
          provider: 'treequest-openai',
          cost: 0.0001
        }
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 2).toString(),
        type: 'ai',
        content: "I apologize, but I encountered an error processing your request. Please try again.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatContent = (content: string) => {
    // Simple markdown-like formatting
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br />');
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-amber-50 to-pink-50 ${className}`}>
      {/* Header */}
      <div className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-indigo-700 rounded-xl flex items-center justify-center text-white text-lg">
              🤖
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-800">AI Knowledge Assistant</h2>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Active • Ready to help</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-6">
        <BrainSparkCard
          title="💬 Chat with your Knowledge"
          description="89% AI Trained • Powered by TreeQuest"
          gradient="primary"
          className="h-[600px] flex flex-col"
        >
          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.type === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm flex-shrink-0 ${
                  message.type === 'ai' 
                    ? 'bg-gradient-to-br from-purple-600 to-indigo-700' 
                    : 'bg-gray-600'
                }`}>
                  {message.type === 'ai' ? '🤖' : '👤'}
                </div>
                
                <div className={`max-w-[70%] ${message.type === 'user' ? 'text-right' : ''}`}>
                  <div className={`p-4 rounded-2xl text-sm ${
                    message.type === 'ai' 
                      ? 'bg-white/70 backdrop-blur-sm text-gray-800' 
                      : 'bg-white text-gray-800'
                  }`}>
                    <div 
                      dangerouslySetInnerHTML={{ 
                        __html: formatContent(message.content) 
                      }} 
                    />
                  </div>
                  
                  <div className="flex items-center gap-2 mt-1 px-1">
                    <span className="text-xs text-white/80">
                      {formatTime(message.timestamp)}
                    </span>
                    {message.metadata?.provider && (
                      <span className="text-xs text-white/60">
                        via {message.metadata.provider}
                      </span>
                    )}
                    {message.metadata?.confidence && (
                      <span className="text-xs text-white/60">
                        {Math.round(message.metadata.confidence * 100)}% confidence
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
            
            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-indigo-700 rounded-full flex items-center justify-center text-white text-sm">
                  🤖
                </div>
                <div className="bg-white/70 backdrop-blur-sm p-4 rounded-2xl">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Queries */}
          {messages.length <= 5 && (
            <div className="px-6 py-4 border-t border-white/20">
              <p className="text-sm text-white/90 mb-3">Try asking:</p>
              <div className="flex flex-wrap gap-2">
                {suggestedQueries.map((query, idx) => (
                  <button
                    key={idx}
                    onClick={() => setNewMessage(query)}
                    className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded-full text-xs text-white transition-colors"
                  >
                    {query}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="p-6 border-t border-white/20">
            <div className="flex gap-3">
              <textarea
                ref={inputRef}
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Ask about your knowledge..."
                className="flex-1 resize-none bg-white/20 backdrop-blur-sm rounded-xl px-4 py-3 text-white placeholder-white/70 border-0 focus:outline-none focus:ring-2 focus:ring-white/30"
                rows={1}
                disabled={isLoading}
              />
              <button
                onClick={handleSendMessage}
                disabled={!newMessage.trim() || isLoading}
                className={`w-12 h-12 rounded-xl flex items-center justify-center text-white transition-all ${
                  !newMessage.trim() || isLoading
                    ? 'bg-white/10 cursor-not-allowed opacity-50'
                    : 'bg-white/20 hover:bg-white/30 hover:scale-105'
                }`}
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <span className="text-lg">→</span>
                )}
              </button>
            </div>
            
            {/* TreeQuest Status */}
            <div className="mt-3 text-xs text-white/60 text-center">
              Powered by TreeQuest Multi-AI Orchestration • Cost-optimized routing
            </div>
          </div>
        </BrainSparkCard>
      </div>
    </div>
  );
};

export default AIChatInterface;