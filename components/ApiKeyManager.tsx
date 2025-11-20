
import React, { useState } from 'react';
import { useApiKey } from '../contexts/ApiKeyContext';
import { KeyIcon, CheckCircleIcon, XCircleIcon, EyeIcon, EyeSlashIcon, LoaderIcon, TrashIcon } from './icons';

interface ApiKeyManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ApiKeyManager: React.FC<ApiKeyManagerProps> = ({ isOpen, onClose }) => {
  const { apiKey, isValid, setApiKey, removeApiKey, isValidating } = useApiKey();
  const [inputKey, setInputKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const hasSystemKey = !!process.env.API_KEY;

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputKey.trim()) return;
    setLocalError(null);
    
    const valid = await setApiKey(inputKey);
    if (!valid) {
        setLocalError("This API key appears to be invalid. Please check it and try again.");
    } else {
        setInputKey(''); // Clear input on success
    }
  };

  const getMaskedKey = (key: string) => {
    if (key.length <= 8) return '********';
    return `${key.substring(0, 4)}...${key.substring(key.length - 4)}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b border-gray-700 flex justify-between items-center bg-gray-850">
          <div className="flex items-center text-white font-semibold text-lg">
            <KeyIcon className="w-5 h-5 mr-2 text-indigo-400" />
            API Key Management
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <XCircleIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Current Key Status */}
          {apiKey ? (
            <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Active Custom Key</span>
                <div className="flex items-center">
                    {isValid === true && <span className="flex items-center text-green-400 text-xs font-bold"><CheckCircleIcon className="w-4 h-4 mr-1" /> Valid</span>}
                    {isValid === false && <span className="flex items-center text-red-400 text-xs font-bold"><XCircleIcon className="w-4 h-4 mr-1" /> Invalid</span>}
                    {isValid === null && <span className="text-gray-500 text-xs">Unverified</span>}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <code className="font-mono text-lg text-white tracking-wide">
                    {getMaskedKey(apiKey)}
                </code>
                <button 
                    onClick={removeApiKey} 
                    className="text-red-400 hover:text-red-300 p-2 hover:bg-red-900/20 rounded-full transition-colors"
                    title="Remove Key and Use Default"
                >
                    <TrashIcon className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Using your custom key. Remove it to revert to the system default (if available).
              </p>
            </div>
          ) : (
            <div className="bg-indigo-900/20 border border-indigo-500/30 rounded-lg p-4 text-indigo-200 text-sm">
              <p className="flex items-start">
                <span className="mr-2 text-lg">ℹ️</span>
                {hasSystemKey 
                    ? "System Default Key detected. You can optionally override it with your own key below."
                    : "No System Key detected. You must add your own Google Gemini API key to use this application."
                }
              </p>
            </div>
          )}

          {/* Add/Update Key Form */}
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                {apiKey ? 'Replace Custom Key' : 'Add Custom Key'}
              </label>
              <div className="relative">
                <input 
                  type={showKey ? "text" : "password"}
                  value={inputKey}
                  onChange={(e) => setInputKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full bg-gray-900 border border-gray-600 rounded-md py-2.5 pl-3 pr-10 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-600"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showKey ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                </button>
              </div>
              {localError && <p className="text-red-400 text-xs mt-2">{localError}</p>}
            </div>

            <div className="pt-2">
               <button 
                 type="submit" 
                 disabled={isValidating || !inputKey.trim()}
                 className="w-full flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-700 disabled:text-gray-500 text-white font-medium py-2.5 rounded-lg transition-colors"
                >
                 {isValidating ? (
                   <>
                     <LoaderIcon className="w-5 h-5 animate-spin mr-2" />
                     Validating...
                   </>
                 ) : (
                   'Save & Validate Key'
                 )}
               </button>
            </div>
          </form>

          <div className="text-center">
             <a 
               href="https://aistudio.google.com/app/apikey" 
               target="_blank" 
               rel="noopener noreferrer"
               className="text-indigo-400 hover:text-indigo-300 text-xs hover:underline"
             >
               Get a Gemini API Key →
             </a>
          </div>
          
          <div className="mt-4 pt-4 border-t border-gray-700/50">
            <p className="text-xs text-gray-500 text-center">
              Quota & Token usage cannot be queried via API. <br/>
              Please check <a href="https://console.cloud.google.com/apis/api/generativelanguage.googleapis.com/quotas" target="_blank" className="underline hover:text-gray-400">Google Cloud Console</a> for usage details.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
