import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/Badge/Badge';
import { useAIFeatures } from './AIFeaturesProvider';
import { cn } from '../../lib/utils';
export const AITrainingInterface = ({ className }) => {
    const { aiStatus } = useAIFeatures();
    const [trainingSessions, setTrainingSessions] = useState([
        {
            id: '1',
            title: 'Content Classification Model',
            description: 'Train AI to classify bookmark content by topic and difficulty',
            status: 'idle',
            progress: 0,
            estimatedTime: 15,
            metrics: {
                accuracy: 0,
                loss: 0,
                epoch: 0,
                totalEpochs: 10
            }
        },
        {
            id: '2',
            title: 'Smart Recommendations Engine',
            description: 'Enhance learning path and content recommendations',
            status: 'idle',
            progress: 0,
            estimatedTime: 20,
            metrics: {
                accuracy: 0,
                loss: 0,
                epoch: 0,
                totalEpochs: 15
            }
        },
        {
            id: '3',
            title: 'Search Optimization Model',
            description: 'Improve semantic search and content discovery',
            status: 'idle',
            progress: 0,
            estimatedTime: 12,
            metrics: {
                accuracy: 0,
                loss: 0,
                epoch: 0,
                totalEpochs: 8
            }
        }
    ]);
    const [selectedSession, setSelectedSession] = useState(null);
    const [customPrompt, setCustomPrompt] = useState('');
    const [isTraining, setIsTraining] = useState(false);
    const startTraining = async (sessionId) => {
        const session = trainingSessions.find(s => s.id === sessionId);
        if (!session)
            return;
        setIsTraining(true);
        setSelectedSession(session);
        // Update session status
        setTrainingSessions(prev => prev.map(s => s.id === sessionId
            ? { ...s, status: 'training', startTime: new Date() }
            : s));
        // Simulate training progress
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                setIsTraining(false);
                setTrainingSessions(prev => prev.map(s => s.id === sessionId
                    ? {
                        ...s,
                        status: 'completed',
                        progress: 100,
                        endTime: new Date(),
                        metrics: {
                            ...s.metrics,
                            accuracy: Math.random() * 0.3 + 0.7, // 70-100%
                            loss: Math.random() * 0.1 // 0-0.1
                        }
                    }
                    : s));
            }
            else {
                setTrainingSessions(prev => prev.map(s => s.id === sessionId
                    ? {
                        ...s,
                        progress: Math.min(progress, 100),
                        metrics: {
                            ...s.metrics,
                            epoch: Math.floor((progress / 100) * s.metrics.totalEpochs),
                            accuracy: Math.min(progress / 100, 0.95),
                            loss: Math.max(0.5 - (progress / 200), 0.05)
                        }
                    }
                    : s));
            }
        }, 1000);
    };
    const getStatusColor = (status) => {
        switch (status) {
            case 'idle': return 'bg-gray-100 text-gray-800';
            case 'training': return 'bg-blue-100 text-blue-800';
            case 'completed': return 'bg-green-100 text-green-800';
            case 'failed': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };
    const getRocketAnimation = (status) => {
        if (status === 'training') {
            return 'animate-bounce';
        }
        if (status === 'completed') {
            return 'animate-pulse';
        }
        return '';
    };
    return (_jsxs("div", { className: cn("space-y-6", className), children: [_jsxs("div", { className: "relative", children: [_jsx("div", { className: "absolute inset-0 bg-gradient-to-r from-pink-400 via-pink-500 to-pink-600 rounded-2xl opacity-20 blur-xl" }), _jsx(Card, { className: "relative border-pink-200 bg-gradient-to-br from-pink-50 to-white", children: _jsxs(CardHeader, { className: "text-center", children: [_jsxs("div", { className: "flex items-center justify-center space-x-3 mb-4", children: [_jsx("div", { className: cn("text-4xl transition-all duration-300", getRocketAnimation(selectedSession?.status || 'idle')), children: "\uD83D\uDE80" }), _jsxs("div", { children: [_jsx(CardTitle, { className: "text-2xl font-bold bg-gradient-to-r from-pink-600 to-pink-400 bg-clip-text text-transparent", children: "AI Training Interface" }), _jsx("p", { className: "text-gray-600 mt-1", children: "Train and optimize your AI models for better learning recommendations" })] })] }), _jsxs("div", { className: "flex items-center justify-center space-x-2", children: [_jsx("div", { className: "w-3 h-3 bg-pink-500 rounded-full animate-pulse" }), _jsx("span", { className: "text-sm text-pink-600 font-medium", children: isTraining ? 'Training in Progress...' : 'Ready to Train' })] })] }) })] }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: trainingSessions.map((session) => (_jsxs(Card, { className: cn("transition-all duration-300 hover:shadow-lg", session.status === 'training' && "ring-2 ring-pink-300 ring-opacity-50", session.status === 'completed' && "ring-2 ring-green-300 ring-opacity-50"), children: [_jsxs(CardHeader, { children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx(CardTitle, { className: "text-lg", children: session.title }), _jsx(Badge, { className: getStatusColor(session.status), children: session.status.toUpperCase() })] }), _jsx("p", { className: "text-sm text-gray-600", children: session.description })] }), _jsxs(CardContent, { className: "space-y-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex justify-between text-sm", children: [_jsx("span", { children: "Progress" }), _jsxs("span", { children: [Math.round(session.progress), "%"] })] }), _jsx("div", { className: "w-full bg-gray-200 rounded-full h-2", children: _jsx("div", { className: cn("h-2 rounded-full transition-all duration-500", session.status === 'training' && "bg-gradient-to-r from-pink-400 to-pink-600", session.status === 'completed' && "bg-gradient-to-r from-green-400 to-green-600", session.status === 'idle' && "bg-gray-300"), style: { width: `${session.progress}%` } }) })] }), session.status === 'training' && (_jsxs("div", { className: "grid grid-cols-2 gap-4 text-sm", children: [_jsxs("div", { children: [_jsx("span", { className: "text-gray-600", children: "Epoch:" }), _jsxs("span", { className: "ml-2 font-medium", children: [session.metrics.epoch, "/", session.metrics.totalEpochs] })] }), _jsxs("div", { children: [_jsx("span", { className: "text-gray-600", children: "Accuracy:" }), _jsxs("span", { className: "ml-2 font-medium", children: [(session.metrics.accuracy * 100).toFixed(1), "%"] })] }), _jsxs("div", { children: [_jsx("span", { className: "text-gray-600", children: "Loss:" }), _jsx("span", { className: "ml-2 font-medium", children: session.metrics.loss.toFixed(3) })] }), _jsxs("div", { children: [_jsx("span", { className: "text-gray-600", children: "ETA:" }), _jsxs("span", { className: "ml-2 font-medium", children: [Math.max(0, session.estimatedTime - (session.progress / 100 * session.estimatedTime)), "min"] })] })] })), _jsxs(Button, { onClick: () => startTraining(session.id), disabled: session.status === 'training' || isTraining, className: cn("w-full transition-all duration-300", session.status === 'idle' && "bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700", session.status === 'training' && "bg-blue-500", session.status === 'completed' && "bg-green-500"), children: [session.status === 'idle' && '🚀 Start Training', session.status === 'training' && '🔄 Training...', session.status === 'completed' && '✅ Retrain Model'] })] })] }, session.id))) }), _jsxs(Card, { className: "border-dashed border-pink-300 bg-pink-50", children: [_jsxs(CardHeader, { children: [_jsx(CardTitle, { className: "text-pink-700", children: "Custom Training Session" }), _jsx("p", { className: "text-pink-600 text-sm", children: "Create a custom training session with your own prompt and parameters" })] }), _jsxs(CardContent, { className: "space-y-4", children: [_jsx(Textarea, { placeholder: "Describe what you want the AI to learn or optimize...", value: customPrompt, onChange: (e) => setCustomPrompt(e.target.value), className: "min-h-[100px] border-pink-200 focus:border-pink-400" }), _jsxs("div", { className: "flex space-x-3", children: [_jsx(Button, { disabled: !customPrompt.trim() || isTraining, className: "bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700", children: "\uD83C\uDFAF Start Custom Training" }), _jsx(Button, { variant: "outline", className: "border-pink-300 text-pink-600 hover:bg-pink-50", children: "\uD83D\uDCDA View Training History" })] })] })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-4 gap-4", children: [_jsx(Card, { className: "text-center", children: _jsxs(CardContent, { className: "pt-6", children: [_jsx("div", { className: "text-2xl font-bold text-pink-600", children: trainingSessions.filter(s => s.status === 'completed').length }), _jsx("p", { className: "text-sm text-gray-600", children: "Completed Sessions" })] }) }), _jsx(Card, { className: "text-center", children: _jsxs(CardContent, { className: "pt-6", children: [_jsx("div", { className: "text-2xl font-bold text-blue-600", children: trainingSessions.filter(s => s.status === 'training').length }), _jsx("p", { className: "text-sm text-gray-600", children: "Active Sessions" })] }) }), _jsx(Card, { className: "text-center", children: _jsxs(CardContent, { className: "pt-6", children: [_jsxs("div", { className: "text-2xl font-bold text-green-600", children: [(trainingSessions
                                            .filter(s => s.status === 'completed')
                                            .reduce((acc, s) => acc + s.metrics.accuracy, 0) /
                                            Math.max(1, trainingSessions.filter(s => s.status === 'completed').length) * 100).toFixed(1), "%"] }), _jsx("p", { className: "text-sm text-gray-600", children: "Avg Accuracy" })] }) }), _jsx(Card, { className: "text-center", children: _jsxs(CardContent, { className: "pt-6", children: [_jsxs("div", { className: "text-2xl font-bold text-purple-600", children: [trainingSessions.reduce((acc, s) => acc + s.estimatedTime, 0), "min"] }), _jsx("p", { className: "text-sm text-gray-600", children: "Total Training Time" })] }) })] })] }));
};
export default AITrainingInterface;
