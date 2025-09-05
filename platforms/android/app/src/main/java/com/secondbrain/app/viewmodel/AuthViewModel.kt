package com.secondbrain.app.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.secondbrain.app.auth.AuthState
import com.secondbrain.app.auth.EnhancedAuthService
import com.secondbrain.app.data.model.User
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class AuthViewModel @Inject constructor(
    private val authService: EnhancedAuthService
) : ViewModel() {

    // UI State
    private val _uiState = MutableStateFlow<AuthUiState>(AuthUiState.Idle)
    val uiState: StateFlow<AuthUiState> = _uiState.asStateFlow()

    // Auth State from service
    val authState = authService.authState
    val currentUser = authService.currentUser
    val biometricAvailable = authService.biometricAvailable

    // Form validation states
    private val _emailError = MutableStateFlow<String?>(null)
    val emailError: StateFlow<String?> = _emailError.asStateFlow()

    private val _passwordError = MutableStateFlow<String?>(null)
    val passwordError: StateFlow<String?> = _passwordError.asStateFlow()

    private val _nameError = MutableStateFlow<String?>(null)
    val nameError: StateFlow<String?> = _nameError.asStateFlow()

    fun signUp(email: String, password: String, name: String) {
        if (!validateSignUpForm(email, password, name)) return

        _uiState.value = AuthUiState.Loading
        viewModelScope.launch {
            authService.signUp(email, password, name).fold(
                onSuccess = { user ->
                    _uiState.value = AuthUiState.Success("Account created successfully")
                },
                onFailure = { error ->
                    _uiState.value = AuthUiState.Error(error.message ?: "Sign up failed")
                }
            )
        }
    }

    fun signIn(email: String, password: String) {
        if (!validateSignInForm(email, password)) return

        _uiState.value = AuthUiState.Loading
        viewModelScope.launch {
            authService.signIn(email, password).fold(
                onSuccess = { user ->
                    _uiState.value = AuthUiState.Success("Welcome back!")
                },
                onFailure = { error ->
                    _uiState.value = AuthUiState.Error(error.message ?: "Sign in failed")
                }
            )
        }
    }

    fun signInWithGoogle() {
        _uiState.value = AuthUiState.Loading
        viewModelScope.launch {
            authService.signInWithGoogle().fold(
                onSuccess = { user ->
                    _uiState.value = AuthUiState.Success("Signed in with Google")
                },
                onFailure = { error ->
                    _uiState.value = AuthUiState.Error(error.message ?: "Google sign in failed")
                }
            )
        }
    }

    fun signOut() {
        viewModelScope.launch {
            authService.signOut().fold(
                onSuccess = {
                    _uiState.value = AuthUiState.Success("Signed out successfully")
                },
                onFailure = { error ->
                    _uiState.value = AuthUiState.Error(error.message ?: "Sign out failed")
                }
            )
        }
    }

    fun resetPassword(email: String) {
        if (!validateEmail(email)) {
            _emailError.value = "Please enter a valid email address"
            return
        }

        _uiState.value = AuthUiState.Loading
        viewModelScope.launch {
            authService.resetPassword(email).fold(
                onSuccess = {
                    _uiState.value = AuthUiState.Success("Password reset email sent")
                },
                onFailure = { error ->
                    _uiState.value = AuthUiState.Error(error.message ?: "Password reset failed")
                }
            )
        }
    }

    fun updatePassword(newPassword: String) {
        val validation = authService.validatePassword(newPassword)
        if (!validation.isValid) {
            _passwordError.value = buildPasswordErrorMessage(validation)
            return
        }

        _uiState.value = AuthUiState.Loading
        viewModelScope.launch {
            authService.updatePassword(newPassword).fold(
                onSuccess = {
                    _uiState.value = AuthUiState.Success("Password updated successfully")
                },
                onFailure = { error ->
                    _uiState.value = AuthUiState.Error(error.message ?: "Password update failed")
                }
            )
        }
    }

    fun updateProfile(updates: Map<String, Any>) {
        _uiState.value = AuthUiState.Loading
        viewModelScope.launch {
            authService.updateProfile(updates).fold(
                onSuccess = { user ->
                    _uiState.value = AuthUiState.Success("Profile updated successfully")
                },
                onFailure = { error ->
                    _uiState.value = AuthUiState.Error(error.message ?: "Profile update failed")
                }
            )
        }
    }

    fun validateEmailInput(email: String) {
        _emailError.value = if (validateEmail(email)) null else "Please enter a valid email address"
    }

    fun validatePasswordInput(password: String) {
        val validation = authService.validatePassword(password)
        _passwordError.value = if (validation.isValid) null else buildPasswordErrorMessage(validation)
    }

    fun validateNameInput(name: String) {
        _nameError.value = if (name.length >= 2) null else "Name must be at least 2 characters"
    }

    private fun validateSignUpForm(email: String, password: String, name: String): Boolean {
        var isValid = true

        if (!validateEmail(email)) {
            _emailError.value = "Please enter a valid email address"
            isValid = false
        }

        val passwordValidation = authService.validatePassword(password)
        if (!passwordValidation.isValid) {
            _passwordError.value = buildPasswordErrorMessage(passwordValidation)
            isValid = false
        }

        if (name.length < 2) {
            _nameError.value = "Name must be at least 2 characters"
            isValid = false
        }

        return isValid
    }

    private fun validateSignInForm(email: String, password: String): Boolean {
        var isValid = true

        if (!validateEmail(email)) {
            _emailError.value = "Please enter a valid email address"
            isValid = false
        }

        if (password.length < 6) {
            _passwordError.value = "Password must be at least 6 characters"
            isValid = false
        }

        return isValid
    }

    private fun validateEmail(email: String): Boolean {
        return authService.validateEmail(email)
    }

    private fun buildPasswordErrorMessage(validation: com.secondbrain.app.auth.PasswordValidationResult): String {
        val errors = mutableListOf<String>()

        if (!validation.hasMinLength) errors.add("at least 8 characters")
        if (!validation.hasUpperCase) errors.add("one uppercase letter")
        if (!validation.hasLowerCase) errors.add("one lowercase letter")
        if (!validation.hasDigit) errors.add("one number")

        return "Password must contain: ${errors.joinToString(", ")}"
    }

    fun clearErrors() {
        _emailError.value = null
        _passwordError.value = null
        _nameError.value = null
    }

    fun resetUiState() {
        _uiState.value = AuthUiState.Idle
    }

    fun isSessionValid(): Boolean {
        return authService.isSessionValid()
    }

    fun extendSession() {
        authService.extendSession()
    }
}

// UI State classes
sealed class AuthUiState {
    object Idle : AuthUiState()
    object Loading : AuthUiState()
    data class Success(val message: String) : AuthUiState()
    data class Error(val message: String) : AuthUiState()
}
