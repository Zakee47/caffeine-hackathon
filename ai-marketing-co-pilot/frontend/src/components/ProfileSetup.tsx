import { useState } from 'react';
import { useSaveCallerUserProfile, useFetchCompanyResearch } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Sparkles, Loader2 } from 'lucide-react';
import type { CompanyResearch } from '../backend';

export default function ProfileSetup() {
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [businessUrl, setBusinessUrl] = useState('');
  const [isResearching, setIsResearching] = useState(false);
  
  const saveProfile = useSaveCallerUserProfile();
  const fetchResearch = useFetchCompanyResearch();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast.error('Please enter your name');
      return;
    }
    
    if (!companyName.trim()) {
      toast.error('Please enter your company name');
      return;
    }
    
    if (!businessUrl.trim()) {
      toast.error('Please enter your business URL');
      return;
    }

    try {
      setIsResearching(true);
      toast.info('Researching your company... This may take a moment.');
      
      // Fetch company research from Perplexity Sonar API via backend
      const researchResponse = await fetchResearch.mutateAsync({
        companyName: companyName.trim(),
        businessUrl: businessUrl.trim(),
      });
      
      // Parse the research response
      let research: CompanyResearch | undefined;
      try {
        const parsed = JSON.parse(researchResponse);
        research = {
          marketOverview: parsed.marketOverview || '',
          customerBase: parsed.customerBase || '',
          psychographics: parsed.psychographics || '',
          brandVoice: parsed.brandVoice || '',
          usp: parsed.usp || '',
          cta: parsed.cta || '',
        };
      } catch (parseError) {
        console.error('Failed to parse research response:', parseError);
        // Continue with empty research if parsing fails
        research = undefined;
      }
      
      // Save profile with research data
      await saveProfile.mutateAsync({
        name: name.trim(),
        companyName: companyName.trim(),
        businessUrl: businessUrl.trim(),
        research,
      });
      
      toast.success('Profile created successfully with company insights!');
    } catch (error) {
      console.error('Profile setup error:', error);
      toast.error('Failed to complete profile setup. Please try again.');
    } finally {
      setIsResearching(false);
    }
  };

  const isSubmitting = saveProfile.isPending || isResearching;

  return (
    <div className="container flex items-center justify-center min-h-[calc(100vh-8rem)] py-8">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-4">
            <Sparkles className="w-8 h-8 text-primary-foreground" />
          </div>
          <CardTitle className="text-2xl">Welcome to MarketMind!</CardTitle>
          <CardDescription>
            Let's get started by learning about you and your business
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Your Name *</Label>
              <Input
                id="name"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="companyName">Company Name *</Label>
              <Input
                id="companyName"
                placeholder="Enter your company name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="businessUrl">Business URL *</Label>
              <Input
                id="businessUrl"
                type="url"
                placeholder="https://example.com"
                value={businessUrl}
                onChange={(e) => setBusinessUrl(e.target.value)}
                disabled={isSubmitting}
                required
              />
              <p className="text-xs text-muted-foreground">
                We'll analyze your website to provide personalized marketing insights
              </p>
            </div>
            
            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting}
            >
              {isResearching ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Researching Your Company...
                </>
              ) : saveProfile.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating Profile...
                </>
              ) : (
                'Get Started'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
