package com.secondbrain.app.ui.icons

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.materialIcon
import androidx.compose.material.icons.materialPath
import androidx.compose.ui.graphics.vector.ImageVector

/**
 * Custom platform icons for social media and development platforms
 * Based on official brand guidelines and designed for glassmorphism UI
 */
object PlatformIcons {
    
    val Twitter: ImageVector
        get() {
            if (_twitter != null) {
                return _twitter!!
            }
            _twitter = materialIcon(name = "Platform.Twitter") {
                materialPath {
                    // Twitter bird icon path
                    moveTo(23.32f, 4.56f)
                    curveTo(22.51f, 4.91f, 21.64f, 5.13f, 20.74f, 5.22f)
                    curveTo(21.66f, 4.66f, 22.36f, 3.74f, 22.68f, 2.64f)
                    curveTo(21.81f, 3.16f, 20.85f, 3.52f, 19.84f, 3.68f)
                    curveTo(19.02f, 2.77f, 17.85f, 2.22f, 16.56f, 2.22f)
                    curveTo(13.84f, 2.22f, 11.64f, 4.42f, 11.64f, 7.14f)
                    curveTo(11.64f, 7.48f, 11.68f, 7.81f, 11.75f, 8.13f)
                    curveTo(7.69f, 7.95f, 4.07f, 5.99f, 1.64f, 2.98f)
                    curveTo(1.26f, 3.85f, 1.04f, 4.85f, 1.04f, 5.92f)
                    curveTo(1.04f, 7.94f, 2.06f, 9.71f, 3.64f, 10.74f)
                    curveTo(2.69f, 10.71f, 1.79f, 10.46f, 1.0f, 10.04f)
                    curveTo(1.0f, 10.06f, 1.0f, 10.09f, 1.0f, 10.11f)
                    curveTo(1.0f, 12.44f, 2.71f, 14.38f, 4.96f, 14.79f)
                    curveTo(4.59f, 14.9f, 4.2f, 14.95f, 3.8f, 14.95f)
                    curveTo(3.52f, 14.95f, 3.25f, 14.92f, 2.99f, 14.87f)
                    curveTo(3.53f, 16.78f, 5.38f, 18.16f, 7.58f, 18.2f)
                    curveTo(5.89f, 19.5f, 3.78f, 20.26f, 1.5f, 20.26f)
                    curveTo(1.15f, 20.26f, 0.81f, 20.24f, 0.48f, 20.2f)
                    curveTo(2.7f, 21.57f, 5.31f, 22.36f, 8.1f, 22.36f)
                    curveTo(16.55f, 22.36f, 21.11f, 15.02f, 21.11f, 8.64f)
                    curveTo(21.11f, 8.45f, 21.11f, 8.26f, 21.1f, 8.07f)
                    curveTo(21.98f, 7.43f, 22.74f, 6.64f, 23.32f, 4.56f)
                    close()
                }
            }
            return _twitter!!
        }
    private var _twitter: ImageVector? = null

    val GitHub: ImageVector
        get() {
            if (_github != null) {
                return _github!!
            }
            _github = materialIcon(name = "Platform.GitHub") {
                materialPath {
                    // GitHub octocat icon path
                    moveTo(12.0f, 0.3f)
                    curveTo(5.4f, 0.3f, 0.0f, 5.7f, 0.0f, 12.3f)
                    curveTo(0.0f, 17.6f, 3.4f, 22.1f, 8.2f, 23.7f)
                    curveTo(8.8f, 23.8f, 9.0f, 23.4f, 9.0f, 23.1f)
                    curveTo(9.0f, 22.8f, 9.0f, 22.1f, 9.0f, 21.1f)
                    curveTo(5.7f, 21.8f, 5.0f, 19.5f, 5.0f, 19.5f)
                    curveTo(4.4f, 18.1f, 3.6f, 17.7f, 3.6f, 17.7f)
                    curveTo(2.5f, 17.0f, 3.7f, 17.0f, 3.7f, 17.0f)
                    curveTo(4.9f, 17.1f, 5.5f, 18.2f, 5.5f, 18.2f)
                    curveTo(6.6f, 20.0f, 8.3f, 19.5f, 9.0f, 19.2f)
                    curveTo(9.1f, 18.4f, 9.4f, 17.9f, 9.8f, 17.6f)
                    curveTo(7.1f, 17.3f, 4.3f, 16.3f, 4.3f, 11.7f)
                    curveTo(4.3f, 10.4f, 4.8f, 9.3f, 5.5f, 8.5f)
                    curveTo(5.4f, 8.2f, 5.0f, 6.9f, 5.7f, 5.3f)
                    curveTo(5.7f, 5.3f, 6.7f, 5.0f, 9.0f, 6.5f)
                    curveTo(10.0f, 6.2f, 11.0f, 6.1f, 12.0f, 6.1f)
                    curveTo(13.0f, 6.1f, 14.0f, 6.2f, 15.0f, 6.5f)
                    curveTo(17.3f, 4.9f, 18.3f, 5.3f, 18.3f, 5.3f)
                    curveTo(19.0f, 6.9f, 18.6f, 8.2f, 18.5f, 8.5f)
                    curveTo(19.2f, 9.3f, 19.7f, 10.4f, 19.7f, 11.7f)
                    curveTo(19.7f, 16.3f, 16.9f, 17.3f, 14.2f, 17.6f)
                    curveTo(14.7f, 18.0f, 15.0f, 18.8f, 15.0f, 20.1f)
                    curveTo(15.0f, 21.8f, 15.0f, 23.2f, 15.0f, 23.6f)
                    curveTo(15.0f, 23.9f, 15.2f, 24.3f, 15.8f, 24.2f)
                    curveTo(20.6f, 22.6f, 24.0f, 18.1f, 24.0f, 12.8f)
                    curveTo(24.0f, 6.2f, 18.6f, 0.8f, 12.0f, 0.8f)
                    close()
                }
            }
            return _github!!
        }
    private var _github: ImageVector? = null

    val LinkedIn: ImageVector
        get() {
            if (_linkedin != null) {
                return _linkedin!!
            }
            _linkedin = materialIcon(name = "Platform.LinkedIn") {
                materialPath {
                    // LinkedIn icon path
                    moveTo(20.5f, 2.0f)
                    horizontalLineTo(3.5f)
                    curveTo(2.7f, 2.0f, 2.0f, 2.7f, 2.0f, 3.5f)
                    verticalLineTo(20.5f)
                    curveTo(2.0f, 21.3f, 2.7f, 22.0f, 3.5f, 22.0f)
                    horizontalLineTo(20.5f)
                    curveTo(21.3f, 22.0f, 22.0f, 21.3f, 22.0f, 20.5f)
                    verticalLineTo(3.5f)
                    curveTo(22.0f, 2.7f, 21.3f, 2.0f, 20.5f, 2.0f)
                    close()
                    
                    moveTo(8.0f, 19.0f)
                    horizontalLineTo(5.0f)
                    verticalLineTo(9.0f)
                    horizontalLineTo(8.0f)
                    verticalLineTo(19.0f)
                    close()
                    
                    moveTo(6.5f, 7.7f)
                    curveTo(5.5f, 7.7f, 4.7f, 6.9f, 4.7f, 5.9f)
                    curveTo(4.7f, 4.9f, 5.5f, 4.1f, 6.5f, 4.1f)
                    curveTo(7.5f, 4.1f, 8.3f, 4.9f, 8.3f, 5.9f)
                    curveTo(8.3f, 6.9f, 7.5f, 7.7f, 6.5f, 7.7f)
                    close()
                    
                    moveTo(19.0f, 19.0f)
                    horizontalLineTo(16.0f)
                    verticalLineTo(14.2f)
                    curveTo(16.0f, 13.0f, 16.0f, 11.4f, 14.3f, 11.4f)
                    curveTo(12.6f, 11.4f, 12.3f, 12.7f, 12.3f, 14.1f)
                    verticalLineTo(19.0f)
                    horizontalLineTo(9.3f)
                    verticalLineTo(9.0f)
                    horizontalLineTo(12.2f)
                    verticalLineTo(10.4f)
                    horizontalLineTo(12.2f)
                    curveTo(12.7f, 9.5f, 13.8f, 8.6f, 15.4f, 8.6f)
                    curveTo(18.4f, 8.6f, 19.0f, 10.7f, 19.0f, 13.4f)
                    verticalLineTo(19.0f)
                    close()
                }
            }
            return _linkedin!!
        }
    private var _linkedin: ImageVector? = null

    val YouTube: ImageVector
        get() {
            if (_youtube != null) {
                return _youtube!!
            }
            _youtube = materialIcon(name = "Platform.YouTube") {
                materialPath {
                    // YouTube play button icon path
                    moveTo(23.5f, 6.2f)
                    curveTo(23.2f, 5.1f, 22.4f, 4.2f, 21.4f, 3.9f)
                    curveTo(19.5f, 3.4f, 12.0f, 3.4f, 12.0f, 3.4f)
                    reflectiveCurveTo(4.5f, 3.4f, 2.6f, 3.9f)
                    curveTo(1.6f, 4.2f, 0.8f, 5.1f, 0.5f, 6.2f)
                    curveTo(0.0f, 8.1f, 0.0f, 12.0f, 0.0f, 12.0f)
                    reflectiveCurveTo(0.0f, 15.9f, 0.5f, 17.8f)
                    curveTo(0.8f, 18.9f, 1.6f, 19.8f, 2.6f, 20.1f)
                    curveTo(4.5f, 20.6f, 12.0f, 20.6f, 12.0f, 20.6f)
                    reflectiveCurveTo(19.5f, 20.6f, 21.4f, 20.1f)
                    curveTo(22.4f, 19.8f, 23.2f, 18.9f, 23.5f, 17.8f)
                    curveTo(24.0f, 15.9f, 24.0f, 12.0f, 24.0f, 12.0f)
                    reflectiveCurveTo(24.0f, 8.1f, 23.5f, 6.2f)
                    close()
                    
                    moveTo(9.6f, 15.6f)
                    verticalLineTo(8.4f)
                    lineTo(15.8f, 12.0f)
                    lineTo(9.6f, 15.6f)
                    close()
                }
            }
            return _youtube!!
        }
    private var _youtube: ImageVector? = null

    val Medium: ImageVector
        get() {
            if (_medium != null) {
                return _medium!!
            }
            _medium = materialIcon(name = "Platform.Medium") {
                materialPath {
                    // Medium icon path
                    moveTo(13.5f, 12.0f)
                    curveTo(13.5f, 15.6f, 10.6f, 18.5f, 7.0f, 18.5f)
                    curveTo(3.4f, 18.5f, 0.5f, 15.6f, 0.5f, 12.0f)
                    curveTo(0.5f, 8.4f, 3.4f, 5.5f, 7.0f, 5.5f)
                    curveTo(10.6f, 5.5f, 13.5f, 8.4f, 13.5f, 12.0f)
                    close()
                    
                    moveTo(20.5f, 12.0f)
                    curveTo(20.5f, 15.3f, 19.0f, 18.0f, 17.2f, 18.0f)
                    curveTo(15.4f, 18.0f, 13.9f, 15.3f, 13.9f, 12.0f)
                    curveTo(13.9f, 8.7f, 15.4f, 6.0f, 17.2f, 6.0f)
                    curveTo(19.0f, 6.0f, 20.5f, 8.7f, 20.5f, 12.0f)
                    close()
                    
                    moveTo(23.5f, 12.0f)
                    curveTo(23.5f, 15.0f, 22.9f, 17.4f, 22.2f, 17.4f)
                    curveTo(21.5f, 17.4f, 20.9f, 15.0f, 20.9f, 12.0f)
                    curveTo(20.9f, 9.0f, 21.5f, 6.6f, 22.2f, 6.6f)
                    curveTo(22.9f, 6.6f, 23.5f, 9.0f, 23.5f, 12.0f)
                    close()
                }
            }
            return _medium!!
        }
    private var _medium: ImageVector? = null

    val Reddit: ImageVector
        get() {
            if (_reddit != null) {
                return _reddit!!
            }
            _reddit = materialIcon(name = "Platform.Reddit") {
                materialPath {
                    // Reddit alien icon path
                    moveTo(12.0f, 0.0f)
                    curveTo(5.4f, 0.0f, 0.0f, 5.4f, 0.0f, 12.0f)
                    curveTo(0.0f, 18.6f, 5.4f, 24.0f, 12.0f, 24.0f)
                    curveTo(18.6f, 24.0f, 24.0f, 18.6f, 24.0f, 12.0f)
                    curveTo(24.0f, 5.4f, 18.6f, 0.0f, 12.0f, 0.0f)
                    close()
                    
                    moveTo(20.0f, 12.0f)
                    curveTo(20.0f, 12.8f, 19.3f, 13.5f, 18.5f, 13.5f)
                    curveTo(18.1f, 13.5f, 17.8f, 13.3f, 17.5f, 13.1f)
                    curveTo(16.6f, 13.9f, 15.4f, 14.4f, 14.0f, 14.5f)
                    lineTo(14.8f, 18.1f)
                    lineTo(17.1f, 17.6f)
                    curveTo(17.2f, 16.9f, 17.8f, 16.4f, 18.5f, 16.4f)
                    curveTo(19.3f, 16.4f, 20.0f, 17.1f, 20.0f, 17.9f)
                    reflectiveCurveTo(19.3f, 19.4f, 18.5f, 19.4f)
                    reflectiveCurveTo(17.0f, 18.7f, 17.0f, 17.9f)
                    lineTo(14.3f, 18.5f)
                    lineTo(13.4f, 14.5f)
                    curveTo(12.0f, 14.4f, 10.8f, 13.9f, 9.9f, 13.1f)
                    curveTo(9.6f, 13.3f, 9.3f, 13.5f, 8.9f, 13.5f)
                    curveTo(8.1f, 13.5f, 7.4f, 12.8f, 7.4f, 12.0f)
                    reflectiveCurveTo(8.1f, 10.5f, 8.9f, 10.5f)
                    curveTo(9.4f, 10.5f, 9.8f, 10.8f, 10.0f, 11.2f)
                    curveTo(11.0f, 10.3f, 12.4f, 9.8f, 14.0f, 9.7f)
                    lineTo(15.5f, 4.2f)
                    curveTo(15.6f, 3.9f, 15.9f, 3.7f, 16.2f, 3.8f)
                    lineTo(18.9f, 4.5f)
                    curveTo(19.2f, 3.9f, 19.8f, 3.5f, 20.5f, 3.5f)
                    curveTo(21.3f, 3.5f, 22.0f, 4.2f, 22.0f, 5.0f)
                    reflectiveCurveTo(21.3f, 6.5f, 20.5f, 6.5f)
                    reflectiveCurveTo(19.0f, 5.8f, 19.0f, 5.0f)
                    lineTo(16.7f, 4.4f)
                    lineTo(15.4f, 9.4f)
                    curveTo(17.0f, 9.5f, 18.4f, 10.0f, 19.4f, 10.9f)
                    curveTo(19.6f, 10.6f, 20.0f, 10.3f, 20.5f, 10.3f)
                    curveTo(21.3f, 10.3f, 22.0f, 11.0f, 22.0f, 11.8f)
                    close()
                    
                    moveTo(10.5f, 13.5f)
                    curveTo(10.5f, 14.3f, 9.8f, 15.0f, 9.0f, 15.0f)
                    reflectiveCurveTo(7.5f, 14.3f, 7.5f, 13.5f)
                    reflectiveCurveTo(8.2f, 12.0f, 9.0f, 12.0f)
                    reflectiveCurveTo(10.5f, 12.7f, 10.5f, 13.5f)
                    close()
                    
                    moveTo(15.0f, 12.0f)
                    curveTo(15.8f, 12.0f, 16.5f, 12.7f, 16.5f, 13.5f)
                    reflectiveCurveTo(15.8f, 15.0f, 15.0f, 15.0f)
                    reflectiveCurveTo(13.5f, 14.3f, 13.5f, 13.5f)
                    reflectiveCurveTo(14.2f, 12.0f, 15.0f, 12.0f)
                    close()
                    
                    moveTo(9.3f, 17.5f)
                    curveTo(9.3f, 17.2f, 9.6f, 16.9f, 9.9f, 16.9f)
                    curveTo(10.2f, 16.9f, 10.5f, 17.2f, 10.5f, 17.5f)
                    curveTo(10.5f, 18.9f, 11.2f, 19.6f, 12.6f, 19.6f)
                    reflectiveCurveTo(14.7f, 18.9f, 14.7f, 17.5f)
                    curveTo(14.7f, 17.2f, 15.0f, 16.9f, 15.3f, 16.9f)
                    curveTo(15.6f, 16.9f, 15.9f, 17.2f, 15.9f, 17.5f)
                    curveTo(15.9f, 19.6f, 14.4f, 20.8f, 12.6f, 20.8f)
                    curveTo(10.8f, 20.8f, 9.3f, 19.6f, 9.3f, 17.5f)
                    close()
                }
            }
            return _reddit!!
        }
    private var _reddit: ImageVector? = null

    val StackOverflow: ImageVector
        get() {
            if (_stackoverflow != null) {
                return _stackoverflow!!
            }
            _stackoverflow = materialIcon(name = "Platform.StackOverflow") {
                materialPath {
                    // Stack Overflow icon path
                    moveTo(18.9f, 15.0f)
                    horizontalLineTo(20.0f)
                    verticalLineTo(21.0f)
                    horizontalLineTo(3.0f)
                    verticalLineTo(15.0f)
                    horizontalLineTo(4.1f)
                    verticalLineTo(19.9f)
                    horizontalLineTo(18.9f)
                    verticalLineTo(15.0f)
                    close()
                    
                    moveTo(5.2f, 17.8f)
                    horizontalLineTo(16.8f)
                    verticalLineTo(16.7f)
                    horizontalLineTo(5.2f)
                    verticalLineTo(17.8f)
                    close()
                    
                    moveTo(5.5f, 14.4f)
                    lineTo(16.4f, 16.2f)
                    lineTo(16.7f, 15.1f)
                    lineTo(5.8f, 13.3f)
                    lineTo(5.5f, 14.4f)
                    close()
                    
                    moveTo(6.8f, 11.2f)
                    lineTo(16.9f, 14.9f)
                    lineTo(17.4f, 13.9f)
                    lineTo(7.3f, 10.2f)
                    lineTo(6.8f, 11.2f)
                    close()
                    
                    moveTo(9.0f, 8.2f)
                    lineTo(17.8f, 13.1f)
                    lineTo(18.5f, 12.2f)
                    lineTo(9.7f, 7.3f)
                    lineTo(9.0f, 8.2f)
                    close()
                    
                    moveTo(12.6f, 5.8f)
                    lineTo(19.5f, 11.9f)
                    lineTo(20.4f, 11.1f)
                    lineTo(13.5f, 5.0f)
                    lineTo(12.6f, 5.8f)
                    close()
                    
                    moveTo(18.6f, 3.2f)
                    lineTo(17.9f, 2.3f)
                    lineTo(9.1f, 9.6f)
                    lineTo(9.8f, 10.5f)
                    lineTo(18.6f, 3.2f)
                    close()
                }
            }
            return _stackoverflow!!
        }
    private var _stackoverflow: ImageVector? = null

    val Dribbble: ImageVector
        get() {
            if (_dribbble != null) {
                return _dribbble!!
            }
            _dribbble = materialIcon(name = "Platform.Dribbble") {
                materialPath {
                    // Dribbble basketball icon path
                    moveTo(12.0f, 2.0f)
                    curveTo(6.5f, 2.0f, 2.0f, 6.5f, 2.0f, 12.0f)
                    reflectiveCurveTo(6.5f, 22.0f, 12.0f, 22.0f)
                    reflectiveCurveTo(22.0f, 17.5f, 22.0f, 12.0f)
                    reflectiveCurveTo(17.5f, 2.0f, 12.0f, 2.0f)
                    close()
                    
                    moveTo(19.4f, 8.2f)
                    curveTo(19.8f, 9.1f, 20.0f, 10.0f, 20.0f, 12.0f)
                    curveTo(19.7f, 11.9f, 17.1f, 11.4f, 14.5f, 11.7f)
                    curveTo(14.4f, 11.5f, 14.3f, 11.3f, 14.2f, 11.1f)
                    curveTo(14.0f, 10.7f, 13.8f, 10.3f, 13.6f, 9.9f)
                    curveTo(16.5f, 8.6f, 19.2f, 8.4f, 19.4f, 8.2f)
                    close()
                    
                    moveTo(18.2f, 6.8f)
                    curveTo(18.0f, 7.0f, 15.6f, 7.1f, 12.9f, 8.2f)
                    curveTo(11.8f, 6.0f, 10.6f, 4.2f, 10.4f, 3.9f)
                    curveTo(13.3f, 3.0f, 16.6f, 4.5f, 18.2f, 6.8f)
                    close()
                    
                    moveTo(8.7f, 4.7f)
                    curveTo(8.9f, 5.0f, 10.0f, 6.8f, 11.1f, 8.9f)
                    curveTo(7.6f, 9.9f, 4.6f, 9.9f, 4.2f, 9.9f)
                    curveTo(4.8f, 7.5f, 6.5f, 5.5f, 8.7f, 4.7f)
                    close()
                    
                    moveTo(4.0f, 12.1f)
                    curveTo(4.0f, 12.0f, 4.0f, 12.0f, 4.0f, 11.9f)
                    curveTo(4.4f, 12.0f, 7.9f, 12.0f, 11.7f, 10.8f)
                    curveTo(12.0f, 11.4f, 12.2f, 12.0f, 12.4f, 12.6f)
                    curveTo(12.3f, 12.6f, 12.2f, 12.7f, 12.1f, 12.7f)
                    curveTo(8.1f, 14.1f, 6.0f, 17.9f, 6.0f, 17.9f)
                    reflectiveCurveTo(4.0f, 15.2f, 4.0f, 12.1f)
                    close()
                    
                    moveTo(7.3f, 19.3f)
                    curveTo(7.3f, 19.2f, 8.9f, 16.0f, 13.2f, 14.4f)
                    curveTo(13.3f, 14.4f, 13.4f, 14.3f, 13.5f, 14.3f)
                    curveTo(14.3f, 16.9f, 14.7f, 19.1f, 14.8f, 19.7f)
                    curveTo(12.4f, 20.7f, 9.5f, 20.3f, 7.3f, 19.3f)
                    close()
                    
                    moveTo(16.8f, 18.7f)
                    curveTo(16.7f, 18.3f, 16.4f, 16.3f, 15.7f, 13.8f)
                    curveTo(18.1f, 13.4f, 20.2f, 14.0f, 20.5f, 14.1f)
                    curveTo(20.1f, 16.3f, 18.7f, 18.1f, 16.8f, 18.7f)
                    close()
                }
            }
            return _dribbble!!
        }
    private var _dribbble: ImageVector? = null
}
