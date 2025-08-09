import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

interface Message {
  id: string;
  type: 'ai' | 'user';
  content: string;
  timestamp: Date;
}

export function AIChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: "Hello! I'm your personal knowledge assistant. I can help you explore your saved content, find connections between ideas, and suggest new learning paths. What would you like to know?",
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
      timestamp: new Date(Date.now() - 180000)
    },
    {
      id: '4',
      type: 'user',
      content: "Yes, show me the Neural Networks category with the most important papers",
      timestamp: new Date(Date.now() - 120000)
    },
    {
      id: '5',
      type: 'ai',
      content: "Here are the top Neural Network papers from your collection:\n\n🏆 **\"Attention Is All You Need\"** - Transformer architecture\n🏅 **\"BERT: Pre-training Deep Bidirectional Transformers\"**\n🥉 **\"GPT-3: Language Models are Few-Shot Learners\"**\n\nI notice these all relate to language models. Would you like me to find connections to your computer vision research?",
      timestamp: new Date(Date.now() - 60000)
    }
  ]);

  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: newMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setNewMessage('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: "I'm analyzing your request. Let me search through your knowledge base and provide you with the most relevant information...",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const suggestedQueries = [
    "Find my bookmarks about React development",
    "What are the trending topics in my feed?",
    "Show me connections between my AI and design collections",
    "Summarize my reading from this week"
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-white border-b p-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white">🤖</div>
            <div>
              <h2 className="text-xl">AI Knowledge Assistant</h2>
              <div className="flex items-center gap-2">
                <Badge className="bg-green-500">Active</Badge>
                <span className="text-sm text-muted-foreground">Ready to help</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 max-w-4xl mx-auto">
        <Card className="h-[600px] flex flex-col">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2">
              💬 Chat with your Knowledge
              <Badge variant="outline" className="text-xs">
                89% AI Trained
              </Badge>
            </CardTitle>
          </CardHeader>
          
          <CardContent className="flex-1 flex flex-col p-0">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${message.type === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm ${
                    message.type === 'ai' ? 'bg-primary' : 'bg-gray-800'
                  }`}>
                    {message.type === 'ai' ? '🤖' : '👤'}
                  </div>
                  
                  <div className={`max-w-[70%] ${message.type === 'user' ? 'text-right' : ''}`}>
                    <div className={`p-3 rounded-2xl text-sm whitespace-pre-wrap ${
                      message.type === 'ai' 
                        ? 'bg-muted text-foreground' 
                        : 'bg-primary text-primary-foreground'
                    }`}>
                      {message.content}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1 px-1">
                      {formatTime(message.timestamp)}
                    </div>
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-sm">
                    🤖
                  </div>
                  <div className="bg-muted p-3 rounded-2xl">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Suggested Queries */}
            {messages.length <= 5 && (
              <div className="p-4 border-t bg-muted/50">
                <p className="text-sm text-muted-foreground mb-2">Try asking:</p>
                <div className="flex flex-wrap gap-2">
                  {suggestedQueries.map((query, idx) => (
                    <Button
                      key={idx}
                      variant="outline"
                      size="sm"
                      onClick={() => setNewMessage(query)}
                      className="text-xs h-7 rounded-full"
                    >
                      {query}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <div className="p-4 border-t">
              <div className="flex gap-2">
                <Input
                  type="text"
                  placeholder="Ask about your knowledge..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="flex-1"
                />
                <Button 
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || isTyping}
                  className="w-10 h-10 rounded-full p-0"
                >
                  →
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}