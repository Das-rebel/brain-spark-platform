/* Brain Spark Knowledge Management Platform - AI Chat Interface */
/* Implementation based on Figma design specifications */

import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from '../ui/Card/Card';
import GlassmorphismCard from '../ui/GlassmorphismCard';
import { Button } from '../ui/Button/Button';
import { Input } from '../ui/Input/Input';

interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  type: 'text' | 'suggestion' | 'action' | 'error';
  metadata?: {
    confidence?: number;
    sources?: Array<{
      type: 'bookmark' | 'learning-path' | 'collection';
      id: string;
      title: string;
      url?: string;
    }>;
    actions?: Array<{
      type: 'create-bookmark' | 'create-learning-path' | 'search' | 'organize';
      title: string;
      description: string;
    }>;
  };
}

interface AIChatInterfaceProps {
  onSendMessage?: (message: string) => void;
  onActionClick?: (action: any) => void;
  onSourceClick?: (source: any) => void;
  className?: string;
}

export const AIChatInterface: React.FC<AIChatInterfaceProps> = ({
  onSendMessage,
  onActionClick,
  onSourceClick,
  className = ''
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      content: "Hello! I'm your Brain Spark AI assistant. I can help you with:\n\n• Finding and organizing bookmarks\n• Creating learning paths\n• Answering questions about your content\n• Generating actionable tasks\n• Providing insights and recommendations\n\nWhat would you like to work on today?",
      sender: 'ai',
      timestamp: new Date(),
      type: 'text',
      metadata: {
        actions: [
          {
            type: 'create-bookmark',
            title: 'Save a new bookmark',
            description: 'Quickly save content from any platform'
          },
          {
            type: 'create-learning-path',
            title: 'Create a learning path',
            description: 'Build a structured learning journey'
          },
          {
            type: 'search',
            title: 'Search my content',
            description: 'Find specific bookmarks or topics'
          }
        ]
      }
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: inputValue,
      sender: 'user',
      timestamp: new Date(),
      type: 'text'
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: generateAIResponse(inputValue),
        sender: 'ai',
        timestamp: new Date(),
        type: 'text',
        metadata: {
          confidence: 92,
          sources: [
            {
              type: 'bookmark',
              id: 'bookmark-1',
              title: 'React Hooks Deep Dive',
              url: 'https://example.com/react-hooks'
            }
          ],
          actions: [
            {
              type: 'create-learning-path',
              title: 'Create React Hooks Path',
              description: 'Build a learning path for React Hooks'
            }
          ]
        }
      };

      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1500);

    onSendMessage?.(inputValue);
  };

  const generateAIResponse = (userInput: string): string => {
    const input = userInput.toLowerCase();
    
    if (input.includes('bookmark') || input.includes('save')) {
      return "I can help you save bookmarks! You can either:\n\n1. Use the quick capture button (Ctrl+B)\n2. Share a URL with me\n3. Tell me what content you want to save\n\nWhat would you like to bookmark?";
    }
    
    if (input.includes('learning') || input.includes('path')) {
      return "Great! I can help you create learning paths. Based on your bookmarks, I can suggest structured learning journeys. Would you like me to:\n\n• Create a path from your existing bookmarks\n• Suggest a new learning path for a topic\n• Organize your current learning materials";
    }
    
    if (input.includes('search') || input.includes('find')) {
      return "I can search through your bookmarks, collections, and learning paths. What are you looking for? I can search by:\n\n• Topic or keyword\n• Platform (Twitter, GitHub, etc.)\n• Content type (article, video, course)\n• Tags or categories";
    }
    
    return "I understand you're asking about that. Let me help you with that! I can assist with bookmarking, learning paths, content organization, and more. What specific aspect would you like to focus on?";
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleActionClick = (action: any) => {
    onActionClick?.(action);
  };

  const handleSourceClick = (source: any) => {
    onSourceClick?.(source);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Chat Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-actionable rounded-full flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold">Brain Spark AI</h3>
            <p className="text-sm text-muted-foreground">Your knowledge assistant</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" className="glassmorphism-light">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
            </svg>
          </Button>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[80%] ${message.sender === 'user' ? 'order-2' : 'order-1'}`}>
              <GlassmorphismCard
                className={`${
                  message.sender === 'user'
                    ? 'bg-primary/10 border-primary/20'
                    : 'bg-muted/50 border-border'
                }`}
              >
                <CardContent className="p-4">
                  {/* Message Content */}
                  <div className="whitespace-pre-wrap text-sm">{message.content}</div>
                  
                  {/* Message Metadata */}
                  <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
                    <span>{formatTime(message.timestamp)}</span>
                    {message.metadata?.confidence && (
                      <span className="flex items-center space-x-1">
                        <div className="w-12 h-1 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-actionable to-primary"
                            style={{ width: `${message.metadata.confidence}%` }}
                          />
                        </div>
                        <span>{message.metadata.confidence}%</span>
                      </span>
                    )}
                  </div>

                  {/* Sources */}
                  {message.metadata?.sources && message.metadata.sources.length > 0 && (
                    <div className="mt-3 space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">Sources:</p>
                      <div className="space-y-1">
                        {message.metadata.sources.map((source) => (
                          <button
                            key={source.id}
                            onClick={() => handleSourceClick(source)}
                            className="block w-full text-left p-2 rounded-md bg-muted/50 hover:bg-muted transition-colors text-xs"
                          >
                            <div className="flex items-center space-x-2">
                              <span className="text-primary">
                                {source.type === 'bookmark' ? '🔖' : 
                                 source.type === 'learning-path' ? '📚' : '📁'}
                              </span>
                              <span className="truncate">{source.title}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  {message.metadata?.actions && message.metadata.actions.length > 0 && (
                    <div className="mt-3 space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">Quick Actions:</p>
                      <div className="flex flex-wrap gap-2">
                        {message.metadata.actions.map((action, index) => (
                          <Button
                            key={index}
                            variant="outline"
                            size="sm"
                            onClick={() => handleActionClick(action)}
                            className="text-xs glassmorphism-light hover:glassmorphism"
                          >
                            {action.title}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </GlassmorphismCard>
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex justify-start">
            <GlassmorphismCard className="bg-muted/50 border-border">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                  </div>
                  <span className="text-sm text-muted-foreground">AI is thinking...</span>
                </div>
              </CardContent>
            </GlassmorphismCard>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-border">
        <div className="flex items-end space-x-3">
          <div className="flex-1">
            <Input
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything about your knowledge..."
              className="glassmorphism-light"
              disabled={isTyping}
            />
          </div>
          <Button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isTyping}
            className="relative overflow-hidden group"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-500" />
          </Button>
        </div>
        
        {/* Quick Suggestions */}
        <div className="flex flex-wrap gap-2 mt-3">
          {['Help me organize bookmarks', 'Create a learning path', 'Search my content', 'Generate actionables'].map((suggestion) => (
            <Button
              key={suggestion}
              variant="ghost"
              size="sm"
              onClick={() => setInputValue(suggestion)}
              className="text-xs glassmorphism-light hover:glassmorphism"
            >
              {suggestion}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AIChatInterface;
