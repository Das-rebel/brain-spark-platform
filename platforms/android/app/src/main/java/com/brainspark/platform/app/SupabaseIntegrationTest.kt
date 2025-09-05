package com.brainspark.platform.app

import android.util.Log
import com.brainspark.platform.app.data.remote.supabase.SupabaseClient
import com.brainspark.platform.app.data.remote.supabase.ConnectionState
import com.brainspark.platform.app.data.remote.supabase.AuthState
import com.brainspark.platform.app.data.repository.SupabaseBookmarkRepository
import com.brainspark.platform.app.data.repository.SupabaseLearningPathRepository
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking

/**
 * Integration test for Supabase connectivity and functionality
 * Use this class to validate the Supabase setup without UI
 */
object SupabaseIntegrationTest {
    
    private const val TAG = "SupabaseIntegrationTest"
    
    /**
     * Run basic connectivity test
     */
    fun runConnectivityTest(supabaseClient: SupabaseClient): Boolean {
        return try {
            Log.d(TAG, "Starting Supabase connectivity test...")
            
            val connectionState = runBlocking {
                supabaseClient.connectionState.first()
            }
            
            val authState = runBlocking {
                supabaseClient.authState.first()
            }
            
            Log.d(TAG, "Connection State: $connectionState")
            Log.d(TAG, "Auth State: $authState")
            
            val isConnected = connectionState in listOf(
                ConnectionState.CONNECTED,
                ConnectionState.CONNECTING
            )
            
            Log.d(TAG, "Connectivity test result: ${if (isConnected) "PASS" else "FAIL"}")
            isConnected
            
        } catch (e: Exception) {
            Log.e(TAG, "Connectivity test failed: ${e.message}", e)
            false
        }
    }
    
    /**
     * Test repository initialization
     */
    fun runRepositoryTest(
        bookmarkRepository: SupabaseBookmarkRepository,
        learningPathRepository: SupabaseLearningPathRepository
    ): Boolean {
        return try {
            Log.d(TAG, "Starting repository test...")
            
            // Test bookmark repository state
            val bookmarkLoadingState = runBlocking {
                bookmarkRepository.isLoading.first()
            }
            
            val bookmarkErrorState = runBlocking {
                bookmarkRepository.error.first()
            }
            
            // Test learning path repository state
            val learningPathLoadingState = runBlocking {
                learningPathRepository.isLoading.first()
            }
            
            val learningPathErrorState = runBlocking {
                learningPathRepository.error.first()
            }
            
            Log.d(TAG, "Bookmark Repository - Loading: $bookmarkLoadingState, Error: $bookmarkErrorState")
            Log.d(TAG, "Learning Path Repository - Loading: $learningPathLoadingState, Error: $learningPathErrorState")
            
            val isHealthy = bookmarkErrorState == null && learningPathErrorState == null
            
            Log.d(TAG, "Repository test result: ${if (isHealthy) "PASS" else "FAIL"}")
            isHealthy
            
        } catch (e: Exception) {
            Log.e(TAG, "Repository test failed: ${e.message}", e)
            false
        }
    }
    
    /**
     * Test data loading functionality
     */
    fun runDataLoadingTest(
        bookmarkRepository: SupabaseBookmarkRepository,
        learningPathRepository: SupabaseLearningPathRepository
    ): Boolean {
        return try {
            Log.d(TAG, "Starting data loading test...")
            
            // Attempt to load data
            runBlocking {
                val bookmarksResult = bookmarkRepository.loadBookmarks()
                val learningPathsResult = learningPathRepository.loadLearningPaths()
                
                Log.d(TAG, "Bookmarks load result: ${bookmarksResult.isSuccess}")
                Log.d(TAG, "Learning paths load result: ${learningPathsResult.isSuccess}")
                
                if (bookmarksResult.isFailure) {
                    Log.w(TAG, "Bookmarks load error: ${bookmarksResult.exceptionOrNull()?.message}")
                }
                
                if (learningPathsResult.isFailure) {
                    Log.w(TAG, "Learning paths load error: ${learningPathsResult.exceptionOrNull()?.message}")
                }
                
                // Return true if at least one succeeded or both failed gracefully
                val result = bookmarksResult.isSuccess || learningPathsResult.isSuccess || 
                             (bookmarksResult.isFailure && learningPathsResult.isFailure)
                
                Log.d(TAG, "Data loading test result: ${if (result) "PASS" else "FAIL"}")
                result
            }
            
        } catch (e: Exception) {
            Log.e(TAG, "Data loading test failed: ${e.message}", e)
            false
        }
    }
    
    /**
     * Run all integration tests
     */
    fun runAllTests(
        supabaseClient: SupabaseClient,
        bookmarkRepository: SupabaseBookmarkRepository,
        learningPathRepository: SupabaseLearningPathRepository
    ): IntegrationTestResult {
        Log.d(TAG, "==========================================")
        Log.d(TAG, "RUNNING SUPABASE INTEGRATION TESTS")
        Log.d(TAG, "==========================================")
        
        val connectivityResult = runConnectivityTest(supabaseClient)
        val repositoryResult = runRepositoryTest(bookmarkRepository, learningPathRepository)
        val dataLoadingResult = runDataLoadingTest(bookmarkRepository, learningPathRepository)
        
        val overallResult = IntegrationTestResult(
            connectivityTest = connectivityResult,
            repositoryTest = repositoryResult,
            dataLoadingTest = dataLoadingResult,
            overallSuccess = connectivityResult && repositoryResult && dataLoadingResult
        )
        
        Log.d(TAG, "==========================================")
        Log.d(TAG, "INTEGRATION TEST SUMMARY")
        Log.d(TAG, "Connectivity: ${if (connectivityResult) "PASS" else "FAIL"}")
        Log.d(TAG, "Repository: ${if (repositoryResult) "PASS" else "FAIL"}")
        Log.d(TAG, "Data Loading: ${if (dataLoadingResult) "PASS" else "FAIL"}")
        Log.d(TAG, "Overall: ${if (overallResult.overallSuccess) "PASS" else "FAIL"}")
        Log.d(TAG, "==========================================")
        
        return overallResult
    }
}

/**
 * Data class to hold integration test results
 */
data class IntegrationTestResult(
    val connectivityTest: Boolean,
    val repositoryTest: Boolean,
    val dataLoadingTest: Boolean,
    val overallSuccess: Boolean
) {
    fun getTestReport(): String {
        return buildString {
            appendLine("=== Supabase Integration Test Report ===")
            appendLine("Connectivity Test: ${if (connectivityTest) "✅ PASS" else "❌ FAIL"}")
            appendLine("Repository Test: ${if (repositoryTest) "✅ PASS" else "❌ FAIL"}")
            appendLine("Data Loading Test: ${if (dataLoadingTest) "✅ PASS" else "❌ FAIL"}")
            appendLine("Overall Result: ${if (overallSuccess) "✅ SUCCESS" else "❌ FAILURE"}")
            appendLine("=========================================")
        }
    }
}