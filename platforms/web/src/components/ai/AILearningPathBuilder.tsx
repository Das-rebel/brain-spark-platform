import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Badge } from '../ui/Badge/Badge';
import { BrainSparkAIService } from '../../services/ai/BrainSparkAIService';
import { cn } from '../../lib/utils';

interface LearningModule {
  id: string;
  title: string;
  description: string;
  type: 'article' | 'video' | 'tutorial' | 'project' | 'quiz';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number; // in minutes
  tags: string[];
  source: string;
  url: string;
  completed: boolean;
  progress: number;
  aiRecommended: boolean;
  relevanceScore: number;
}

interface LearningPath {
  id: string;
  title: string;
  description: string;
  modules: LearningModule[];
  estimatedDuration: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  tags: string[];
  aiGenerated: boolean;
  personalizationScore: number;
}

interface AILearningPathBuilderProps {
  userInterests?: string[];
  currentSkills?: string[];
  learningGoals?: string[];
  className?: string;
}

export const AILearningPathBuilder: React.FC<AILearningPathBuilderProps> = ({
  userInterests = [],
  currentSkills = [],
  learningGoals = [],
  className
}) => {
  const [learningPaths, setLearningPaths] = useState<LearningPath[]>([]);
  const [selectedPath, setSelectedPath] = useState<LearningPath | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiInsights, setAiInsights] = useState<any>(null);
  const [userProfile, setUserProfile] = useState({
    interests: userInterests,
    skills: currentSkills,
    goals: learningGoals
  });

  const aiService = new BrainSparkAIService();

  useEffect(() => {
    generateInitialPaths();
  }, [userProfile]);

  const generateInitialPaths = async () => {
    setIsGenerating(true);
    try {
      // Generate AI-powered learning paths based on user profile
      const paths = await generateAILearningPaths();
      setLearningPaths(paths);
      
      // Get AI insights for personalization
      const insights = await getAILearningInsights();
      setAiInsights(insights);
    } catch (error) {
      console.error('Error generating learning paths:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const generateAILearningPaths = async (): Promise<LearningPath[]> => {
    // Simulate AI-generated learning paths
    const mockPaths: LearningPath[] = [
      {
        id: 'ai-path-1',
        title: 'AI-Powered Web Development Mastery',
        description: 'Comprehensive path covering modern web development with AI integration',
        modules: [
          {
            id: 'mod-1',
            title: 'React Fundamentals with AI Assistance',
            description: 'Learn React basics with AI-powered code suggestions',
            type: 'tutorial',
            difficulty: 'beginner',
            duration: 120,
            tags: ['react', 'javascript', 'ai'],
            source: 'GitHub',
            url: '#',
            completed: false,
            progress: 0,
            aiRecommended: true,
            relevanceScore: 0.95
          },
          {
            id: 'mod-2',
            title: 'Building AI-Enhanced UIs',
            description: 'Create intelligent user interfaces with machine learning',
            type: 'project',
            difficulty: 'intermediate',
            duration: 180,
            tags: ['ai', 'ui', 'machine-learning'],
            source: 'Medium',
            url: '#',
            completed: false,
            progress: 0,
            aiRecommended: true,
            relevanceScore: 0.88
          }
        ],
        estimatedDuration: 300,
        difficulty: 'intermediate',
        tags: ['web-development', 'ai', 'react'],
        aiGenerated: true,
        personalizationScore: 0.92
      },
      {
        id: 'ai-path-2',
        title: 'Data Science & Machine Learning',
        description: 'Complete data science journey with practical AI applications',
        modules: [
          {
            id: 'mod-3',
            title: 'Python for Data Science',
            description: 'Master Python fundamentals for data analysis',
            type: 'tutorial',
            difficulty: 'beginner',
            duration: 150,
            tags: ['python', 'data-science'],
            source: 'YouTube',
            url: '#',
            completed: false,
            progress: 0,
            aiRecommended: true,
            relevanceScore: 0.85
          }
        ],
        estimatedDuration: 150,
        difficulty: 'beginner',
        tags: ['data-science', 'python', 'machine-learning'],
        aiGenerated: true,
        personalizationScore: 0.78
      }
    ];

    return mockPaths;
  };

  const getAILearningInsights = async () => {
    // Simulate AI insights
    return {
      learningStyle: 'Visual + Hands-on',
      recommendedPace: '2-3 hours per week',
      skillGaps: ['Advanced JavaScript', 'Database Design'],
      nextSteps: ['Focus on React ecosystem', 'Learn TypeScript'],
      motivationTips: ['Set weekly goals', 'Join coding communities']
    };
  };

  const generateCustomPath = async (prompt: string) => {
    setIsGenerating(true);
    try {
      // Use AI service to generate custom learning path
      const customPath = await aiService.generateLearningPath({
        prompt,
        userProfile,
        existingPaths: learningPaths
      });
      
      setLearningPaths(prev => [...prev, customPath]);
    } catch (error) {
      console.error('Error generating custom path:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const updateModuleProgress = (pathId: string, moduleId: string, progress: number) => {
    setLearningPaths(prev => prev.map(path => 
      path.id === pathId 
        ? {
            ...path,
            modules: path.modules.map(module =>
              module.id === moduleId
                ? { ...module, progress, completed: progress >= 100 }
                : module
            )
          }
        : path
    ));
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'article': return '📄';
      case 'video': return '🎥';
      case 'tutorial': return '📚';
      case 'project': return '🛠️';
      case 'quiz': return '❓';
      default: return '📖';
    }
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">
          🤖 AI Learning Path Builder
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Intelligent learning paths powered by AI. Get personalized recommendations based on your interests, skills, and goals.
        </p>
      </div>

      {/* AI Insights Panel */}
      {aiInsights && (
        <Card className="bg-white/20 backdrop-blur-md border border-white/20 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span>🧠</span>
              <span>AI Learning Insights</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <h4 className="font-semibold text-gray-700">Learning Style</h4>
                <Badge className="bg-blue-100 text-blue-800">{aiInsights.learningStyle}</Badge>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-gray-700">Recommended Pace</h4>
                <Badge className="bg-green-100 text-green-800">{aiInsights.recommendedPace}</Badge>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-gray-700">Skill Gaps</h4>
                <div className="flex flex-wrap gap-1">
                  {aiInsights.skillGaps.map((gap: string, index: number) => (
                    <Badge key={index} className="bg-orange-100 text-orange-800 text-xs">
                      {gap}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Learning Paths */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-semibold text-gray-700">
            🎯 AI-Generated Learning Paths
          </h3>
          <Button
            onClick={() => generateCustomPath('Create a custom learning path for advanced React development')}
            disabled={isGenerating}
            className="bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700"
          >
            {isGenerating ? 'Generating...' : 'Generate Custom Path'}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {learningPaths.map((path) => (
            <Card 
              key={path.id} 
              className={cn(
                'bg-white/20 backdrop-blur-md border border-white/20 shadow-lg transition-all duration-300 hover:shadow-xl cursor-pointer',
                selectedPath?.id === path.id && 'ring-2 ring-blue-500 bg-white/30'
              )}
              onClick={() => setSelectedPath(path)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <CardTitle className="text-lg">{path.title}</CardTitle>
                    <p className="text-sm text-gray-600">{path.description}</p>
                  </div>
                  {path.aiGenerated && (
                    <Badge className="bg-purple-100 text-purple-800">
                      🤖 AI Generated
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Path Stats */}
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-4">
                      <span className="flex items-center space-x-1">
                        <span>📚</span>
                        <span>{path.modules.length} modules</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <span>⏱️</span>
                        <span>{Math.round(path.estimatedDuration / 60)}h</span>
                      </span>
                    </div>
                    <Badge className={getDifficultyColor(path.difficulty)}>
                      {path.difficulty}
                    </Badge>
                  </div>

                  {/* Personalization Score */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Personalization Score</span>
                      <span>{Math.round(path.personalizationScore * 100)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${path.personalizationScore * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1">
                    {path.tags.map((tag, index) => (
                      <Badge key={index} className="bg-gray-100 text-gray-700 text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Selected Path Details */}
      {selectedPath && (
        <Card className="bg-white/20 backdrop-blur-md border border-white/20 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>📋 {selectedPath.title} - Modules</span>
              <Button
                onClick={() => setSelectedPath(null)}
                variant="ghost"
                size="sm"
              >
                ✕
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {selectedPath.modules.map((module, index) => (
                <div 
                  key={module.id}
                  className="flex items-center justify-between p-4 bg-white/10 rounded-lg border border-white/20"
                >
                  <div className="flex items-center space-x-4">
                    <div className="text-2xl">{getTypeIcon(module.type)}</div>
                    <div className="space-y-1">
                      <h4 className="font-medium text-gray-800">{module.title}</h4>
                      <p className="text-sm text-gray-600">{module.description}</p>
                      <div className="flex items-center space-x-2">
                        <Badge className={getDifficultyColor(module.difficulty)}>
                          {module.difficulty}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {module.duration} min
                        </span>
                        {module.aiRecommended && (
                          <Badge className="bg-purple-100 text-purple-800 text-xs">
                            🤖 AI Recommended
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-700">
                        {module.progress}%
                      </div>
                      <div className="w-20 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${module.progress}%` }}
                        />
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => updateModuleProgress(selectedPath.id, module.id, Math.min(100, module.progress + 25))}
                      disabled={module.completed}
                    >
                      {module.completed ? '✅' : 'Start'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AILearningPathBuilder;
