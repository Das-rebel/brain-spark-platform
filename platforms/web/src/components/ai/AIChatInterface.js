import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/* Brain Spark Knowledge Management Platform - AI Chat Interface */
/* Implementation based on Figma design specifications */
import { useState, useRef, useEffect } from 'react';
import { CardContent } from '../ui/Card/Card';
import GlassmorphismCard from '../ui/GlassmorphismCard';
import { Button } from '../ui/Button/Button';
import { Input } from '../ui/Input/Input';
export const AIChatInterface = ({ onSendMessage, onActionClick, onSourceClick, className = '' }) => {
    const [messages, setMessages] = useState([
        {
            id: '1',
            content: "Hello! I'm your Brain Spark AI assistant. I can help you with:\n\n• Finding and organizing bookmarks\n• Creating learning paths\n• Answering questions about your content\n• Generating actionable tasks\n• Providing insights and recommendations\n\nWhat would you like to work on today?",
            sender: 'ai',
            timestamp: new Date(),
            type: 'text',
            metadata: {
                actions: [
                    {
                        type: 'create-bookmark',
                        title: 'Save a new bookmark',
                        description: 'Quickly save content from any platform'
                    },
                    {
                        type: 'create-learning-path',
                        title: 'Create a learning path',
                        description: 'Build a structured learning journey'
                    },
                    {
                        type: 'search',
                        title: 'Search my content',
                        description: 'Find specific bookmarks or topics'
                    }
                ]
            }
        }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };
    useEffect(() => {
        scrollToBottom();
    }, [messages]);
    const handleSendMessage = async () => {
        if (!inputValue.trim())
            return;
        const userMessage = {
            id: Date.now().toString(),
            content: inputValue,
            sender: 'user',
            timestamp: new Date(),
            type: 'text'
        };
        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        setIsTyping(true);
        // Simulate AI response
        setTimeout(() => {
            const aiResponse = {
                id: (Date.now() + 1).toString(),
                content: generateAIResponse(inputValue),
                sender: 'ai',
                timestamp: new Date(),
                type: 'text',
                metadata: {
                    confidence: 92,
                    sources: [
                        {
                            type: 'bookmark',
                            id: 'bookmark-1',
                            title: 'React Hooks Deep Dive',
                            url: 'https://example.com/react-hooks'
                        }
                    ],
                    actions: [
                        {
                            type: 'create-learning-path',
                            title: 'Create React Hooks Path',
                            description: 'Build a learning path for React Hooks'
                        }
                    ]
                }
            };
            setMessages(prev => [...prev, aiResponse]);
            setIsTyping(false);
        }, 1500);
        onSendMessage?.(inputValue);
    };
    const generateAIResponse = (userInput) => {
        const input = userInput.toLowerCase();
        if (input.includes('bookmark') || input.includes('save')) {
            return "I can help you save bookmarks! You can either:\n\n1. Use the quick capture button (Ctrl+B)\n2. Share a URL with me\n3. Tell me what content you want to save\n\nWhat would you like to bookmark?";
        }
        if (input.includes('learning') || input.includes('path')) {
            return "Great! I can help you create learning paths. Based on your bookmarks, I can suggest structured learning journeys. Would you like me to:\n\n• Create a path from your existing bookmarks\n• Suggest a new learning path for a topic\n• Organize your current learning materials";
        }
        if (input.includes('search') || input.includes('find')) {
            return "I can search through your bookmarks, collections, and learning paths. What are you looking for? I can search by:\n\n• Topic or keyword\n• Platform (Twitter, GitHub, etc.)\n• Content type (article, video, course)\n• Tags or categories";
        }
        return "I understand you're asking about that. Let me help you with that! I can assist with bookmarking, learning paths, content organization, and more. What specific aspect would you like to focus on?";
    };
    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };
    const handleActionClick = (action) => {
        onActionClick?.(action);
    };
    const handleSourceClick = (source) => {
        onSourceClick?.(source);
    };
    const formatTime = (date) => {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };
    return (_jsxs("div", { className: `flex flex-col h-full ${className}`, children: [_jsxs("div", { className: "flex items-center justify-between p-4 border-b border-border", children: [_jsxs("div", { className: "flex items-center space-x-3", children: [_jsx("div", { className: "w-10 h-10 bg-gradient-to-br from-primary to-actionable rounded-full flex items-center justify-center", children: _jsx("svg", { className: "w-6 h-6 text-white", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" }) }) }), _jsxs("div", { children: [_jsx("h3", { className: "font-semibold", children: "Brain Spark AI" }), _jsx("p", { className: "text-sm text-muted-foreground", children: "Your knowledge assistant" })] })] }), _jsx("div", { className: "flex items-center space-x-2", children: _jsx(Button, { variant: "ghost", size: "sm", className: "glassmorphism-light", children: _jsx("svg", { className: "w-4 h-4", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" }) }) }) })] }), _jsxs("div", { className: "flex-1 overflow-y-auto p-4 space-y-4", children: [messages.map((message) => (_jsx("div", { className: `flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`, children: _jsx("div", { className: `max-w-[80%] ${message.sender === 'user' ? 'order-2' : 'order-1'}`, children: _jsx(GlassmorphismCard, { className: `${message.sender === 'user'
                                    ? 'bg-primary/10 border-primary/20'
                                    : 'bg-muted/50 border-border'}`, children: _jsxs(CardContent, { className: "p-4", children: [_jsx("div", { className: "whitespace-pre-wrap text-sm", children: message.content }), _jsxs("div", { className: "flex items-center justify-between mt-3 text-xs text-muted-foreground", children: [_jsx("span", { children: formatTime(message.timestamp) }), message.metadata?.confidence && (_jsxs("span", { className: "flex items-center space-x-1", children: [_jsx("div", { className: "w-12 h-1 bg-muted rounded-full overflow-hidden", children: _jsx("div", { className: "h-full bg-gradient-to-r from-actionable to-primary", style: { width: `${message.metadata.confidence}%` } }) }), _jsxs("span", { children: [message.metadata.confidence, "%"] })] }))] }), message.metadata?.sources && message.metadata.sources.length > 0 && (_jsxs("div", { className: "mt-3 space-y-2", children: [_jsx("p", { className: "text-xs font-medium text-muted-foreground", children: "Sources:" }), _jsx("div", { className: "space-y-1", children: message.metadata.sources.map((source) => (_jsx("button", { onClick: () => handleSourceClick(source), className: "block w-full text-left p-2 rounded-md bg-muted/50 hover:bg-muted transition-colors text-xs", children: _jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("span", { className: "text-primary", children: source.type === 'bookmark' ? '🔖' :
                                                                        source.type === 'learning-path' ? '📚' : '📁' }), _jsx("span", { className: "truncate", children: source.title })] }) }, source.id))) })] })), message.metadata?.actions && message.metadata.actions.length > 0 && (_jsxs("div", { className: "mt-3 space-y-2", children: [_jsx("p", { className: "text-xs font-medium text-muted-foreground", children: "Quick Actions:" }), _jsx("div", { className: "flex flex-wrap gap-2", children: message.metadata.actions.map((action, index) => (_jsx(Button, { variant: "outline", size: "sm", onClick: () => handleActionClick(action), className: "text-xs glassmorphism-light hover:glassmorphism", children: action.title }, index))) })] }))] }) }) }) }, message.id))), isTyping && (_jsx("div", { className: "flex justify-start", children: _jsx(GlassmorphismCard, { className: "bg-muted/50 border-border", children: _jsx(CardContent, { className: "p-4", children: _jsxs("div", { className: "flex items-center space-x-2", children: [_jsxs("div", { className: "flex space-x-1", children: [_jsx("div", { className: "w-2 h-2 bg-primary rounded-full animate-bounce" }), _jsx("div", { className: "w-2 h-2 bg-primary rounded-full animate-bounce", style: { animationDelay: '0.1s' } }), _jsx("div", { className: "w-2 h-2 bg-primary rounded-full animate-bounce", style: { animationDelay: '0.2s' } })] }), _jsx("span", { className: "text-sm text-muted-foreground", children: "AI is thinking..." })] }) }) }) })), _jsx("div", { ref: messagesEndRef })] }), _jsxs("div", { className: "p-4 border-t border-border", children: [_jsxs("div", { className: "flex items-end space-x-3", children: [_jsx("div", { className: "flex-1", children: _jsx(Input, { ref: inputRef, value: inputValue, onChange: (e) => setInputValue(e.target.value), onKeyPress: handleKeyPress, placeholder: "Ask me anything about your knowledge...", className: "glassmorphism-light", disabled: isTyping }) }), _jsxs(Button, { onClick: handleSendMessage, disabled: !inputValue.trim() || isTyping, className: "relative overflow-hidden group", children: [_jsx("svg", { className: "w-4 h-4", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 19l9 2-9-18-9 18 9-2zm0 0v-8" }) }), _jsx("div", { className: "absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-500" })] })] }), _jsx("div", { className: "flex flex-wrap gap-2 mt-3", children: ['Help me organize bookmarks', 'Create a learning path', 'Search my content', 'Generate actionables'].map((suggestion) => (_jsx(Button, { variant: "ghost", size: "sm", onClick: () => setInputValue(suggestion), className: "text-xs glassmorphism-light hover:glassmorphism", children: suggestion }, suggestion))) })] })] }));
};
export default AIChatInterface;
