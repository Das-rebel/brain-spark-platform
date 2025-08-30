package com.brainspark.platform.app

import android.app.Application
import androidx.room.Room
import com.brainspark.platform.app.data.database.AppDatabase
import com.brainspark.platform.app.data.repository.BookmarkRepository
import com.brainspark.platform.app.data.repository.CollectionRepository
// import com.brainspark.platform.app.util.WebMetadataExtractor  // Temporarily disabled for testing

/**
 * Application class for the Second Brain app.
 */
class SecondBrainApplication : Application() {
    
    // Database
    val database by lazy {
        Room.databaseBuilder(
            applicationContext,
            AppDatabase::class.java,
            AppDatabase.DATABASE_NAME
        ).build()
    }
    
    // Repositories
    val bookmarkRepository by lazy {
        BookmarkRepository(
            database.bookmarkDao(),
            database.collectionDao(),
            null  // WebMetadataExtractor temporarily disabled
        )
    }
    
    val collectionRepository by lazy {
        CollectionRepository(
            database.collectionDao(),
            database.bookmarkDao()
        )
    }
}