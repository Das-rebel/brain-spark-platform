package com.secondbrain.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SettingsScreenSimple(
    userEmail: String = "user@example.com",
    userName: String = "Demo User",
    modifier: Modifier = Modifier
) {
    var isDarkMode by remember { mutableStateOf(false) }
    var notificationsEnabled by remember { mutableStateOf(true) }
    var analyticsEnabled by remember { mutableStateOf(true) }
    var biometricEnabled by remember { mutableStateOf(false) }
    var syncEnabled by remember { mutableStateOf(true) }
    var autoBackup by remember { mutableStateOf(true) }
    var selectedTheme by remember { mutableStateOf("System") }
    var selectedLanguage by remember { mutableStateOf("English") }
    
    val themes = listOf("Light", "Dark", "System")
    val languages = listOf("English", "Spanish", "French", "German", "Japanese")
    
    Column(
        modifier = modifier
            .fillMaxSize()
            .background(Color(0xFFF8F9FA))
    ) {
        // Settings Header - exactly matching the screenshot
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .height(64.dp),
            shape = RoundedCornerShape(0.dp),
            colors = CardDefaults.cardColors(
                containerColor = Color.White
            ),
            elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 16.dp)
            ) {
                Icon(
                    Icons.Default.Settings,
                    contentDescription = "Settings",
                    tint = Color(0xFF666666),
                    modifier = Modifier.size(24.dp)
                )
                Spacer(modifier = Modifier.width(12.dp))
                Text(
                    text = "Settings",
                    fontSize = 20.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = Color(0xFF1A1A1A)
                )
            }
        }
        
        LazyColumn(
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // Profile Section
            item {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(
                        containerColor = Color.White
                    ),
                    elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
                ) {
                    Row(
                        modifier = Modifier.padding(16.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        // Avatar - Pink circle with "D"
                        Box(
                            modifier = Modifier
                                .size(48.dp)
                                .background(
                                    color = Color(0xFFE91E63), // Pink from screenshots
                                    shape = CircleShape
                                ),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = "D",
                                fontSize = 18.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color.White
                            )
                        }
                        
                        Spacer(modifier = Modifier.width(12.dp))
                        
                        Column(
                            modifier = Modifier.weight(1f)
                        ) {
                            Text(
                                text = userName,
                                fontSize = 16.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = Color(0xFF1A1A1A)
                            )
                            Text(
                                text = userEmail,
                                fontSize = 14.sp,
                                color = Color(0xFF666666)
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Row(
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(8.dp)
                                        .background(
                                            color = Color(0xFF059669),
                                            shape = CircleShape
                                        )
                                )
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(
                                    text = "Synced",
                                    fontSize = 12.sp,
                                    color = Color(0xFF059669)
                                )
                            }
                        }
                        
                        IconButton(
                            onClick = { /* Edit profile */ }
                        ) {
                            Icon(
                                Icons.Default.Edit,
                                contentDescription = "Edit Profile",
                                tint = Color(0xFF666666),
                                modifier = Modifier.size(20.dp)
                            )
                        }
                    }
                }
            }
            
            // Appearance Section
            item {
                SimpleSettingsSection(
                    title = "Appearance",
                    icon = Icons.Default.Palette
                ) {
                    SimpleDropdownItem(
                        title = "Theme",
                        subtitle = "Choose your preferred theme",
                        selectedValue = selectedTheme,
                        options = themes,
                        onSelectionChange = { selectedTheme = it }
                    )
                    
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    SimpleSwitchItem(
                        title = "Dark Mode",
                        subtitle = "Use dark theme",
                        checked = isDarkMode,
                        onCheckedChange = { isDarkMode = it }
                    )
                }
            }
            
            // Preferences Section
            item {
                SimpleSettingsSection(
                    title = "Preferences",
                    icon = Icons.Default.Tune
                ) {
                    SimpleDropdownItem(
                        title = "Language",
                        subtitle = "Choose your language",
                        selectedValue = selectedLanguage,
                        options = languages,
                        onSelectionChange = { selectedLanguage = it }
                    )
                    
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    SimpleSwitchItem(
                        title = "Notifications",
                        subtitle = "Receive push notifications",
                        checked = notificationsEnabled,
                        onCheckedChange = { notificationsEnabled = it }
                    )
                    
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    SimpleSwitchItem(
                        title = "Analytics",
                        subtitle = "Help improve the app",
                        checked = analyticsEnabled,
                        onCheckedChange = { analyticsEnabled = it }
                    )
                }
            }
            
            // Security Section
            item {
                SimpleSettingsSection(
                    title = "Security",
                    icon = Icons.Default.Security
                ) {
                    SimpleSwitchItem(
                        title = "Biometric Authentication",
                        subtitle = "Use fingerprint or face unlock",
                        checked = biometricEnabled,
                        onCheckedChange = { biometricEnabled = it }
                    )
                    
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    SimpleClickableItem(
                        title = "Change Password",
                        subtitle = "Update your password",
                        icon = Icons.Default.Lock
                    )
                    
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    SimpleClickableItem(
                        title = "Two-Factor Authentication",
                        subtitle = "Add an extra layer of security",
                        icon = Icons.Default.Shield
                    )
                }
            }
            
            // Data & Sync Section
            item {
                SimpleSettingsSection(
                    title = "Data & Sync",
                    icon = Icons.Default.Sync
                ) {
                    SimpleSwitchItem(
                        title = "Sync Data",
                        subtitle = "Sync across all devices",
                        checked = syncEnabled,
                        onCheckedChange = { syncEnabled = it }
                    )
                    
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    SimpleSwitchItem(
                        title = "Auto Backup",
                        subtitle = "Automatically backup your data",
                        checked = autoBackup,
                        onCheckedChange = { autoBackup = it }
                    )
                    
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    SimpleClickableItem(
                        title = "Export Data",
                        subtitle = "Download your data",
                        icon = Icons.Default.FileDownload
                    )
                    
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    SimpleClickableItem(
                        title = "Import Data",
                        subtitle = "Import from file",
                        icon = Icons.Default.FileUpload
                    )
                }
            }
        }
    }
}

@Composable
private fun SimpleSettingsSection(
    title: String,
    icon: ImageVector,
    content: @Composable ColumnScope.() -> Unit
) {
    Column {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.padding(bottom = 8.dp)
        ) {
            Icon(
                imageVector = icon,
                contentDescription = title,
                tint = Color(0xFF1A1A1A),
                modifier = Modifier.size(20.dp)
            )
            Spacer(modifier = Modifier.width(8.dp))
            Text(
                text = title,
                fontSize = 16.sp,
                fontWeight = FontWeight.SemiBold,
                color = Color(0xFF1A1A1A)
            )
        }
        
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(12.dp),
            colors = CardDefaults.cardColors(
                containerColor = Color.White
            ),
            elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                content = content
            )
        }
    }
}

@Composable
private fun SimpleSwitchItem(
    title: String,
    subtitle: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(
            modifier = Modifier.weight(1f)
        ) {
            Text(
                text = title,
                fontSize = 16.sp,
                fontWeight = FontWeight.Medium,
                color = Color(0xFF1A1A1A)
            )
            Text(
                text = subtitle,
                fontSize = 14.sp,
                color = Color(0xFF666666)
            )
        }
        
        Switch(
            checked = checked,
            onCheckedChange = onCheckedChange,
            colors = SwitchDefaults.colors(
                checkedThumbColor = Color(0xFFE91E63), // Pink from screenshots
                checkedTrackColor = Color(0xFFE91E63).copy(alpha = 0.3f)
            )
        )
    }
}

@Composable
private fun SimpleClickableItem(
    title: String,
    subtitle: String,
    icon: ImageVector
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { /* Handle click */ }
            .padding(vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(
            imageVector = icon,
            contentDescription = title,
            tint = Color(0xFF1A1A1A),
            modifier = Modifier.size(20.dp)
        )
        
        Spacer(modifier = Modifier.width(12.dp))
        
        Column(
            modifier = Modifier.weight(1f)
        ) {
            Text(
                text = title,
                fontSize = 16.sp,
                fontWeight = FontWeight.Medium,
                color = Color(0xFF1A1A1A)
            )
            Text(
                text = subtitle,
                fontSize = 14.sp,
                color = Color(0xFF666666)
            )
        }
        
        Icon(
            Icons.Default.ChevronRight,
            contentDescription = "Go",
            tint = Color(0xFF666666),
            modifier = Modifier.size(16.dp)
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun SimpleDropdownItem(
    title: String,
    subtitle: String,
    selectedValue: String,
    options: List<String>,
    onSelectionChange: (String) -> Unit
) {
    var expanded by remember { mutableStateOf(false) }
    
    Column(modifier = Modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clickable { expanded = true }
                .padding(vertical = 4.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = title,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Medium,
                    color = Color(0xFF1A1A1A)
                )
                Text(
                    text = subtitle,
                    fontSize = 14.sp,
                    color = Color(0xFF666666)
                )
            }
            
            Row(
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = selectedValue,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Medium,
                    color = Color(0xFFE91E63) // Pink accent from screenshots
                )
                Spacer(modifier = Modifier.width(8.dp))
                Icon(
                    Icons.Default.ExpandMore,
                    contentDescription = "Expand",
                    tint = Color(0xFF666666),
                    modifier = Modifier.size(16.dp)
                )
            }
        }
        
        DropdownMenu(
            expanded = expanded,
            onDismissRequest = { expanded = false }
        ) {
            options.forEach { option ->
                DropdownMenuItem(
                    text = { Text(option) },
                    onClick = {
                        onSelectionChange(option)
                        expanded = false
                    }
                )
            }
        }
    }
}