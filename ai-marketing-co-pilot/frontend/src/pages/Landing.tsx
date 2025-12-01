import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Sparkles, MessageSquare, LayoutDashboard, TrendingUp, Target, Lightbulb } from 'lucide-react';

export default function Landing() {
  const { identity } = useInternetIdentity();
  const navigate = useNavigate();
  const isAuthenticated = !!identity;

  return (
    <div className="container py-12 md:py-20">
      {/* Hero Section */}
      <section className="text-center mb-20">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
          <Sparkles className="w-4 h-4" />
          AI-Powered Marketing Ideation
        </div>
        <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
          Transform Your Marketing Ideas
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Your AI co-pilot for generating creative marketing campaigns, ad copy, and social content strategies tailored to your business.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {isAuthenticated ? (
            <>
              <Button size="lg" onClick={() => navigate({ to: '/ideation' })}>
                <Sparkles className="w-5 h-5 mr-2" />
                Start Ideation
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate({ to: '/dashboard' })}>
                <LayoutDashboard className="w-5 h-5 mr-2" />
                View Dashboard
              </Button>
            </>
          ) : (
            <Button size="lg" onClick={() => navigate({ to: '/ideation' })}>
              Get Started Free
            </Button>
          )}
        </div>
      </section>

      {/* Features Grid */}
      <section className="mb-20">
        <h2 className="text-3xl font-bold text-center mb-12">Everything You Need to Ideate</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="border-2 hover:border-primary/50 transition-colors">
            <CardContent className="pt-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <MessageSquare className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">AI Ideation Chat</h3>
              <p className="text-muted-foreground">
                Interactive conversations that guide you through campaign goals, target audiences, and creative strategies.
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-primary/50 transition-colors">
            <CardContent className="pt-6">
              <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                <LayoutDashboard className="w-6 h-6 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Session Management</h3>
              <p className="text-muted-foreground">
                Organize and track all your ideation sessions with tags, timestamps, and easy access to past conversations.
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-primary/50 transition-colors">
            <CardContent className="pt-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Lightbulb className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Creative Output</h3>
              <p className="text-muted-foreground">
                Get ad copy ideas, campaign hooks, social content themes, and actionable marketing strategies.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Use Cases */}
      <section className="mb-20">
        <h2 className="text-3xl font-bold text-center mb-12">Perfect for SMBs</h2>
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div className="flex gap-4">
            <div className="shrink-0">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Target className="w-5 h-5 text-primary" />
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Campaign Planning</h3>
              <p className="text-muted-foreground">
                Define your campaign goals and get AI-generated strategies tailored to your target audience and industry.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="shrink-0">
              <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-accent" />
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Content Ideation</h3>
              <p className="text-muted-foreground">
                Generate fresh ideas for social media posts, ad copy, and marketing hooks that resonate with your audience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="text-center py-12 px-6 rounded-2xl bg-gradient-to-br from-primary/10 via-accent/10 to-primary/10">
        <h2 className="text-3xl font-bold mb-4">Ready to Elevate Your Marketing?</h2>
        <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
          Join businesses using AI to generate creative marketing ideas and strategies.
        </p>
        {!isAuthenticated && (
          <Button size="lg" onClick={() => navigate({ to: '/ideation' })}>
            <Sparkles className="w-5 h-5 mr-2" />
            Start Your First Session
          </Button>
        )}
      </section>
    </div>
  );
}
