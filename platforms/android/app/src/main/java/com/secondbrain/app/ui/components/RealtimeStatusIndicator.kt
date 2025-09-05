package com.secondbrain.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.secondbrain.app.realtime.RealtimeConnectionState
import kotlinx.coroutines.delay

@Composable
fun RealtimeStatusIndicator(
    connectionState: RealtimeConnectionState,
    modifier: Modifier = Modifier,
    showText: Boolean = true
) {
    val (statusColor, statusText) = when (connectionState) {
        RealtimeConnectionState.CONNECTED -> Color.Green to "Live"
        RealtimeConnectionState.CONNECTING -> Color.Yellow to "Connecting..."
        RealtimeConnectionState.DISCONNECTED -> Color.Red to "Offline"
        RealtimeConnectionState.ERROR -> Color.Red to "Error"
    }

    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = modifier
    ) {
        // Status indicator dot
        Box(
            modifier = Modifier
                .size(8.dp)
                .clip(CircleShape)
                .background(statusColor)
        )

        if (showText) {
            Spacer(modifier = Modifier.width(4.dp))
            Text(
                text = statusText,
                style = MaterialTheme.typography.bodySmall,
                color = statusColor
            )
        }
    }
}

@Composable
fun RealtimeConnectionBanner(
    connectionState: RealtimeConnectionState,
    onRetry: () -> Unit,
    modifier: Modifier = Modifier
) {
    when (connectionState) {
        RealtimeConnectionState.DISCONNECTED,
        RealtimeConnectionState.ERROR -> {
            var showBanner by remember { mutableStateOf(true) }
            var timeLeft by remember { mutableStateOf(30) }

            // Auto-hide banner after 30 seconds
            LaunchedEffect(connectionState) {
                timeLeft = 30
                while (timeLeft > 0 && showBanner) {
                    delay(1000)
                    timeLeft--
                }
                showBanner = false
            }

            if (showBanner) {
                Card(
                    modifier = modifier.fillMaxWidth(),
                    colors = CardDefaults.cardColors(
                        containerColor = MaterialTheme.colorScheme.errorContainer
                    )
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(16.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            RealtimeStatusIndicator(
                                connectionState = connectionState,
                                showText = false
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(
                                text = "Real-time updates unavailable",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onErrorContainer
                            )
                        }

                        OutlinedButton(
                            onClick = {
                                onRetry()
                                showBanner = false
                            },
                            colors = ButtonDefaults.outlinedButtonColors(
                                contentColor = MaterialTheme.colorScheme.onErrorContainer
                            )
                        ) {
                            Text("Retry")
                        }
                    }
                }
            }
        }
        else -> {
            // No banner for connected/connecting states
        }
    }
}

@Composable
fun RealtimeUpdateToast(
    message: String,
    onDismiss: () -> Unit,
    modifier: Modifier = Modifier
) {
    var visible by remember { mutableStateOf(true) }

    // Auto-dismiss after 3 seconds
    LaunchedEffect(Unit) {
        delay(3000)
        visible = false
        onDismiss()
    }

    if (visible) {
        Card(
            modifier = modifier
                .fillMaxWidth()
                .padding(16.dp),
            colors = CardDefaults.cardColors(
                containerColor = MaterialTheme.colorScheme.primaryContainer
            )
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                RealtimeStatusIndicator(
                    connectionState = RealtimeConnectionState.CONNECTED,
                    showText = false
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = message,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onPrimaryContainer,
                    modifier = Modifier.weight(1f)
                )
                IconButton(onClick = { visible = false; onDismiss() }) {
                    Icon(
                        Icons.Default.Close,
                        contentDescription = "Dismiss",
                        tint = MaterialTheme.colorScheme.onPrimaryContainer
                    )
                }
            }
        }
    }
}

// Reusable composable for handling real-time list updates
@Composable
fun <T> RealtimeListHandler(
    items: List<T>,
    onItemInserted: (T) -> Unit,
    onItemUpdated: (T) -> Unit,
    onItemDeleted: (String) -> Unit,
    itemId: (T) -> String,
    content: @Composable (List<T>) -> Unit
) {
    var currentItems by remember { mutableStateOf(items) }

    // Update local state when items prop changes
    LaunchedEffect(items) {
        currentItems = items
    }

    // Handle real-time updates
    LaunchedEffect(onItemInserted, onItemUpdated, onItemDeleted) {
        // This would be connected to the actual real-time update flows
        // For now, just display the current items
    }

    content(currentItems)
}

// Utility composable for optimistic updates
@Composable
fun OptimisticUpdateHandler(
    isLoading: Boolean,
    onSuccess: () -> Unit,
    onError: () -> Unit,
    content: @Composable () -> Unit
) {
    var showOptimisticState by remember { mutableStateOf(false) }

    if (isLoading) {
        showOptimisticState = true
        // Show optimistic UI
        Box(modifier = Modifier.padding(8.dp)) {
            content()
            CircularProgressIndicator(
                modifier = Modifier
                    .size(16.dp)
                    .align(Alignment.TopEnd),
                strokeWidth = 2.dp
            )
        }
    } else {
        if (showOptimisticState) {
            showOptimisticState = false
            // Handle success/error feedback
        }
        content()
    }
}
