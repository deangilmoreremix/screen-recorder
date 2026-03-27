'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Eye,
  EyeOff,
  Cloud,
  Key,
  Lock,
  Sparkles,
  Info,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  validateCloudinaryKeys,
  validateOpenAIKey,
  saveApiKeys,
  loadApiKeys,
  hasApiKeys,
  hasSkippedKeys,
  markKeysSkipped,
} from '@/lib/api-keys';

interface ApiKeyModalProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSave?: () => void;
  onSkip?: () => void;
}

interface FieldConfig {
  key: string;
  label: string;
  placeholder: string;
  helperText: string;
  required: boolean;
  icon: React.ReactNode;
  validate: (value: string) => { valid: boolean; error?: string };
}

const CloudinaryIcon = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4"
    fill="currentColor"
  >
    <path d="M12.0565 0C5.395 0 0 5.395 0 12.0565c0 6.6615 5.395 12.0565 12.0565 12.0565 6.6615 0 12.0565-5.395 12.0565-12.0565C24.113 5.395 18.718 0 12.0565 0zm.521 4.517c3.472 0 6.276 2.818 6.276 6.276s-2.818 6.276-6.276 6.276-6.276-2.818-6.276-6.276 2.818-6.276 6.276-6.276z" />
  </svg>
);

const fields: FieldConfig[] = [
  {
    key: 'cloudName',
    label: 'Cloudinary Cloud Name',
    placeholder: 'your-cloud-name',
    helperText: 'Found in your Cloudinary Dashboard under Account Details',
    required: true,
    icon: <Cloud className="h-4 w-4" />,
    validate: (value) => {
      if (!value.trim()) return { valid: false, error: 'Cloud Name is required' };
      if (!/^[a-zA-Z0-9_-]+$/.test(value)) {
        return { valid: false, error: 'Invalid format (letters, numbers, - and _ only)' };
      }
      return { valid: true };
    },
  },
  {
    key: 'apiKey',
    label: 'Cloudinary API Key',
    placeholder: '123456789012345',
    helperText: 'Your Cloudinary API Key for authentication',
    required: true,
    icon: <Key className="h-4 w-4" />,
    validate: (value) => {
      if (!value.trim()) return { valid: false, error: 'API Key is required' };
      if (!/^[a-zA-Z0-9_-]+$/.test(value)) {
        return { valid: false, error: 'Invalid format' };
      }
      return { valid: true };
    },
  },
  {
    key: 'apiSecret',
    label: 'Cloudinary API Secret',
    placeholder: 'your-api-secret',
    helperText: 'Keep this secret! Used for signed uploads and transformations',
    required: true,
    icon: <Lock className="h-4 w-4" />,
    validate: (value) => {
      if (!value.trim()) return { valid: false, error: 'API Secret is required' };
      if (!/^[a-zA-Z0-9_-]+$/.test(value)) {
        return { valid: false, error: 'Invalid format' };
      }
      return { valid: true };
    },
  },
  {
    key: 'openaiKey',
    label: 'OpenAI API Key',
    placeholder: 'sk-...',
    helperText: 'Optional. Enables AI features like auto-captions and smart editing',
    required: false,
    icon: <Sparkles className="h-4 w-4" />,
    validate: (value) => {
      if (!value.trim()) return { valid: true };
      if (!value.startsWith('sk-')) {
        return { valid: false, error: 'Key should start with "sk-"' };
      }
      if (value.length < 40) {
        return { valid: false, error: 'Key appears too short' };
      }
      return { valid: true };
    },
  },
];

export function ApiKeyModal({
  open = true,
  onOpenChange,
  onSave,
  onSkip,
}: ApiKeyModalProps) {
  const [values, setValues] = React.useState<Record<string, string>>({
    cloudName: '',
    apiKey: '',
    apiSecret: '',
    openaiKey: '',
  });
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [showSecrets, setShowSecrets] = React.useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    const savedKeys = loadApiKeys();
    if (savedKeys) {
      setValues({
        cloudName: savedKeys.cloudName,
        apiKey: savedKeys.apiKey,
        apiSecret: savedKeys.apiSecret,
        openaiKey: savedKeys.openaiKey || '',
      });
    }
  }, []);

  const handleValueChange = (key: string, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const toggleShowSecret = (key: string) => {
    setShowSecrets((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const validateAll = (): boolean => {
    const newErrors: Record<string, string> = {};
    let valid = true;

    for (const field of fields) {
      const result = field.validate(values[field.key] || '');
      if (!result.valid) {
        newErrors[field.key] = result.error || 'Invalid value';
        valid = false;
      }
    }

    setErrors(newErrors);
    return valid;
  };

  const handleSave = async () => {
    if (!validateAll()) {
      toast.error('Please fix the errors above');
      return;
    }

    setIsSubmitting(true);

    try {
      const cloudinaryResult = validateCloudinaryKeys(
        values.cloudName,
        values.apiKey,
        values.apiSecret
      );

      if (!cloudinaryResult.valid) {
        toast.error(cloudinaryResult.error || 'Invalid Cloudinary keys');
        setIsSubmitting(false);
        return;
      }

      const openaiResult = validateOpenAIKey(values.openaiKey);
      if (!openaiResult.valid) {
        toast.error(openaiResult.error || 'Invalid OpenAI key');
        setIsSubmitting(false);
        return;
      }

      saveApiKeys({
        cloudName: values.cloudName,
        apiKey: values.apiKey,
        apiSecret: values.apiSecret,
        openaiKey: values.openaiKey || undefined,
      });

      toast.success('API keys saved successfully!', {
        icon: <CheckCircle2 className="h-4 w-4" />,
      });

      onOpenChange?.(false);
      onSave?.();
    } catch (error) {
      toast.error('Failed to save API keys');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkip = () => {
    markKeysSkipped();
    toast.info('You can configure API keys later from settings', {
      icon: <Info className="h-4 w-4" />,
    });
    onOpenChange?.(false);
    onSkip?.();
  };

  const isOpen = mounted && (open || !hasApiKeys()) && !hasSkippedKeys();

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <TooltipProvider delayDuration={0}>
        <DialogContent
          className="sm:max-w-[500px] border-border/50 bg-card"
          onPointerDownOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <DialogHeader className="space-y-3">
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  className="mx-auto rounded-full bg-primary/10 p-3"
                >
                  <Key className="h-6 w-6 text-primary" />
                </motion.div>
                <DialogTitle className="text-xl font-semibold text-center">
                  Configure Your API Keys
                </DialogTitle>
                <DialogDescription className="text-center text-muted-foreground">
                  To save and upload your screen recordings, you need to provide
                  Cloudinary credentials. OpenAI key is optional but enables AI features.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                {fields.map((field) => {
                  const error = errors[field.key];
                  const showPassword = showSecrets[field.key];
                  const isSecret = field.key.includes('Secret') || field.key === 'apiKey';

                  return (
                    <motion.div
                      key={field.key}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: fields.indexOf(field) * 0.05 }}
                      className="space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <Label
                          htmlFor={field.key}
                          className={cn(
                            'text-sm font-medium flex items-center gap-2',
                            error && 'text-destructive'
                          )}
                        >
                          {field.icon}
                          {field.label}
                          {field.required && (
                            <span className="text-destructive">*</span>
                          )}
                        </Label>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              type="button"
                              className="text-muted-foreground hover:text-foreground transition-colors"
                            >
                              <Info className="h-3.5 w-3.5" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent
                            side="left"
                            className="max-w-[250px] text-xs"
                          >
                            <p>{field.helperText}</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <div className="relative">
                        <Input
                          id={field.key}
                          type={
                            isSecret && !showPassword ? 'password' : 'text'
                          }
                          placeholder={field.placeholder}
                          value={values[field.key] || ''}
                          onChange={(e) =>
                            handleValueChange(field.key, e.target.value)
                          }
                          className={cn(
                            'pr-10 bg-background border-input',
                            error && 'border-destructive focus-visible:ring-destructive'
                          )}
                          autoComplete="off"
                          spellCheck={false}
                        />
                        {isSecret && (
                          <button
                            type="button"
                            onClick={() => toggleShowSecret(field.key)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        )}
                      </div>
                      {error && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="text-xs text-destructive"
                        >
                          {error}
                        </motion.p>
                      )}
                      {!error && (
                        <p className="text-xs text-muted-foreground">
                          {field.helperText}
                        </p>
                      )}
                    </motion.div>
                  );
                })}
              </div>

              <DialogFooter className="flex-col sm:flex-row gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={handleSkip}
                  className="w-full sm:w-auto order-2 sm:order-1 text-muted-foreground"
                >
                  Skip for now
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={isSubmitting}
                  className="w-full sm:w-auto order-1 sm:order-2"
                >
                  {isSubmitting ? (
                    <>
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="mr-2"
                      >
                        ⚙️
                      </motion.span>
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Save Keys
                    </>
                  )}
                </Button>
              </DialogFooter>
            </motion.div>
          </AnimatePresence>
        </DialogContent>
      </TooltipProvider>
    </Dialog>
  );
}
