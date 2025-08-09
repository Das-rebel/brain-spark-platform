# Enhanced Supabase Authentication System

This directory contains the enhanced authentication system for the Brain Spark Platform, built on top of Supabase Auth with comprehensive session management, OAuth providers, and advanced security features.

## Overview

The authentication system provides:
- **Session Management**: Automatic token refresh, session validation, and health checks
- **OAuth Providers**: Google and GitHub authentication with proper configuration
- **Rate Limiting**: Protection against brute force attacks
- **Demo Mode**: Development and testing support
- **Type Safety**: Full TypeScript support with comprehensive types
- **Event System**: Real-time auth state changes and notifications
- **Error Handling**: Robust error management with retry logic

## Architecture

```
src/
├── lib/
│   └── supabase.ts              # Enhanced Supabase client configuration
├── services/
│   ├── auth.ts                  # Main AuthService (existing)
│   └── auth/
│       ├── index.ts             # Auth services exports
│       ├── session-manager.ts   # Advanced session management
│       └── README.md           # This file
├── hooks/
│   └── auth/
│       ├── index.ts            # Auth hooks exports
│       └── useAuth.ts          # Enhanced auth hook
├── utils/
│   └── auth-config.ts          # Configuration validation and utilities
├── types/
│   └── index.ts                # Enhanced auth types
└── contexts/
    └── AuthContext.tsx         # Existing auth context (can be updated)
```

## Configuration

### Environment Variables

Copy `.env.example` to `.env.local` and configure:

```bash
# Required Supabase Configuration
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# Auth Configuration
VITE_AUTH_REDIRECT_URL=http://localhost:3000/auth/callback
VITE_AUTH_SITE_URL=http://localhost:3000

# Feature Flags
VITE_ENABLE_SOCIAL_LOGIN=true
VITE_ENABLE_EMAIL_LOGIN=true
VITE_ENABLE_DEMO_MODE=false

# Security Settings
VITE_AUTH_RATE_LIMIT_ENABLED=true
VITE_AUTH_MAX_ATTEMPTS=5
VITE_AUTH_LOCKOUT_DURATION=300000
```

### Supabase Dashboard Configuration

#### OAuth Providers

1. **Google OAuth**:
   - Go to Authentication > Providers > Google
   - Enable Google provider
   - Add your Google OAuth credentials
   - Set redirect URL: `https://your-domain.com/auth/v1/callback`

2. **GitHub OAuth**:
   - Go to Authentication > Providers > GitHub
   - Enable GitHub provider
   - Add your GitHub OAuth App credentials
   - Set redirect URL: `https://your-domain.com/auth/v1/callback`

#### Site URL Configuration

- Go to Authentication > Settings
- Set Site URL: `https://your-domain.com`
- Add Redirect URLs:
  - `https://your-domain.com/auth/callback`
  - `http://localhost:3000/auth/callback` (for development)

## Usage

### Basic Authentication Hook

```tsx
import { useAuth } from '@/hooks/auth';

function MyComponent() {
  const { 
    user, 
    isAuthenticated, 
    isLoading, 
    signIn, 
    signOut, 
    error 
  } = useAuth();

  const handleGoogleSignIn = async () => {
    try {
      await signIn('google');
    } catch (error) {
      console.error('Sign in failed:', error);
    }
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      {isAuthenticated ? (
        <div>
          <p>Welcome, {user?.name}!</p>
          <button onClick={signOut}>Sign Out</button>
        </div>
      ) : (
        <div>
          <button onClick={handleGoogleSignIn}>Sign in with Google</button>
          <button onClick={() => signIn('github')}>Sign in with GitHub</button>
        </div>
      )}
      {error && <div>Error: {error.message}</div>}
    </div>
  );
}
```

### Session Management

```tsx
import { useSessionStats } from '@/hooks/auth';

function SessionDebugger() {
  const stats = useSessionStats();

  return (
    <div>
      <h3>Session Statistics</h3>
      <ul>
        <li>Authenticated: {stats.isAuthenticated ? 'Yes' : 'No'}</li>
        <li>Session Age: {Math.floor(stats.sessionAge / 1000)}s</li>
        <li>Last Refresh: {new Date(stats.lastRefresh).toLocaleString()}</li>
        <li>Refresh Attempts: {stats.refreshAttempts}</li>
        <li>Has Error: {stats.hasError ? 'Yes' : 'No'}</li>
      </ul>
    </div>
  );
}
```

### Configuration Validation

```tsx
import { 
  validateAuthEnvironment, 
  getAuthConfigSummary, 
  healthCheck 
} from '@/utils/auth-config';

function AuthDiagnostics() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    healthCheck().then(setHealth);
  }, []);

  const validation = validateAuthEnvironment();
  const summary = getAuthConfigSummary();

  return (
    <div>
      <h3>Auth Configuration Status</h3>
      
      {/* Health Check */}
      <div>
        <h4>Health: {health?.status}</h4>
        {health?.recommendations?.map((rec, i) => (
          <p key={i}>{rec}</p>
        ))}
      </div>

      {/* Validation Results */}
      <div>
        <h4>Configuration Validation</h4>
        <p>Valid: {validation.isValid ? 'Yes' : 'No'}</p>
        {validation.errors.map((error, i) => (
          <p key={i} style={{ color: 'red' }}>Error: {error}</p>
        ))}
        {validation.warnings?.map((warning, i) => (
          <p key={i} style={{ color: 'orange' }}>Warning: {warning}</p>
        ))}
      </div>

      {/* Enabled Methods */}
      <div>
        <h4>Enabled Auth Methods</h4>
        <ul>
          {summary.enabledMethods.map(method => (
            <li key={method}>{method}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
```

## Advanced Features

### Rate Limiting

The system includes automatic rate limiting to prevent abuse:

```tsx
import { 
  checkAndEnforceRateLimit, 
  recordAuthAttempt,
  AuthRateLimitError 
} from '@/utils/auth-config';

// Rate limiting is automatically handled in the useAuth hook
// But you can also use it manually:

try {
  checkAndEnforceRateLimit('custom-operation');
  // Perform operation
  recordAuthAttempt('custom-operation', true); // success
} catch (error) {
  if (error instanceof AuthRateLimitError) {
    console.log(`Rate limited. Retry after ${error.retryAfter} seconds`);
  }
  recordAuthAttempt('custom-operation', false); // failure
}
```

### Session Event Handling

```tsx
import { sessionManager } from '@/services/auth';

// Listen to auth events
const unsubscribe = sessionManager.addEventListener((event, session, error) => {
  switch (event) {
    case 'SIGNED_IN':
      console.log('User signed in');
      break;
    case 'SIGNED_OUT':
      console.log('User signed out');
      break;
    case 'TOKEN_REFRESHED':
      console.log('Token refreshed');
      break;
    case 'SESSION_EXPIRED':
      console.log('Session expired');
      break;
    case 'AUTH_ERROR':
      console.error('Auth error:', error);
      break;
  }
});

// Cleanup
return unsubscribe;
```

### Custom OAuth Configuration

```tsx
import { getOAuthUrl } from '@/lib/supabase';

// Generate OAuth URL with custom parameters
const oauthUrl = await getOAuthUrl('google', {
  redirectTo: '/custom-redirect',
  scopes: 'openid profile email calendar',
  queryParams: {
    access_type: 'offline',
    prompt: 'consent',
  },
});

window.location.href = oauthUrl;
```

## Security Considerations

1. **Environment Variables**: Never commit real credentials to version control
2. **HTTPS**: Always use HTTPS in production
3. **PKCE Flow**: The system uses PKCE for OAuth (more secure than implicit flow)
4. **Rate Limiting**: Enabled by default to prevent brute force attacks
5. **Session Validation**: Automatic health checks ensure session integrity
6. **Error Handling**: Comprehensive error handling prevents information leakage

## Development vs Production

### Development
- Demo mode available for testing
- Debug logging enabled
- Localhost redirect URLs supported
- Relaxed rate limiting

### Production
- Demo mode should be disabled
- Debug logging disabled
- Proper domain redirect URLs
- Strict rate limiting
- HTTPS enforcement

## Troubleshooting

### Common Issues

1. **OAuth Not Working**:
   - Check Supabase provider configuration
   - Verify redirect URLs match exactly
   - Ensure provider is enabled in environment variables

2. **Session Not Persisting**:
   - Check localStorage permissions
   - Verify `VITE_AUTH_PERSIST_SESSION` is not set to 'false'
   - Check for third-party cookie blocking

3. **Rate Limiting Too Strict**:
   - Adjust `VITE_AUTH_MAX_ATTEMPTS` and `VITE_AUTH_LOCKOUT_DURATION`
   - Clear rate limit storage: `localStorage.clear()`

4. **Configuration Errors**:
   - Use `validateAuthEnvironment()` to check configuration
   - Run `healthCheck()` to verify system status

### Debug Information

```tsx
import { getAuthConfigSummary } from '@/utils/auth-config';

// Get comprehensive debug information
const debugInfo = getAuthConfigSummary();
console.log('Auth Debug Info:', debugInfo);
```

## Migration from Basic Auth

If migrating from the basic auth system:

1. Update imports to use new hooks:
   ```tsx
   // Old
   import { useAuth } from '@/contexts/AuthContext';
   
   // New
   import { useAuth } from '@/hooks/auth';
   ```

2. Update environment variables (see `.env.example`)

3. The API remains largely compatible, with additional features available

4. Session management is now automatic

## Testing

### Unit Tests
- Mock `sessionManager` for component testing
- Use demo mode for integration testing
- Test rate limiting with custom identifiers

### Integration Tests
- Test OAuth flows in development environment
- Verify session persistence across page reloads
- Test automatic token refresh

### End-to-End Tests
- Test complete authentication flows
- Verify session management in real browsers
- Test error scenarios and recovery

## Performance

The enhanced auth system is designed for performance:
- Lazy loading of auth state
- Efficient session management
- Minimal re-renders with proper memoization
- Background token refresh
- Debounced health checks

## Support

For issues or questions:
1. Check this documentation
2. Use the debug utilities to diagnose issues
3. Check browser console for detailed error messages
4. Verify Supabase dashboard configuration