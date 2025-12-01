import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useIsCallerAdmin, useGetAllApiKeys, useAddOrUpdateApiKey } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Key, Plus, Save, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const SUPPORTED_SERVICES = [
  { value: 'perplexity', label: 'Perplexity AI', description: 'Company research and insights' },
  { value: 'openai', label: 'OpenAI', description: 'Advanced AI text generation' },
  { value: 'anthropic', label: 'Anthropic Claude', description: 'AI assistant capabilities' },
  { value: 'stability', label: 'Stability AI', description: 'Image generation' },
  { value: 'elevenlabs', label: 'ElevenLabs', description: 'Voice synthesis' },
];

export default function ApiKeys() {
  const { identity } = useInternetIdentity();
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();
  const { data: apiKeys, isLoading: keysLoading } = useGetAllApiKeys();
  const addOrUpdateApiKey = useAddOrUpdateApiKey();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedService, setSelectedService] = useState('');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const isAuthenticated = !!identity;

  if (!isAuthenticated) {
    return (
      <div className="container py-12 text-center">
        <h1 className="text-3xl font-bold mb-4">Please Login</h1>
        <p className="text-muted-foreground mb-6">You need to be logged in to access API key management.</p>
      </div>
    );
  }

  if (adminLoading) {
    return (
      <div className="container py-12">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container py-12">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Access Denied</AlertTitle>
          <AlertDescription>
            You do not have permission to access API key management. This feature is only available to administrators.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const handleSaveApiKey = async () => {
    if (!selectedService || !apiKeyInput.trim()) {
      toast.error('Please select a service and enter an API key');
      return;
    }

    setIsSaving(true);
    try {
      await addOrUpdateApiKey.mutateAsync({
        serviceName: selectedService,
        apiKey: apiKeyInput.trim(),
      });
      toast.success('API key saved successfully');
      setIsDialogOpen(false);
      setSelectedService('');
      setApiKeyInput('');
    } catch (error) {
      toast.error('Failed to save API key');
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getServiceInfo = (serviceName: string) => {
    return SUPPORTED_SERVICES.find(s => s.value === serviceName) || {
      label: serviceName,
      description: 'External API service',
    };
  };

  const maskApiKey = (key: string) => {
    if (key.length <= 8) return '••••••••';
    return `${key.substring(0, 4)}${'•'.repeat(key.length - 8)}${key.substring(key.length - 4)}`;
  };

  return (
    <div className="container py-8 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <Key className="w-8 h-8 text-primary" />
            API Key Management
          </h1>
          <p className="text-muted-foreground">
            Securely manage API keys for external services and integrations
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add API Key
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add or Update API Key</DialogTitle>
              <DialogDescription>
                Configure API keys for external services. Keys are stored securely and encrypted in transit.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="service">Service</Label>
                <Select value={selectedService} onValueChange={setSelectedService}>
                  <SelectTrigger id="service">
                    <SelectValue placeholder="Select a service" />
                  </SelectTrigger>
                  <SelectContent>
                    {SUPPORTED_SERVICES.map((service) => (
                      <SelectItem key={service.value} value={service.value}>
                        <div className="flex flex-col">
                          <span className="font-medium">{service.label}</span>
                          <span className="text-xs text-muted-foreground">{service.description}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="apiKey">API Key</Label>
                <Input
                  id="apiKey"
                  type="password"
                  placeholder="Enter API key"
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Your API key will be stored securely and never exposed to regular users.
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)} disabled={isSaving}>
                Cancel
              </Button>
              <Button onClick={handleSaveApiKey} disabled={isSaving}>
                {isSaving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Key
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Alert className="mb-6">
        <CheckCircle2 className="h-4 w-4" />
        <AlertTitle>Secure Storage</AlertTitle>
        <AlertDescription>
          All API keys are encrypted in transit via HTTPS and stored securely in backend memory. Keys are never
          persisted to local storage and are only accessible to administrators.
        </AlertDescription>
      </Alert>

      {keysLoading ? (
        <div className="grid md:grid-cols-2 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-muted rounded w-1/2 mb-2"></div>
                <div className="h-4 bg-muted rounded w-3/4"></div>
              </CardHeader>
              <CardContent>
                <div className="h-4 bg-muted rounded w-full"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : apiKeys && apiKeys.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-6">
          {apiKeys.map((key) => {
            const serviceInfo = getServiceInfo(key.serviceName);
            return (
              <Card key={key.serviceName} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Key className="w-5 h-5 text-primary" />
                        {serviceInfo.label}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {serviceInfo.description}
                      </CardDescription>
                    </div>
                    <Badge variant="secondary" className="ml-2">
                      Active
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">API Key</Label>
                    <p className="font-mono text-sm mt-1">{maskApiKey(key.apiKey)}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    <span>Last updated: {formatDate(key.lastUpdated)}</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      setSelectedService(key.serviceName);
                      setApiKeyInput('');
                      setIsDialogOpen(true);
                    }}
                  >
                    Update Key
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="text-center py-12">
          <CardContent>
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Key className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No API Keys Configured</h3>
            <p className="text-muted-foreground mb-6">
              Add your first API key to enable external service integrations
            </p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add API Key
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Supported Services</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SUPPORTED_SERVICES.map((service) => {
            const hasKey = apiKeys?.some(k => k.serviceName === service.value);
            return (
              <Card key={service.value} className={hasKey ? 'border-primary' : ''}>
                <CardHeader>
                  <CardTitle className="text-base flex items-center justify-between">
                    {service.label}
                    {hasKey && (
                      <Badge variant="default" className="text-xs">
                        Configured
                      </Badge>
                    )}
                  </CardTitle>
                  <CardDescription className="text-xs">
                    {service.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
