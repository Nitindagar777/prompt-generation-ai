
import React from 'react';
import { ResultSection } from './ResultSection';

interface ExamplePromptItemProps {
  promptText: string;
  index: number;
  generationType: string;
}

export const ExamplePromptItem: React.FC<ExamplePromptItemProps> = ({ 
  promptText, 
  index, 
}) => {
  return (
    <div className="border border-gray-700/50 rounded-lg p-4 bg-gray-800/30 transition-colors duration-300">
      <div className="flex items-start">
        <span className="pt-1 mr-3 font-mono text-sm text-gray-500 shrink-0">{index + 1}.</span>
        <div className="flex-1">
            <ResultSection content={promptText} isCode={true} hideTitle={true} />
        </div>
      </div>
    </div>
  );
};
