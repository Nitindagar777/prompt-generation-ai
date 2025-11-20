
import React from 'react';
import { CheckCircleIcon } from './icons';

const checklistItems = [
  "Is the prompt a template with [square brackets]?",
  "Does it have a high use-case for buyers?",
  "Is the style consistent and unique?",
  "Is it complex enough (not easily guessable)?",
  "Have you prepared 10 varied example outputs (images/videos)?",
  "Are the examples raw output, without edits or collages?",
  "Is the prompt original and written in English?",
];

export const GuidelineChecklist: React.FC = () => {
  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 md:p-8">
      <h2 className="text-2xl font-bold mb-6 text-center text-white">Final Review Checklist</h2>
      <ul className="space-y-4">
        {checklistItems.map((item, index) => (
          <li key={index} className="flex items-start">
            <CheckCircleIcon className="h-6 w-6 text-green-400 mr-3 flex-shrink-0 mt-0.5" />
            <span className="text-gray-300">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
