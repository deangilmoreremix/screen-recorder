'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

interface User {
  id: string;
  email: string;
}

interface ApiKeys {
  [keyName: string]: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  apiKeys: ApiKeys;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  getApiKey: (keyName: string) => string | null;
  setApiKey: (keyName: string, value: string) => void;
  hasApiKey: (keyName: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'auth_session';
const API_KEYS_STORAGE_KEY = 'api_keys';

function generateUserId(): string {
  return 'user_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
}

function encryptData(data: string): string {
  const encoded = btoa(data);
  return encoded;
}

function decryptData(encoded: string): string {
  try {
    return atob(encoded);
  } catch {
    return '';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [apiKeys, setApiKeys] = useState<ApiKeys>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedSession = localStorage.getItem(STORAGE_KEY);
    const storedKeys = localStorage.getItem(API_KEYS_STORAGE_KEY);

    if (storedSession) {
      try {
        const decryptedSession = decryptData(storedSession);
        const session = JSON.parse(decryptedSession);
        if (session.user) {
          setUser(session.user);
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error('Failed to restore session:', error);
        localStorage.removeItem(STORAGE_KEY);
      }
    }

    if (storedKeys) {
      try {
        const decryptedKeys = decryptData(storedKeys);
        const keys = JSON.parse(decryptedKeys);
        setApiKeys(keys);
      } catch (error) {
        console.error('Failed to restore API keys:', error);
        localStorage.removeItem(API_KEYS_STORAGE_KEY);
      }
    }

    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<void> => {
    if (!email || !password) {
      throw new Error('Email and password are required');
    }

    await new Promise(resolve => setTimeout(resolve, 800));

    const newUser: User = {
      id: generateUserId(),
      email,
    };

    setUser(newUser);
    setIsAuthenticated(true);

    const session = { user: newUser };
    const encryptedSession = encryptData(JSON.stringify(session));
    localStorage.setItem(STORAGE_KEY, encryptedSession);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const getApiKey = useCallback((keyName: string): string | null => {
    return apiKeys[keyName] || null;
  }, [apiKeys]);

  const setApiKey = useCallback((keyName: string, value: string) => {
    setApiKeys(prev => {
      const updated = { ...prev, [keyName]: value };
      const encrypted = encryptData(JSON.stringify(updated));
      localStorage.setItem(API_KEYS_STORAGE_KEY, encrypted);
      return updated;
    });
  }, []);

  const hasApiKey = useCallback((keyName: string): boolean => {
    return !!apiKeys[keyName];
  }, [apiKeys]);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        apiKeys,
        isLoading,
        login,
        logout,
        getApiKey,
        setApiKey,
        hasApiKey,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
