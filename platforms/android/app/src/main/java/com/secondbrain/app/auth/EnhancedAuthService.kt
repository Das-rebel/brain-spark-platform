package com.secondbrain.app.auth

import android.content.Context
import android.content.SharedPreferences
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import androidx.biometric.BiometricManager
import androidx.biometric.BiometricPrompt
import androidx.fragment.app.FragmentActivity
import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import com.secondbrain.app.data.model.User
import io.github.jan.supabase.SupabaseClient
import io.github.jan.supabase.auth.Auth
import io.github.jan.supabase.auth.OtpType
import io.github.jan.supabase.auth.providers.builtin.Email
import io.github.jan.supabase.auth.providers.builtin.Google
import io.github.jan.supabase.auth.status.SessionStatus
import io.github.jan.supabase.auth.user.UserInfo
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.security.KeyStore
import java.util.concurrent.Executor
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class EnhancedAuthService @Inject constructor(
    private val context: Context,
    private val supabaseClient: Any // Mock for APK generation
) {

    private val prefs: SharedPreferences = context.getSharedPreferences("auth_prefs", Context.MODE_PRIVATE)
    private val coroutineScope = CoroutineScope(Dispatchers.IO)

    // Authentication state
    private val _authState = MutableStateFlow<AuthState>(AuthState.Initializing)
    val authState: StateFlow<AuthState> = _authState

    // Current user
    private val _currentUser = MutableStateFlow<User?>(null)
    val currentUser: StateFlow<User?> = _currentUser

    // Biometric availability
    private val _biometricAvailable = MutableLiveData<Boolean>()
    val biometricAvailable: LiveData<Boolean> = _biometricAvailable

    // Session management
    private var sessionStartTime: Long = 0
    private val sessionTimeoutMs = 24 * 60 * 60 * 1000L // 24 hours

    init {
        setupAuthStateListener()
        checkBiometricAvailability()
        loadPersistedSession()
    }

    private fun setupAuthStateListener() {
        // Temporarily disabled for mock SupabaseClient
        // TODO: Re-enable when Supabase dependencies are restored
        _authState.value = AuthState.Unauthenticated
        _currentUser.value = null
    }

    private fun createUserFromSupabase(userInfo: UserInfo): User {
        return User(
            id = userInfo.id,
            email = userInfo.email ?: "",
            name = userInfo.userMetadata?.get("name") as? String,
            avatarUrl = userInfo.userMetadata?.get("avatar_url") as? String,
            createdAt = userInfo.createdAt.toString(),
            preferences = userInfo.userMetadata?.get("preferences") as? Map<String, Any> ?: emptyMap()
        )
    }

    private fun checkBiometricAvailability() {
        val biometricManager = BiometricManager.from(context)
        val canAuthenticate = biometricManager.canAuthenticate(
            BiometricManager.Authenticators.BIOMETRIC_STRONG or
            BiometricManager.Authenticators.DEVICE_CREDENTIAL
        )
        _biometricAvailable.value = canAuthenticate == BiometricManager.BIOMETRIC_SUCCESS
    }

    private fun loadPersistedSession() {
        val savedUserId = prefs.getString("user_id", null)
        val savedEmail = prefs.getString("user_email", null)
        val savedName = prefs.getString("user_name", null)
        val sessionTime = prefs.getLong("session_start", 0)

        if (savedUserId != null && savedEmail != null) {
            // Check if session is still valid
            if (System.currentTimeMillis() - sessionTime < sessionTimeoutMs) {
                val savedUser = User(
                    id = savedUserId,
                    email = savedEmail,
                    name = savedName,
                    avatarUrl = prefs.getString("user_avatar", null),
                    createdAt = prefs.getString("user_created_at", null) ?: "",
                    preferences = emptyMap()
                )
                _currentUser.value = savedUser
                _authState.value = AuthState.Authenticated(savedUser)
            } else {
                clearSession()
            }
        }
    }

    private fun saveSession(user: User) {
        prefs.edit()
            .putString("user_id", user.id)
            .putString("user_email", user.email)
            .putString("user_name", user.name)
            .putString("user_avatar", user.avatarUrl)
            .putString("user_created_at", user.createdAt)
            .putLong("session_start", System.currentTimeMillis())
            .apply()
    }

    private fun clearSession() {
        prefs.edit().clear().apply()
        sessionStartTime = 0
    }

    // Public API methods

    suspend fun signUp(email: String, password: String, name: String? = null): Result<User> {
        return withContext(Dispatchers.IO) {
            try {
                val signUpResult = supabaseClient.auth.signUpWith(Email) {
                    this.email = email
                    this.password = password
                    if (name != null) {
                        this.data = buildMap {
                            put("name", name)
                        }
                    }
                }

                if (signUpResult != null) {
                    val user = createUserFromSupabase(signUpResult)
                    Result.success(user)
                } else {
                    Result.failure(Exception("Sign up failed"))
                }
            } catch (e: Exception) {
                Result.failure(e)
            }
        }
    }

    suspend fun signIn(email: String, password: String): Result<User> {
        return withContext(Dispatchers.IO) {
            try {
                supabaseClient.auth.signInWith(Email) {
                    this.email = email
                    this.password = password
                }

                // User will be set through the auth state listener
                val currentUser = _currentUser.value
                if (currentUser != null) {
                    Result.success(currentUser)
                } else {
                    Result.failure(Exception("Sign in failed"))
                }
            } catch (e: Exception) {
                Result.failure(e)
            }
        }
    }

    suspend fun signInWithGoogle(): Result<User> {
        return withContext(Dispatchers.IO) {
            try {
                supabaseClient.auth.signInWith(Google)
                // OAuth flow will be handled by the system
                Result.success(User(id = "temp", email = "temp@example.com"))
            } catch (e: Exception) {
                Result.failure(e)
            }
        }
    }

    suspend fun signOut(): Result<Unit> {
        return withContext(Dispatchers.IO) {
            try {
                supabaseClient.auth.signOut()
                clearSession()
                Result.success(Unit)
            } catch (e: Exception) {
                Result.failure(e)
            }
        }
    }

    suspend fun resetPassword(email: String): Result<Unit> {
        return withContext(Dispatchers.IO) {
            try {
                supabaseClient.auth.resetPasswordForEmail(email)
                Result.success(Unit)
            } catch (e: Exception) {
                Result.failure(e)
            }
        }
    }

    suspend fun updatePassword(newPassword: String): Result<Unit> {
        return withContext(Dispatchers.IO) {
            try {
                supabaseClient.auth.updateUser {
                    password = newPassword
                }
                Result.success(Unit)
            } catch (e: Exception) {
                Result.failure(e)
            }
        }
    }

    suspend fun updateProfile(updates: Map<String, Any>): Result<User> {
        return withContext(Dispatchers.IO) {
            try {
                supabaseClient.auth.updateUser {
                    data = updates
                }

                val currentUser = _currentUser.value
                if (currentUser != null) {
                    val updatedUser = currentUser.copy(
                        name = updates["name"] as? String ?: currentUser.name,
                        avatarUrl = updates["avatar_url"] as? String ?: currentUser.avatarUrl,
                        preferences = updates["preferences"] as? Map<String, Any> ?: currentUser.preferences
                    )
                    _currentUser.value = updatedUser
                    Result.success(updatedUser)
                } else {
                    Result.failure(Exception("No current user"))
                }
            } catch (e: Exception) {
                Result.failure(e)
            }
        }
    }

    // Biometric Authentication
    fun setupBiometricAuthentication(
        activity: FragmentActivity,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        val biometricManager = BiometricManager.from(context)
        val canAuthenticate = biometricManager.canAuthenticate(
            BiometricManager.Authenticators.BIOMETRIC_STRONG or
            BiometricManager.Authenticators.DEVICE_CREDENTIAL
        )

        if (canAuthenticate != BiometricManager.BIOMETRIC_SUCCESS) {
            onError("Biometric authentication not available")
            return
        }

        val executor: Executor = context.mainExecutor
        val biometricPrompt = BiometricPrompt(activity, executor,
            object : BiometricPrompt.AuthenticationCallback() {
                override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                    super.onAuthenticationSucceeded(result)
                    // Store biometric preference
                    prefs.edit().putBoolean("biometric_enabled", true).apply()
                    onSuccess()
                }

                override fun onAuthenticationError(errorCode: Int, errString: CharSequence) {
                    super.onAuthenticationError(errorCode, errString)
                    onError(errString.toString())
                }

                override fun onAuthenticationFailed() {
                    super.onAuthenticationFailed()
                    onError("Authentication failed")
                }
            })

        val promptInfo = BiometricPrompt.PromptInfo.Builder()
            .setTitle("Authenticate")
            .setSubtitle("Use your biometric credential to authenticate")
            .setNegativeButtonText("Cancel")
            .build()

        biometricPrompt.authenticate(promptInfo)
    }

    fun isBiometricEnabled(): Boolean {
        return prefs.getBoolean("biometric_enabled", false)
    }

    // Session management
    fun isSessionValid(): Boolean {
        if (sessionStartTime == 0L) return false
        return System.currentTimeMillis() - sessionStartTime < sessionTimeoutMs
    }

    fun extendSession() {
        sessionStartTime = System.currentTimeMillis()
        prefs.edit().putLong("session_start", sessionStartTime).apply()
    }

    // Security utilities
    fun generateSecureToken(): String {
        return java.util.UUID.randomUUID().toString()
    }

    fun validateEmail(email: String): Boolean {
        return android.util.Patterns.EMAIL_ADDRESS.matcher(email).matches()
    }

    fun validatePassword(password: String): PasswordValidationResult {
        val hasMinLength = password.length >= 8
        val hasUpperCase = password.any { it.isUpperCase() }
        val hasLowerCase = password.any { it.isLowerCase() }
        val hasDigit = password.any { it.isDigit() }
        val hasSpecialChar = password.any { !it.isLetterOrDigit() }

        return PasswordValidationResult(
            isValid = hasMinLength && hasUpperCase && hasLowerCase && hasDigit,
            hasMinLength = hasMinLength,
            hasUpperCase = hasUpperCase,
            hasLowerCase = hasLowerCase,
            hasDigit = hasDigit,
            hasSpecialChar = hasSpecialChar
        )
    }
}

// Data classes
sealed class AuthState {
    object Initializing : AuthState()
    object Loading : AuthState()
    object Unauthenticated : AuthState()
    data class Authenticated(val user: User) : AuthState()
    data class Error(val message: String) : AuthState()
}

data class PasswordValidationResult(
    val isValid: Boolean,
    val hasMinLength: Boolean,
    val hasUpperCase: Boolean,
    val hasLowerCase: Boolean,
    val hasDigit: Boolean,
    val hasSpecialChar: Boolean
)
