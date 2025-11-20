
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { PromptInput } from './components/PromptInput';
import { ResultDisplay } from './components/ResultDisplay';
import { GuidelineChecklist } from './components/GuidelineChecklist';
import { generatePromptSubmission } from './services/geminiService';
import { ApiKeyProvider, useApiKey } from './contexts/ApiKeyContext';
import { ApiKeyManager } from './components/ApiKeyManager';
import type { PromptSubmission, SubmissionRequest } from './types';
import { LoaderIcon } from './components/icons';

const AppContent: React.FC = () => {
  const [submission, setSubmission] = useState<PromptSubmission | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const { apiKey } = useApiKey();

  const handleGenerate = useCallback(async (request: SubmissionRequest) => {
    if (!request.idea.trim()) {
      setError('Please enter a core idea for your prompt.');
      return;
    }
    
    // Check if we have ANY key available (User provided OR System Env)
    const effectiveKey = apiKey || process.env.API_KEY;

    if (!effectiveKey) {
        setIsSettingsOpen(true);
        setError('No API Key found. Please add your Gemini API Key to continue.');
        return;
    }

    setIsLoading(true);
    setError(null);
    setSubmission(null);
    try {
      // We pass the user apiKey. The service handles the fallback to process.env.API_KEY if apiKey is null.
      const result = await generatePromptSubmission(request, apiKey);
      setSubmission(result);
    } catch (err: any) {
      setError(err.message || 'Failed to generate submission.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [apiKey]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 antialiased">
      <Header onOpenSettings={() => setIsSettingsOpen(true)} />
      <ApiKeyManager isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      
      <main className="container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-4xl mx-auto">
          <p className="text-center text-gray-400 mb-8 text-lg">
            Enter your prompt details below. Our AI assistant will craft a complete, high-quality submission package for your prompt marketplace.
          </p>
          <PromptInput onGenerate={handleGenerate} isLoading={isLoading} />
          {error && (
            <div className="mt-6 text-center text-red-400 bg-red-900/20 p-4 rounded-lg border border-red-900/50">
              {error}
            </div>
          )}
          {isLoading && (
            <div className="mt-12 flex flex-col items-center justify-center space-y-4">
              <LoaderIcon className="h-12 w-12 animate-spin text-indigo-400" />
              <p className="text-gray-300">Generating your prompt submission...</p>
              <p className="text-gray-500 text-sm">This might take a moment.</p>
            </div>
          )}
          {submission && !isLoading && (
            <div className="mt-12 space-y-12">
              <ResultDisplay submission={submission} />
              <GuidelineChecklist />
            </div>
          )}
        </div>
      </main>
      <footer className="text-center py-6 text-gray-500 text-sm">
        © Prompt Submission Assistant 2025
      </footer>
    </div>
  );
};

const App: React.FC = () => {
    return (
        <ApiKeyProvider>
            <AppContent />
        </ApiKeyProvider>
    )
}

export default App;