
import React, { useState } from 'react';
import { CopyIcon, CheckIcon, DocumentTextIcon } from './icons';

interface ResultSectionProps {
  title?: string;
  content: string;
  isCode?: boolean;
  hideTitle?: boolean;
}

export const ResultSection: React.FC<ResultSectionProps> = ({ title, content, isCode = false, hideTitle = false }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const contentClasses = isCode 
    ? "bg-gray-900/70 p-4 rounded-md text-gray-300 font-mono text-sm whitespace-pre-wrap break-words"
    : "text-gray-300 whitespace-pre-wrap";

  return (
    <div>
      {!hideTitle && (
         <h3 className="text-xl font-semibold mb-3 flex items-center text-indigo-300">
           <DocumentTextIcon className="h-6 w-6 mr-3"/>
           {title}
        </h3>
      )}
      <div className="relative group">
        <div className={contentClasses}>
          {content}
        </div>
        <button
          onClick={handleCopy}
          className="absolute top-2 right-2 p-2 bg-gray-700 rounded-md text-gray-400 hover:bg-gray-600 hover:text-white transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
          aria-label="Copy to clipboard"
        >
          {copied ? <CheckIcon className="h-5 w-5 text-green-400" /> : <CopyIcon className="h-5 w-5" />}
        </button>
      </div>
    </div>
  );
};
