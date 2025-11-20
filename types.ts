
export interface PromptSubmission {
  name: string;
  description: string;
  promptTemplate: string;
  examplePrompts: string[];
  instructions: string;
  generationType: string;
  model: string;
  tags: string[];
}

export interface SubmissionRequest {
  idea: string;
  generationType: string;
  model: string;
  name?: string;
  image?: {
    data: string; // base64 encoded image
    mimeType: string;
  }
}

export interface ApiKeyContextType {
  apiKey: string | null;
  isValid: boolean | null;
  setApiKey: (key: string) => Promise<boolean>;
  removeApiKey: () => void;
  validateApiKey: () => Promise<boolean>;
  isValidating: boolean;
}
