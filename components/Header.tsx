
import React from 'react';
import { SparklesIcon, KeyIcon, CheckCircleIcon } from './icons';
import { useApiKey } from '../contexts/ApiKeyContext';

interface HeaderProps {
    onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings }) => {
  const { apiKey, isValid } = useApiKey();
  const hasSystemKey = !!process.env.API_KEY;

  // Determine button state
  let buttonStyles = "";
  let buttonText = "";
  let buttonIcon = <KeyIcon className="w-4 h-4 mr-2" />;

  if (apiKey) {
      // User has provided a custom key
      buttonStyles = isValid === false 
          ? "bg-red-900/30 border-red-800 text-red-400 hover:bg-red-900/50"
          : "bg-indigo-600 border-indigo-500 text-white hover:bg-indigo-700";
      buttonText = "Custom Key Active";
  } else if (hasSystemKey) {
      // No user key, but system key exists
      buttonStyles = "bg-gray-800 border-gray-700 text-green-400 hover:bg-gray-700";
      buttonText = "System Key Active";
      buttonIcon = <CheckCircleIcon className="w-4 h-4 mr-2" />;
  } else {
      // No keys at all
      buttonStyles = "bg-red-600/80 border-red-500 text-white hover:bg-red-700 animate-pulse";
      buttonText = "Set API Key";
  }

  return (
    <header className="bg-gray-900/70 backdrop-blur-sm border-b border-gray-700/50 sticky top-0 z-10">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center">
            <SparklesIcon className="h-8 w-8 text-indigo-400 mr-3" />
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white hidden md:block">
            Prompt Submission Assistant
            </h1>
            <h1 className="text-xl font-bold tracking-tight text-white md:hidden">
            Prompt Assistant
            </h1>
        </div>
        
        <button 
            onClick={onOpenSettings}
            className={`flex items-center px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${buttonStyles}`}
        >
            {buttonIcon}
            {buttonText}
        </button>
      </div>
    </header>
  );
};