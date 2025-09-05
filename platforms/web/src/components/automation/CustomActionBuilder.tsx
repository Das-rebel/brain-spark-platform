import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Badge } from '../ui/Badge/Badge';
import { cn } from '../../lib/utils';

interface ActionStep {
  id: string;
  type: 'trigger' | 'condition' | 'action' | 'delay';
  title: string;
  description: string;
  config: Record<string, any>;
  position: { x: number; y: number };
}

interface Workflow {
  id: string;
  name: string;
  description: string;
  steps: ActionStep[];
  isActive: boolean;
  createdAt: string;
  lastRun?: string;
  runCount: number;
}

interface ActionTemplate {
  id: string;
  name: string;
  description: string;
  category: 'bookmark' | 'notification' | 'organization' | 'automation';
  icon: string;
  configSchema: Record<string, any>;
  example: string;
}

interface CustomActionBuilderProps {
  onWorkflowSave: (workflow: Workflow) => void;
  onWorkflowExecute: (workflowId: string) => void;
  className?: string;
}

export const CustomActionBuilder: React.FC<CustomActionBuilderProps> = ({
  onWorkflowSave,
  onWorkflowExecute,
  className
}) => {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [currentWorkflow, setCurrentWorkflow] = useState<Workflow | null>(null);
  const [isBuilding, setIsBuilding] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<ActionTemplate | null>(null);
  const [dragState, setDragState] = useState<{ isDragging: boolean; draggedItem: ActionTemplate | null }>({
    isDragging: false,
    draggedItem: null
  });

  const actionTemplates: ActionTemplate[] = [
    // Triggers
    {
      id: 'new-bookmark',
      name: 'New Bookmark Added',
      description: 'Triggered when a new bookmark is added',
      category: 'bookmark',
      icon: '🔖',
      configSchema: {
        urlPattern: { type: 'string', label: 'URL Pattern (optional)' },
        tags: { type: 'array', label: 'Required Tags' }
      },
      example: 'When a bookmark with "tutorial" tag is added'
    },
    {
      id: 'daily-reminder',
      name: 'Daily Reminder',
      description: 'Triggered every day at specified time',
      category: 'automation',
      icon: '⏰',
      configSchema: {
        time: { type: 'time', label: 'Time' },
        timezone: { type: 'select', label: 'Timezone', options: ['UTC', 'EST', 'PST'] }
      },
      example: 'Every day at 9:00 AM'
    },
    
    // Conditions
    {
      id: 'has-tag',
      name: 'Has Specific Tag',
      description: 'Check if bookmark has specific tag',
      category: 'bookmark',
      icon: '🏷️',
      configSchema: {
        tag: { type: 'string', label: 'Tag Name' }
      },
      example: 'If bookmark has "important" tag'
    },
    {
      id: 'from-platform',
      name: 'From Platform',
      description: 'Check if bookmark is from specific platform',
      category: 'bookmark',
      icon: '🌐',
      configSchema: {
        platform: { type: 'select', label: 'Platform', options: ['GitHub', 'Medium', 'YouTube', 'Twitter'] }
      },
      example: 'If bookmark is from GitHub'
    },
    
    // Actions
    {
      id: 'add-tag',
      name: 'Add Tag',
      description: 'Add a tag to the bookmark',
      category: 'organization',
      icon: '➕',
      configSchema: {
        tag: { type: 'string', label: 'Tag to Add' }
      },
      example: 'Add "reviewed" tag'
    },
    {
      id: 'move-to-collection',
      name: 'Move to Collection',
      description: 'Move bookmark to specific collection',
      category: 'organization',
      icon: '📁',
      configSchema: {
        collection: { type: 'string', label: 'Collection Name' }
      },
      example: 'Move to "Tutorials" collection'
    },
    {
      id: 'send-notification',
      name: 'Send Notification',
      description: 'Send a notification to the user',
      category: 'notification',
      icon: '🔔',
      configSchema: {
        message: { type: 'string', label: 'Notification Message' },
        type: { type: 'select', label: 'Type', options: ['info', 'success', 'warning', 'error'] }
      },
      example: 'Send "New tutorial added!" notification'
    },
    {
      id: 'create-reminder',
      name: 'Create Reminder',
      description: 'Create a reminder for later',
      category: 'automation',
      icon: '⏰',
      configSchema: {
        delay: { type: 'number', label: 'Delay (minutes)' },
        message: { type: 'string', label: 'Reminder Message' }
      },
      example: 'Remind me in 1 hour to review this'
    }
  ];

  useEffect(() => {
    // Load saved workflows
    const saved = localStorage.getItem('custom-workflows');
    if (saved) {
      setWorkflows(JSON.parse(saved));
    }
  }, []);

  const startNewWorkflow = () => {
    const newWorkflow: Workflow = {
      id: Date.now().toString(),
      name: 'New Workflow',
      description: 'Custom automation workflow',
      steps: [],
      isActive: false,
      createdAt: new Date().toISOString(),
      runCount: 0
    };
    setCurrentWorkflow(newWorkflow);
    setIsBuilding(true);
  };

  const addStepToWorkflow = (template: ActionTemplate, position: { x: number; y: number }) => {
    if (!currentWorkflow) return;

    const newStep: ActionStep = {
      id: Date.now().toString(),
      type: template.id.includes('trigger') ? 'trigger' : 
            template.id.includes('condition') ? 'condition' : 'action',
      title: template.name,
      description: template.description,
      config: {},
      position
    };

    const updatedWorkflow = {
      ...currentWorkflow,
      steps: [...currentWorkflow.steps, newStep]
    };

    setCurrentWorkflow(updatedWorkflow);
  };

  const updateStepConfig = (stepId: string, config: Record<string, any>) => {
    if (!currentWorkflow) return;

    const updatedWorkflow = {
      ...currentWorkflow,
      steps: currentWorkflow.steps.map(step =>
        step.id === stepId ? { ...step, config } : step
      )
    };

    setCurrentWorkflow(updatedWorkflow);
  };

  const removeStep = (stepId: string) => {
    if (!currentWorkflow) return;

    const updatedWorkflow = {
      ...currentWorkflow,
      steps: currentWorkflow.steps.filter(step => step.id !== stepId)
    };

    setCurrentWorkflow(updatedWorkflow);
  };

  const saveWorkflow = () => {
    if (!currentWorkflow) return;

    const updatedWorkflows = [...workflows.filter(w => w.id !== currentWorkflow.id), currentWorkflow];
    setWorkflows(updatedWorkflows);
    localStorage.setItem('custom-workflows', JSON.stringify(updatedWorkflows));
    
    onWorkflowSave(currentWorkflow);
    setIsBuilding(false);
    setCurrentWorkflow(null);
  };

  const executeWorkflow = (workflowId: string) => {
    const workflow = workflows.find(w => w.id === workflowId);
    if (workflow) {
      onWorkflowExecute(workflowId);
      
      // Update run count
      const updatedWorkflows = workflows.map(w =>
        w.id === workflowId
          ? { ...w, runCount: w.runCount + 1, lastRun: new Date().toISOString() }
          : w
      );
      setWorkflows(updatedWorkflows);
      localStorage.setItem('custom-workflows', JSON.stringify(updatedWorkflows));
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'bookmark': return 'bg-blue-100 text-blue-800';
      case 'notification': return 'bg-green-100 text-green-800';
      case 'organization': return 'bg-purple-100 text-purple-800';
      case 'automation': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStepTypeColor = (type: string) => {
    switch (type) {
      case 'trigger': return 'bg-green-100 text-green-800';
      case 'condition': return 'bg-yellow-100 text-yellow-800';
      case 'action': return 'bg-blue-100 text-blue-800';
      case 'delay': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">
          ⚡ Custom Action Builder
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Create intelligent automation workflows for your bookmarks. Build custom actions that trigger based on your preferences.
        </p>
      </div>

      {/* Workflow Builder */}
      {isBuilding && currentWorkflow && (
        <Card className="bg-white/20 backdrop-blur-md border border-white/20 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span>🛠️</span>
                <span>Building: {currentWorkflow.name}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  onClick={saveWorkflow}
                  className="bg-green-500 hover:bg-green-600 text-white"
                >
                  💾 Save Workflow
                </Button>
                <Button
                  onClick={() => setIsBuilding(false)}
                  variant="ghost"
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Action Templates */}
              <div>
                <h3 className="text-lg font-semibold text-gray-700 mb-4">Available Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {actionTemplates.map((template) => (
                    <div
                      key={template.id}
                      draggable
                      onDragStart={() => setDragState({ isDragging: true, draggedItem: template })}
                      onDragEnd={() => setDragState({ isDragging: false, draggedItem: null })}
                      className="p-3 bg-white/10 rounded-lg border border-white/20 cursor-move hover:bg-white/20 transition-colors"
                    >
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-xl">{template.icon}</span>
                        <div>
                          <div className="font-medium text-gray-800">{template.name}</div>
                          <Badge className={getCategoryColor(template.category)}>
                            {template.category}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{template.description}</p>
                      <p className="text-xs text-gray-500 italic">{template.example}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Workflow Canvas */}
              <div>
                <h3 className="text-lg font-semibold text-gray-700 mb-4">Workflow Steps</h3>
                <div
                  className="min-h-64 p-4 bg-white/5 rounded-lg border-2 border-dashed border-white/20"
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragState.draggedItem) {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const x = e.clientX - rect.left;
                      const y = e.clientY - rect.top;
                      addStepToWorkflow(dragState.draggedItem, { x, y });
                    }
                  }}
                  onDragOver={(e) => e.preventDefault()}
                >
                  {currentWorkflow.steps.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">
                      Drag and drop actions here to build your workflow
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {currentWorkflow.steps.map((step, index) => (
                        <div
                          key={step.id}
                          className="flex items-center justify-between p-3 bg-white/20 rounded-lg border border-white/20"
                        >
                          <div className="flex items-center space-x-3">
                            <div className="text-2xl">{actionTemplates.find(t => t.name === step.title)?.icon}</div>
                            <div>
                              <div className="font-medium text-gray-800">{step.title}</div>
                              <div className="text-sm text-gray-600">{step.description}</div>
                              <Badge className={getStepTypeColor(step.type)}>
                                {step.type}
                              </Badge>
                            </div>
                          </div>
                          <Button
                            onClick={() => removeStep(step.id)}
                            size="sm"
                            variant="ghost"
                            className="text-red-500 hover:text-red-700"
                          >
                            🗑️
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Saved Workflows */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-semibold text-gray-700">
            📋 Saved Workflows
          </h3>
          <Button
            onClick={startNewWorkflow}
            className="bg-blue-500 hover:bg-blue-600 text-white"
          >
            ➕ Create New Workflow
          </Button>
        </div>

        {workflows.length === 0 ? (
          <Card className="bg-white/20 backdrop-blur-md border border-white/20 shadow-lg">
            <CardContent className="text-center py-8">
              <div className="text-4xl mb-4">⚡</div>
              <h4 className="text-lg font-semibold text-gray-700 mb-2">No Workflows Yet</h4>
              <p className="text-gray-600 mb-4">Create your first automation workflow to get started</p>
              <Button
                onClick={startNewWorkflow}
                className="bg-blue-500 hover:bg-blue-600 text-white"
              >
                Create Your First Workflow
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {workflows.map((workflow) => (
              <Card key={workflow.id} className="bg-white/20 backdrop-blur-md border border-white/20 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="text-lg">{workflow.name}</span>
                    <Badge className={workflow.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                      {workflow.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <p className="text-sm text-gray-600">{workflow.description}</p>
                    
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Steps:</span>
                      <span className="font-medium">{workflow.steps.length}</span>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Runs:</span>
                      <span className="font-medium">{workflow.runCount}</span>
                    </div>
                    
                    {workflow.lastRun && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Last Run:</span>
                        <span className="font-medium">
                          {new Date(workflow.lastRun).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    
                    <div className="flex space-x-2 pt-2">
                      <Button
                        onClick={() => executeWorkflow(workflow.id)}
                        size="sm"
                        className="bg-green-500 hover:bg-green-600 text-white flex-1"
                      >
                        ▶️ Run
                      </Button>
                      <Button
                        onClick={() => {
                          setCurrentWorkflow(workflow);
                          setIsBuilding(true);
                        }}
                        size="sm"
                        variant="ghost"
                        className="text-blue-500 hover:text-blue-700"
                      >
                        ✏️ Edit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomActionBuilder;
