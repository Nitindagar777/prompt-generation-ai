import React, { useState, useEffect, useRef } from 'react';
import { LoaderIcon, SparklesIcon, ChevronDownIcon, TrashIcon, PhotoIcon, XCircleIcon } from './icons';
import type { SubmissionRequest } from '../types';

interface PromptInputProps {
  onGenerate: (request: SubmissionRequest) => void;
  isLoading: boolean;
}

const generationTypes = ['Images', 'Text', 'Video'];
const models: Record<string, string[]> = {
  Images: ['ChatGPT Image', 'Midjourney v6', 'DALL-E 3', 'Stable Diffusion XL', 'Google Imagen'],
  Text: ['ChatGPT 4o', 'Claude 3 Opus', 'Gemini 2.5 Pro', 'Llama 3'],
  Video: ['Sora', 'Veo', 'KLING AI', 'Midjourney Video'],
};

const LOCAL_STORAGE_KEY = 'promptAssistantFormState';

const getInitialState = (): Omit<SubmissionRequest, 'image'> => {
    try {
        const savedState = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (savedState) {
            const parsed = JSON.parse(savedState);
            
            // FIX: Ensure parsed data is an object to prevent crash on invalid localStorage data.
            if (typeof parsed !== 'object' || parsed === null) {
                throw new Error("Invalid state in localStorage");
            }
            
            // Validate generationType
            const generationType = parsed.generationType && models[parsed.generationType as keyof typeof models] 
                ? parsed.generationType 
                : generationTypes[0];
            
            // Validate model based on the (potentially corrected) generationType
            const availableModels = models[generationType as keyof typeof models];
            const model = parsed.model && availableModels.includes(parsed.model) 
                ? parsed.model 
                : availableModels[0];

            return {
                generationType,
                model,
                name: parsed.name || '',
                idea: parsed.idea || '',
            };
        }
    } catch (e) {
        console.error("Failed to access or parse state from localStorage", e);
    }
    // Default state
    return {
        generationType: generationTypes[0],
        model: models.Images[0],
        name: '',
        idea: '',
    };
};

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]); // remove the "data:mime/type;base64," part
    };
    reader.onerror = (error) => reject(error);
  });

export const PromptInput: React.FC<PromptInputProps> = ({ onGenerate, isLoading }) => {
  const [formState, setFormState] = useState<Omit<SubmissionRequest, 'image'>>(getInitialState);
  const [image, setImage] = useState<{file: File, preview: string} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);


  useEffect(() => {
    try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(formState));
    } catch (e) {
        console.error("Failed to save state to localStorage", e);
    }
  }, [formState]);

  const handleGenerationTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newType = e.target.value as keyof typeof models;
    setFormState(prevState => ({
      ...prevState,
      generationType: newType,
      model: models[newType][0],
    }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { id, value } = e.target;
    setFormState(prevState => ({ ...prevState, [id]: value }));
  };

  const handleFileSelect = (file: File | null | undefined) => {
    if (file) {
      if (image) {
        URL.revokeObjectURL(image.preview);
      }
      setImage({
        file: file,
        preview: URL.createObjectURL(file),
      });
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(e.target.files?.[0]);
  };
  
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    handleFileSelect(e.dataTransfer.files?.[0]);
  };

  const handleRemoveImage = () => {
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
    if (image) {
        URL.revokeObjectURL(image.preview);
    }
    setImage(null);
  };
  
  const handleClearForm = () => {
      const clearedState: Omit<SubmissionRequest, 'image'> = {
        generationType: generationTypes[0],
        model: models.Images[0],
        name: '',
        idea: '',
      };
      setFormState(clearedState);
      handleRemoveImage();
      try {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
      } catch (e) {
        console.error("Failed to remove item from localStorage", e);
      }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const submissionRequest: SubmissionRequest = { ...formState };
    if (image) {
        const base64Data = await fileToBase64(image.file);
        submissionRequest.image = {
            data: base64Data,
            mimeType: image.file.type,
        }
    }
    onGenerate(submissionRequest);
  };

  const isFormInvalid = !formState.idea?.trim();

  return (
    <div className="bg-gray-800/80 border border-gray-700 rounded-xl p-6 md:p-8">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-xl font-bold text-white">Prompt Details</h2>
        <button onClick={handleClearForm} disabled={isLoading} className="text-sm text-gray-400 hover:text-white flex items-center gap-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            <TrashIcon className="h-4 w-4" />
            Clear
        </button>
      </div>
      <p className="text-gray-400 mb-6">Tell us some basic details about the prompt you want to sell.</p>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="generationType" className="block text-sm font-medium text-gray-300 mb-2">Generation Type</label>
            <div className="relative">
              <select
                id="generationType"
                value={formState.generationType}
                onChange={handleGenerationTypeChange}
                disabled={isLoading}
                className="w-full appearance-none bg-gray-900 border border-gray-600 rounded-md py-2.5 px-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                {generationTypes.map(type => <option key={type} value={type}>{type}</option>)}
              </select>
              <ChevronDownIcon className="pointer-events-none w-5 h-5 absolute top-1/2 right-3 -translate-y-1/2 text-gray-400" />
            </div>
            <p className="text-xs text-gray-500 mt-1.5">What kind of content does your prompt generate?</p>
          </div>

          <div>
            <label htmlFor="model" className="block text-sm font-medium text-gray-300 mb-2">Model</label>
            <div className="relative">
              <select
                id="model"
                value={formState.model}
                onChange={handleInputChange}
                disabled={isLoading}
                className="w-full appearance-none bg-gray-900 border border-gray-600 rounded-md py-2.5 px-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                {models[formState.generationType as keyof typeof models]?.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <ChevronDownIcon className="pointer-events-none w-5 h-5 absolute top-1/2 right-3 -translate-y-1/2 text-gray-400" />
            </div>
            <p className="text-xs text-gray-500 mt-1.5">Select the AI model your prompt uses.</p>
          </div>
        </div>
        
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">Name (Optional)</label>
          <input
            type="text"
            id="name"
            value={formState.name || ''}
            onChange={handleInputChange}
            placeholder="e.g., 'Cinematic Anime Ambiance'"
            className="w-full bg-gray-900 border border-gray-600 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-500"
            disabled={isLoading}
          />
          <p className="text-xs text-gray-500 mt-1.5">Suggest a title for this prompt.</p>
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Reference Image (Optional)</label>
            {image ? (
                <div className="relative group">
                    <img src={image.preview} alt="Reference preview" className="w-full max-h-60 object-contain rounded-md bg-gray-900/50 border border-gray-600 p-1" />
                    <button 
                        type="button" 
                        onClick={handleRemoveImage}
                        disabled={isLoading}
                        className="absolute top-2 right-2 p-1.5 bg-gray-900/80 rounded-full text-gray-400 hover:text-white hover:bg-gray-800/90 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 disabled:opacity-50"
                        aria-label="Remove image"
                    >
                        <XCircleIcon className="w-6 h-6" />
                    </button>
                </div>
            ) : (
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    onDrop={handleDrop}
                    onDragOver={(e) => e.preventDefault()}
                    className="flex justify-center items-center flex-col w-full h-32 px-6 py-4 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-indigo-500 hover:bg-gray-900/50 transition-colors"
                >
                    <PhotoIcon className="w-8 h-8 text-gray-500 mb-2" />
                    <p className="text-sm text-gray-400"><span className="font-semibold text-indigo-400">Click to upload</span> or drag and drop</p>
                    <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                    <input 
                        type="file" 
                        id="image"
                        ref={fileInputRef}
                        onChange={handleImageChange}
                        accept="image/png, image/jpeg, image/gif, image/webp" 
                        className="hidden" 
                        disabled={isLoading}
                    />
                </div>
            )}
            <p className="text-xs text-gray-500 mt-1.5">Upload an image to inspire the prompt's style.</p>
        </div>

        <div>
          <label htmlFor="idea" className="block text-sm font-medium text-gray-300 mb-2">Core Idea</label>
          <textarea
            id="idea"
            value={formState.idea || ''}
            onChange={handleInputChange}
            placeholder="e.g., 'vintage travel posters' or 'isometric 3d icons for apps'"
            className="w-full h-28 p-3 bg-gray-900 border border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 resize-none placeholder-gray-500"
            disabled={isLoading}
            required
          />
          <p className="text-xs text-gray-500 mt-1.5">Describe the main concept or style. If you added an image, explain how you want to use or modify its style.</p>
        </div>
        
        <button
          type="submit"
          disabled={isLoading || isFormInvalid}
          className="w-full flex items-center justify-center px-6 py-4 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:text-gray-400 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 active:scale-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500"
        >
          {isLoading ? (
            <>
              <LoaderIcon className="h-5 w-5 mr-3 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <SparklesIcon className="h-5 w-5 mr-3" />
              Generate Submission
            </>
          )}
        </button>
      </form>
    </div>
  );
};