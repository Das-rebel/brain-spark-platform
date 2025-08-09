/* Brain Spark Knowledge Management Platform - AI Content Summarizer */
import React, { useState, useEffect } from 'react';
import { cn } from '../../lib/utils';

interface SummaryData {
  id: string;
  originalContent: string;
  summary: string;
  keyPoints: string[];
  sentiment: 'positive' | 'neutral' | 'negative';
  readingTime: number;
  complexity: 'beginner' | 'intermediate' | 'advanced';
  topics: string[];
  confidence: number;
  generatedAt: string;
}

interface ContentSummarizerProps {
  content: string;
  url?: string;
  platform?: string;
  onSummaryGenerated?: (summary: SummaryData) => void;
  className?: string;
}

const mockAIResponses = [
  {
    summary: "This article explores advanced React patterns including Higher-Order Components, Render Props, and Custom Hooks. It provides practical examples and best practices for building scalable React applications.",
    keyPoints: [
      "HOCs provide a way to share component logic",
      "Render Props enable flexible component composition", 
      "Custom Hooks extract stateful logic for reuse",
      "Performance optimization techniques are crucial"
    ],
    sentiment: 'positive' as const,
    complexity: 'intermediate' as const,
    topics: ['React', 'JavaScript', 'Web Development', 'Software Architecture'],
    confidence: 0.92
  },
  {
    summary: "A comprehensive guide to TypeScript's advanced type system, covering union types, intersection types, conditional types, and mapped types with real-world examples.",
    keyPoints: [
      "Union and intersection types provide flexible type definitions",
      "Conditional types enable dynamic type generation",
      "Mapped types transform existing types systematically",
      "Generic constraints improve type safety"
    ],
    sentiment: 'positive' as const,
    complexity: 'advanced' as const,
    topics: ['TypeScript', 'Programming', 'Type Safety', 'Software Engineering'],
    confidence: 0.88
  }
];

export const ContentSummarizer: React.FC<ContentSummarizerProps> = ({
  content,
  url,
  platform,
  onSummaryGenerated,
  className
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const generateSummary = async () => {
    if (!content.trim()) return;

    setIsGenerating(true);
    setError(null);
    setProgress(0);

    try {
      // Simulate AI processing with progress updates
      const steps = [
        { message: 'Analyzing content structure...', duration: 800 },
        { message: 'Extracting key concepts...', duration: 1200 },
        { message: 'Generating summary...', duration: 1000 },
        { message: 'Identifying topics...', duration: 600 },
        { message: 'Finalizing results...', duration: 400 }
      ];

      for (let i = 0; i < steps.length; i++) {
        await new Promise(resolve => setTimeout(resolve, steps[i].duration));
        setProgress(((i + 1) / steps.length) * 100);
      }

      // Mock AI response (in real implementation, this would call OpenAI/TreeQuest API)
      const mockResponse = mockAIResponses[Math.floor(Math.random() * mockAIResponses.length)];
      
      const summaryData: SummaryData = {
        id: Date.now().toString(),
        originalContent: content,
        ...mockResponse,
        readingTime: Math.ceil(content.length / 200), // Rough estimate: 200 chars per minute
        generatedAt: new Date().toISOString()
      };

      setSummary(summaryData);
      onSummaryGenerated?.(summaryData);

    } catch (err) {
      setError('Failed to generate summary. Please try again.');
      console.error('Summary generation error:', err);
    } finally {
      setIsGenerating(false);
      setProgress(0);
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-600 bg-green-100';
      case 'negative': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'beginner': return 'text-green-600 bg-green-100';
      case 'intermediate': return 'text-yellow-600 bg-yellow-100';
      case 'advanced': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className={cn("glassmorphism p-6 rounded-xl", className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-semibold text-primary mb-2">🤖 AI Content Summarizer</h3>
          <p className="text-gray-600">Generate intelligent summaries and insights</p>
        </div>
        
        {!summary && (
          <button
            onClick={generateSummary}
            disabled={isGenerating || !content.trim()}
            className={cn(
              "px-4 py-2 rounded-lg font-medium transition-all",
              isGenerating || !content.trim()
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-actionable text-white hover:bg-actionable-hover"
            )}
          >
            {isGenerating ? 'Generating...' : 'Generate Summary'}
          </button>
        )}
      </div>

      {/* Content Preview */}
      {content && (
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Content Preview</h4>
          <div className="bg-gray-50 p-4 rounded-lg max-h-32 overflow-y-auto text-sm text-gray-600">
            {content.slice(0, 500)}
            {content.length > 500 && <span className="text-gray-400">... ({content.length - 500} more characters)</span>}
          </div>
        </div>
      )}

      {/* Progress Indicator */}
      {isGenerating && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Processing Content</span>
            <span className="text-sm text-gray-500">{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-actionable to-actionable-secondary h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-2 text-xs text-gray-500 text-center">
            AI is analyzing your content...
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <span className="text-red-500">⚠️</span>
            <span className="text-red-700 text-sm">{error}</span>
          </div>
        </div>
      )}

      {/* Summary Results */}
      {summary && (
        <div className="space-y-6">
          {/* Summary Text */}
          <div>
            <h4 className="text-lg font-semibold text-gray-800 mb-3">📝 AI Summary</h4>
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <p className="text-gray-700 leading-relaxed">{summary.summary}</p>
            </div>
          </div>

          {/* Key Points */}
          <div>
            <h4 className="text-lg font-semibold text-gray-800 mb-3">🎯 Key Points</h4>
            <div className="space-y-2">
              {summary.keyPoints.map((point, index) => (
                <div key={index} className="flex items-start space-x-3 bg-white p-3 rounded-lg border border-gray-200">
                  <div className="w-6 h-6 bg-actionable text-white rounded-full flex items-center justify-center text-sm font-medium">
                    {index + 1}
                  </div>
                  <span className="text-gray-700">{point}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Sentiment */}
            <div className="bg-white p-4 rounded-lg border border-gray-200 text-center">
              <div className="text-2xl mb-2">
                {summary.sentiment === 'positive' ? '😊' : summary.sentiment === 'negative' ? '😞' : '😐'}
              </div>
              <div className={cn("text-xs font-medium px-2 py-1 rounded", getSentimentColor(summary.sentiment))}>
                {summary.sentiment}
              </div>
              <div className="text-xs text-gray-500 mt-1">Sentiment</div>
            </div>

            {/* Complexity */}
            <div className="bg-white p-4 rounded-lg border border-gray-200 text-center">
              <div className="text-2xl mb-2">
                {summary.complexity === 'beginner' ? '🌱' : summary.complexity === 'intermediate' ? '🌿' : '🌳'}
              </div>
              <div className={cn("text-xs font-medium px-2 py-1 rounded capitalize", getComplexityColor(summary.complexity))}>
                {summary.complexity}
              </div>
              <div className="text-xs text-gray-500 mt-1">Complexity</div>
            </div>

            {/* Reading Time */}
            <div className="bg-white p-4 rounded-lg border border-gray-200 text-center">
              <div className="text-2xl mb-2">⏱️</div>
              <div className="font-semibold text-gray-800">{summary.readingTime} min</div>
              <div className="text-xs text-gray-500 mt-1">Reading Time</div>
            </div>

            {/* Confidence */}
            <div className="bg-white p-4 rounded-lg border border-gray-200 text-center">
              <div className="text-2xl mb-2">🎯</div>
              <div className="font-semibold text-gray-800">{Math.round(summary.confidence * 100)}%</div>
              <div className="text-xs text-gray-500 mt-1">Confidence</div>
            </div>
          </div>

          {/* Topics */}
          <div>
            <h4 className="text-lg font-semibold text-gray-800 mb-3">🏷️ Identified Topics</h4>
            <div className="flex flex-wrap gap-2">
              {summary.topics.map((topic, index) => (
                <span 
                  key={index}
                  className="px-3 py-1 bg-gradient-to-r from-primary to-actionable text-white text-sm rounded-full"
                >
                  {topic}
                </span>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-center space-x-4 pt-4 border-t border-gray-200">
            <button 
              onClick={() => setSummary(null)}
              className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Generate New Summary
            </button>
            <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
              Save Summary
            </button>
            <button className="px-4 py-2 bg-actionable text-white rounded-lg hover:bg-actionable-hover transition-colors">
              Export Summary
            </button>
          </div>
        </div>
      )}

      {/* Integration Info */}
      {platform && url && (
        <div className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center space-x-2 text-sm text-blue-700">
            <span>🔗</span>
            <span>Integrated with {platform}: <a href={url} className="underline" target="_blank" rel="noopener noreferrer">View Original</a></span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContentSummarizer;
