import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/* Brain Spark Knowledge Management Platform - AI Content Summarizer */
import { useState } from 'react';
import { cn } from '../../lib/utils';
const mockAIResponses = [
    {
        summary: "This article explores advanced React patterns including Higher-Order Components, Render Props, and Custom Hooks. It provides practical examples and best practices for building scalable React applications.",
        keyPoints: [
            "HOCs provide a way to share component logic",
            "Render Props enable flexible component composition",
            "Custom Hooks extract stateful logic for reuse",
            "Performance optimization techniques are crucial"
        ],
        sentiment: 'positive',
        complexity: 'intermediate',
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
        sentiment: 'positive',
        complexity: 'advanced',
        topics: ['TypeScript', 'Programming', 'Type Safety', 'Software Engineering'],
        confidence: 0.88
    }
];
export const ContentSummarizer = ({ content, url, platform, onSummaryGenerated, className }) => {
    const [isGenerating, setIsGenerating] = useState(false);
    const [summary, setSummary] = useState(null);
    const [error, setError] = useState(null);
    const [progress, setProgress] = useState(0);
    const generateSummary = async () => {
        if (!content.trim())
            return;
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
            const summaryData = {
                id: Date.now().toString(),
                originalContent: content,
                ...mockResponse,
                readingTime: Math.ceil(content.length / 200), // Rough estimate: 200 chars per minute
                generatedAt: new Date().toISOString()
            };
            setSummary(summaryData);
            onSummaryGenerated?.(summaryData);
        }
        catch (err) {
            setError('Failed to generate summary. Please try again.');
            console.error('Summary generation error:', err);
        }
        finally {
            setIsGenerating(false);
            setProgress(0);
        }
    };
    const getSentimentColor = (sentiment) => {
        switch (sentiment) {
            case 'positive': return 'text-green-600 bg-green-100';
            case 'negative': return 'text-red-600 bg-red-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };
    const getComplexityColor = (complexity) => {
        switch (complexity) {
            case 'beginner': return 'text-green-600 bg-green-100';
            case 'intermediate': return 'text-yellow-600 bg-yellow-100';
            case 'advanced': return 'text-red-600 bg-red-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };
    return (_jsxs("div", { className: cn("glassmorphism p-6 rounded-xl", className), children: [_jsxs("div", { className: "flex items-center justify-between mb-6", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-xl font-semibold text-primary mb-2", children: "\uD83E\uDD16 AI Content Summarizer" }), _jsx("p", { className: "text-gray-600", children: "Generate intelligent summaries and insights" })] }), !summary && (_jsx("button", { onClick: generateSummary, disabled: isGenerating || !content.trim(), className: cn("px-4 py-2 rounded-lg font-medium transition-all", isGenerating || !content.trim()
                            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                            : "bg-actionable text-white hover:bg-actionable-hover"), children: isGenerating ? 'Generating...' : 'Generate Summary' }))] }), content && (_jsxs("div", { className: "mb-6", children: [_jsx("h4", { className: "text-sm font-medium text-gray-700 mb-2", children: "Content Preview" }), _jsxs("div", { className: "bg-gray-50 p-4 rounded-lg max-h-32 overflow-y-auto text-sm text-gray-600", children: [content.slice(0, 500), content.length > 500 && _jsxs("span", { className: "text-gray-400", children: ["... (", content.length - 500, " more characters)"] })] })] })), isGenerating && (_jsxs("div", { className: "mb-6", children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsx("span", { className: "text-sm font-medium text-gray-700", children: "Processing Content" }), _jsxs("span", { className: "text-sm text-gray-500", children: [Math.round(progress), "%"] })] }), _jsx("div", { className: "w-full bg-gray-200 rounded-full h-2", children: _jsx("div", { className: "bg-gradient-to-r from-actionable to-actionable-secondary h-2 rounded-full transition-all duration-300", style: { width: `${progress}%` } }) }), _jsx("div", { className: "mt-2 text-xs text-gray-500 text-center", children: "AI is analyzing your content..." })] })), error && (_jsx("div", { className: "mb-6 p-4 bg-red-50 border border-red-200 rounded-lg", children: _jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("span", { className: "text-red-500", children: "\u26A0\uFE0F" }), _jsx("span", { className: "text-red-700 text-sm", children: error })] }) })), summary && (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { children: [_jsx("h4", { className: "text-lg font-semibold text-gray-800 mb-3", children: "\uD83D\uDCDD AI Summary" }), _jsx("div", { className: "bg-white p-4 rounded-lg border border-gray-200", children: _jsx("p", { className: "text-gray-700 leading-relaxed", children: summary.summary }) })] }), _jsxs("div", { children: [_jsx("h4", { className: "text-lg font-semibold text-gray-800 mb-3", children: "\uD83C\uDFAF Key Points" }), _jsx("div", { className: "space-y-2", children: summary.keyPoints.map((point, index) => (_jsxs("div", { className: "flex items-start space-x-3 bg-white p-3 rounded-lg border border-gray-200", children: [_jsx("div", { className: "w-6 h-6 bg-actionable text-white rounded-full flex items-center justify-center text-sm font-medium", children: index + 1 }), _jsx("span", { className: "text-gray-700", children: point })] }, index))) })] }), _jsxs("div", { className: "grid grid-cols-2 lg:grid-cols-4 gap-4", children: [_jsxs("div", { className: "bg-white p-4 rounded-lg border border-gray-200 text-center", children: [_jsx("div", { className: "text-2xl mb-2", children: summary.sentiment === 'positive' ? '😊' : summary.sentiment === 'negative' ? '😞' : '😐' }), _jsx("div", { className: cn("text-xs font-medium px-2 py-1 rounded", getSentimentColor(summary.sentiment)), children: summary.sentiment }), _jsx("div", { className: "text-xs text-gray-500 mt-1", children: "Sentiment" })] }), _jsxs("div", { className: "bg-white p-4 rounded-lg border border-gray-200 text-center", children: [_jsx("div", { className: "text-2xl mb-2", children: summary.complexity === 'beginner' ? '🌱' : summary.complexity === 'intermediate' ? '🌿' : '🌳' }), _jsx("div", { className: cn("text-xs font-medium px-2 py-1 rounded capitalize", getComplexityColor(summary.complexity)), children: summary.complexity }), _jsx("div", { className: "text-xs text-gray-500 mt-1", children: "Complexity" })] }), _jsxs("div", { className: "bg-white p-4 rounded-lg border border-gray-200 text-center", children: [_jsx("div", { className: "text-2xl mb-2", children: "\u23F1\uFE0F" }), _jsxs("div", { className: "font-semibold text-gray-800", children: [summary.readingTime, " min"] }), _jsx("div", { className: "text-xs text-gray-500 mt-1", children: "Reading Time" })] }), _jsxs("div", { className: "bg-white p-4 rounded-lg border border-gray-200 text-center", children: [_jsx("div", { className: "text-2xl mb-2", children: "\uD83C\uDFAF" }), _jsxs("div", { className: "font-semibold text-gray-800", children: [Math.round(summary.confidence * 100), "%"] }), _jsx("div", { className: "text-xs text-gray-500 mt-1", children: "Confidence" })] })] }), _jsxs("div", { children: [_jsx("h4", { className: "text-lg font-semibold text-gray-800 mb-3", children: "\uD83C\uDFF7\uFE0F Identified Topics" }), _jsx("div", { className: "flex flex-wrap gap-2", children: summary.topics.map((topic, index) => (_jsx("span", { className: "px-3 py-1 bg-gradient-to-r from-primary to-actionable text-white text-sm rounded-full", children: topic }, index))) })] }), _jsxs("div", { className: "flex justify-center space-x-4 pt-4 border-t border-gray-200", children: [_jsx("button", { onClick: () => setSummary(null), className: "px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors", children: "Generate New Summary" }), _jsx("button", { className: "px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors", children: "Save Summary" }), _jsx("button", { className: "px-4 py-2 bg-actionable text-white rounded-lg hover:bg-actionable-hover transition-colors", children: "Export Summary" })] })] })), platform && url && (_jsx("div", { className: "mt-6 p-3 bg-blue-50 border border-blue-200 rounded-lg", children: _jsxs("div", { className: "flex items-center space-x-2 text-sm text-blue-700", children: [_jsx("span", { children: "\uD83D\uDD17" }), _jsxs("span", { children: ["Integrated with ", platform, ": ", _jsx("a", { href: url, className: "underline", target: "_blank", rel: "noopener noreferrer", children: "View Original" })] })] }) }))] }));
};
export default ContentSummarizer;
