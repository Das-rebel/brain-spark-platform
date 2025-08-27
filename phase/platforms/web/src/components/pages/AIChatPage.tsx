/* Brain Spark Knowledge Management Platform - AI Chat Page */
/* Implementation based on Figma design specifications */

import React, { useState } from 'react';
import AIChatInterface from '../ai/AIChatInterface';
import { Card, CardContent, CardHeader } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';

interface AIChatPageProps {
  className?: string;
}

export const AIChatPage: React.FC<AIChatPageProps> = ({ className = '' }) => {
  const [chatHistory, setChatHistory] = useState<any[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleSendMessage = (message: string) => {
    console.log('Sending message:', message);
    // Here you would integrate with the actual AI service
  };

  const handleActionClick = (action: any) => {
    console.log('Action clicked:', action);
    // Handle different actions like creating bookmarks, learning paths, etc.
  };

  const handleSourceClick = (source: any) => {
    console.log('Source clicked:', source);
    // Navigate to the source bookmark or learning path
  };

  const quickActions = [
    {
      title: 'Organize Bookmarks',
      description: 'Help me organize my bookmarks by topic',
      icon: '🔖'
    },
    {
      title: 'Create Learning Path',
      description: 'Build a learning path from my bookmarks',
      icon: '📚'
    },
    {
      title: 'Find Similar Content',
      description: 'Find content similar to what I\'ve saved',
      icon: '🔍'
    },
    {
      title: 'Generate Actionables',
      description: 'Create actionable tasks from my content',
      icon: '✅'
    }
  ];

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-50 bg-background">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h1 className="text-xl font-semibold">Brain Spark AI Assistant</h1>
          <Button
            variant="ghost"
            onClick={() => setIsFullscreen(false)}
            className="glassmorphism-light"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Button>
        </div>
        <div className="flex-1 h-[calc(100vh-80px)]">
          <AIChatInterface
            onSendMessage={handleSendMessage}
            onActionClick={handleActionClick}
            onSourceClick={handleSourceClick}
            className="h-full"
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">AI Assistant</h1>
          <p className="text-muted-foreground">Your intelligent knowledge companion</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            className="glassmorphism-light"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
            </svg>
            Settings
          </Button>
          
          <Button
            variant="actionable"
            onClick={() => setIsFullscreen(true)}
            className="relative overflow-hidden group"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            </svg>
            Fullscreen
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-500" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <Card variant="glassmorphism">
            <CardHeader>
              <h3 className="text-lg font-semibold">Quick Actions</h3>
              <p className="text-sm text-muted-foreground">Common tasks to get started</p>
            </CardHeader>
            <CardContent className="space-y-3">
              {quickActions.map((action, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="w-full justify-start glassmorphism-light hover:glassmorphism"
                  onClick={() => handleActionClick(action)}
                >
                  <span className="text-lg mr-3">{action.icon}</span>
                  <div className="text-left">
                    <div className="font-medium">{action.title}</div>
                    <div className="text-xs text-muted-foreground">{action.description}</div>
                  </div>
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* AI Capabilities */}
          <Card variant="glassmorphism">
            <CardHeader>
              <h3 className="text-lg font-semibold">AI Capabilities</h3>
              <p className="text-sm text-muted-foreground">What I can help you with</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center space-x-3 p-3 rounded-lg bg-primary/5">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <div>
                  <div className="font-medium text-sm">Smart Search</div>
                  <div className="text-xs text-muted-foreground">Find content across all your bookmarks</div>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-3 rounded-lg bg-actionable/5">
                <div className="w-8 h-8 bg-actionable/10 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-actionable" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <div className="font-medium text-sm">Task Generation</div>
                  <div className="text-xs text-muted-foreground">Create actionable tasks from content</div>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-3 rounded-lg bg-sage-default/5">
                <div className="w-8 h-8 bg-sage-default/10 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-sage-default" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14-7l2 2m0 0l2 2m-2-2v6a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2z" />
                  </svg>
                </div>
                <div>
                  <div className="font-medium text-sm">Content Organization</div>
                  <div className="text-xs text-muted-foreground">Organize and categorize your knowledge</div>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-3 rounded-lg bg-secondary/5">
                <div className="w-8 h-8 bg-secondary/10 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <div className="font-medium text-sm">Learning Paths</div>
                  <div className="text-xs text-muted-foreground">Create structured learning journeys</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Conversations */}
          <Card variant="glassmorphism">
            <CardHeader>
              <h3 className="text-lg font-semibold">Recent Conversations</h3>
              <p className="text-sm text-muted-foreground">Continue where you left off</p>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="p-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors">
                <div className="font-medium text-sm">Bookmark Organization</div>
                <div className="text-xs text-muted-foreground">2 hours ago</div>
              </div>
              <div className="p-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors">
                <div className="font-medium text-sm">React Learning Path</div>
                <div className="text-xs text-muted-foreground">Yesterday</div>
              </div>
              <div className="p-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors">
                <div className="font-medium text-sm">TypeScript Resources</div>
                <div className="text-xs text-muted-foreground">3 days ago</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chat Interface */}
        <div className="lg:col-span-2">
          <Card variant="glassmorphism" className="h-[600px]">
            <AIChatInterface
              onSendMessage={handleSendMessage}
              onActionClick={handleActionClick}
              onSourceClick={handleSourceClick}
              className="h-full"
            />
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AIChatPage;
