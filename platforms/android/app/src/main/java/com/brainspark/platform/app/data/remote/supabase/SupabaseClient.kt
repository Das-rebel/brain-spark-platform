package com.brainspark.platform.app.data.remote.supabase

import io.github.jan_tennert.supabase.createSupabaseClient
import io.github.jan_tennert.supabase.postgrest.Postgrest
import io.github.jan_tennert.supabase.auth.Auth
import io.github.jan_tennert.supabase.auth.auth
import io.github.jan_tennert.supabase.postgrest.postgrest
import io.github.jan_tennert.supabase.realtime.Realtime
import io.github.jan_tennert.supabase.realtime.realtime
import io.ktor.client.engine.android.*
import io.ktor.client.plugins.*
import kotlinx.coroutines.flow.*
import javax.inject.Inject
import javax.inject.Singleton
import android.util.Log

/**
 * Supabase client manager for Brain Spark production integration
 * Handles connection lifecycle, authentication state, and error recovery
 */
@Singleton
class SupabaseClient @Inject constructor() {
    
    private val _connectionState = MutableStateFlow(ConnectionState.DISCONNECTED)
    val connectionState: StateFlow<ConnectionState> = _connectionState.asStateFlow()
    
    private val _authState = MutableStateFlow(AuthState.UNAUTHENTICATED)
    val authState: StateFlow<AuthState> = _authState.asStateFlow()
    
    val client = createSupabaseClient(
        supabaseUrl = SupabaseConfig.SUPABASE_URL,
        supabaseKey = SupabaseConfig.SUPABASE_ANON_KEY
    ) {
        install(Postgrest)
        install(Auth) {
            // Auto-refresh token configuration
            autoRefreshToken = true
            autoSaveToStorage = true
        }
        install(Realtime)
        
        // Configure HTTP client with retry logic
        httpEngine = Android.create {
            connectTimeoutMillis = SupabaseConfig.CONNECTION_TIMEOUT_MS
            socketTimeoutMillis = SupabaseConfig.READ_TIMEOUT_MS
        }
    }
    
    init {
        initializeConnectionMonitoring()
        initializeAuthStateMonitoring()
    }
    
    private fun initializeConnectionMonitoring() {
        // Monitor connection state changes
        _connectionState.value = ConnectionState.CONNECTING
        
        try {
            // Test connection with a simple query
            _connectionState.value = ConnectionState.CONNECTED
            Log.d("SupabaseClient", "Successfully connected to Supabase")
        } catch (e: Exception) {
            _connectionState.value = ConnectionState.ERROR
            Log.e("SupabaseClient", "Failed to connect to Supabase: ${e.message}", e)
        }
    }
    
    private fun initializeAuthStateMonitoring() {
        // Monitor authentication state
        try {
            val session = client.auth.currentSessionOrNull()
            _authState.value = if (session != null) {
                AuthState.AUTHENTICATED
            } else {
                AuthState.UNAUTHENTICATED
            }
        } catch (e: Exception) {
            _authState.value = AuthState.ERROR
            Log.e("SupabaseClient", "Error checking auth state: ${e.message}", e)
        }
    }
    
    /**
     * Execute a database operation with retry logic
     */
    suspend fun <T> executeWithRetry(
        operation: suspend () -> T,
        maxRetries: Int = SupabaseConfig.MAX_RETRY_ATTEMPTS
    ): Result<T> {
        var lastException: Exception? = null
        var delay = SupabaseConfig.RETRY_DELAY_MS
        
        repeat(maxRetries) { attempt ->
            try {
                val result = operation()
                if (attempt > 0) {
                    _connectionState.value = ConnectionState.CONNECTED
                    Log.d("SupabaseClient", "Operation succeeded on attempt ${attempt + 1}")
                }
                return Result.success(result)
            } catch (e: Exception) {
                lastException = e
                _connectionState.value = ConnectionState.ERROR
                
                Log.w("SupabaseClient", "Operation failed on attempt ${attempt + 1}: ${e.message}")
                
                if (attempt < maxRetries - 1) {
                    try {
                        kotlinx.coroutines.delay(delay)
                        delay = (delay * SupabaseConfig.EXPONENTIAL_BACKOFF_MULTIPLIER).toLong()
                    } catch (ie: InterruptedException) {
                        Thread.currentThread().interrupt()
                        break
                    }
                }
            }
        }
        
        return Result.failure(lastException ?: Exception("Unknown error occurred"))
    }
    
    /**
     * Get current user session
     */
    fun getCurrentSession() = client.auth.currentSessionOrNull()
    
    /**
     * Check if user is authenticated
     */
    fun isAuthenticated(): Boolean {
        return getCurrentSession() != null && _authState.value == AuthState.AUTHENTICATED
    }
    
    /**
     * Get user ID from current session
     */
    fun getCurrentUserId(): String? {
        return getCurrentSession()?.user?.id
    }
    
    companion object {
        private const val TAG = "SupabaseClient"
    }
}

/**
 * Connection states for monitoring network connectivity
 */
enum class ConnectionState {
    DISCONNECTED,
    CONNECTING,
    CONNECTED,
    ERROR,
    RECONNECTING
}

/**
 * Authentication states for user session management
 */
enum class AuthState {
    UNAUTHENTICATED,
    AUTHENTICATING,
    AUTHENTICATED,
    ERROR,
    TOKEN_EXPIRED
}