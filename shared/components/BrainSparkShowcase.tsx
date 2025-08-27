import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { AITraining } from './AITraining';
import { SearchInterface } from './SearchInterface';
import { AnalyticsDashboard } from './AnalyticsDashboard';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';

export function BrainSparkShowcase() {
  const [activeTab, setActiveTab] = useState('search');

  const showcaseFeatures = [
    {
      id: 'ai-training',
      title: 'AI Training Setup',
      description: 'Pink rocket branding with configuration interface',
      icon: '🚀',
      color: 'from-pink-500 to-rose-500'
    },
    {
      id: 'search',
      title: 'Smart Search',
      description: 'Enhanced search with platform filtering and AI recommendations',
      icon: '🔍',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      id: 'analytics',
      title: 'Knowledge Analytics',
      description: 'Comprehensive metrics with Brain Spark theming',
      icon: '📊',
      color: 'from-purple-500 to-indigo-500'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Brain Spark Platform
              </h1>
              <p className="text-muted-foreground mt-2">
                AI Training, Smart Search & Analytics UI Implementation
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge className="bg-green-100 text-green-800">
                Task 16.4 Complete
              </Badge>
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center text-white shadow-lg">
                🧠
              </div>
            </div>
          </div>

          {/* Feature Overview */}
          <div className="grid md:grid-cols-3 gap-4 mt-8">
            {showcaseFeatures.map((feature) => (
              <Card 
                key={feature.id}
                className={`cursor-pointer transition-all duration-200 hover:shadow-md hover:-translate-y-1 ${
                  activeTab === feature.id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => setActiveTab(feature.id)}
              >
                <CardContent className="p-4 text-center">
                  <div className={`w-12 h-12 bg-gradient-to-r ${feature.color} rounded-xl flex items-center justify-center text-white mx-auto mb-3 shadow-md`}>
                    {feature.icon}
                  </div>
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Implementation Showcase */}
      <div className="max-w-7xl mx-auto">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="hidden">
            <TabsTrigger value="ai-training">AI Training</TabsTrigger>
            <TabsTrigger value="search">Smart Search</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="ai-training" className="mt-0 border-0 p-0">
            <AITraining />
          </TabsContent>

          <TabsContent value="search" className="mt-0 border-0 p-0">
            <SearchInterface />
          </TabsContent>

          <TabsContent value="analytics" className="mt-0 border-0 p-0">
            <AnalyticsDashboard />
          </TabsContent>
        </Tabs>
      </div>

      {/* Implementation Status */}
      <div className="fixed bottom-4 left-4 z-50">
        <Card className="bg-white/95 backdrop-blur-sm border shadow-lg">
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-medium text-green-800">
                All UI Components Implemented
              </span>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              ✅ AI Training • ✅ Smart Search • ✅ Analytics
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Brain Spark Branding Indicator */}
      <div className="fixed top-4 right-4 z-50">
        <Card className="bg-gradient-to-r from-pink-50 to-purple-50 border-pink-200">
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gradient-to-r from-pink-500 to-purple-500 rounded-lg flex items-center justify-center text-white">
                ✨
              </div>
              <span className="text-sm font-medium text-purple-800">
                Brain Spark UI
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}