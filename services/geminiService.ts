import { GoogleGenAI } from "@google/genai";
import type { PromptSubmission, SubmissionRequest } from '../types';

const generatePromptToGemini = (request: SubmissionRequest): string => `
You are an expert prompt engineer specializing in creating high-quality, sellable prompt templates for premium prompt marketplaces.

**User's Request:**
- **Generation Type:** ${request.generationType}
- **Model:** ${request.model}
- **Suggested Name:** ${request.name || 'Generate a suitable name based on the idea.'}
- **Core Idea:** "${request.idea}"
- **Reference Image Provided:** ${request.image ? 'Yes (Analyze this image deeply)' : 'No'}

**CRITICAL INSTRUCTIONS:**

1.  **Analyze First:**
    ${request.image ? '- **IMAGE ANALYSIS IS PRIORITY:** You have been provided with a reference image. Your primary task is to reverse-engineer the prompt that would generate this exact image style. Analyze the Subject, Medium (e.g., oil painting, 3D render, photography), Lighting, Color Palette, Composition, and Vibe. The "Core Idea" provided by the user is context or a modification request.' : '- Analyze the "Core Idea" to determine the specific artistic style, subject matter, and technical parameters needed.'}

2.  **Construct the Template:**
    - Create a highly detailed \`promptTemplate\`.
    - It MUST contain variables in [square brackets] for elements that a buyer would want to customize (e.g., [Subject], [Location], [Color], [Mood]).
    - **Crucial:** Keep the stylistic and technical keywords fixed (e.g., "8k resolution, cinematic lighting, unreal engine 5 render") to ensure consistent quality across all generations.

3.  **Generate 10 Strict Examples:**
    - **Golden Rule:** Every single string in \`examplePrompts\` MUST be a direct instantiation of your \`promptTemplate\`.
    - You simply replace the [variables] with specific, creative, and varied words.
    - **DO NOT** change the structure, sentence order, or fixed keywords of the template in the examples.
    - **Logic:** 
      - IF Template is: "A macro shot of a [insect] on a [flower], dew drops, bokeh."
      - THEN Example 1 MUST be: "A macro shot of a ladybug on a rose, dew drops, bokeh."
      - THEN Example 2 MUST be: "A macro shot of a bee on a sunflower, dew drops, bokeh."
      - BAD Example: "A photo of a ladybug sitting on a rose with blurred background." (This is wrong because it changes the fixed template structure).

4.  **Output Requirements:**
    - **Name:** Catchy, marketable, and professional.
    - **Description:** Compelling sales copy (2-3 sentences). Highlight the use-case and style.
    - **Instructions:** specific advice on how to fill the variables for the best results.
    - **Tags:** Generate exactly 8 relevant, high-traffic tags.

**Output Format:**
Return ONLY a raw JSON object with this structure. Do not include markdown formatting or text outside the JSON.
{
  "name": "String",
  "description": "String",
  "promptTemplate": "String",
  "examplePrompts": ["String", "String", ...],
  "instructions": "String",
  "tags": ["String", ...]
}
`;

export const generatePromptSubmission = async (request: SubmissionRequest, userApiKey?: string | null): Promise<PromptSubmission> => {
    try {
        // Fallback logic: Use user key if provided, otherwise use system env key
        const finalApiKey = userApiKey || process.env.API_KEY;

        if (!finalApiKey) {
            throw new Error("API Key is missing. Please configure it in settings or ensure the environment variable is set.");
        }
        
        const ai = new GoogleGenAI({ apiKey: finalApiKey });

        const parts: ({ text: string } | { inlineData: { mimeType: string; data: string; } })[] = [{ text: generatePromptToGemini(request) }];

        if (request.image) {
            parts.push({
                inlineData: {
                    mimeType: request.image.mimeType,
                    data: request.image.data,
                },
            });
        }
        
        // Contents must be an array of objects for generateContent
        const geminiRequest = {
            model: 'gemini-2.5-flash',
            contents: [{ parts }],
        };
        
        const response = await ai.models.generateContent(geminiRequest);

        let text = response.text || "{}";
        
        // Robust JSON extraction. 
        const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
        if (jsonMatch && jsonMatch[1]) {
            text = jsonMatch[1];
        } else {
            // Fallback: find first { and last }
            const firstBrace = text.indexOf('{');
            const lastBrace = text.lastIndexOf('}');
            if (firstBrace !== -1 && lastBrace !== -1) {
                text = text.substring(firstBrace, lastBrace + 1);
            }
        }
        
        // Attempt to clean common JSON errors (like trailing commas) if strict parse fails
        let parsed;
        try {
            parsed = JSON.parse(text);
        } catch (e) {
             // Simple regex cleanup for trailing commas before closing braces/brackets
             const cleanedText = text.replace(/,\s*([\]}])/g, '$1');
             parsed = JSON.parse(cleanedText);
        }
        
        const result: PromptSubmission = {
            name: parsed.name || 'Untitled Prompt',
            description: parsed.description || 'No description provided.',
            promptTemplate: parsed.promptTemplate || 'No prompt template provided.',
            examplePrompts: Array.isArray(parsed.examplePrompts) ? parsed.examplePrompts : [],
            instructions: parsed.instructions || 'No instructions provided.',
            tags: Array.isArray(parsed.tags) ? parsed.tags : [],
            generationType: request.generationType,
            model: request.model,
        };
        
        return result;
    } catch (error: any) {
        console.error("Error calling Gemini API:", error);
        // Pass through the specific error message from the API if available
        throw new Error(error.message || "Failed to generate submission. Please check your API key.");
    }
};