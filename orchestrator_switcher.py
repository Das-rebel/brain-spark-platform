#!/usr/bin/env python3
"""
Orchestrator Switcher for Enhanced TreeQuest
Manages seamless switching between Claude Code and Gemini CLI
Preserves state and context during transitions with minimal token usage
"""

import os
import json
import time
import asyncio
import pickle
from typing import Dict, List, Optional, Any, Union, Callable
from dataclasses import dataclass, asdict
from enum import Enum
import logging
from pathlib import Path

# Import our components
from token_usage_tracker import TokenUsageTracker, token_tracker, SessionStatus
from gemini_cli_wrapper import GeminiCLIWrapper, GeminiCommand, gemini_wrapper
from universal_api_key_manager import UniversalAPIKeyManager, universal_manager

class OrchestratorType(Enum):
    """Available orchestrator types"""
    CLAUDE_CODE = "claude_code"
    GEMINI_CLI = "gemini_cli"
    HYBRID = "hybrid"  # Use both based on task type

class SwitchReason(Enum):
    """Reasons for orchestrator switching"""
    TOKEN_THRESHOLD = "token_threshold"      # 70% token usage reached
    TASK_OPTIMIZATION = "task_optimization"  # Task-specific optimization
    MANUAL_OVERRIDE = "manual_override"      # User requested switch
    ERROR_RECOVERY = "error_recovery"        # Current orchestrator failed
    COST_OPTIMIZATION = "cost_optimization"  # Switch for cost efficiency

@dataclass
class OrchestratorState:
    """State information for orchestrator transitions"""
    session_id: str
    active_orchestrator: OrchestratorType
    context_history: List[Dict] = None
    task_queue: List[Dict] = None
    variables: Dict[str, Any] = None
    gemini_session_id: Optional[str] = None
    switch_timestamp: Optional[float] = None
    switch_reason: Optional[SwitchReason] = None
    rollback_state: Optional[Dict] = None
    
    def __post_init__(self):
        if self.context_history is None:
            self.context_history = []
        if self.task_queue is None:
            self.task_queue = []
        if self.variables is None:
            self.variables = {}

@dataclass
class SwitchDecision:
    """Decision result for orchestrator switching"""
    should_switch: bool
    target_orchestrator: OrchestratorType
    reason: SwitchReason
    confidence: float
    estimated_savings: Dict[str, float]  # tokens, cost, time
    prerequisites: List[str] = None
    
    def __post_init__(self):
        if self.prerequisites is None:
            self.prerequisites = []

class OrchestratorSwitcher:
    """Intelligent orchestrator switching with state preservation"""
    
    def __init__(self, 
                 state_file: Optional[str] = None,
                 switch_threshold: float = 0.7,
                 auto_switch: bool = True):
        
        self.state_file = state_file or os.path.expanduser("~/.treequest/orchestrator_state.json")
        self.switch_threshold = switch_threshold
        self.auto_switch = auto_switch
        
        # Component instances
        self.token_tracker = token_tracker
        self.gemini_wrapper = gemini_wrapper
        self.api_manager = universal_manager
        
        # Current state
        self.current_state = OrchestratorState(
            session_id=f"orchestrator_{int(time.time())}",
            active_orchestrator=OrchestratorType.CLAUDE_CODE
        )
        
        # Decision history
        self.switch_history: List[Dict] = []
        
        # Callbacks
        self.switch_callbacks: Dict[str, List[Callable]] = {
            'before_switch': [],
            'after_switch': [],
            'decision_made': []
        }
        
        # Setup logging
        logging.basicConfig(level=logging.INFO)
        self.logger = logging.getLogger(__name__)
        
        # Create state directory
        os.makedirs(os.path.dirname(self.state_file), exist_ok=True)
        
        # Load previous state if available
        self._load_state()
        
        # Setup monitoring
        self._setup_monitoring()
        
        self.logger.info(f"🔄 Orchestrator Switcher initialized")
        self.logger.info(f"   Active: {self.current_state.active_orchestrator.value}")
        self.logger.info(f"   Switch threshold: {self.switch_threshold*100:.0f}%")
    
    def _setup_monitoring(self):
        """Setup automatic monitoring and switching"""
        if self.auto_switch:
            # Register callback with token tracker
            self.token_tracker.register_threshold_callback(
                'warning', 
                self._on_token_warning
            )
            
            self.token_tracker.register_threshold_callback(
                'critical', 
                self._on_token_critical
            )
            
            self.logger.info("🔍 Automatic switching monitoring enabled")
    
    def _on_token_warning(self, session):
        """Handle token warning threshold"""
        if session.usage_percentage >= self.switch_threshold * 100:
            self.logger.warning(f"🔔 Token threshold reached: {session.usage_percentage:.1f}%")
            
            # Make switch decision
            decision = self.make_switch_decision(SwitchReason.TOKEN_THRESHOLD)
            
            if decision.should_switch:
                self.logger.info(f"🔄 Auto-switching to {decision.target_orchestrator.value}")
                asyncio.create_task(self.execute_switch(decision))
    
    def _on_token_critical(self, session):
        """Handle critical token threshold"""
        self.logger.critical(f"🚨 Critical token usage: {session.usage_percentage:.1f}%")
        
        # Force switch regardless of other factors
        decision = SwitchDecision(
            should_switch=True,
            target_orchestrator=OrchestratorType.GEMINI_CLI,
            reason=SwitchReason.TOKEN_THRESHOLD,
            confidence=1.0,
            estimated_savings={'tokens': session.remaining_tokens, 'cost': 0.0, 'time': 0.0}
        )
        
        asyncio.create_task(self.execute_switch(decision))
    
    def make_switch_decision(self, reason: SwitchReason) -> SwitchDecision:
        """Make intelligent decision about orchestrator switching"""
        
        current = self.current_state.active_orchestrator
        
        # Get current metrics
        token_usage = self.token_tracker.get_usage_summary()
        active_providers = self.api_manager.get_active_providers()
        
        # Decision factors
        factors = {
            'token_pressure': token_usage.get('percentage', 0) / 100,
            'provider_availability': len(active_providers) / 15,  # Max expected providers
            'time_pressure': 0.5,  # Default moderate pressure
            'cost_pressure': 0.3   # Default low cost pressure
        }
        
        # Reason-specific logic
        if reason == SwitchReason.TOKEN_THRESHOLD:
            # High priority switch due to token usage
            should_switch = factors['token_pressure'] >= self.switch_threshold
            target = OrchestratorType.GEMINI_CLI if current == OrchestratorType.CLAUDE_CODE else OrchestratorType.CLAUDE_CODE
            confidence = min(1.0, factors['token_pressure'] + 0.2)
            
        elif reason == SwitchReason.TASK_OPTIMIZATION:
            # Task-specific optimization
            should_switch = self._should_optimize_for_task()
            target = self._get_optimal_orchestrator_for_task()
            confidence = 0.7
            
        elif reason == SwitchReason.COST_OPTIMIZATION:
            # Cost-based switching
            should_switch = factors['cost_pressure'] > 0.7
            target = OrchestratorType.GEMINI_CLI  # Generally cheaper
            confidence = factors['cost_pressure']
            
        elif reason == SwitchReason.ERROR_RECOVERY:
            # Error recovery switch
            should_switch = True
            target = OrchestratorType.GEMINI_CLI if current == OrchestratorType.CLAUDE_CODE else OrchestratorType.CLAUDE_CODE
            confidence = 0.9
            
        else:
            # Manual override or default
            should_switch = True
            target = OrchestratorType.GEMINI_CLI if current == OrchestratorType.CLAUDE_CODE else OrchestratorType.CLAUDE_CODE
            confidence = 1.0
        
        # Calculate estimated savings
        estimated_savings = self._calculate_estimated_savings(current, target, factors)
        
        # Check prerequisites
        prerequisites = self._check_switch_prerequisites(target)
        
        # Override decision if prerequisites not met
        if prerequisites and not should_switch:
            should_switch = False
            confidence *= 0.5
        
        decision = SwitchDecision(
            should_switch=should_switch,
            target_orchestrator=target,
            reason=reason,
            confidence=confidence,
            estimated_savings=estimated_savings,
            prerequisites=prerequisites
        )
        
        # Trigger decision callbacks
        self._trigger_callbacks('decision_made', decision)
        
        self.logger.info(f"🤔 Switch decision: {should_switch} -> {target.value if should_switch else 'no change'}")
        self.logger.info(f"   Reason: {reason.value}, Confidence: {confidence:.2f}")
        
        return decision
    
    def _should_optimize_for_task(self) -> bool:
        """Check if current task would benefit from orchestrator switch"""
        # This could be enhanced with task type detection
        # For now, simple heuristic based on recent activity
        return len(self.current_state.task_queue) > 5
    
    def _get_optimal_orchestrator_for_task(self) -> OrchestratorType:
        """Get optimal orchestrator for current task type"""
        # Enhanced task analysis could go here
        # For now, alternate based on current state
        current = self.current_state.active_orchestrator
        return OrchestratorType.GEMINI_CLI if current == OrchestratorType.CLAUDE_CODE else OrchestratorType.CLAUDE_CODE
    
    def _calculate_estimated_savings(self, 
                                   current: OrchestratorType, 
                                   target: OrchestratorType,
                                   factors: Dict[str, float]) -> Dict[str, float]:
        """Calculate estimated savings from switching"""
        
        # Token savings (switching to Gemini CLI saves Claude Code tokens)
        token_savings = 0.0
        if current == OrchestratorType.CLAUDE_CODE and target == OrchestratorType.GEMINI_CLI:
            token_usage = self.token_tracker.get_usage_summary()
            token_savings = token_usage.get('remaining', 0)
        
        # Cost savings (Gemini is generally cheaper)
        cost_savings = 0.0
        if target == OrchestratorType.GEMINI_CLI:
            cost_savings = 0.001  # Estimated per task
        
        # Time impact (might be slower due to switching overhead)
        time_impact = -2.0 if current != target else 0.0  # 2 second switching overhead
        
        return {
            'tokens': token_savings,
            'cost': cost_savings,
            'time': time_impact
        }
    
    def _check_switch_prerequisites(self, target: OrchestratorType) -> List[str]:
        """Check prerequisites for switching to target orchestrator"""
        prerequisites = []
        
        if target == OrchestratorType.GEMINI_CLI:
            # Check if Gemini CLI is available
            if not self.gemini_wrapper.gemini_binary:
                prerequisites.append("Gemini CLI not available")
            
            # Check if Google API key is configured
            if not os.environ.get('GOOGLE_API_KEY'):
                prerequisites.append("Google API key not configured")
        
        elif target == OrchestratorType.CLAUDE_CODE:
            # Check if we can return to Claude Code
            token_usage = self.token_tracker.get_usage_summary()
            if token_usage.get('percentage', 0) >= 95:
                prerequisites.append("Claude Code token limit nearly exceeded")
        
        return prerequisites
    
    async def execute_switch(self, decision: SwitchDecision) -> bool:
        """Execute orchestrator switch with state preservation"""
        
        if not decision.should_switch:
            self.logger.info("🔄 Switch not recommended, staying with current orchestrator")
            return False
        
        # Check prerequisites
        if decision.prerequisites:
            self.logger.warning(f"⚠️ Prerequisites not met: {', '.join(decision.prerequisites)}")
            return False
        
        self.logger.info(f"🔄 Executing switch: {self.current_state.active_orchestrator.value} -> {decision.target_orchestrator.value}")
        
        # Trigger before-switch callbacks
        self._trigger_callbacks('before_switch', decision)
        
        try:
            # Save current state for rollback
            rollback_state = self._create_rollback_state()
            
            # Preserve current context
            preserved_context = await self._preserve_context()
            
            # Execute the switch
            success = await self._perform_switch(decision, preserved_context)
            
            if success:
                # Update state
                self.current_state.active_orchestrator = decision.target_orchestrator
                self.current_state.switch_timestamp = time.time()
                self.current_state.switch_reason = decision.reason
                self.current_state.rollback_state = rollback_state
                
                # Record in history
                self.switch_history.append({
                    'timestamp': time.time(),
                    'from': rollback_state['active_orchestrator'],
                    'to': decision.target_orchestrator.value,
                    'reason': decision.reason.value,
                    'confidence': decision.confidence,
                    'estimated_savings': decision.estimated_savings
                })
                
                # Save state
                self._save_state()
                
                # Trigger after-switch callbacks
                self._trigger_callbacks('after_switch', decision)
                
                self.logger.info(f"✅ Successfully switched to {decision.target_orchestrator.value}")
                return True
            else:
                self.logger.error("❌ Switch execution failed")
                return False
                
        except Exception as e:
            self.logger.error(f"❌ Switch execution error: {e}")
            
            # Attempt rollback
            if 'rollback_state' in locals():
                await self._rollback_switch(rollback_state)
            
            return False
    
    def _create_rollback_state(self) -> Dict[str, Any]:
        """Create state snapshot for potential rollback"""
        return {
            'active_orchestrator': self.current_state.active_orchestrator.value,
            'context_history': self.current_state.context_history.copy(),
            'task_queue': self.current_state.task_queue.copy(),
            'variables': self.current_state.variables.copy(),
            'timestamp': time.time()
        }
    
    async def _preserve_context(self) -> Dict[str, Any]:
        """Preserve current context for state transfer"""
        context = {
            'session_id': self.current_state.session_id,
            'context_history': self.current_state.context_history[-10:],  # Last 10 interactions
            'current_variables': self.current_state.variables,
            'active_tasks': self.current_state.task_queue,
            'preservation_timestamp': time.time()
        }
        
        # Add token usage context
        if self.token_tracker.current_session:
            context['token_context'] = {
                'usage_percentage': self.token_tracker.current_session.usage_percentage,
                'remaining_tokens': self.token_tracker.current_session.remaining_tokens,
                'session_duration': time.time() - self.token_tracker.current_session.start_time
            }
        
        return context
    
    async def _perform_switch(self, 
                            decision: SwitchDecision, 
                            preserved_context: Dict[str, Any]) -> bool:
        """Perform the actual orchestrator switch"""
        
        target = decision.target_orchestrator
        
        if target == OrchestratorType.GEMINI_CLI:
            return await self._switch_to_gemini(preserved_context)
        elif target == OrchestratorType.CLAUDE_CODE:
            return await self._switch_to_claude(preserved_context)
        else:
            self.logger.error(f"❌ Unknown target orchestrator: {target}")
            return False
    
    async def _switch_to_gemini(self, context: Dict[str, Any]) -> bool:
        """Switch to Gemini CLI orchestrator"""
        try:
            # Create Gemini session
            session_id = self.gemini_wrapper.create_session()
            self.current_state.gemini_session_id = session_id
            
            # Transfer context to Gemini
            if context.get('context_history'):
                context_prompt = "Previous context from Claude Code session:\n"
                for item in context['context_history'][-3:]:  # Last 3 interactions
                    if 'user' in item:
                        context_prompt += f"User: {item['user']}\n"
                    if 'assistant' in item:
                        context_prompt += f"Assistant: {item['assistant'][:200]}...\n"
                
                # Initialize Gemini with context
                response = await self.gemini_wrapper.execute_in_session(
                    session_id,
                    f"{context_prompt}\n\nI am now continuing this conversation. Please acknowledge and be ready to help.",
                    preserve_context=True
                )
                
                if not response.success:
                    self.logger.warning(f"⚠️ Context transfer partially failed: {response.error_message}")
            
            self.logger.info(f"✅ Switched to Gemini CLI (session: {session_id})")
            return True
            
        except Exception as e:
            self.logger.error(f"❌ Gemini switch failed: {e}")
            return False
    
    async def _switch_to_claude(self, context: Dict[str, Any]) -> bool:
        """Switch back to Claude Code orchestrator"""
        try:
            # Close Gemini session if active
            if self.current_state.gemini_session_id:
                self.gemini_wrapper.close_session(self.current_state.gemini_session_id)
                self.current_state.gemini_session_id = None
            
            # Context is automatically preserved in Claude Code's session
            # We just need to ensure we're not exceeding token limits
            
            token_usage = self.token_tracker.get_usage_summary()
            if token_usage.get('percentage', 0) > 95:
                self.logger.warning("⚠️ Switching to Claude Code with high token usage")
            
            self.logger.info("✅ Switched back to Claude Code")
            return True
            
        except Exception as e:
            self.logger.error(f"❌ Claude Code switch failed: {e}")
            return False
    
    async def _rollback_switch(self, rollback_state: Dict[str, Any]) -> bool:
        """Rollback to previous orchestrator state"""
        try:
            self.logger.warning("🔄 Rolling back orchestrator switch...")
            
            # Restore state
            self.current_state.active_orchestrator = OrchestratorType(rollback_state['active_orchestrator'])
            self.current_state.context_history = rollback_state['context_history']
            self.current_state.task_queue = rollback_state['task_queue']
            self.current_state.variables = rollback_state['variables']
            
            # Close any sessions created during failed switch
            if self.current_state.gemini_session_id:
                self.gemini_wrapper.close_session(self.current_state.gemini_session_id)
                self.current_state.gemini_session_id = None
            
            self.logger.info("✅ Rollback completed")
            return True
            
        except Exception as e:
            self.logger.error(f"❌ Rollback failed: {e}")
            return False
    
    def _trigger_callbacks(self, callback_type: str, data: Any):
        """Trigger registered callbacks"""
        callbacks = self.switch_callbacks.get(callback_type, [])
        for callback in callbacks:
            try:
                callback(data)
            except Exception as e:
                self.logger.error(f"❌ Callback error ({callback_type}): {e}")
    
    def register_callback(self, callback_type: str, callback: Callable):
        """Register callback for orchestrator events"""
        if callback_type in self.switch_callbacks:
            self.switch_callbacks[callback_type].append(callback)
            self.logger.info(f"✅ Registered {callback_type} callback")
    
    def _save_state(self):
        """Save current state to file"""
        try:
            state_data = {
                'current_state': asdict(self.current_state),
                'switch_history': self.switch_history,
                'last_updated': time.time()
            }
            
            with open(self.state_file, 'w') as f:
                json.dump(state_data, f, indent=2, default=str)
            
            self.logger.debug(f"💾 State saved to {self.state_file}")
        except Exception as e:
            self.logger.error(f"❌ Failed to save state: {e}")
    
    def _load_state(self):
        """Load state from file"""
        try:
            if os.path.exists(self.state_file):
                with open(self.state_file, 'r') as f:
                    state_data = json.load(f)
                
                # Restore current state
                state_dict = state_data.get('current_state', {})
                if state_dict:
                    # Convert string enums back to enum objects
                    if 'active_orchestrator' in state_dict:
                        state_dict['active_orchestrator'] = OrchestratorType(state_dict['active_orchestrator'])
                    if 'switch_reason' in state_dict and state_dict['switch_reason']:
                        state_dict['switch_reason'] = SwitchReason(state_dict['switch_reason'])
                    
                    # Create new state object
                    self.current_state = OrchestratorState(**state_dict)
                
                # Restore history
                self.switch_history = state_data.get('switch_history', [])
                
                self.logger.info(f"📂 State loaded from {self.state_file}")
        
        except Exception as e:
            self.logger.warning(f"⚠️ Could not load state: {e}")
    
    def get_status(self) -> Dict[str, Any]:
        """Get comprehensive orchestrator status"""
        token_summary = self.token_tracker.get_usage_summary()
        gemini_status = self.gemini_wrapper.get_status()
        
        return {
            'current_orchestrator': self.current_state.active_orchestrator.value,
            'session_id': self.current_state.session_id,
            'switch_threshold': self.switch_threshold,
            'auto_switch_enabled': self.auto_switch,
            'token_usage': token_summary,
            'gemini_available': gemini_status['gemini_binary_available'],
            'gemini_session_active': self.current_state.gemini_session_id is not None,
            'context_items': len(self.current_state.context_history),
            'queued_tasks': len(self.current_state.task_queue),
            'switch_history_count': len(self.switch_history),
            'last_switch': self.current_state.switch_timestamp,
            'last_switch_reason': self.current_state.switch_reason.value if self.current_state.switch_reason else None
        }
    
    def get_orchestrator_report(self) -> str:
        """Generate comprehensive orchestrator report"""
        status = self.get_status()
        
        report = [
            "🔄 Enhanced TreeQuest Orchestrator Report",
            "=" * 50,
            f"Current Orchestrator: {status['current_orchestrator'].upper()}",
            f"Session ID: {status['session_id']}",
            f"Auto-Switch: {'Enabled' if status['auto_switch_enabled'] else 'Disabled'}",
            f"Switch Threshold: {status['switch_threshold']*100:.0f}%",
            "",
            "📊 Token Usage:",
            f"   Usage: {status['token_usage'].get('percentage', 0):.1f}%",
            f"   Remaining: {status['token_usage'].get('remaining', 0):,} tokens",
            f"   Should Switch: {'Yes' if status['token_usage'].get('should_switch', False) else 'No'}",
            "",
            "🔧 Component Status:",
            f"   Gemini CLI: {'Available' if status['gemini_available'] else 'Not Available'}",
            f"   Gemini Session: {'Active' if status['gemini_session_active'] else 'Inactive'}",
            f"   Context Items: {status['context_items']}",
            f"   Queued Tasks: {status['queued_tasks']}",
            "",
            f"📈 Switch History: {status['switch_history_count']} switches"
        ]
        
        if status['last_switch']:
            last_switch_time = time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(status['last_switch']))
            report.append(f"   Last Switch: {last_switch_time}")
            report.append(f"   Reason: {status['last_switch_reason']}")
        
        return "\n".join(report)

# Global orchestrator instance
orchestrator = OrchestratorSwitcher()

async def test_orchestrator_switcher():
    """Test orchestrator switching functionality"""
    print("🔄 Testing Orchestrator Switcher")
    print("=" * 40)
    
    # Print initial status
    print("📊 Initial Status:")
    print(orchestrator.get_orchestrator_report())
    
    # Test decision making
    print("\n🤔 Testing switch decision logic...")
    decision = orchestrator.make_switch_decision(SwitchReason.TOKEN_THRESHOLD)
    print(f"Decision: {decision.should_switch} -> {decision.target_orchestrator.value}")
    print(f"Confidence: {decision.confidence:.2f}")
    print(f"Estimated savings: {decision.estimated_savings}")
    
    # Test manual switch
    if decision.should_switch:
        print("\n🔄 Testing manual switch execution...")
        success = await orchestrator.execute_switch(decision)
        print(f"Switch result: {'Success' if success else 'Failed'}")
        
        # Print status after switch
        print("\n📊 Status after switch:")
        print(orchestrator.get_orchestrator_report())

if __name__ == "__main__":
    asyncio.run(test_orchestrator_switcher())