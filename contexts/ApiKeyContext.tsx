
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { GoogleGenAI } from "@google/genai";

interface ApiKeyContextType {
  apiKey: string | null;
  isValid: boolean | null;
  setApiKey: (key: string) => Promise<boolean>;
  removeApiKey: () => void;
  validateApiKey: () => Promise<boolean>;
  isValidating: boolean;
}

const ApiKeyContext = createContext<ApiKeyContextType | undefined>(undefined);

export const useApiKey = () => {
  const context = useContext(ApiKeyContext);
  if (!context) {
    throw new Error('useApiKey must be used within an ApiKeyProvider');
  }
  return context;
};

export const ApiKeyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [apiKey, setApiKeyState] = useState<string | null>(null);
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [isValidating, setIsValidating] = useState<boolean>(false);

  // Load key from local storage on mount
  useEffect(() => {
    try {
      const storedKey = localStorage.getItem('gemini_user_api_key');
      if (storedKey) {
        setApiKeyState(storedKey);
        // We don't auto-validate on load to save requests, but we set it as present
        // You could uncomment this to validate on every refresh:
        // checkValidity(storedKey); 
      }
    } catch (e) {
      console.error("Error reading API key from storage", e);
    }
  }, []);

  const checkValidity = async (key: string): Promise<boolean> => {
    setIsValidating(true);
    try {
      // We try a very lightweight operation to test the key
      const ai = new GoogleGenAI({ apiKey: key });
      // Counting tokens is usually free or very cheap and validates the key works
      await ai.models.countTokens({
        model: 'gemini-2.5-flash',
        contents: [{ parts: [{ text: "validation" }] }]
      });
      
      setIsValid(true);
      return true;
    } catch (error) {
      console.error("API Key Validation Failed", error);
      setIsValid(false);
      return false;
    } finally {
      setIsValidating(false);
    }
  };

  const setApiKey = async (key: string) => {
    const trimmedKey = key.trim();
    setApiKeyState(trimmedKey);
    try {
      localStorage.setItem('gemini_user_api_key', trimmedKey);
    } catch (e) {
      console.error("Error saving API key", e);
    }
    return await checkValidity(trimmedKey);
  };

  const removeApiKey = () => {
    setApiKeyState(null);
    setIsValid(null);
    try {
      localStorage.removeItem('gemini_user_api_key');
    } catch (e) {
      console.error("Error removing API key", e);
    }
  };

  const validateApiKey = async () => {
    if (apiKey) {
        return await checkValidity(apiKey);
    }
    return false;
  };

  return (
    <ApiKeyContext.Provider value={{ apiKey, isValid, setApiKey, removeApiKey, validateApiKey, isValidating }}>
      {children}
    </ApiKeyContext.Provider>
  );
};
