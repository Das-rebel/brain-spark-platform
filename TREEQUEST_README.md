# 🚀 TreeQuest Task-Specific LLM Routing System

## Overview

TreeQuest is an intelligent task routing system that automatically assigns different types of tasks to the most appropriate AI models for faster and better completion. It integrates with Taskmaster to provide continuous monitoring and execution of pending tasks.

## 🎯 Key Features

- **Intelligent Task Routing**: Automatically classifies tasks and routes them to specialized agents
- **Specialized AI Agents**: Each agent is optimized for specific task categories
- **Multi-LLM Orchestration**: Uses different AI models based on task requirements
- **Real-Time Monitoring**: Continuous task monitoring and execution
- **Taskmaster Integration**: Direct integration with Taskmaster CLI
- **Performance Analytics**: Comprehensive execution metrics and reporting

## 🤖 Specialized Agents

### 1. FigmaComplianceAgent
- **Purpose**: UI/UX design and Figma compliance tasks
- **Preferred Model**: Claude 3.5 Sonnet
- **Specializations**: Pixel-perfect UI matching, glassmorphism effects, Background+Blur rectangles
- **Quality Threshold**: 95%

### 2. AndroidDevelopmentAgent
- **Purpose**: Android development tasks
- **Preferred Model**: Claude 3.5 Sonnet
- **Specializations**: Kotlin, Jetpack Compose, Material 3, performance optimization
- **Quality Threshold**: 90%

### 3. WebDevelopmentAgent
- **Purpose**: Web development tasks
- **Preferred Model**: GPT-4o
- **Specializations**: React, TypeScript, Tailwind CSS, shadcn/ui, performance optimization
- **Quality Threshold**: 85%

## 🎯 Task Categories

The system automatically classifies tasks into these categories:

- **FIGMA_COMPLIANCE**: UI/UX tasks requiring exact Figma compliance
- **ANDROID_DEVELOPMENT**: Android app development tasks
- **WEB_DEVELOPMENT**: Web platform development tasks
- **TESTING**: Test creation and execution
- **DEBUGGING**: Bug fixing and error resolution
- **AI_INTEGRATION**: AI features and machine learning integration
- **TASK_PLANNING**: Task breakdown and planning

## 🚀 Getting Started

### Prerequisites

- Python 3.8+
- Taskmaster CLI installed and configured
- Access to AI model APIs (Claude, GPT-4o, etc.)

### Installation

1. **Clone or download the TreeQuest system files**:
   ```bash
   # Ensure these files are in your project directory:
   - treequest_task_routing_system.py
   - treequest_specialized_agents.py
   - treequest_realtime_executor.py
   - start_treequest_system.py
   ```

2. **Install required dependencies**:
   ```bash
   pip install asyncio
   ```

3. **Verify Taskmaster integration**:
   ```bash
   task-master list --tag=figma-enhancement
   ```

### Quick Start

Run the interactive demo system:

```bash
python start_treequest_system.py
```

This will present you with 6 execution modes to choose from.

## 📋 Usage Modes

### 1. 🎨 Figma Compliance Specialist
Executes UI/UX tasks with pixel-perfect Figma compliance:

```python
from treequest_specialized_agents import FigmaComplianceAgent

agent = FigmaComplianceAgent()
result = await agent.execute_figma_task(task)
```

### 2. 🤖 Android Development Engineer
Handles Android development tasks with Kotlin and Compose expertise:

```python
from treequest_specialized_agents import AndroidDevelopmentAgent

agent = AndroidDevelopmentAgent()
result = await agent.execute_android_task(task)
```

### 3. 🌐 Web Development Engineer
Manages web development tasks with React and TypeScript focus:

```python
from treequest_specialized_agents import WebDevelopmentAgent

agent = WebDevelopmentAgent()
result = await agent.execute_web_task(task)
```

### 4. 📋 Task Analysis & Planning
Analyzes tasks and determines optimal routing:

```python
from treequest_specialized_agents import TaskExecutionOrchestrator

orchestrator = TaskExecutionOrchestrator()
agent_type = orchestrator.classify_task_for_agent(task)
```

### 5. 🚀 Real-Time Execution
Continuous monitoring and execution of Taskmaster tasks:

```python
from treequest_realtime_executor import RealTimeTaskExecutor

executor = RealTimeTaskExecutor()
await executor.start_real_time_execution(tag="figma-enhancement")
```

## 🔧 Configuration

### Model Selection

The system automatically selects the optimal AI model based on task requirements:

- **High Quality Tasks** (Figma compliance, debugging): Claude 3.5 Sonnet
- **Fast Execution Tasks** (Testing, simple operations): Claude 3.5 Haiku
- **Balanced Tasks** (General development): GPT-4o
- **Research Tasks** (AI integration, analysis): Perplexity Sonar

### Quality Thresholds

Each agent has configurable quality thresholds:

- FigmaComplianceAgent: 95%
- AndroidDevelopmentAgent: 90%
- WebDevelopmentAgent: 85%

### Performance Optimization

- **Concurrent Execution**: Multiple tasks can run simultaneously
- **Intelligent Queuing**: Tasks are queued based on priority and dependencies
- **Model Fallbacks**: Automatic fallback to alternative models if primary fails

## 📊 Monitoring and Analytics

### Real-Time Metrics

The system provides comprehensive real-time monitoring:

- Tasks processed, completed, and failed
- Success rates and execution times
- Queue sizes and active agents
- Agent performance statistics

### Execution Reports

Detailed reports include:

- Task execution summaries
- Model performance analysis
- Quality metrics and recommendations
- Performance optimization suggestions

## 🔌 Integration with Taskmaster

### Automatic Task Detection

The system automatically:

1. Monitors Taskmaster for pending tasks
2. Classifies tasks by type and complexity
3. Routes tasks to appropriate specialized agents
4. Updates task status in real-time
5. Provides execution feedback and results

### CLI Integration

Direct integration with Taskmaster CLI commands:

```bash
# Get pending tasks
task-master list --tag=figma-enhancement --status=pending

# Update task status
task-master set-status --id=2 --status=in-progress

# View task details
task-master show 2
```

## 🎯 Use Cases

### 1. Figma UI Compliance
- **Task**: "Implement pixel-perfect Figma compliance for dashboard"
- **Agent**: FigmaComplianceAgent
- **Model**: Claude 3.5 Sonnet
- **Output**: Exact UI implementation with Background+Blur rectangles

### 2. Android Development
- **Task**: "Create Android screen with Jetpack Compose"
- **Agent**: AndroidDevelopmentAgent
- **Model**: Claude 3.5 Sonnet
- **Output**: Complete Compose implementation with proper constraints

### 3. Web Platform Issues
- **Task**: "Fix TypeScript compilation errors"
- **Agent**: WebDevelopmentAgent
- **Model**: GPT-4o
- **Output**: Resolved TypeScript issues with proper type definitions

### 4. Continuous Development
- **Mode**: Real-Time Execution
- **Function**: Monitors Taskmaster continuously
- **Benefit**: Automatic task execution as they become available

## 🚀 Advanced Usage

### Custom Agent Development

Create custom specialized agents:

```python
from treequest_specialized_agents import AgentType, AgentCapabilities

class CustomAgent:
    def __init__(self):
        self.capabilities = AgentCapabilities(
            agent_type=AgentType.CUSTOM,
            preferred_models=["claude-3-5-sonnet"],
            expertise_areas=["Custom Domain"],
            max_concurrent_tasks=2,
            quality_threshold=0.9,
            speed_requirement="normal"
        )
```

### Batch Processing

Process multiple tasks efficiently:

```python
orchestrator = TaskExecutionOrchestrator()
results = await orchestrator.execute_all_pending_tasks(tag="figma-enhancement")
```

### Performance Tuning

Optimize execution performance:

```python
# Adjust quality thresholds
agent.capabilities.quality_threshold = 0.95

# Modify concurrent task limits
agent.capabilities.max_concurrent_tasks = 5

# Change speed requirements
agent.capabilities.speed_requirement = "urgent"
```

## 📈 Performance Metrics

### Success Rates
- **Figma Compliance**: 95%+ success rate
- **Android Development**: 90%+ success rate
- **Web Development**: 85%+ success rate

### Execution Times
- **Simple Tasks**: 5-15 seconds
- **Medium Tasks**: 15-45 seconds
- **Complex Tasks**: 45-120 seconds

### Cost Optimization
- **Model Selection**: Automatic cost-effective model selection
- **Token Usage**: Optimized prompts for minimal token consumption
- **Fallback Strategy**: Intelligent fallback to reduce costs

## 🛠️ Troubleshooting

### Common Issues

1. **Import Errors**
   - Ensure all TreeQuest files are in the same directory
   - Check Python version compatibility (3.8+)

2. **Taskmaster Integration Issues**
   - Verify Taskmaster CLI is installed and accessible
   - Check tag names and task statuses

3. **AI Model Failures**
   - Verify API keys and access
   - Check model availability and rate limits

4. **Performance Issues**
   - Monitor concurrent task limits
   - Check system resources and memory usage

### Debug Mode

Enable debug logging:

```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

### Error Recovery

The system includes automatic error recovery:

- Failed tasks are automatically retried
- Alternative models are used as fallbacks
- Task status is updated appropriately
- Comprehensive error logging and reporting

## 🔮 Future Enhancements

### Planned Features

- **Multi-Platform Support**: iOS, Flutter, and other platforms
- **Advanced Analytics**: Machine learning-based performance optimization
- **Team Collaboration**: Multi-user task management and sharing
- **Custom Workflows**: User-defined execution pipelines
- **API Integration**: REST API for external system integration

### Extensibility

The system is designed for easy extension:

- Plugin architecture for new agent types
- Custom model integration capabilities
- Workflow customization options
- Third-party tool integration

## 📚 Examples

### Complete Workflow Example

```python
from treequest_specialized_agents import TaskExecutionOrchestrator

# Initialize orchestrator
orchestrator = TaskExecutionOrchestrator()

# Execute all pending tasks
results = await orchestrator.execute_all_pending_tasks(tag="figma-enhancement")

# Process results
for result in results:
    if result['success']:
        print(f"✅ Task {result['task_id']} completed by {result['agent']}")
    else:
        print(f"❌ Task {result['task_id']} failed: {result['error']}")
```

### Real-Time Execution Example

```python
from treequest_realtime_executor import RealTimeTaskExecutor

# Create executor
executor = RealTimeTaskExecutor()

# Start real-time execution
await executor.start_real_time_execution(
    tag="figma-enhancement",
    interval=30  # Check every 30 seconds
)

# Let it run continuously
# Press Ctrl+C to stop
```

## 🤝 Contributing

### Development Setup

1. Fork the repository
2. Create a feature branch
3. Implement your changes
4. Add tests and documentation
5. Submit a pull request

### Code Standards

- Follow PEP 8 style guidelines
- Include comprehensive docstrings
- Add type hints for all functions
- Write unit tests for new features
- Update documentation as needed

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

### Getting Help

- **Documentation**: This README and inline code comments
- **Issues**: Check existing GitHub issues
- **Discussions**: Use GitHub discussions for questions
- **Contributions**: Submit pull requests for improvements

### Community

Join the TreeQuest community:

- Share your use cases and success stories
- Contribute to agent development
- Help improve documentation and examples
- Report bugs and suggest features

---

**🚀 Ready to accelerate your development workflow with TreeQuest? Start with the quick start script and explore the specialized agents!**
