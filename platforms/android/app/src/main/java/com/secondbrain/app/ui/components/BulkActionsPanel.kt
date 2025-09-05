package com.secondbrain.app.ui.components

import androidx.compose.animation.*
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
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
import androidx.compose.ui.unit.dp
import com.secondbrain.app.ui.theme.spark.SparkTheme

/**
 * Bulk actions panel for managing multiple selected items
 * Appears when items are selected with slide-up animation
 */
@Composable
fun BulkActionsPanel(
    selectedCount: Int,
    isVisible: Boolean,
    onClearSelection: () -> Unit,
    onSelectAll: () -> Unit,
    onTagSelected: () -> Unit,
    onOrganize: () -> Unit,
    onExport: () -> Unit,
    onDelete: () -> Unit,
    onArchive: () -> Unit,
    modifier: Modifier = Modifier
) {
    AnimatedVisibility(
        visible = isVisible,
        enter = slideInVertically(
            initialOffsetY = { it }
        ) + fadeIn(),
        exit = slideOutVertically(
            targetOffsetY = { it }
        ) + fadeOut(),
        modifier = modifier
    ) {
        GlassCard(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            backgroundColor = Color.White.copy(alpha = 0.95f),
            borderColor = Color.White.copy(alpha = 0.3f),
            cornerRadius = 20.dp
        ) {
            Column(
                modifier = Modifier.padding(20.dp)
            ) {
                // Header with selection count and clear button
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "$selectedCount selected",
                        style = SparkTheme.typography.titleMedium.copy(
                            fontWeight = FontWeight.SemiBold
                        ),
                        color = Color(0xFF1A1A1A)
                    )
                    
                    Row {
                        TextButton(
                            onClick = onSelectAll,
                            colors = ButtonDefaults.textButtonColors(
                                contentColor = Color(0xFF2196F3)
                            )
                        ) {
                            Text("Select All")
                        }
                        
                        IconButton(onClick = onClearSelection) {
                            Icon(
                                Icons.Default.Close,
                                contentDescription = "Clear selection",
                                tint = Color(0xFF666666)
                            )
                        }
                    }
                }
                
                Spacer(modifier = Modifier.height(16.dp))
                
                // Action buttons
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    items(getBulkActions()) { action ->
                        BulkActionButton(
                            action = action,
                            onClick = {
                                when (action.id) {
                                    "tag" -> onTagSelected()
                                    "organize" -> onOrganize()
                                    "export" -> onExport()
                                    "archive" -> onArchive()
                                    "delete" -> onDelete()
                                }
                            }
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun BulkActionButton(
    action: BulkAction,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    GlassButton(
        onClick = onClick,
        modifier = modifier,
        backgroundColor = action.backgroundColor.copy(alpha = 0.1f),
        contentColor = action.color
    ) {
        Icon(
            imageVector = action.icon,
            contentDescription = action.title,
            modifier = Modifier.size(18.dp)
        )
        Spacer(modifier = Modifier.width(8.dp))
        Text(
            text = action.title,
            style = SparkTheme.typography.bodyMedium.copy(
                fontWeight = FontWeight.Medium
            )
        )
    }
}

/**
 * Multi-select checkbox component for list items
 */
@Composable
fun SelectableItemCheckbox(
    isSelected: Boolean,
    onSelectionChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .size(24.dp)
            .clip(RoundedCornerShape(6.dp))
            .background(
                if (isSelected) Color(0xFFE91E63) else Color.Transparent
            ),
        contentAlignment = Alignment.Center
    ) {
        Checkbox(
            checked = isSelected,
            onCheckedChange = onSelectionChange,
            colors = CheckboxDefaults.colors(
                checkedColor = Color.Transparent,
                uncheckedColor = Color(0xFF666666),
                checkmarkColor = Color.White
            )
        )
    }
}

/**
 * Tag selection dialog for bulk tagging
 */
@Composable
fun BulkTagDialog(
    isVisible: Boolean,
    availableTags: List<String>,
    selectedTags: List<String>,
    onTagToggle: (String) -> Unit,
    onAddNewTag: (String) -> Unit,
    onApply: () -> Unit,
    onDismiss: () -> Unit,
    modifier: Modifier = Modifier
) {
    if (isVisible) {
        AlertDialog(
            onDismissRequest = onDismiss,
            title = {
                Text(
                    text = "Add Tags",
                    style = SparkTheme.typography.titleLarge.copy(
                        fontWeight = FontWeight.SemiBold
                    )
                )
            },
            text = {
                Column {
                    Text(
                        text = "Select tags to add to selected bookmarks:",
                        style = SparkTheme.typography.bodyMedium,
                        color = Color(0xFF666666)
                    )
                    
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    // Available tags
                    LazyRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        items(availableTags) { tag ->
                            GlassChip(
                                text = tag,
                                selected = selectedTags.contains(tag),
                                onClick = { onTagToggle(tag) },
                                selectedColor = Color(0xFFE91E63)
                            )
                        }
                    }
                    
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    // Add new tag input
                    var newTagText by remember { mutableStateOf("") }
                    
                    OutlinedTextField(
                        value = newTagText,
                        onValueChange = { newTagText = it },
                        label = { Text("New tag") },
                        modifier = Modifier.fillMaxWidth(),
                        trailingIcon = {
                            if (newTagText.isNotBlank()) {
                                IconButton(
                                    onClick = {
                                        onAddNewTag(newTagText)
                                        newTagText = ""
                                    }
                                ) {
                                    Icon(Icons.Default.Add, contentDescription = "Add tag")
                                }
                            }
                        }
                    )
                }
            },
            confirmButton = {
                Button(
                    onClick = onApply,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = Color(0xFFE91E63)
                    )
                ) {
                    Text("Apply Tags")
                }
            },
            dismissButton = {
                TextButton(onClick = onDismiss) {
                    Text("Cancel")
                }
            }
        )
    }
}

/**
 * Organization dialog for moving bookmarks to collections
 */
@Composable
fun BulkOrganizeDialog(
    isVisible: Boolean,
    availableCollections: List<String>,
    selectedCollection: String?,
    onCollectionSelect: (String) -> Unit,
    onCreateNewCollection: (String) -> Unit,
    onApply: () -> Unit,
    onDismiss: () -> Unit,
    modifier: Modifier = Modifier
) {
    if (isVisible) {
        AlertDialog(
            onDismissRequest = onDismiss,
            title = {
                Text(
                    text = "Move to Collection",
                    style = SparkTheme.typography.titleLarge.copy(
                        fontWeight = FontWeight.SemiBold
                    )
                )
            },
            text = {
                Column {
                    Text(
                        text = "Choose a collection for selected bookmarks:",
                        style = SparkTheme.typography.bodyMedium,
                        color = Color(0xFF666666)
                    )
                    
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    // Collection options
                    availableCollections.forEach { collection ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            RadioButton(
                                selected = selectedCollection == collection,
                                onClick = { onCollectionSelect(collection) },
                                colors = RadioButtonDefaults.colors(
                                    selectedColor = Color(0xFFE91E63)
                                )
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(
                                text = collection,
                                style = SparkTheme.typography.bodyMedium
                            )
                        }
                    }
                    
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    // Create new collection
                    var newCollectionText by remember { mutableStateOf("") }
                    
                    OutlinedTextField(
                        value = newCollectionText,
                        onValueChange = { newCollectionText = it },
                        label = { Text("New collection") },
                        modifier = Modifier.fillMaxWidth(),
                        trailingIcon = {
                            if (newCollectionText.isNotBlank()) {
                                IconButton(
                                    onClick = {
                                        onCreateNewCollection(newCollectionText)
                                        newCollectionText = ""
                                    }
                                ) {
                                    Icon(Icons.Default.Add, contentDescription = "Create collection")
                                }
                            }
                        }
                    )
                }
            },
            confirmButton = {
                Button(
                    onClick = onApply,
                    enabled = selectedCollection != null,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = Color(0xFF7C9885)
                    )
                ) {
                    Text("Move")
                }
            },
            dismissButton = {
                TextButton(onClick = onDismiss) {
                    Text("Cancel")
                }
            }
        )
    }
}

// Data classes
data class BulkAction(
    val id: String,
    val title: String,
    val icon: ImageVector,
    val color: Color,
    val backgroundColor: Color
)

private fun getBulkActions(): List<BulkAction> {
    return listOf(
        BulkAction(
            id = "tag",
            title = "Tag",
            icon = Icons.Default.Label,
            color = Color(0xFFE91E63),
            backgroundColor = Color(0xFFE91E63)
        ),
        BulkAction(
            id = "organize",
            title = "Organize",
            icon = Icons.Default.FolderOpen,
            color = Color(0xFF7C9885),
            backgroundColor = Color(0xFF7C9885)
        ),
        BulkAction(
            id = "export",
            title = "Export",
            icon = Icons.Default.FileDownload,
            color = Color(0xFF2196F3),
            backgroundColor = Color(0xFF2196F3)
        ),
        BulkAction(
            id = "archive",
            title = "Archive",
            icon = Icons.Default.Archive,
            color = Color(0xFF666666),
            backgroundColor = Color(0xFF666666)
        ),
        BulkAction(
            id = "delete",
            title = "Delete",
            icon = Icons.Default.Delete,
            color = Color(0xFFE53E3E),
            backgroundColor = Color(0xFFE53E3E)
        )
    )
}
