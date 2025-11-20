
import React from 'react';
import type { PromptSubmission } from '../types';
import { ResultSection } from './ResultSection';
import { ListIcon, TagIcon } from './icons';
import { ExamplePromptItem } from './ExamplePromptItem';

interface ResultDisplayProps {
  submission: PromptSubmission;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ submission }) => {
  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl shadow-lg p-6 md:p-8 space-y-8">
       <div className="border-b border-gray-700 pb-6 space-y-4">
        <h2 className="text-2xl font-bold text-white">{submission.name}</h2>
        <div className="flex flex-wrap gap-2 items-center">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-900/70 text-indigo-300">
                <TagIcon className="h-4 w-4 mr-1.5" />
                {submission.generationType}
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-700/80 text-gray-300">
                {submission.model}
            </span>
            {submission.tags && submission.tags.length > 0 && (
                 <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-teal-900/70 text-teal-300">
                    {submission.tags.join(', ')}
                </span>
            )}
        </div>
      </div>

      <ResultSection title="Description" content={submission.description} />
      <ResultSection title="Prompt Template" content={submission.promptTemplate} isCode={true} />
      
      <div>
        <h3 className="text-xl font-semibold mb-4 flex items-center text-indigo-300">
          <ListIcon className="h-6 w-6 mr-3" />
          Example Prompts
        </h3>
        <div className="space-y-4">
          {submission.examplePrompts.map((example, index) => (
            <ExamplePromptItem 
                key={index} 
                promptText={example} 
                index={index} 
                generationType={submission.generationType}
            />
          ))}
        </div>
      </div>

      <ResultSection title="Prompt Instructions" content={submission.instructions} />
    </div>
  );
};
