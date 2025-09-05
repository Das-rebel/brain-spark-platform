package com.secondbrain.app.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.secondbrain.app.auth.AuthState
import com.secondbrain.app.auth.EnhancedAuthService
import com.secondbrain.app.data.model.Bookmark
import com.secondbrain.app.data.model.Actionable
import com.secondbrain.app.data.model.LearningPath
import com.secondbrain.app.realtime.*
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class RealtimeViewModel @Inject constructor(
    private val realtimeManager: RealtimeManager,
    private val authService: EnhancedAuthService
) : ViewModel() {

    // Connection state
    val connectionState = realtimeManager.connectionState

    // Data updates
    val bookmarksUpdates = realtimeManager.bookmarksUpdates
    val actionablesUpdates = realtimeManager.actionablesUpdates
    val learningPathsUpdates = realtimeManager.learningPathsUpdates

    // Subscription management
    private val _activeSubscriptions = MutableStateFlow<Set<String>>(emptySet())
    val activeSubscriptions: StateFlow<Set<String>> = _activeSubscriptions.asStateFlow()

    // UI state
    private val _uiState = MutableStateFlow<RealtimeUiState>(RealtimeUiState.Idle)
    val uiState: StateFlow<RealtimeUiState> = _uiState.asStateFlow()

    init {
        // Auto-subscribe when user is authenticated
        viewModelScope.launch {
            authService.authState.collect { authState ->
                when (authState) {
                    is AuthState.Authenticated -> {
                        subscribeToUserData(authState.user.id)
                    }
                    else -> {
                        unsubscribeFromAll()
                    }
                }
            }
        }
    }

    private fun subscribeToUserData(userId: String) {
        viewModelScope.launch {
            try {
                _uiState.value = RealtimeUiState.Subscribing

                val bookmarksSubId = realtimeManager.subscribeToBookmarks(userId)
                val actionablesSubId = realtimeManager.subscribeToActionables(userId)
                val learningPathsSubId = realtimeManager.subscribeToLearningPaths(userId)

                _activeSubscriptions.value = setOf(bookmarksSubId, actionablesSubId, learningPathsSubId)
                _uiState.value = RealtimeUiState.Subscribed

            } catch (e: Exception) {
                _uiState.value = RealtimeUiState.Error("Failed to subscribe to realtime updates: ${e.message}")
            }
        }
    }

    private fun unsubscribeFromAll() {
        viewModelScope.launch {
            try {
                realtimeManager.unsubscribeAll()
                _activeSubscriptions.value = emptySet()
                _uiState.value = RealtimeUiState.Idle
            } catch (e: Exception) {
                _uiState.value = RealtimeUiState.Error("Failed to unsubscribe: ${e.message}")
            }
        }
    }

    fun reconnect() {
        viewModelScope.launch {
            try {
                _uiState.value = RealtimeUiState.Connecting
                realtimeManager.connect()
                _uiState.value = RealtimeUiState.Connected
            } catch (e: Exception) {
                _uiState.value = RealtimeUiState.Error("Failed to reconnect: ${e.message}")
            }
        }
    }

    fun disconnect() {
        viewModelScope.launch {
            try {
                realtimeManager.disconnect()
                _uiState.value = RealtimeUiState.Disconnected
            } catch (e: Exception) {
                _uiState.value = RealtimeUiState.Error("Failed to disconnect: ${e.message}")
            }
        }
    }

    fun getActiveSubscriptionsCount(): Int = realtimeManager.getActiveSubscriptionsCount()

    fun isConnected(): Boolean = realtimeManager.isConnected()

    override fun onCleared() {
        super.onCleared()
        viewModelScope.launch {
            realtimeManager.unsubscribeAll()
        }
    }
}

// UI State classes
sealed class RealtimeUiState {
    object Idle : RealtimeUiState()
    object Connecting : RealtimeUiState()
    object Connected : RealtimeUiState()
    object Subscribing : RealtimeUiState()
    object Subscribed : RealtimeUiState()
    object Disconnected : RealtimeUiState()
    data class Error(val message: String) : RealtimeUiState()
}
