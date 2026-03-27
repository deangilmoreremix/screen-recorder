const ENCODING_PREFIX = 'enc_';

export function encryptKey(key: string): string {
  if (!key) return '';
  const encoded = btoa(key);
  return `${ENCODING_PREFIX}${encoded}`;
}

export function decryptKey(encrypted: string): string {
  if (!encrypted) return '';
  if (!encrypted.startsWith(ENCODING_PREFIX)) {
    return encrypted;
  }
  const encoded = encrypted.slice(ENCODING_PREFIX.length);
  try {
    return atob(encoded);
  } catch {
    return encrypted;
  }
}

export interface CloudinaryValidationResult {
  valid: boolean;
  error?: string;
}

export function validateCloudinaryKeys(
  cloudName: string,
  apiKey: string,
  apiSecret: string
): CloudinaryValidationResult {
  if (!cloudName || !cloudName.trim()) {
    return { valid: false, error: 'Cloudinary Cloud Name is required' };
  }

  if (!apiKey || !apiKey.trim()) {
    return { valid: false, error: 'Cloudinary API Key is required' };
  }

  if (!apiSecret || !apiSecret.trim()) {
    return { valid: false, error: 'Cloudinary API Secret is required' };
  }

  if (!/^[a-zA-Z0-9_-]+$/.test(cloudName)) {
    return { valid: false, error: 'Invalid Cloud Name format' };
  }

  if (!/^[a-zA-Z0-9_-]+$/.test(apiKey)) {
    return { valid: false, error: 'Invalid API Key format' };
  }

  if (!/^[a-zA-Z0-9_-]+$/.test(apiSecret)) {
    return { valid: false, error: 'Invalid API Secret format' };
  }

  return { valid: true };
}

export interface OpenAIValidationResult {
  valid: boolean;
  error?: string;
}

export function validateOpenAIKey(apiKey: string): OpenAIValidationResult {
  if (!apiKey || !apiKey.trim()) {
    return { valid: true };
  }

  if (!apiKey.startsWith('sk-')) {
    return { valid: false, error: 'OpenAI API Key should start with "sk-"' };
  }

  if (apiKey.length < 40) {
    return { valid: false, error: 'OpenAI API Key appears to be too short' };
  }

  return { valid: true };
}

export interface ApiKeys {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  openaiKey?: string;
}

const STORAGE_KEY = 'recorder_api_keys';
const SKIPPED_KEY = 'recorder_keys_skipped';

export function saveApiKeys(keys: ApiKeys): void {
  const encryptedKeys = {
    cloudName: encryptKey(keys.cloudName),
    apiKey: encryptKey(keys.apiKey),
    apiSecret: encryptKey(keys.apiSecret),
    openaiKey: keys.openaiKey ? encryptKey(keys.openaiKey) : undefined,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(encryptedKeys));
  localStorage.removeItem(SKIPPED_KEY);
}

export function loadApiKeys(): ApiKeys | null {
  if (typeof window === 'undefined') return null;

  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;

  try {
    const encryptedKeys = JSON.parse(stored);
    return {
      cloudName: decryptKey(encryptedKeys.cloudName),
      apiKey: decryptKey(encryptedKeys.apiKey),
      apiSecret: decryptKey(encryptedKeys.apiSecret),
      openaiKey: encryptedKeys.openaiKey
        ? decryptKey(encryptedKeys.openaiKey)
        : undefined,
    };
  } catch {
    return null;
  }
}

export function hasApiKeys(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(STORAGE_KEY) !== null;
}

export function hasSkippedKeys(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(SKIPPED_KEY) === 'true';
}

export function markKeysSkipped(): void {
  localStorage.setItem(SKIPPED_KEY, 'true');
}

export function clearApiKeys(): void {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(SKIPPED_KEY);
}
