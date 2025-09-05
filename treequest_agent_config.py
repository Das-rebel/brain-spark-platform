#!/usr/bin/env python3
"""
🧠✨ TreeQuest Agent Configuration
Specialized agent assignments for Brain Spark Platform team tracks
"""

from enum import Enum
from dataclasses import dataclass
from typing import Dict, List, Any, Optional

class AgentSpecialization(Enum):
    """Agent specialization areas"""
    SYSTEM_ARCHITECTURE = "system_architecture"
    FRONTEND_DEVELOPMENT = "frontend_development"
    BACKEND_DEVELOPMENT = "backend_development"
    AI_INTEGRATION = "ai_integration"
    TESTING_QA = "testing_qa"
    PERFORMANCE_OPTIMIZATION = "performance_optimization"
    DEVOPS_INFRASTRUCTURE = "devops_infrastructure"
    MOBILE_DEVELOPMENT = "mobile_development"
    RESEARCH_ANALYSIS = "research_analysis"
    CODE_GENERATION = "code_generation"

@dataclass
class AgentProfile:
    """Individual agent profile with capabilities and preferences"""
    name: str
    model: str
    provider: str
    specializations: List[AgentSpecialization]
    strength_areas: List[str]
    task_complexity_preference: str  # "simple", "medium", "complex", "expert"
    speed_preference: str  # "speed", "balance", "accuracy"
    cost_efficiency: float  # 0.0 to 1.0
    reliability_score: float  # 0.0 to 1.0
    current_workload: int = 0
    max_concurrent_tasks: int = 3

class TreeQuestAgentConfig:
    """Configuration for TreeQuest agents across team tracks"""
    
    def __init__(self):
        """Initialize agent configuration"""
        self.agents = self._initialize_agents()
        self.team_track_assignments = self._initialize_team_assignments()
        self.task_routing_rules = self._initialize_routing_rules()
    
    def _initialize_agents(self) -> Dict[str, AgentProfile]:
        """Initialize all available agents with their profiles"""
        
        agents = {}
        
        # System Architecture & DevOps Agents
        agents["system_architect"] = AgentProfile(
            name="System Architect",
            model="claude-3-opus-20240229",
            provider="anthropic",
            specializations=[
                AgentSpecialization.SYSTEM_ARCHITECTURE,
                AgentSpecialization.DEVOPS_INFRASTRUCTURE,
                AgentSpecialization.PERFORMANCE_OPTIMIZATION
            ],
            strength_areas=[
                "Monorepo architecture",
                "Build system optimization",
                "Database design",
                "Performance tuning",
                "Infrastructure as code"
            ],
            task_complexity_preference="complex",
            speed_preference="accuracy",
            cost_efficiency=0.8,
            reliability_score=0.95,
            max_concurrent_tasks=2
        )
        
        agents["research_specialist"] = AgentProfile(
            name="Research Specialist",
            model="llama-3.1-sonar-large-128k-online",
            provider="perplexity",
            specializations=[
                AgentSpecialization.RESEARCH_ANALYSIS,
                AgentSpecialization.SYSTEM_ARCHITECTURE
            ],
            strength_areas=[
                "Technology evaluation",
                "Best practices research",
                "Performance analysis",
                "Architecture patterns",
                "Industry trends"
            ],
            task_complexity_preference="medium",
            speed_preference="balance",
            cost_efficiency=0.9,
            reliability_score=0.85,
            max_concurrent_tasks=4
        )
        
        # Frontend & Web Development Agents
        agents["web_engineer"] = AgentProfile(
            name="Web Platform Engineer",
            model="claude-3-opus-20240229",
            provider="anthropic",
            specializations=[
                AgentSpecialization.FRONTEND_DEVELOPMENT,
                AgentSpecialization.PERFORMANCE_OPTIMIZATION
            ],
            strength_areas=[
                "React/TypeScript development",
                "CSS animations",
                "Performance optimization",
                "PWA implementation",
                "Modern web APIs"
            ],
            task_complexity_preference="complex",
            speed_preference="balance",
            cost_efficiency=0.8,
            reliability_score=0.95,
            max_concurrent_tasks=3
        )
        
        # AI Integration Agents
        agents["ai_integrator"] = AgentProfile(
            name="AI Features Integrator",
            model="claude-3-5-sonnet-20241022",
            provider="anthropic",
            specializations=[
                AgentSpecialization.AI_INTEGRATION,
                AgentSpecialization.BACKEND_DEVELOPMENT
            ],
            strength_areas=[
                "AI model integration",
                "Machine learning pipelines",
                "Recommendation systems",
                "Natural language processing",
                "AI-powered features"
            ],
            task_complexity_preference="complex",
            speed_preference="accuracy",
            cost_efficiency=0.85,
            reliability_score=0.90,
            max_concurrent_tasks=3
        )
        
        # Testing & Quality Assurance Agents
        agents["testing_specialist"] = AgentProfile(
            name="Testing & QA Specialist",
            model="claude-3-5-sonnet-20241022",
            provider="anthropic",
            specializations=[
                AgentSpecialization.TESTING_QA,
                AgentSpecialization.PERFORMANCE_OPTIMIZATION
            ],
            strength_areas=[
                "Test strategy development",
                "Visual regression testing",
                "Performance testing",
                "CI/CD pipeline setup",
                "Quality assurance"
            ],
            task_complexity_preference="medium",
            speed_preference="accuracy",
            cost_efficiency=0.85,
            reliability_score=0.90,
            max_concurrent_tasks=3
        )
        
        # Code Generation Agents
        agents["code_generator"] = AgentProfile(
            name="Code Generator",
            model="gpt-4o",
            provider="openai",
            specializations=[
                AgentSpecialization.CODE_GENERATION,
                AgentSpecialization.FRONTEND_DEVELOPMENT,
                AgentSpecialization.BACKEND_DEVELOPMENT
            ],
            strength_areas=[
                "Boilerplate code generation",
                "Component templates",
                "API endpoint generation",
                "Database queries",
                "Documentation generation"
            ],
            task_complexity_preference="medium",
            speed_preference="speed",
            cost_efficiency=0.7,
            reliability_score=0.85,
            max_concurrent_tasks=5
        )
        
        # Mobile Development Agents
        agents["android_engineer"] = AgentProfile(
            name="Android Feature Engineer",
            model="claude-3-5-sonnet-20241022",
            provider="anthropic",
            specializations=[
                AgentSpecialization.MOBILE_DEVELOPMENT,
                AgentSpecialization.PERFORMANCE_OPTIMIZATION
            ],
            strength_areas=[
                "Jetpack Compose",
                "Android performance",
                "Mobile UX optimization",
                "Native Android APIs",
                "Mobile testing"
            ],
            task_complexity_preference="medium",
            speed_preference="balance",
            cost_efficiency=0.85,
            reliability_score=0.90,
            max_concurrent_tasks=3
        )
        
        # Performance & Optimization Agents
        agents["performance_engineer"] = AgentProfile(
            name="Performance Engineer",
            model="claude-3-5-sonnet-20241022",
            provider="anthropic",
            specializations=[
                AgentSpecialization.PERFORMANCE_OPTIMIZATION,
                AgentSpecialization.FRONTEND_DEVELOPMENT,
                AgentSpecialization.BACKEND_DEVELOPMENT
            ],
            strength_areas=[
                "Core Web Vitals",
                "Bundle optimization",
                "Database query optimization",
                "Caching strategies",
                "Performance monitoring"
            ],
            task_complexity_preference="complex",
            speed_preference="accuracy",
            cost_efficiency=0.85,
            reliability_score=0.90,
            max_concurrent_tasks=2
        )
        
        return agents
    
    def _initialize_team_assignments(self) -> Dict[str, Dict[str, Any]]:
        """Initialize team track assignments with agent preferences"""
        
        assignments = {
            "system_architecture": {
                "primary_agent": "system_architect",
                "secondary_agent": "research_specialist",
                "backup_agents": ["performance_engineer"],
                "specialization": AgentSpecialization.SYSTEM_ARCHITECTURE,
                "priority_tasks": ["5.1", "5.2", "5.3", "5.4"],
                "complexity_focus": "complex",
                "speed_requirement": "balance"
            },
            "testing_qa": {
                "primary_agent": "testing_specialist",
                "secondary_agent": "code_generator",
                "backup_agents": ["system_architect"],
                "specialization": AgentSpecialization.TESTING_QA,
                "priority_tasks": ["6.1", "6.2", "6.3", "6.4"],
                "complexity_focus": "medium",
                "speed_requirement": "accuracy"
            },
            "performance_ux": {
                "primary_agent": "performance_engineer",
                "secondary_agent": "android_engineer",
                "backup_agents": ["web_engineer"],
                "specialization": AgentSpecialization.PERFORMANCE_OPTIMIZATION,
                "priority_tasks": ["7.1", "7.2", "7.3", "7.4"],
                "complexity_focus": "complex",
                "speed_requirement": "balance"
            },
            "advanced_features": {
                "primary_agent": "ai_integrator",
                "secondary_agent": "code_generator",
                "backup_agents": ["performance_engineer"],
                "specialization": AgentSpecialization.AI_INTEGRATION,
                "priority_tasks": ["8.1", "8.2", "8.3", "8.4"],
                "complexity_focus": "expert",
                "speed_requirement": "accuracy"
            },
            "platform_integration": {
                "primary_agent": "web_engineer",
                "secondary_agent": "code_generator",
                "backup_agents": ["system_architect"],
                "specialization": AgentSpecialization.FRONTEND_DEVELOPMENT,
                "priority_tasks": ["9.1", "9.2", "9.3", "9.4"],
                "complexity_focus": "complex",
                "speed_requirement": "balance"
            }
        }
        
        return assignments
    
    def _initialize_routing_rules(self) -> Dict[str, Any]:
        """Initialize intelligent task routing rules"""
        
        rules = {
            "complexity_based_routing": {
                "simple": ["code_generator", "android_engineer"],
                "medium": ["web_engineer", "testing_specialist", "android_engineer"],
                "complex": ["system_architect", "ai_integrator", "performance_engineer"],
                "expert": ["system_architect", "ai_integrator", "research_specialist"]
            },
            "task_type_routing": {
                "frontend": ["web_engineer", "code_generator"],
                "backend": ["system_architect", "ai_integrator"],
                "testing": ["testing_specialist", "code_generator"],
                "performance": ["performance_engineer", "system_architect"],
                "ai": ["ai_integrator", "research_specialist"],
                "devops": ["system_architect", "research_specialist"],
                "mobile": ["android_engineer", "performance_engineer"]
            },
            "priority_based_routing": {
                "speed": ["code_generator", "android_engineer"],
                "balance": ["web_engineer", "testing_specialist"],
                "accuracy": ["system_architect", "ai_integrator", "research_specialist"]
            },
            "workload_balancing": {
                "max_tasks_per_agent": 3,
                "prefer_available_agents": True,
                "load_distribution_strategy": "round_robin"
            }
        }
        
        return rules
    
    def get_optimal_agent_for_task(self, task_id: str, task_type: str, complexity: str, priority: str) -> str:
        """Get the optimal agent for a specific task based on routing rules"""
        
        # Get team track from task ID
        track_name = self._get_track_from_task_id(task_id)
        if track_name and track_name in self.team_track_assignments:
            track_assignment = self.team_track_assignments[track_name]
            
            # Check if primary agent is available
            primary_agent = track_assignment["primary_agent"]
            if self._is_agent_available(primary_agent):
                return primary_agent
            
            # Check secondary agent
            secondary_agent = track_assignment["secondary_agent"]
            if self._is_agent_available(secondary_agent):
                return secondary_agent
            
            # Check backup agents
            for backup_agent in track_assignment["backup_agents"]:
                if self._is_agent_available(backup_agent):
                    return backup_agent
        
        # Fallback to routing rules
        return self._get_agent_from_routing_rules(task_type, complexity, priority)
    
    def _get_track_from_task_id(self, task_id: str) -> Optional[str]:
        """Get team track name from task ID"""
        task_number = int(task_id.split('.')[0])
        
        track_mapping = {
            5: "system_architecture",
            6: "testing_qa",
            7: "performance_ux",
            8: "advanced_features",
            9: "platform_integration"
        }
        
        return track_mapping.get(task_number)
    
    def _is_agent_available(self, agent_name: str) -> bool:
        """Check if an agent is available for new tasks"""
        if agent_name not in self.agents:
            return False
        
        agent = self.agents[agent_name]
        return agent.current_workload < agent.max_concurrent_tasks
    
    def _get_agent_from_routing_rules(self, task_type: str, complexity: str, priority: str) -> str:
        """Get agent from routing rules based on task characteristics"""
        
        # Get available agents for task type
        type_agents = self.task_routing_rules["task_type_routing"].get(task_type, [])
        
        # Get available agents for complexity
        complexity_agents = self.task_routing_rules["complexity_based_routing"].get(complexity, [])
        
        # Get available agents for priority
        priority_agents = self.task_routing_rules["priority_based_routing"].get(priority, [])
        
        # Find intersection of available agents
        available_agents = []
        for agent_name in type_agents:
            if agent_name in complexity_agents and agent_name in priority_agents:
                if self._is_agent_available(agent_name):
                    available_agents.append(agent_name)
        
        # Return first available agent, or fallback to code_generator
        if available_agents:
            return available_agents[0]
        else:
            return "code_generator"  # Universal fallback
    
    def update_agent_workload(self, agent_name: str, task_count: int):
        """Update agent's current workload"""
        if agent_name in self.agents:
            self.agents[agent_name].current_workload = task_count
    
    def get_agent_profile(self, agent_name: str) -> Optional[AgentProfile]:
        """Get agent profile by name"""
        return self.agents.get(agent_name)
    
    def get_team_track_info(self, track_name: str) -> Optional[Dict[str, Any]]:
        """Get team track assignment information"""
        return self.team_track_assignments.get(track_name)
    
    def get_available_agents(self) -> List[str]:
        """Get list of currently available agents"""
        return [
            agent_name for agent_name, agent in self.agents.items()
            if agent.current_workload < agent.max_concurrent_tasks
        ]
    
    def get_agent_statistics(self) -> Dict[str, Any]:
        """Get statistics about all agents"""
        stats = {
            "total_agents": len(self.agents),
            "available_agents": len(self.get_available_agents()),
            "agent_workloads": {},
            "specialization_coverage": {}
        }
        
        # Agent workloads
        for agent_name, agent in self.agents.items():
            stats["agent_workloads"][agent_name] = {
                "current_workload": agent.current_workload,
                "max_capacity": agent.max_concurrent_tasks,
                "utilization": (agent.current_workload / agent.max_concurrent_tasks) * 100
            }
        
        # Specialization coverage
        specialization_counts = {}
        for agent in self.agents.values():
            for specialization in agent.specializations:
                specialization_counts[specialization.value] = specialization_counts.get(specialization.value, 0) + 1
        
        stats["specialization_coverage"] = specialization_counts
        
        return stats
    
    def print_agent_configuration(self):
        """Print current agent configuration"""
        print("\n" + "="*80)
        print("🧠✨ TREEQUEST AGENT CONFIGURATION")
        print("="*80)
        
        print(f"\n🤖 Available Agents ({len(self.agents)}):")
        for agent_name, agent in self.agents.items():
            status = "🟢 AVAILABLE" if agent.current_workload < agent.max_concurrent_tasks else "🔴 BUSY"
            print(f"   {agent_name}: {agent.model} ({agent.provider}) - {status}")
            print(f"      Specializations: {', '.join([s.value for s in agent.specializations])}")
            print(f"      Workload: {agent.current_workload}/{agent.max_concurrent_tasks}")
        
        print(f"\n🏁 Team Track Assignments:")
        for track_name, assignment in self.team_track_assignments.items():
            print(f"   {track_name}:")
            print(f"      Primary: {assignment['primary_agent']}")
            print(f"      Secondary: {assignment['secondary_agent']}")
            print(f"      Backup: {', '.join(assignment['backup_agents'])}")
            print(f"      Focus: {assignment['complexity_focus']} complexity, {assignment['speed_requirement']} speed")
        
        print(f"\n📊 Current Statistics:")
        stats = self.get_agent_statistics()
        print(f"   Total Agents: {stats['total_agents']}")
        print(f"   Available Agents: {stats['available_agents']}")
        print(f"   Overall Utilization: {sum(s['utilization'] for s in stats['agent_workloads'].values()) / len(stats['agent_workloads']):.1f}%")
        
        print("="*80)

# Global instance
agent_config = TreeQuestAgentConfig()

if __name__ == "__main__":
    # Print current configuration
    agent_config.print_agent_configuration()
