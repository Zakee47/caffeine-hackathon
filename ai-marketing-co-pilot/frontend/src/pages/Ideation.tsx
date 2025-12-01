import { useState, useEffect, useRef } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetSession, useCreateSession, useAddMessage, useGetCallerUserProfile } from '../hooks/useQueries';
import { useNavigate, useParams } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Sparkles, Send, User, Bot, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { generateAIResponse } from '../lib/aiService';
import type { Message } from '../backend';

export default function Ideation() {
  const { identity } = useInternetIdentity();
  const navigate = useNavigate();
  const params = useParams({ strict: false });
  const sessionId = params.sessionId as string | undefined;
  
  const { data: session, isLoading: sessionLoading } = useGetSession(sessionId);
  const { data: userProfile } = useGetCallerUserProfile();
  const createSession = useCreateSession();
  const addMessage = useAddMessage();
  
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string | undefined>(sessionId);
  const scrollRef = useRef<HTMLDivElement>(null);

  const isAuthenticated = !!identity;

  useEffect(() => {
    if (sessionId) {
      setCurrentSessionId(sessionId);
    }
  }, [sessionId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [session?.messages]);

  if (!isAuthenticated) {
    return (
      <div className="container py-12 text-center">
        <h1 className="text-3xl font-bold mb-4">Please Login</h1>
        <p className="text-muted-foreground mb-6">You need to be logged in to use the ideation chat.</p>
      </div>
    );
  }

  const handleSendMessage = async () => {
    if (!input.trim() || isGenerating) return;

    const userMessage = input.trim();
    setInput('');
    setIsGenerating(true);

    try {
      let activeSessionId = currentSessionId;

      // Create session if it doesn't exist
      if (!activeSessionId) {
        const newSessionId = await createSession.mutateAsync({
          name: `Session ${new Date().toLocaleDateString()}`,
          tags: [],
        });
        activeSessionId = newSessionId;
        setCurrentSessionId(newSessionId);
        navigate({ to: '/ideation/$sessionId', params: { sessionId: newSessionId } });
      }

      // Add user message
      await addMessage.mutateAsync({
        sessionId: activeSessionId,
        content: userMessage,
        sender: 'user',
      });

      // Generate AI response with company research context
      const conversationHistory: Message[] = session?.messages || [];
      const aiResponse = await generateAIResponse(
        userMessage, 
        conversationHistory,
        userProfile?.research || undefined
      );

      // Add AI message
      await addMessage.mutateAsync({
        sessionId: activeSessionId,
        content: aiResponse,
        sender: 'ai',
      });
    } catch (error) {
      toast.error('Failed to send message');
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const messages = session?.messages || [];

  return (
    <div className="container max-w-5xl py-8 h-[calc(100vh-8rem)]">
      <Card className="h-full flex flex-col">
        <CardHeader className="border-b">
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            {session?.metadata.name || 'New Ideation Session'}
          </CardTitle>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col p-0">
          <ScrollArea className="flex-1 p-6" ref={scrollRef}>
            {sessionLoading ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-6">
                  <Sparkles className="w-10 h-10 text-primary-foreground" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Start Your Marketing Ideation</h2>
                <p className="text-muted-foreground max-w-md mb-6">
                  Ask me anything about marketing campaigns, ad copy, social content, or strategy. 
                  {userProfile?.research && " I'll use insights from your company research to provide personalized recommendations."}
                </p>
                <div className="grid gap-2 w-full max-w-md">
                  <Button
                    variant="outline"
                    className="justify-start"
                    onClick={() => setInput('Help me create a social media campaign')}
                  >
                    Help me create a social media campaign
                  </Button>
                  <Button
                    variant="outline"
                    className="justify-start"
                    onClick={() => setInput('Generate ad copy ideas for my product')}
                  >
                    Generate ad copy ideas for my product
                  </Button>
                  <Button
                    variant="outline"
                    className="justify-start"
                    onClick={() => setInput('What are some compelling campaign hooks?')}
                  >
                    What are some compelling campaign hooks?
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-3 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {message.sender === 'ai' && (
                      <Avatar className="w-8 h-8 bg-gradient-to-br from-primary to-accent">
                        <AvatarFallback>
                          <Bot className="w-4 h-4 text-primary-foreground" />
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <div
                      className={`rounded-lg px-4 py-3 max-w-[80%] ${
                        message.sender === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
                    </div>
                    {message.sender === 'user' && (
                      <Avatar className="w-8 h-8 bg-secondary">
                        <AvatarFallback>
                          <User className="w-4 h-4" />
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                ))}
                {isGenerating && (
                  <div className="flex gap-3 justify-start">
                    <Avatar className="w-8 h-8 bg-gradient-to-br from-primary to-accent">
                      <AvatarFallback>
                        <Bot className="w-4 h-4 text-primary-foreground" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="rounded-lg px-4 py-3 bg-muted">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '300ms' }}></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </ScrollArea>

          <div className="border-t p-4">
            <div className="flex gap-2">
              <Input
                placeholder="Ask me about marketing ideas, campaigns, or strategies..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isGenerating}
                className="flex-1"
              />
              <Button
                onClick={handleSendMessage}
                disabled={!input.trim() || isGenerating}
                size="icon"
              >
                {isGenerating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
