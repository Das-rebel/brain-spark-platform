import React, { useState, useCallback } from 'react';
import { useAIFeatures } from './AIFeaturesProvider';
import type { LearningPath, Bookmark } from '../../types';

interface LearningPathGeneratorProps {
  bookmarks: Bookmark[];
  onPathGenerated?: (path: LearningPath) => void;
}

export const LearningPathGenerator: React.FC<LearningPathGeneratorProps> = ({
  bookmarks,
  onPathGenerated
}) => {
  const { generateLearningPath, isProcessing, error } = useAIFeatures();
  const [topic, setTopic] = useState('');
  const [generatedPath, setGeneratedPath] = useState<LearningPath | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGeneratePath = useCallback(async () => {
    if (!topic.trim() || bookmarks.length === 0) return;

    setIsGenerating(true);
    try {
      const path = await generateLearningPath(topic, bookmarks);
      setGeneratedPath(path);
      onPathGenerated?.(path);
    } catch (err) {
      console.error('Failed to generate learning path:', err);
    } finally {
      setIsGenerating(false);
    }
  }, [topic, bookmarks, generateLearningPath, onPathGenerated]);

  const handleTopicChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setTopic(e.target.value);
  }, []);

  return (
    <div className="learning-path-generator bg-white rounded-lg shadow-md p-6">
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          🧠 AI-Powered Learning Path Generator
        </h3>
        <p className="text-gray-600 text-sm">
          Generate personalized learning paths from your bookmarks using AI
        </p>
      </div>

      <div className="mb-6">
        <label htmlFor="topic" className="block text-sm font-medium text-gray-700 mb-2">
          What would you like to learn?
        </label>
        <input
          id="topic"
          type="text"
          value={topic}
          onChange={handleTopicChange}
          placeholder="e.g., React development, machine learning, design principles..."
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          disabled={isGenerating || isProcessing}
        />
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Available Bookmarks: {bookmarks.length}
        </label>
        <div className="text-xs text-gray-500">
          {bookmarks.length > 0 ? (
            <div className="max-h-32 overflow-y-auto">
              {bookmarks.slice(0, 10).map(bookmark => (
                <div key={bookmark.id} className="py-1">
                  • {bookmark.title}
                </div>
              ))}
              {bookmarks.length > 10 && (
                <div className="py-1 text-blue-600">
                  +{bookmarks.length - 10} more bookmarks...
                </div>
              )}
            </div>
          ) : (
            <div className="text-gray-400">No bookmarks available</div>
          )}
        </div>
      </div>

      <button
        onClick={handleGeneratePath}
        disabled={!topic.trim() || bookmarks.length === 0 || isGenerating || isProcessing}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
      >
        {isGenerating ? 'Generating Learning Path...' : 'Generate Learning Path'}
      </button>

      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      {generatedPath && (
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
          <h4 className="font-semibold text-blue-900 mb-3">
            🎯 Your Learning Path: {generatedPath.title}
          </h4>
          <p className="text-blue-800 text-sm mb-4">{generatedPath.description}</p>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-blue-700">Difficulty:</span>
              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                {generatedPath.difficulty}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-blue-700">Estimated Time:</span>
              <span className="text-blue-800">{generatedPath.estimatedTime} minutes</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-blue-700">Steps:</span>
              <span className="text-blue-800">{generatedPath.steps.length}</span>
            </div>
          </div>

          <div className="mt-4">
            <h5 className="font-medium text-blue-900 mb-2">Learning Steps:</h5>
            <div className="space-y-2">
              {generatedPath.steps.map((step, index) => (
                <div key={step.id} className="flex items-start space-x-3 p-2 bg-white rounded border">
                  <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-medium">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <h6 className="font-medium text-blue-900 text-sm">{step.title}</h6>
                    <p className="text-blue-700 text-xs">{step.description}</p>
                    <div className="mt-1 text-xs text-blue-600">
                      {step.estimatedTime} min • {step.bookmarks.length} bookmarks
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {generatedPath.prerequisites.length > 0 && (
            <div className="mt-4">
              <h5 className="font-medium text-blue-900 mb-2">Prerequisites:</h5>
              <div className="flex flex-wrap gap-2">
                {generatedPath.prerequisites.map((prereq, index) => (
                  <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                    {prereq}
                  </span>
                ))}
              </div>
            </div>
          )}

          {generatedPath.outcomes.length > 0 && (
            <div className="mt-4">
              <h5 className="font-medium text-blue-900 mb-2">What You'll Learn:</h5>
              <ul className="list-disc list-inside space-y-1 text-sm text-blue-800">
                {generatedPath.outcomes.map((outcome, index) => (
                  <li key={index}>{outcome}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LearningPathGenerator;
