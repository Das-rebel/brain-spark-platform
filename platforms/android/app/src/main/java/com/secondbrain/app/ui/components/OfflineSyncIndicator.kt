package com.secondbrain.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.secondbrain.app.sync.SyncState
import com.secondbrain.app.sync.SyncProgress
import kotlinx.coroutines.delay

@Composable
fun OfflineSyncIndicator(
    syncState: SyncState,
    syncProgress: SyncProgress?,
    pendingSyncCount: Int,
    isNetworkAvailable: Boolean,
    onSyncClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val (backgroundColor, contentColor, icon, text) = when {
        !isNetworkAvailable -> Triple(
            MaterialTheme.colorScheme.errorContainer,
            MaterialTheme.colorScheme.onErrorContainer,
            Icons.Default.WifiOff,
            "Offline"
        )
        syncState == SyncState.Syncing -> Triple(
            MaterialTheme.colorScheme.primaryContainer,
            MaterialTheme.colorScheme.onPrimaryContainer,
            Icons.Default.Sync,
            "Syncing..."
        )
        syncState == SyncState.Error -> Triple(
            MaterialTheme.colorScheme.errorContainer,
            MaterialTheme.colorScheme.onErrorContainer,
            Icons.Default.Error,
            "Sync Error"
        )
        pendingSyncCount > 0 -> Triple(
            MaterialTheme.colorScheme.secondaryContainer,
            MaterialTheme.colorScheme.onSecondaryContainer,
            Icons.Default.Pending,
            "$pendingSyncCount pending"
        )
        else -> Triple(
            MaterialTheme.colorScheme.surfaceVariant,
            MaterialTheme.colorScheme.onSurfaceVariant,
            Icons.Default.CloudDone,
            "Synced"
        )
    }

    Card(
        modifier = modifier
            .fillMaxWidth()
            .clickable(enabled = syncState != SyncState.Syncing) { onSyncClick() },
        colors = CardDefaults.cardColors(
            containerColor = backgroundColor
        ),
        shape = RoundedCornerShape(12.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                // Status icon with animation for syncing
                if (syncState == SyncState.Syncing) {
                    var rotation by remember { mutableStateOf(0f) }
                    LaunchedEffect(Unit) {
                        while (true) {
                            delay(100)
                            rotation += 30f
                        }
                    }

                    Box(
                        modifier = Modifier
                            .size(24.dp)
                            .clip(CircleShape)
                            .background(contentColor.copy(alpha = 0.2f)),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            Icons.Default.Sync,
                            contentDescription = "Syncing",
                            tint = contentColor,
                            modifier = Modifier.size(16.dp)
                        )
                    }
                } else {
                    Icon(
                        icon,
                        contentDescription = text,
                        tint = contentColor,
                        modifier = Modifier.size(20.dp)
                    )
                }

                Spacer(modifier = Modifier.width(8.dp))

                Column {
                    Text(
                        text = text,
                        style = MaterialTheme.typography.bodyMedium,
                        color = contentColor
                    )

                    // Show progress if syncing
                    if (syncProgress != null && syncState == SyncState.Syncing) {
                        Text(
                            text = syncProgress.message,
                            style = MaterialTheme.typography.bodySmall,
                            color = contentColor.copy(alpha = 0.7f)
                        )
                    }
                }
            }

            // Action button
            if (syncState == SyncState.Error || pendingSyncCount > 0) {
                TextButton(
                    onClick = onSyncClick,
                    colors = ButtonDefaults.textButtonColors(
                        contentColor = contentColor
                    )
                ) {
                    Text("Retry")
                }
            }
        }

        // Progress bar for syncing
        if (syncProgress != null && syncState == SyncState.Syncing) {
            LinearProgressIndicator(
                progress = syncProgress.percentage / 100f,
                modifier = Modifier.fillMaxWidth(),
                color = contentColor,
                trackColor = contentColor.copy(alpha = 0.3f)
            )
        }
    }
}

@Composable
fun OfflineBanner(
    isNetworkAvailable: Boolean,
    pendingSyncCount: Int,
    onRetrySync: () -> Unit,
    modifier: Modifier = Modifier
) {
    if (!isNetworkAvailable && pendingSyncCount > 0) {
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
                    Icon(
                        Icons.Default.CloudOff,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.onErrorContainer
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Column {
                        Text(
                            text = "You're offline",
                            style = MaterialTheme.typography.titleSmall,
                            color = MaterialTheme.colorScheme.onErrorContainer
                        )
                        Text(
                            text = "$pendingSyncCount changes pending sync",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onErrorContainer.copy(alpha = 0.7f)
                        )
                    }
                }

                OutlinedButton(
                    onClick = onRetrySync,
                    colors = ButtonDefaults.outlinedButtonColors(
                        contentColor = MaterialTheme.colorScheme.onErrorContainer
                    )
                ) {
                    Text("Sync when online")
                }
            }
        }
    }
}

@Composable
fun SyncConflictDialog(
    bookmarkTitle: String,
    onKeepLocal: () -> Unit,
    onUseRemote: () -> Unit,
    onDismiss: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text("Sync Conflict")
        },
        text = {
            Text(
                "The bookmark \"$bookmarkTitle\" has been modified both locally and remotely. " +
                "Which version would you like to keep?"
            )
        },
        confirmButton = {
            TextButton(onClick = onKeepLocal) {
                Text("Keep Local")
            }
        },
        dismissButton = {
            Row {
                TextButton(onClick = onUseRemote) {
                    Text("Use Remote")
                }
                Spacer(modifier = Modifier.width(8.dp))
                TextButton(onClick = onDismiss) {
                    Text("Cancel")
                }
            }
        }
    )
}

@Composable
fun OfflineDataIndicator(
    hasLocalData: Boolean,
    lastSyncTime: String?,
    modifier: Modifier = Modifier
) {
    if (hasLocalData) {
        Row(
            modifier = modifier,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                Icons.Default.Storage,
                contentDescription = "Local data available",
                tint = MaterialTheme.colorScheme.primary,
                modifier = Modifier.size(16.dp)
            )
            Spacer(modifier = Modifier.width(4.dp))
            Text(
                text = lastSyncTime?.let { "Synced $it" } ?: "Local data",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}
