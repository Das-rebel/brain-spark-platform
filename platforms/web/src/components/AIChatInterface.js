import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useRef, useEffect } from 'react';
import { BrainSparkCard } from './BrainSparkCard';
export const AIChatInterface = ({ onSendMessage, className = '' }) => {
    const [messages, setMessages] = useState([
        {
            id: '1',
            type: 'ai',
            content: "Hello! I'm your personal Brain Spark knowledge assistant. I can help you explore your saved content, find connections between ideas, and suggest new learning paths. What would you like to know?",
            timestamp: new Date(Date.now() - 300000)
        },
        {
            id: '2',
            type: 'user',
            content: "Show me all my AI research from the past month and group them by topic",
            timestamp: new Date(Date.now() - 240000)
        },
        {
            id: '3',
            type: 'ai',
            content: "I found 47 AI research items from the past month! Here's how they group by topic:\n\n🧠 **Neural Networks (18 items)**\n📊 **Machine Learning (12 items)**\n🔍 **Computer Vision (8 items)**\n💬 **Natural Language Processing (9 items)**\n\nWould you like me to show detailed results for any specific category?",
            timestamp: new Date(Date.now() - 180000),
            metadata: {
                bookmarksReferenced: ['bookmark1', 'bookmark2'],
                confidence: 0.95,
                provider: 'treequest-cerebras'
            }
        }
    ]);
    const [newMessage, setNewMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);
    const suggestedQueries = [
        "Find my bookmarks about React development",
        "What are the trending topics in my feed?",
        "Show me connections between my AI and design collections",
        "Summarize my reading from this week"
    ];
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };
    useEffect(() => {
        scrollToBottom();
    }, [messages]);
    const handleSendMessage = async () => {
        if (!newMessage.trim() || isLoading)
            return;
        const userMessage = {
            id: Date.now().toString(),
            type: 'user',
            content: newMessage,
            timestamp: new Date()
        };
        setMessages(prev => [...prev, userMessage]);
        setNewMessage('');
        setIsTyping(true);
        setIsLoading(true);
        try {
            // If onSendMessage handler is provided, use it (for TreeQuest integration)
            let aiResponse = '';
            if (onSendMessage) {
                aiResponse = await onSendMessage(newMessage);
            }
            else {
                // Simulate AI response
                await new Promise(resolve => setTimeout(resolve, 1500));
                aiResponse = "I'm analyzing your request. Let me search through your knowledge base and provide you with the most relevant information...";
            }
            const aiMessage = {
                id: (Date.now() + 1).toString(),
                type: 'ai',
                content: aiResponse,
                timestamp: new Date(),
                metadata: {
                    confidence: 0.88,
                    provider: 'treequest-openai',
                    cost: 0.0001
                }
            };
            setMessages(prev => [...prev, aiMessage]);
        }
        catch (error) {
            console.error('Error sending message:', error);
            const errorMessage = {
                id: (Date.now() + 2).toString(),
                type: 'ai',
                content: "I apologize, but I encountered an error processing your request. Please try again.",
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMessage]);
        }
        finally {
            setIsTyping(false);
            setIsLoading(false);
        }
    };
    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };
    const formatTime = (date) => {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };
    const formatContent = (content) => {
        // Simple markdown-like formatting
        return content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br />');
    };
    return (_jsxs("div", { className: `min-h-screen bg-gradient-to-br from-amber-50 to-pink-50 ${className}`, children: [_jsx("div", { className: "bg-white border-b shadow-sm sticky top-0 z-10", children: _jsx("div", { className: "max-w-4xl mx-auto px-6 py-4", children: _jsxs("div", { className: "flex items-center gap-4", children: [_jsx("div", { className: "w-10 h-10 bg-gradient-to-br from-purple-600 to-indigo-700 rounded-xl flex items-center justify-center text-white text-lg", children: "\uD83E\uDD16" }), _jsxs("div", { children: [_jsx("h2", { className: "text-xl font-semibold text-gray-800", children: "AI Knowledge Assistant" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("div", { className: "w-2 h-2 bg-green-500 rounded-full" }), _jsx("span", { className: "text-sm text-gray-600", children: "Active \u2022 Ready to help" })] })] })] }) }) }), _jsx("div", { className: "max-w-4xl mx-auto px-6 py-6", children: _jsxs(BrainSparkCard, { title: "\uD83D\uDCAC Chat with your Knowledge", description: "89% AI Trained \u2022 Powered by TreeQuest", gradient: "primary", className: "h-[600px] flex flex-col", children: [_jsxs("div", { className: "flex-1 overflow-y-auto p-6 space-y-4", children: [messages.map((message) => (_jsxs("div", { className: `flex gap-3 ${message.type === 'user' ? 'flex-row-reverse' : ''}`, children: [_jsx("div", { className: `w-8 h-8 rounded-full flex items-center justify-center text-white text-sm flex-shrink-0 ${message.type === 'ai'
                                                ? 'bg-gradient-to-br from-purple-600 to-indigo-700'
                                                : 'bg-gray-600'}`, children: message.type === 'ai' ? '🤖' : '👤' }), _jsxs("div", { className: `max-w-[70%] ${message.type === 'user' ? 'text-right' : ''}`, children: [_jsx("div", { className: `p-4 rounded-2xl text-sm ${message.type === 'ai'
                                                        ? 'bg-white/70 backdrop-blur-sm text-gray-800'
                                                        : 'bg-white text-gray-800'}`, children: _jsx("div", { dangerouslySetInnerHTML: {
                                                            __html: formatContent(message.content)
                                                        } }) }), _jsxs("div", { className: "flex items-center gap-2 mt-1 px-1", children: [_jsx("span", { className: "text-xs text-white/80", children: formatTime(message.timestamp) }), message.metadata?.provider && (_jsxs("span", { className: "text-xs text-white/60", children: ["via ", message.metadata.provider] })), message.metadata?.confidence && (_jsxs("span", { className: "text-xs text-white/60", children: [Math.round(message.metadata.confidence * 100), "% confidence"] }))] })] })] }, message.id))), isTyping && (_jsxs("div", { className: "flex gap-3", children: [_jsx("div", { className: "w-8 h-8 bg-gradient-to-br from-purple-600 to-indigo-700 rounded-full flex items-center justify-center text-white text-sm", children: "\uD83E\uDD16" }), _jsx("div", { className: "bg-white/70 backdrop-blur-sm p-4 rounded-2xl", children: _jsxs("div", { className: "flex gap-1", children: [_jsx("div", { className: "w-2 h-2 bg-gray-400 rounded-full animate-bounce" }), _jsx("div", { className: "w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100" }), _jsx("div", { className: "w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200" })] }) })] })), _jsx("div", { ref: messagesEndRef })] }), messages.length <= 5 && (_jsxs("div", { className: "px-6 py-4 border-t border-white/20", children: [_jsx("p", { className: "text-sm text-white/90 mb-3", children: "Try asking:" }), _jsx("div", { className: "flex flex-wrap gap-2", children: suggestedQueries.map((query, idx) => (_jsx("button", { onClick: () => setNewMessage(query), className: "px-3 py-1 bg-white/20 hover:bg-white/30 rounded-full text-xs text-white transition-colors", children: query }, idx))) })] })), _jsxs("div", { className: "p-6 border-t border-white/20", children: [_jsxs("div", { className: "flex gap-3", children: [_jsx("textarea", { ref: inputRef, value: newMessage, onChange: (e) => setNewMessage(e.target.value), onKeyDown: handleKeyPress, placeholder: "Ask about your knowledge...", className: "flex-1 resize-none bg-white/20 backdrop-blur-sm rounded-xl px-4 py-3 text-white placeholder-white/70 border-0 focus:outline-none focus:ring-2 focus:ring-white/30", rows: 1, disabled: isLoading }), _jsx("button", { onClick: handleSendMessage, disabled: !newMessage.trim() || isLoading, className: `w-12 h-12 rounded-xl flex items-center justify-center text-white transition-all ${!newMessage.trim() || isLoading
                                                ? 'bg-white/10 cursor-not-allowed opacity-50'
                                                : 'bg-white/20 hover:bg-white/30 hover:scale-105'}`, children: isLoading ? (_jsx("div", { className: "w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" })) : (_jsx("span", { className: "text-lg", children: "\u2192" })) })] }), _jsx("div", { className: "mt-3 text-xs text-white/60 text-center", children: "Powered by TreeQuest Multi-AI Orchestration \u2022 Cost-optimized routing" })] })] }) })] }));
};
export default AIChatInterface;
