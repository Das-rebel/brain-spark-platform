import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';

interface Platform {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  recommended: boolean;
}

export function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);

  const platforms: Platform[] = [
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      description: 'Import shared links and media',
      icon: 'W',
      color: 'bg-green-500',
      recommended: true
    },
    {
      id: 'discord',
      name: 'Discord',
      description: 'Sync server messages and resources',
      icon: 'D',
      color: 'bg-indigo-600',
      recommended: true
    },
    {
      id: 'github',
      name: 'GitHub',
      description: 'Track repositories and code snippets',
      icon: '⚡',
      color: 'bg-gray-800',
      recommended: true
    },
    {
      id: 'twitter',
      name: 'Twitter/X',
      description: 'Sync tweets, bookmarks, and threads',
      icon: '𝕏',
      color: 'bg-blue-500',
      recommended: false
    },
    {
      id: 'gmail',
      name: 'Gmail',
      description: 'Extract important links from emails',
      icon: 'G',
      color: 'bg-red-500',
      recommended: false
    },
    {
      id: 'notion',
      name: 'Notion',
      description: 'Import pages and databases',
      icon: 'N',
      color: 'bg-gray-700',
      recommended: false
    }
  ];

  const steps = [
    {
      title: 'Welcome to Brain Spark',
      subtitle: 'Your AI Knowledge Companion',
      description: 'Transform how you discover, organize, and connect information across all your digital platforms.'
    },
    {
      title: 'Connect Your Platforms',
      subtitle: 'Choose which platforms to sync',
      description: 'Brain Spark works best when connected to your favorite platforms. You can add more later.'
    },
    {
      title: 'AI Training Setup',
      subtitle: 'Personalize your experience',
      description: 'We\'ll analyze your content to provide better recommendations and search results.'
    }
  ];

  const handlePlatformToggle = (platformId: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(platformId) 
        ? prev.filter(id => id !== platformId)
        : [...prev, platformId]
    );
  };

  const renderWelcome = () => (
    <div className="min-h-screen brain-spark-gradient flex items-center justify-center p-6">
      <Card className="max-w-lg w-full">
        <CardContent className="p-8 text-center">
          <div className="flex justify-center gap-3 mb-6">
            <div className="w-16 h-16 bg-pink-200 rounded-full flex items-center justify-center text-3xl">🧠</div>
            <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center text-3xl text-white">✨</div>
          </div>
          
          <h1 className="text-3xl mb-3">{steps[0].title}</h1>
          <p className="text-xl mb-4 text-green-300">{steps[0].subtitle}</p>
          <p className="text-gray-600 mb-8 leading-relaxed">
            {steps[0].description}
          </p>
          
          <div className="space-y-4">
            <Button 
              onClick={() => setCurrentStep(1)}
              className="w-full bg-gray-800 hover:bg-gray-700 text-white"
              size="lg"
            >
              🚀 Get Started
            </Button>
            <Button 
              variant="outline" 
              className="w-full"
              size="lg"
            >
              📖 Learn More
            </Button>
          </div>
          
          <div className="mt-8 space-y-3">
            {[
              { icon: '🤖', title: 'AI-Powered Intelligence', desc: 'Advanced machine learning understands your content' },
              { icon: '🔗', title: 'Universal Integration', desc: 'Connect 20+ platforms seamlessly' },
              { icon: '🧠', title: 'Smart Knowledge Graph', desc: 'Discover hidden patterns in your content' }
            ].map((feature, idx) => (
              <div key={idx} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl">{feature.icon}</div>
                <div className="text-left">
                  <h4 className="text-sm">{feature.title}</h4>
                  <p className="text-xs text-gray-600">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderPlatformSelection = () => (
    <div className="min-h-screen bg-background">
      <div className="bg-white border-b p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white">🔗</div>
            <div>
              <h2 className="text-xl">{steps[1].title}</h2>
              <p className="text-sm text-muted-foreground">{steps[1].subtitle}</p>
            </div>
          </div>
          <p className="text-muted-foreground">{steps[1].description}</p>
        </div>
      </div>

      <div className="p-6 max-w-4xl mx-auto">
        <div className="mb-6">
          <h3 className="text-lg mb-2">🌟 Recommended Platforms</h3>
          <p className="text-sm text-muted-foreground mb-4">
            These platforms work best with Brain Spark's AI features
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mb-8">
          {platforms.filter(p => p.recommended).map((platform) => (
            <Card 
              key={platform.id} 
              className={`cursor-pointer transition-all brain-spark-hover ${
                selectedPlatforms.includes(platform.id) ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => handlePlatformToggle(platform.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white ${platform.color}`}>
                      {platform.icon}
                    </div>
                    <div>
                      <h4 className="mb-1">{platform.name}</h4>
                      <p className="text-sm text-muted-foreground">{platform.description}</p>
                    </div>
                  </div>
                  <Checkbox 
                    checked={selectedPlatforms.includes(platform.id)}
                    onChange={() => handlePlatformToggle(platform.id)}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mb-6">
          <h3 className="text-lg mb-4">More Platforms</h3>
          <div className="grid md:grid-cols-3 gap-3">
            {platforms.filter(p => !p.recommended).map((platform) => (
              <Card 
                key={platform.id}
                className={`cursor-pointer transition-all brain-spark-hover ${
                  selectedPlatforms.includes(platform.id) ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => handlePlatformToggle(platform.id)}
              >
                <CardContent className="p-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-md flex items-center justify-center text-white text-sm ${platform.color}`}>
                      {platform.icon}
                    </div>
                    <div className="flex-1">
                      <h5 className="text-sm">{platform.name}</h5>
                    </div>
                    <Checkbox 
                      checked={selectedPlatforms.includes(platform.id)}
                      onChange={() => handlePlatformToggle(platform.id)}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="flex justify-between items-center">
          <Button variant="outline" onClick={() => setCurrentStep(0)}>
            ← Back
          </Button>
          <div className="text-sm text-muted-foreground">
            {selectedPlatforms.length} platforms selected
          </div>
          <Button 
            onClick={() => setCurrentStep(2)}
            disabled={selectedPlatforms.length === 0}
          >
            Continue →
          </Button>
        </div>
      </div>
    </div>
  );

  const renderAISetup = () => (
    <div className="min-h-screen bg-background">
      <div className="bg-white border-b p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white">🧠</div>
            <div>
              <h2 className="text-xl">{steps[2].title}</h2>
              <p className="text-sm text-muted-foreground">{steps[2].subtitle}</p>
            </div>
          </div>
          <p className="text-muted-foreground">{steps[2].description}</p>
        </div>
      </div>

      <div className="p-6 max-w-4xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>🔧 AI Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="mb-3">Selected Platforms</h4>
                <div className="space-y-2">
                  {selectedPlatforms.map(platformId => {
                    const platform = platforms.find(p => p.id === platformId);
                    return platform ? (
                      <div key={platformId} className="flex items-center gap-3 p-2 bg-muted rounded-lg">
                        <div className={`w-6 h-6 rounded flex items-center justify-center text-white text-xs ${platform.color}`}>
                          {platform.icon}
                        </div>
                        <span className="text-sm">{platform.name}</span>
                        <Badge variant="secondary" className="ml-auto text-xs">Ready</Badge>
                      </div>
                    ) : null;
                  })}
                </div>
              </div>

              <div>
                <h4 className="mb-3">AI Training Features</h4>
                <div className="space-y-3">
                  {[
                    { name: 'Smart Content Analysis', desc: 'Automatically categorize and tag your content' },
                    { name: 'Semantic Search', desc: 'Understand the meaning behind your queries' },
                    { name: 'Connection Discovery', desc: 'Find relationships between your saved items' },
                    { name: 'Personalized Recommendations', desc: 'Suggest new content based on your interests' }
                  ].map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <Checkbox defaultChecked className="mt-1" />
                      <div>
                        <p className="text-sm font-medium">{feature.name}</p>
                        <p className="text-xs text-muted-foreground">{feature.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="brain-spark-pink-gradient">
            <CardContent className="p-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
                  🚀
                </div>
                <h3 className="text-gray-800 text-xl mb-2">Ready to Launch!</h3>
                <p className="text-gray-700">Your AI companion is configured and ready to help you discover knowledge.</p>
              </div>

              <div className="space-y-4 mb-6">
                <div className="bg-white/70 backdrop-blur-sm p-4 rounded-lg">
                  <h4 className="text-gray-800 mb-2">What happens next?</h4>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• We'll sync your selected platforms</li>
                    <li>• AI will begin learning your preferences</li>
                    <li>• Smart collections will be created automatically</li>
                    <li>• Search and chat features will be activated</li>
                  </ul>
                </div>

                <div className="bg-white/70 backdrop-blur-sm p-4 rounded-lg">
                  <h4 className="text-gray-800 mb-2">Privacy & Data</h4>
                  <p className="text-sm text-gray-700">
                    Your data remains secure and private. AI training happens locally, 
                    and you can adjust privacy settings anytime.
                  </p>
                </div>
              </div>

              <Button 
                onClick={onComplete}
                className="w-full bg-gray-800 hover:bg-gray-700 text-white"
                size="lg"
              >
                🧠 Launch Brain Spark
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-between items-center mt-8">
          <Button variant="outline" onClick={() => setCurrentStep(1)}>
            ← Back
          </Button>
          <div className="flex gap-2">
            {steps.map((_, idx) => (
              <div 
                key={idx} 
                className={`w-2 h-2 rounded-full ${
                  idx <= currentStep ? 'bg-primary' : 'bg-muted'
                }`} 
              />
            ))}
          </div>
          <Button variant="ghost" onClick={onComplete}>
            Skip Setup →
          </Button>
        </div>
      </div>
    </div>
  );

  switch (currentStep) {
    case 0:
      return renderWelcome();
    case 1:
      return renderPlatformSelection();
    case 2:
      return renderAISetup();
    default:
      return renderWelcome();
  }
}