/**
 * Auth Services Index
 * Centralized exports for all authentication services and utilities
 */

// Session manager
export { SessionManager, sessionManager } from './session-manager';
export type { 
  SessionState, 
  AuthEventType, 
  AuthEventCallback 
} from './session-manager';

// Main auth service (re-export from parent directory)
export { AuthService } from '../auth';
export type { AuthUser } from '../auth';