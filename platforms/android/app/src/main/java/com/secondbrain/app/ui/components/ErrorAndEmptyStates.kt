package com.secondbrain.app.ui.components

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.secondbrain.app.ui.theme.spark.SparkTheme

/**
 * Loading states with skeleton screens and shimmer effects
 */
@Composable
fun LoadingState(
    message: String = "Loading...",
    showSkeleton: Boolean = false,
    modifier: Modifier = Modifier
) {
    if (showSkeleton) {
        SkeletonLoader(modifier = modifier)
    } else {
        Box(
            modifier = modifier.fillMaxSize(),
            contentAlignment = Alignment.Center
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center
            ) {
                CircularProgressIndicator(
                    modifier = Modifier.size(48.dp),
                    color = Color(0xFFE91E63),
                    strokeWidth = 4.dp
                )
                
                Spacer(modifier = Modifier.height(16.dp))
                
                Text(
                    text = message,
                    style = SparkTheme.typography.bodyLarge.copy(
                        fontWeight = FontWeight.Medium
                    ),
                    color = Color(0xFF666666),
                    textAlign = TextAlign.Center
                )
            }
        }
    }
}

/**
 * Skeleton loader for content loading states
 */
@Composable
fun SkeletonLoader(
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier
            .fillMaxWidth()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        repeat(6) {
            SkeletonCard()
        }
    }
}

@Composable
private fun SkeletonCard() {
    GlassCard(
        modifier = Modifier.fillMaxWidth(),
        backgroundColor = Color.White.copy(alpha = 0.1f)
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            // Title skeleton
            Box(
                modifier = Modifier
                    .fillMaxWidth(0.7f)
                    .height(20.dp)
                    .background(
                        color = Color(0xFFE0E0E0),
                        shape = RoundedCornerShape(4.dp)
                    )
            )
            
            // Description skeleton
            Box(
                modifier = Modifier
                    .fillMaxWidth(0.9f)
                    .height(16.dp)
                    .background(
                        color = Color(0xFFE0E0E0),
                        shape = RoundedCornerShape(4.dp)
                    )
            )
            
            Box(
                modifier = Modifier
                    .fillMaxWidth(0.6f)
                    .height(16.dp)
                    .background(
                        color = Color(0xFFE0E0E0),
                        shape = RoundedCornerShape(4.dp)
                    )
            )
        }
    }
}

/**
 * Error states with retry functionality
 */
@Composable
fun ErrorState(
    error: Throwable,
    onRetry: (() -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    val errorInfo = when (error) {
        is java.net.UnknownHostException -> ErrorInfo(
            icon = Icons.Default.WifiOff,
            title = "No Internet Connection",
            message = "Please check your internet connection and try again.",
            actionText = "Retry"
        )
        is java.net.SocketTimeoutException -> ErrorInfo(
            icon = Icons.Default.AccessTime,
            title = "Connection Timeout",
            message = "The request took too long to complete. Please try again.",
            actionText = "Retry"
        )
        is java.io.IOException -> ErrorInfo(
            icon = Icons.Default.CloudOff,
            title = "Sync Failed",
            message = "Unable to sync your data. Please try again later.",
            actionText = "Retry"
        )
        else -> ErrorInfo(
            icon = Icons.Default.Error,
            title = "Something went wrong",
            message = error.message ?: "An unexpected error occurred.",
            actionText = "Retry"
        )
    }
    
    ErrorStateContent(
        errorInfo = errorInfo,
        onRetry = onRetry,
        modifier = modifier
    )
}

@Composable
fun ErrorStateContent(
    errorInfo: ErrorInfo,
    onRetry: (() -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier.fillMaxSize(),
        contentAlignment = Alignment.Center
    ) {
        GlassCard(
            modifier = Modifier
                .fillMaxWidth()
                .padding(24.dp),
            backgroundColor = Color.White.copy(alpha = 0.1f),
            borderColor = Color(0xFFE53E3E).copy(alpha = 0.3f)
        ) {
            Column(
                modifier = Modifier.padding(32.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                // Error icon
                Box(
                    modifier = Modifier
                        .size(80.dp)
                        .background(
                            color = Color(0xFFE53E3E).copy(alpha = 0.1f),
                            shape = RoundedCornerShape(20.dp)
                        ),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = errorInfo.icon,
                        contentDescription = errorInfo.title,
                        tint = Color(0xFFE53E3E),
                        modifier = Modifier.size(40.dp)
                    )
                }
                
                Spacer(modifier = Modifier.height(24.dp))
                
                Text(
                    text = errorInfo.title,
                    style = SparkTheme.typography.titleLarge.copy(
                        fontWeight = FontWeight.SemiBold
                    ),
                    color = Color(0xFF1A1A1A),
                    textAlign = TextAlign.Center
                )
                
                Spacer(modifier = Modifier.height(8.dp))
                
                Text(
                    text = errorInfo.message,
                    style = SparkTheme.typography.bodyMedium,
                    color = Color(0xFF666666),
                    textAlign = TextAlign.Center
                )
                
                if (onRetry != null) {
                    Spacer(modifier = Modifier.height(24.dp))
                    
                    Button(
                        onClick = onRetry,
                        colors = ButtonDefaults.buttonColors(
                            containerColor = Color(0xFFE91E63)
                        ),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(
                            Icons.Default.Refresh,
                            contentDescription = "Retry",
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = errorInfo.actionText,
                            style = SparkTheme.typography.bodyLarge.copy(
                                fontWeight = FontWeight.SemiBold
                            )
                        )
                    }
                }
            }
        }
    }
}

/**
 * Empty states with engaging illustrations
 */
@Composable
fun EmptyState(
    type: EmptyStateType,
    onAction: (() -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    val emptyInfo = when (type) {
        EmptyStateType.NO_BOOKMARKS -> EmptyStateInfo(
            icon = Icons.Default.BookmarkBorder,
            title = "No Bookmarks Yet",
            message = "Start building your knowledge collection by adding your first bookmark.",
            actionText = "Add Bookmark",
            illustration = "📚"
        )
        EmptyStateType.NO_SEARCH_RESULTS -> EmptyStateInfo(
            icon = Icons.Default.SearchOff,
            title = "No Results Found",
            message = "Try adjusting your search terms or filters to find what you're looking for.",
            actionText = "Clear Filters",
            illustration = "🔍"
        )
        EmptyStateType.NO_COLLECTIONS -> EmptyStateInfo(
            icon = Icons.Default.FolderOpen,
            title = "No Collections",
            message = "Organize your bookmarks by creating your first collection.",
            actionText = "Create Collection",
            illustration = "📁"
        )
        EmptyStateType.NO_TASKS -> EmptyStateInfo(
            icon = Icons.Default.TaskAlt,
            title = "All Caught Up!",
            message = "You've completed all your tasks. Time to add some new ones.",
            actionText = "Add Task",
            illustration = "✅"
        )
        EmptyStateType.NO_LEARNING_PATHS -> EmptyStateInfo(
            icon = Icons.Default.School,
            title = "Start Learning",
            message = "Create your first learning path to organize your educational journey.",
            actionText = "Create Path",
            illustration = "🎓"
        )
        EmptyStateType.OFFLINE -> EmptyStateInfo(
            icon = Icons.Default.CloudOff,
            title = "You're Offline",
            message = "Some features may be limited while you're offline. Your data will sync when you reconnect.",
            actionText = "Try Again",
            illustration = "📡"
        )
    }
    
    EmptyStateContent(
        emptyInfo = emptyInfo,
        onAction = onAction,
        modifier = modifier
    )
}

@Composable
fun EmptyStateContent(
    emptyInfo: EmptyStateInfo,
    onAction: (() -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier.fillMaxSize(),
        contentAlignment = Alignment.Center
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.padding(32.dp)
        ) {
            // Illustration
            Box(
                modifier = Modifier
                    .size(120.dp)
                    .background(
                        color = Color(0xFFE91E63).copy(alpha = 0.1f),
                        shape = RoundedCornerShape(30.dp)
                    ),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = emptyInfo.illustration,
                    style = SparkTheme.typography.headlineLarge,
                    modifier = Modifier.padding(16.dp)
                )
            }
            
            Spacer(modifier = Modifier.height(24.dp))
            
            Text(
                text = emptyInfo.title,
                style = SparkTheme.typography.titleLarge.copy(
                    fontWeight = FontWeight.Bold
                ),
                color = Color(0xFF1A1A1A),
                textAlign = TextAlign.Center
            )
            
            Spacer(modifier = Modifier.height(8.dp))
            
            Text(
                text = emptyInfo.message,
                style = SparkTheme.typography.bodyLarge,
                color = Color(0xFF666666),
                textAlign = TextAlign.Center,
                modifier = Modifier.padding(horizontal = 16.dp)
            )
            
            if (onAction != null) {
                Spacer(modifier = Modifier.height(32.dp))
                
                Button(
                    onClick = onAction,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = Color(0xFFE91E63)
                    ),
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier.padding(horizontal = 16.dp)
                ) {
                    Icon(
                        imageVector = emptyInfo.icon,
                        contentDescription = emptyInfo.actionText,
                        modifier = Modifier.size(18.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = emptyInfo.actionText,
                        style = SparkTheme.typography.bodyLarge.copy(
                            fontWeight = FontWeight.SemiBold
                        )
                    )
                }
            }
        }
    }
}

/**
 * Toast notifications for user feedback
 */
@Composable
fun ToastNotification(
    message: String,
    type: ToastType = ToastType.INFO,
    isVisible: Boolean,
    onDismiss: () -> Unit,
    modifier: Modifier = Modifier
) {
    if (isVisible) {
        LaunchedEffect(isVisible) {
            kotlinx.coroutines.delay(3000) // Auto dismiss after 3 seconds
            onDismiss()
        }
        
        val (backgroundColor, iconColor, icon) = when (type) {
            ToastType.SUCCESS -> Triple(
                Color(0xFF059669),
                Color.White,
                Icons.Default.CheckCircle
            )
            ToastType.ERROR -> Triple(
                Color(0xFFE53E3E),
                Color.White,
                Icons.Default.Error
            )
            ToastType.WARNING -> Triple(
                Color(0xFFFF9800),
                Color.White,
                Icons.Default.Warning
            )
            ToastType.INFO -> Triple(
                Color(0xFF2196F3),
                Color.White,
                Icons.Default.Info
            )
        }
        
        GlassCard(
            modifier = modifier
                .fillMaxWidth()
                .padding(16.dp),
            backgroundColor = backgroundColor.copy(alpha = 0.9f),
            borderColor = backgroundColor,
            cornerRadius = 12.dp
        ) {
            Row(
                modifier = Modifier.padding(16.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = type.name,
                    tint = iconColor,
                    modifier = Modifier.size(24.dp)
                )
                
                Spacer(modifier = Modifier.width(12.dp))
                
                Text(
                    text = message,
                    style = SparkTheme.typography.bodyMedium.copy(
                        fontWeight = FontWeight.Medium
                    ),
                    color = iconColor,
                    modifier = Modifier.weight(1f)
                )
                
                IconButton(
                    onClick = onDismiss
                ) {
                    Icon(
                        Icons.Default.Close,
                        contentDescription = "Dismiss",
                        tint = iconColor,
                        modifier = Modifier.size(20.dp)
                    )
                }
            }
        }
    }
}

// Data classes and enums
data class ErrorInfo(
    val icon: ImageVector,
    val title: String,
    val message: String,
    val actionText: String
)

data class EmptyStateInfo(
    val icon: ImageVector,
    val title: String,
    val message: String,
    val actionText: String,
    val illustration: String
)

enum class EmptyStateType {
    NO_BOOKMARKS,
    NO_SEARCH_RESULTS,
    NO_COLLECTIONS,
    NO_TASKS,
    NO_LEARNING_PATHS,
    OFFLINE
}

enum class ToastType {
    SUCCESS,
    ERROR,
    WARNING,
    INFO
}
