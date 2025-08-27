import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import { Progress } from './ui/progress';
import { PlatformIcon } from './ui/platform-icons';

interface AITrainingFeature {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
  icon: string;
}

interface Platform {
  id: string;
  name: string;
  status: 'ready' | 'syncing' | 'pending';
  icon: string;
  color: string;
}

interface TrainingStep {
  title: string;
  description: string;
  completed: boolean;
}

export function AITraining() {
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['notion']);
  const [trainingFeatures, setTrainingFeatures] = useState<AITrainingFeature[]>([
    {
      id: 'content-analysis',
      title: 'Smart Content Analysis',
      description: 'Automatically categorize and tag your content',
      enabled: true,
      icon: '🔍'
    },
    {
      id: 'semantic-search',
      title: 'Semantic Search',
      description: 'Understand the meaning behind your queries',
      enabled: true,
      icon: '🧠'
    },
    {
      id: 'connection-discovery',
      title: 'Connection Discovery',
      description: 'Find relationships between your saved items',
      enabled: true,
      icon: '🔗'
    },
    {
      id: 'personalized-recommendations',
      title: 'Personalized Recommendations',
      description: 'Suggest new content based on your interests',
      enabled: true,
      icon: '⭐'
    }
  ]);

  const platforms: Platform[] = [
    {
      id: 'notion',
      name: 'Notion',
      status: 'ready',
      icon: '📝',
      color: 'bg-gray-800'
    },
    {
      id: 'github',
      name: 'GitHub',
      status: 'pending',
      icon: '🐙',
      color: 'bg-gray-800'
    },
    {
      id: 'twitter',
      name: 'Twitter/X',
      status: 'pending',
      icon: '🐦',
      color: 'bg-blue-500'
    },
    {
      id: 'discord',
      name: 'Discord',
      status: 'pending',
      icon: '💬',
      color: 'bg-indigo-600'
    }
  ];

  const trainingSteps: TrainingStep[] = [
    {
      title: "We'll sync your selected platforms",
      description: 'Connect and import your content',
      completed: false
    },
    {
      title: "AI will begin learning your preferences",
      description: 'Analyze patterns in your content',
      completed: false
    },
    {
      title: "Smart collections will be created automatically",
      description: 'Organize content intelligently',
      completed: false
    },
    {
      title: "Search and chat features will be activated",
      description: 'Enable AI-powered interactions',
      completed: false
    }
  ];

  const handleFeatureToggle = (featureId: string) => {
    setTrainingFeatures(prev => 
      prev.map(feature => 
        feature.id === featureId 
          ? { ...feature, enabled: !feature.enabled }
          : feature
      )
    );
  };

  const handlePlatformToggle = (platformId: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(platformId)
        ? prev.filter(id => id !== platformId)
        : [...prev, platformId]
    );
  };

  const readyToDeploy = selectedPlatforms.length > 0 && trainingFeatures.some(f => f.enabled);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-white border-b p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-gradient-to-r from-pink-500 to-rose-500 rounded-lg flex items-center justify-center text-white">
              🚀
            </div>
            <h2 className="text-2xl font-semibold">AI Training Setup</h2>
          </div>
          <p className="text-muted-foreground">Personalize your experience</p>
          <p className="text-sm text-muted-foreground mt-1">
            We'll analyze your content to provide better recommendations and search results.
          </p>
        </div>
      </div>

      <div className="p-6 max-w-4xl mx-auto">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Configuration Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* AI Configuration Header */}
            <div className="flex items-center gap-2 text-lg font-medium text-muted-foreground">
              <span>🛠️</span>
              <span>AI Configuration</span>
            </div>

            {/* Selected Platforms */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Selected Platforms</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {platforms.map((platform) => (
                  <div key={platform.id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div 
                        className={`w-8 h-8 rounded-lg flex items-center justify-center text-white ${platform.color}`}
                      >
                        {platform.icon}
                      </div>
                      <div>
                        <div className="font-medium">{platform.name}</div>
                        {platform.id === 'notion' && selectedPlatforms.includes(platform.id) && (
                          <Badge variant="secondary" className="text-xs mt-1 bg-pink-100 text-pink-800">
                            Ready
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Checkbox
                      checked={selectedPlatforms.includes(platform.id)}
                      onCheckedChange={() => handlePlatformToggle(platform.id)}
                      disabled={platform.status === 'syncing'}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* AI Training Features */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">AI Training Features</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {trainingFeatures.map((feature) => (
                  <div key={feature.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <Checkbox
                      checked={feature.enabled}
                      onCheckedChange={() => handleFeatureToggle(feature.id)}
                      className="mt-0.5 data-[state=checked]:bg-pink-500 data-[state=checked]:border-pink-500"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg">{feature.icon}</span>
                        <h4 className="font-medium">{feature.title}</h4>
                      </div>
                      <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Ready to Launch Panel */}
          <div className="lg:col-span-1">
            <Card className="bg-gradient-to-br from-pink-50 to-rose-50 border-pink-200 sticky top-6">
              <CardContent className="p-6 text-center space-y-6">
                {/* Rocket Animation */}
                <div className="relative">
                  <div className="w-24 h-24 mx-auto bg-gradient-to-br from-pink-500 to-rose-500 rounded-2xl flex items-center justify-center mb-4 animate-pulse">
                    <span className="text-4xl">🚀</span>
                  </div>
                  
                  {/* Sparkle effects */}
                  <div className="absolute top-2 left-8 w-2 h-2 bg-yellow-400 rounded-full animate-ping"></div>
                  <div className="absolute top-6 right-6 w-1.5 h-1.5 bg-pink-400 rounded-full animate-ping delay-75"></div>
                  <div className="absolute bottom-2 left-12 w-1 h-1 bg-rose-400 rounded-full animate-ping delay-150"></div>
                </div>

                <div>
                  <h3 className="text-xl font-semibold mb-2 text-gray-800">Ready to Launch!</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Your AI companion is configured and ready to help you discover knowledge.
                  </p>
                </div>

                {/* What happens next */}
                <div className="text-left space-y-4">
                  <h4 className="font-medium text-gray-800">What happens next?</h4>
                  <div className="space-y-3">
                    {trainingSteps.map((step, index) => (
                      <div key={index} className="flex gap-3 text-sm">
                        <div className="w-1.5 h-1.5 bg-pink-400 rounded-full mt-2 flex-shrink-0"></div>
                        <div>
                          <p className="font-medium text-gray-700">{step.title}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Privacy & Data */}
                <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4 text-left">
                  <h4 className="font-medium text-gray-800 mb-2">Privacy & Data</h4>
                  <p className="text-xs text-muted-foreground">
                    Your data remains secure and private. AI training happens locally, and you can adjust privacy settings anytime.
                  </p>
                </div>

                {/* Launch Button */}
                <Button 
                  className="w-full bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-900 hover:to-black text-white font-medium py-3 shadow-lg"
                  disabled={!readyToDeploy}
                >
                  <span className="mr-2">🧠</span>
                  Launch Brain Spark
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center mt-12 pt-6 border-t">
          <Button variant="ghost" className="text-muted-foreground hover:text-foreground">
            ← Back
          </Button>
          
          {/* Progress Indicators */}
          <div className="flex gap-2">
            <div className="w-2 h-2 bg-pink-500 rounded-full"></div>
            <div className="w-2 h-2 bg-pink-500 rounded-full"></div>
            <div className="w-2 h-2 bg-pink-500 rounded-full"></div>
          </div>
          
          <Button variant="ghost" className="text-muted-foreground hover:text-foreground">
            Skip Setup →
          </Button>
        </div>
      </div>
    </div>
  );
}