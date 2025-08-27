/* Brain Spark Knowledge Management Platform - Learning Path Builder */
import React, { useState, useCallback } from 'react';
import { cn } from '../../lib/utils';

interface LearningModule {
  id: string;
  title: string;
  description: string;
  type: 'video' | 'article' | 'exercise' | 'quiz' | 'project';
  duration: number; // in minutes
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  prerequisites?: string[];
  completed?: boolean;
}

interface LearningPath {
  id: string;
  title: string;
  description: string;
  modules: LearningModule[];
  estimatedDuration: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  tags: string[];
}

const moduleTypes = {
  video: { icon: '🎥', color: 'from-red-400 to-red-600' },
  article: { icon: '📖', color: 'from-blue-400 to-blue-600' },
  exercise: { icon: '💪', color: 'from-green-400 to-green-600' },
  quiz: { icon: '❓', color: 'from-yellow-400 to-yellow-600' },
  project: { icon: '🛠️', color: 'from-purple-400 to-purple-600' }
};

const difficultyLevels = {
  beginner: { icon: '🌱', color: 'text-green-600' },
  intermediate: { icon: '🌿', color: 'text-yellow-600' },
  advanced: { icon: '🌳', color: 'text-red-600' }
};

const LearningPathBuilder: React.FC = () => {
  const [currentPath, setCurrentPath] = useState<Partial<LearningPath>>({
    title: '',
    description: '',
    modules: [],
    difficulty: 'beginner',
    tags: []
  });
  
  const [availableModules] = useState<LearningModule[]>([
    {
      id: '1',
      title: 'React Fundamentals',
      description: 'Learn the basics of React components and JSX',
      type: 'video',
      duration: 45,
      difficulty: 'beginner'
    },
    {
      id: '2',
      title: 'State Management Basics',
      description: 'Understanding useState and useEffect hooks',
      type: 'article',
      duration: 30,
      difficulty: 'beginner',
      prerequisites: ['1']
    },
    {
      id: '3',
      title: 'Component Composition',
      description: 'Building reusable components',
      type: 'exercise',
      duration: 60,
      difficulty: 'intermediate',
      prerequisites: ['1', '2']
    },
    {
      id: '4',
      title: 'React Patterns Quiz',
      description: 'Test your knowledge of React patterns',
      type: 'quiz',
      duration: 20,
      difficulty: 'intermediate',
      prerequisites: ['3']
    },
    {
      id: '5',
      title: 'Build a Todo App',
      description: 'Practical project implementing React concepts',
      type: 'project',
      duration: 120,
      difficulty: 'intermediate',
      prerequisites: ['1', '2', '3']
    }
  ]);

  const [draggedModule, setDraggedModule] = useState<LearningModule | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const handleDragStart = useCallback((module: LearningModule) => {
    setDraggedModule(module);
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggedModule(null);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (draggedModule && !currentPath.modules?.find(m => m.id === draggedModule.id)) {
      setCurrentPath(prev => ({
        ...prev,
        modules: [...(prev.modules || []), draggedModule]
      }));
    }
    setDraggedModule(null);
  }, [draggedModule, currentPath.modules]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const removeModule = useCallback((moduleId: string) => {
    setCurrentPath(prev => ({
      ...prev,
      modules: prev.modules?.filter(m => m.id !== moduleId) || []
    }));
  }, []);

  const getTotalDuration = () => {
    return currentPath.modules?.reduce((total, module) => total + module.duration, 0) || 0;
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  return (
    <div className="glassmorphism p-8 rounded-xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-primary mb-2">🛤️ Learning Path Builder</h2>
          <p className="text-gray-600">Create custom learning journeys by dragging modules</p>
        </div>
        <button
          onClick={() => setShowPreview(!showPreview)}
          className="px-4 py-2 bg-actionable text-white rounded-lg hover:bg-actionable-hover transition-colors"
        >
          {showPreview ? 'Edit' : 'Preview'}
        </button>
      </div>

      {!showPreview ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Available Modules */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Available Modules</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {availableModules.map((module) => {
                const isUsed = currentPath.modules?.some(m => m.id === module.id);
                const moduleType = moduleTypes[module.type];
                const difficulty = difficultyLevels[module.difficulty];
                
                return (
                  <div
                    key={module.id}
                    draggable={!isUsed}
                    onDragStart={() => handleDragStart(module)}
                    onDragEnd={handleDragEnd}
                    className={cn(
                      "p-4 rounded-lg border-2 transition-all duration-200",
                      isUsed 
                        ? "border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed" 
                        : "border-gray-300 bg-white cursor-grab hover:border-actionable hover:shadow-md",
                      draggedModule?.id === module.id && "opacity-50 scale-95"
                    )}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg">{moduleType.icon}</span>
                        <h4 className="font-medium text-gray-800">{module.title}</h4>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={cn("text-sm", difficulty.color)}>
                          {difficulty.icon} {module.difficulty}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatDuration(module.duration)}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{module.description}</p>
                    {module.prerequisites && module.prerequisites.length > 0 && (
                      <div className="text-xs text-gray-500">
                        Prerequisites: {module.prerequisites.join(', ')}
                      </div>
                    )}
                    {isUsed && (
                      <div className="text-xs text-green-600 font-medium mt-1">
                        ✓ Added to path
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Path Builder */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Your Learning Path</h3>
            
            {/* Path Details */}
            <div className="mb-6 space-y-4">
              <input
                type="text"
                placeholder="Path title..."
                value={currentPath.title || ''}
                onChange={(e) => setCurrentPath(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-actionable focus:border-transparent"
              />
              <textarea
                placeholder="Path description..."
                value={currentPath.description || ''}
                onChange={(e) => setCurrentPath(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-actionable focus:border-transparent resize-none"
                rows={3}
              />
            </div>

            {/* Drop Zone */}
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              className={cn(
                "min-h-64 border-2 border-dashed rounded-lg p-4 transition-all duration-200",
                draggedModule 
                  ? "border-actionable bg-actionable/5" 
                  : "border-gray-300 bg-gray-50"
              )}
            >
              {currentPath.modules && currentPath.modules.length > 0 ? (
                <div className="space-y-3">
                  {currentPath.modules.map((module, index) => {
                    const moduleType = moduleTypes[module.type];
                    const difficulty = difficultyLevels[module.difficulty];
                    
                    return (
                      <div
                        key={module.id}
                        className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-sm font-medium">
                            {index + 1}
                          </div>
                          <span className="text-lg">{moduleType.icon}</span>
                          <div>
                            <h4 className="font-medium text-gray-800">{module.title}</h4>
                            <div className="flex items-center space-x-2 text-xs text-gray-500">
                              <span>{difficulty.icon} {module.difficulty}</span>
                              <span>•</span>
                              <span>{formatDuration(module.duration)}</span>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => removeModule(module.id)}
                          className="text-red-500 hover:text-red-700 p-1"
                        >
                          ✕
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center justify-center h-32 text-center">
                  <div>
                    <div className="text-4xl mb-2">📚</div>
                    <p className="text-gray-500">
                      {draggedModule ? 'Drop module here' : 'Drag modules here to build your path'}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Path Summary */}
            {currentPath.modules && currentPath.modules.length > 0 && (
              <div className="mt-4 p-4 bg-gradient-to-r from-actionable/10 to-primary/10 rounded-lg">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="font-semibold text-gray-800">{currentPath.modules.length}</div>
                    <div className="text-xs text-gray-600">Modules</div>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800">{formatDuration(getTotalDuration())}</div>
                    <div className="text-xs text-gray-600">Duration</div>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800">
                      {Math.ceil(getTotalDuration() / 60)} days
                    </div>
                    <div className="text-xs text-gray-600">Est. Timeline</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Preview Mode */
        <div className="space-y-6">
          <div className="text-center">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              {currentPath.title || 'Untitled Learning Path'}
            </h3>
            <p className="text-gray-600">
              {currentPath.description || 'No description provided'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="text-center p-4 bg-white rounded-lg">
              <div className="text-2xl font-bold text-actionable">{currentPath.modules?.length || 0}</div>
              <div className="text-sm text-gray-600">Modules</div>
            </div>
            <div className="text-center p-4 bg-white rounded-lg">
              <div className="text-2xl font-bold text-primary">{formatDuration(getTotalDuration())}</div>
              <div className="text-sm text-gray-600">Total Time</div>
            </div>
            <div className="text-center p-4 bg-white rounded-lg">
              <div className="text-2xl font-bold text-secondary">{Math.ceil(getTotalDuration() / 60)}</div>
              <div className="text-sm text-gray-600">Days (1h/day)</div>
            </div>
          </div>

          {currentPath.modules && currentPath.modules.length > 0 && (
            <div className="space-y-4">
              {currentPath.modules.map((module, index) => {
                const moduleType = moduleTypes[module.type];
                const difficulty = difficultyLevels[module.difficulty];
                
                return (
                  <div key={module.id} className="bg-white p-4 rounded-lg border border-gray-200">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-actionable text-white text-sm font-medium">
                          {index + 1}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="text-lg">{moduleType.icon}</span>
                            <h4 className="font-medium text-gray-800">{module.title}</h4>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{module.description}</p>
                          <div className="flex items-center space-x-4 text-xs text-gray-500">
                            <span>{difficulty.icon} {module.difficulty}</span>
                            <span>{formatDuration(module.duration)}</span>
                            <span className="capitalize">{module.type}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex justify-center space-x-4">
            <button className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
              Save Learning Path
            </button>
            <button className="px-6 py-3 bg-actionable text-white rounded-lg hover:bg-actionable-hover transition-colors">
              Start Learning
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LearningPathBuilder;
