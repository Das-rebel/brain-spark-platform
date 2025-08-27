#!/usr/bin/env python3
"""
Enhanced Tweet & Memo Service for Brain Spark Platform
TreeQuest Agent 11: Cloud Integration & Social Media Enhancement

This service enhances the existing bookmark-based tweet system with:
1. Real-time tweet fetching and updates
2. Dedicated memo system for note-taking
3. Enhanced UI components for tweet management
4. Automated social feed processing
"""

import asyncio
import json
import logging
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
import aiohttp
from dataclasses import dataclass

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@dataclass
class TweetData:
    """Enhanced tweet data structure for the existing bookmarks table"""
    tweet_id: str
    content: str
    author_username: str
    author_name: str
    author_avatar: str
    like_count: int
    retweet_count: int
    reply_count: int
    quote_count: int
    hashtags: List[str]
    mentions: List[str]
    urls: List[str]
    created_at: str
    media_urls: List[str] = None
    
    def to_bookmark_format(self, user_id: str) -> Dict[str, Any]:
        """Convert tweet to bookmark table format"""
        return {
            "user_id": user_id,
            "url": f"https://twitter.com/{self.author_username}/status/{self.tweet_id}",
            "title": f"Tweet by @{self.author_username}",
            "description": self.content[:200] + "..." if len(self.content) > 200 else self.content,
            "content": self.content,
            "source_platform": "twitter",
            "platform_id": self.tweet_id,
            "author_name": self.author_name,
            "author_url": f"https://twitter.com/{self.author_username}",
            "published_at": self.created_at,
            "scraped_at": datetime.utcnow().isoformat(),
            "metadata": {
                "tweet_metrics": {
                    "likes": self.like_count,
                    "retweets": self.retweet_count,
                    "replies": self.reply_count,
                    "quotes": self.quote_count
                },
                "social_data": {
                    "hashtags": self.hashtags,
                    "mentions": self.mentions,
                    "urls": self.urls,
                    "media_urls": self.media_urls or []
                },
                "author_data": {
                    "username": self.author_username,
                    "display_name": self.author_name,
                    "avatar_url": self.author_avatar
                }
            },
            "tags": self.hashtags,  # Use hashtags as tags
            "word_count": len(self.content.split()),
            "reading_time_minutes": max(1, len(self.content.split()) // 200)
        }

@dataclass
class MemoData:
    """Memo data structure for the new memos functionality"""
    title: str
    content: str
    memo_type: str = "note"  # note, thought, idea, reminder, quote, task
    priority_level: str = "normal"  # low, normal, high, urgent
    is_private: bool = True
    color_theme: str = "#6366f1"
    tags: List[str] = None
    source_tweet_id: str = None
    source_bookmark_id: str = None
    reminder_date: str = None
    due_date: str = None

class EnhancedTweetMemoService:
    """Enhanced service for tweet and memo management"""
    
    def __init__(self):
        self.twitter_api_key = None
        self.supabase_client = None
        self.processing_stats = {
            "tweets_processed": 0,
            "memos_created": 0,
            "errors": 0,
            "last_run": None
        }
    
    async def initialize(self):
        """Initialize the service with API keys and database connections"""
        logger.info("🚀 Initializing Enhanced Tweet & Memo Service...")
        
        # In a real implementation, these would come from environment variables
        self.twitter_api_key = "demo_twitter_api_key"
        self.supabase_client = "demo_supabase_client"
        
        logger.info("✅ Service initialized successfully")
        return True
    
    async def fetch_tweets_by_hashtag(self, hashtag: str, limit: int = 50) -> List[TweetData]:
        """Fetch tweets by hashtag using Twitter API v2"""
        logger.info(f"🐦 Fetching tweets for #{hashtag} (limit: {limit})")
        
        # Simulate Twitter API response
        demo_tweets = []
        for i in range(min(limit, 10)):  # Demo with 10 tweets
            tweet = TweetData(
                tweet_id=f"tweet_{i}_{hashtag}",
                content=f"This is a demo tweet about #{hashtag}. Great insights on knowledge management! 🧠✨",
                author_username=f"user_{i}",
                author_name=f"Demo User {i}",
                author_avatar=f"https://avatar.example.com/user_{i}",
                like_count=42 + i * 5,
                retweet_count=12 + i * 2,
                reply_count=8 + i,
                quote_count=3 + i,
                hashtags=[hashtag, "brainspark", "knowledge"],
                mentions=["@brainspark"],
                urls=["https://brainspark.example.com"],
                created_at=(datetime.utcnow() - timedelta(hours=i)).isoformat(),
                media_urls=["https://media.example.com/image.jpg"] if i % 3 == 0 else None
            )
            demo_tweets.append(tweet)
        
        self.processing_stats["tweets_processed"] += len(demo_tweets)
        logger.info(f"✅ Fetched {len(demo_tweets)} tweets for #{hashtag}")
        return demo_tweets
    
    async def fetch_tweets_by_user(self, username: str, limit: int = 50) -> List[TweetData]:
        """Fetch recent tweets from a specific user"""
        logger.info(f"👤 Fetching tweets from @{username} (limit: {limit})")
        
        # Simulate user tweets
        demo_tweets = []
        for i in range(min(limit, 8)):
            tweet = TweetData(
                tweet_id=f"user_tweet_{i}_{username}",
                content=f"Tweet {i} from @{username}: Sharing thoughts on productivity and knowledge management 📚",
                author_username=username,
                author_name=f"{username.title()} Demo",
                author_avatar=f"https://avatar.example.com/{username}",
                like_count=25 + i * 3,
                retweet_count=8 + i,
                reply_count=5 + i,
                quote_count=2,
                hashtags=["productivity", "learning"],
                mentions=["@followers"],
                urls=[],
                created_at=(datetime.utcnow() - timedelta(hours=i * 2)).isoformat()
            )
            demo_tweets.append(tweet)
        
        self.processing_stats["tweets_processed"] += len(demo_tweets)
        logger.info(f"✅ Fetched {len(demo_tweets)} tweets from @{username}")
        return demo_tweets
    
    async def save_tweets_as_bookmarks(self, tweets: List[TweetData], user_id: str) -> int:
        """Save tweets to the existing bookmarks table"""
        logger.info(f"💾 Saving {len(tweets)} tweets as bookmarks for user {user_id}")
        
        saved_count = 0
        for tweet in tweets:
            try:
                bookmark_data = tweet.to_bookmark_format(user_id)
                
                # Simulate saving to Supabase bookmarks table
                logger.info(f"📝 Saving tweet {tweet.tweet_id} as bookmark: {bookmark_data['title']}")
                
                # In real implementation:
                # await supabase.table('bookmarks').insert(bookmark_data)
                
                saved_count += 1
                
                # Simulate AI analysis for the tweet
                await self.analyze_tweet_content(tweet.tweet_id, tweet.content)
                
            except Exception as e:
                logger.error(f"❌ Failed to save tweet {tweet.tweet_id}: {e}")
                self.processing_stats["errors"] += 1
        
        logger.info(f"✅ Successfully saved {saved_count}/{len(tweets)} tweets as bookmarks")
        return saved_count
    
    async def analyze_tweet_content(self, tweet_id: str, content: str):
        """Analyze tweet content and save to bookmark_analysis table"""
        logger.info(f"🧠 Analyzing tweet {tweet_id}")
        
        # Simulate AI analysis
        analysis_results = [
            {
                "analysis_type": "sentiment",
                "result": {"sentiment": "positive", "confidence": 0.85},
                "ai_model": "treequest-sentiment-v1"
            },
            {
                "analysis_type": "categories",
                "result": {"categories": ["technology", "productivity", "social_media"]},
                "ai_model": "treequest-categorizer-v1"
            },
            {
                "analysis_type": "keywords",
                "result": {"keywords": ["knowledge", "management", "productivity", "learning"]},
                "ai_model": "treequest-keywords-v1"
            }
        ]
        
        for analysis in analysis_results:
            logger.info(f"📊 {analysis['analysis_type'].title()} analysis: {analysis['result']}")
            
            # In real implementation:
            # await supabase.table('bookmark_analysis').insert({
            #     'bookmark_id': bookmark_id,
            #     'analysis_type': analysis['analysis_type'],
            #     'result': analysis['result'],
            #     'ai_model': analysis['ai_model'],
            #     'confidence_score': analysis.get('confidence', 0.8)
            # })
    
    async def create_memo(self, memo_data: MemoData, user_id: str) -> str:
        """Create a new memo (this would need a new memos table)"""
        logger.info(f"📝 Creating memo: {memo_data.title}")
        
        memo_id = f"memo_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}"
        
        # Simulate memo creation
        memo_record = {
            "id": memo_id,
            "user_id": user_id,
            "title": memo_data.title,
            "content": memo_data.content,
            "memo_type": memo_data.memo_type,
            "priority_level": memo_data.priority_level,
            "is_private": memo_data.is_private,
            "color_theme": memo_data.color_theme,
            "tags": memo_data.tags or [],
            "source_tweet_id": memo_data.source_tweet_id,
            "source_bookmark_id": memo_data.source_bookmark_id,
            "reminder_date": memo_data.reminder_date,
            "due_date": memo_data.due_date,
            "created_at": datetime.utcnow().isoformat()
        }
        
        logger.info(f"✅ Created memo {memo_id}: {memo_data.title}")
        self.processing_stats["memos_created"] += 1
        
        # In real implementation, this would go to a new 'memos' table
        # await supabase.table('memos').insert(memo_record)
        
        return memo_id
    
    async def create_memo_from_tweet(self, tweet_id: str, user_notes: str, user_id: str) -> str:
        """Create a memo based on a tweet"""
        logger.info(f"📝➡️🐦 Creating memo from tweet {tweet_id}")
        
        # Get tweet content from bookmarks table (where source_platform = 'twitter')
        # In real implementation:
        # tweet_bookmark = await supabase.table('bookmarks').select('*').eq('platform_id', tweet_id).single()
        
        memo_data = MemoData(
            title=f"Notes on Tweet {tweet_id}",
            content=f"Tweet notes: {user_notes}\n\nOriginal tweet: [Content would be fetched from bookmark]",
            memo_type="note",
            tags=["tweet-notes", "social-media"],
            source_tweet_id=tweet_id
        )
        
        return await self.create_memo(memo_data, user_id)
    
    async def sync_social_feeds(self, user_id: str, feed_config: Dict[str, Any]):
        """Sync social media feeds for a user"""
        logger.info(f"🔄 Syncing social feeds for user {user_id}")
        
        total_processed = 0
        
        # Process hashtag feeds
        if "hashtags" in feed_config:
            for hashtag in feed_config["hashtags"]:
                tweets = await self.fetch_tweets_by_hashtag(hashtag, limit=25)
                saved = await self.save_tweets_as_bookmarks(tweets, user_id)
                total_processed += saved
        
        # Process user feeds
        if "users" in feed_config:
            for username in feed_config["users"]:
                tweets = await self.fetch_tweets_by_user(username, limit=20)
                saved = await self.save_tweets_as_bookmarks(tweets, user_id)
                total_processed += saved
        
        self.processing_stats["last_run"] = datetime.utcnow().isoformat()
        logger.info(f"✅ Sync completed. Processed {total_processed} tweets")
        
        return total_processed
    
    async def get_tweet_bookmarks(self, user_id: str, limit: int = 50) -> List[Dict[str, Any]]:
        """Fetch tweet bookmarks for a user"""
        logger.info(f"📚 Fetching tweet bookmarks for user {user_id}")
        
        # In real implementation:
        # tweets = await supabase.table('bookmarks')
        #     .select('*')
        #     .eq('user_id', user_id)
        #     .eq('source_platform', 'twitter')
        #     .order('created_at', desc=True)
        #     .limit(limit)
        
        # Simulate fetching tweet bookmarks
        demo_bookmarks = []
        for i in range(min(limit, 15)):
            bookmark = {
                "id": f"bookmark_{i}",
                "title": f"Tweet by @demo_user_{i}",
                "content": f"Demo tweet content {i} about knowledge management and productivity",
                "url": f"https://twitter.com/demo_user_{i}/status/tweet_{i}",
                "source_platform": "twitter",
                "platform_id": f"tweet_{i}",
                "author_name": f"Demo User {i}",
                "metadata": {
                    "tweet_metrics": {"likes": 42 + i, "retweets": 12 + i},
                    "hashtags": ["productivity", "learning"]
                },
                "created_at": (datetime.utcnow() - timedelta(hours=i)).isoformat()
            }
            demo_bookmarks.append(bookmark)
        
        logger.info(f"✅ Fetched {len(demo_bookmarks)} tweet bookmarks")
        return demo_bookmarks
    
    def get_stats(self) -> Dict[str, Any]:
        """Get processing statistics"""
        return {
            **self.processing_stats,
            "service_status": "active",
            "last_updated": datetime.utcnow().isoformat()
        }

async def main():
    """Demo the enhanced tweet and memo service"""
    logger.info("🚀 Starting Enhanced Tweet & Memo Service Demo")
    
    service = EnhancedTweetMemoService()
    await service.initialize()
    
    # Demo user
    demo_user_id = "user_12345"
    
    # 1. Fetch tweets by hashtag
    logger.info("\n" + "="*50)
    logger.info("DEMO 1: Fetching tweets by hashtag")
    tweets = await service.fetch_tweets_by_hashtag("productivity", limit=5)
    await service.save_tweets_as_bookmarks(tweets, demo_user_id)
    
    # 2. Fetch tweets by user
    logger.info("\n" + "="*50)
    logger.info("DEMO 2: Fetching tweets by user")
    user_tweets = await service.fetch_tweets_by_user("brainspark_ai", limit=3)
    await service.save_tweets_as_bookmarks(user_tweets, demo_user_id)
    
    # 3. Create memos
    logger.info("\n" + "="*50)
    logger.info("DEMO 3: Creating memos")
    
    memo1 = MemoData(
        title="Research Ideas from Twitter",
        content="Collected some interesting ideas from today's Twitter browsing:\n- Knowledge graphs for personal data\n- AI-powered content categorization\n- Social learning networks",
        memo_type="idea",
        tags=["research", "ideas", "twitter"],
        color_theme="#10B981"
    )
    memo1_id = await service.create_memo(memo1, demo_user_id)
    
    memo2 = MemoData(
        title="Follow-up on Productivity Tweet",
        content="That tweet about time-blocking was really insightful. Need to implement this in my daily routine.",
        memo_type="reminder",
        priority_level="high",
        source_tweet_id="tweet_0_productivity",
        reminder_date=(datetime.utcnow() + timedelta(days=1)).isoformat()
    )
    memo2_id = await service.create_memo(memo2, demo_user_id)
    
    # 4. Sync social feeds
    logger.info("\n" + "="*50)
    logger.info("DEMO 4: Syncing social feeds")
    
    feed_config = {
        "hashtags": ["AI", "productivity"],
        "users": ["elonmusk", "naval"]
    }
    
    total_synced = await service.sync_social_feeds(demo_user_id, feed_config)
    
    # 5. Get tweet bookmarks
    logger.info("\n" + "="*50)
    logger.info("DEMO 5: Fetching tweet bookmarks")
    
    tweet_bookmarks = await service.get_tweet_bookmarks(demo_user_id, limit=10)
    
    # 6. Show final stats
    logger.info("\n" + "="*50)
    logger.info("FINAL STATISTICS:")
    stats = service.get_stats()
    for key, value in stats.items():
        logger.info(f"📊 {key}: {value}")
    
    logger.info("\n🎉 Enhanced Tweet & Memo Service Demo completed successfully!")
    
    # Generate report
    report = {
        "service_name": "Enhanced Tweet & Memo Service",
        "demo_completed_at": datetime.utcnow().isoformat(),
        "user_id": demo_user_id,
        "actions_performed": [
            f"Fetched {len(tweets)} tweets by hashtag",
            f"Fetched {len(user_tweets)} tweets by user",
            f"Created {service.processing_stats['memos_created']} memos",
            f"Synced {total_synced} social feed items",
            f"Retrieved {len(tweet_bookmarks)} tweet bookmarks"
        ],
        "statistics": stats,
        "next_steps": [
            "Add memos table to Supabase schema",
            "Implement real Twitter API integration",
            "Create Android UI for memo management",
            "Set up real-time sync for social feeds",
            "Add memo linking to tweet bookmarks"
        ]
    }
    
    # Save report
    with open("enhanced_tweet_memo_demo_report.json", "w") as f:
        json.dump(report, f, indent=2)
    
    logger.info("📄 Demo report saved to enhanced_tweet_memo_demo_report.json")

if __name__ == "__main__":
    asyncio.run(main())
