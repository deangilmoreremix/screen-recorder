'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';
import { AuthProvider } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Key, Loader2 } from 'lucide-react';

const REQUIRED_API_KEYS = [
  { name: 'openai', label: 'OpenAI API Key', description: 'For AI-powered features and transcription' },
  { name: 'assemblyai', label: 'AssemblyAI API Key', description: 'For audio transcription and captioning' },
];

function ApiKeyModal({
  open,
  onSave,
}: {
  open: boolean;
  onSave: (keys: Record<string, string>) => void;
}) {
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 300));
    onSave(keys);
    setIsSaving(false);
  };

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            Configure API Keys
          </DialogTitle>
          <DialogDescription>
            Add your API keys to enable advanced features. You can skip this and add them later.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {REQUIRED_API_KEYS.map((key) => (
            <div key={key.name} className="space-y-2">
              <Label htmlFor={key.name}>{key.label}</Label>
              <Input
                id={key.name}
                type="password"
                placeholder={`Enter your ${key.label.toLowerCase()}`}
                value={keys[key.name] || ''}
                onChange={(e) => setKeys(prev => ({ ...prev, [key.name]: e.target.value }))}
                className="bg-background border-input"
              />
              <p className="text-xs text-muted-foreground">{key.description}</p>
            </div>
          ))}
        </div>
        <DialogFooter className="sm:justify-between">
          <Button variant="outline" onClick={() => onSave({})}>
            Skip for now
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Keys
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ProvidersInner({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, setApiKey, hasApiKey } = useAuth();
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [hasCheckedKeys, setHasCheckedKeys] = useState(false);

  useEffect(() => {
    if (isAuthenticated && !hasCheckedKeys) {
      setHasCheckedKeys(true);
      const needsKeys = REQUIRED_API_KEYS.some(key => !hasApiKey(key.name));
      if (needsKeys) {
        setShowApiKeyModal(true);
      }
    }
  }, [isAuthenticated, hasCheckedKeys, hasApiKey]);

  const handleSaveKeys = (keys: Record<string, string>) => {
    Object.entries(keys).forEach(([name, value]) => {
      if (value.trim()) {
        setApiKey(name, value.trim());
      }
    });
    setShowApiKeyModal(false);
  };

  return (
    <>
      {children}
      <ApiKeyModal open={showApiKeyModal} onSave={handleSaveKeys} />
    </>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ProvidersInner>{children}</ProvidersInner>
    </AuthProvider>
  );
}
