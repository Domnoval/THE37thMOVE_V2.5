/**
 * @fileoverview Gemini Service for AI Creativity Playground
 *
 * This service encapsulates all interactions with the Google Gemini API,
 * providing a robust and consistent interface for generating content.
 * It includes features like model fallback for billing issues,
 * structured response handling, and error management.
 *
 * @version 1.1.0
 * @author Jules
 * @date 2025-09-09
 */

import {
  GoogleGenerativeAI,
  GenerationConfig,
  SafetySetting,
  HarmCategory,
  HarmBlockThreshold,
  GenerateContentResult,
} from '@google/generative-ai';

/**
 * Represents the structured response from the Gemini API.
 */
export interface GeminiResponse {
  success: boolean;
  text?: string;
  error?: string;
  modelUsed?: string;
}

/**
 * Configuration for a single Gemini API request.
 */
export interface GeminiRequestConfig {
  prompt: string;
  temperature?: number;
  maxOutputTokens?: number;
  topK?: number;
  topP?: number;
}

/**
 * Service class for interacting with the Google Gemini API.
 */
export class GeminiService {
  private genAI: GoogleGenerativeAI;
  private primaryModelName = 'gemini-1.5-pro-latest';
  private fallbackModelName = 'gemini-1.5-flash-latest';

  /**
   * Initializes the GeminiService with the provided API key.
   * @param apiKey The Google AI API key.
   */
  constructor(apiKey: string) {
    if (!apiKey) {
      throw new Error('Gemini API key is required.');
    }
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  /**
   * Generates content using the Gemini API with a primary and fallback model.
   *
   * @param config The configuration for the content generation request.
   * @returns A promise that resolves to a structured GeminiResponse.
   */
  async generateContent(config: GeminiRequestConfig): Promise<GeminiResponse> {
    try {
      // First, try the primary (e.g., paid, more powerful) model
      return await this.generateWithModel(this.primaryModelName, config);
    } catch (error) {
      console.warn(`Primary model (${this.primaryModelName}) failed. Error: ${error.message}`);

      // Check if the error indicates a billing issue
      if (this.isBillingError(error)) {
        console.log(`Billing issue detected. Falling back to ${this.fallbackModelName}.`);
        try {
          // If it's a billing issue, try the fallback (e.g., free) model
          return await this.generateWithModel(this.fallbackModelName, config);
        } catch (fallbackError) {
          console.error(`Fallback model (${this.fallbackModelName}) also failed.`, fallbackError);
          return { success: false, error: fallbackError.message, modelUsed: this.fallbackModelName };
        }
      }

      // For non-billing errors, return the original error
      return { success: false, error: error.message, modelUsed: this.primaryModelName };
    }
  }

  /**
   * Helper function to generate content with a specific model.
   */
  private async generateWithModel(modelName: string, config: GeminiRequestConfig): Promise<GeminiResponse> {
    const model = this.genAI.getGenerativeModel({ model: modelName });

    const generationConfig: GenerationConfig = {
      temperature: config.temperature ?? 0.7,
      maxOutputTokens: config.maxOutputTokens ?? 1024,
      topK: config.topK ?? 40,
      topP: config.topP ?? 0.95,
    };

    const safetySettings: SafetySetting[] = [
        { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
        { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
        { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
        { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    ];

    const result: GenerateContentResult = await model.generateContent({
        contents: [{ role: "user", parts: [{text: config.prompt}]}],
        generationConfig,
        safetySettings
    });

    const response = result.response;
    const text = response.text();

    if (!text) {
        throw new Error('No text generated from the model.');
    }

    return { success: true, text, modelUsed: modelName };
  }

  /**
   * Checks if the error is related to billing.
   * This is a simple check; a real implementation might need to be more robust.
   */
  private isBillingError(error: any): boolean {
    const errorMessage = error.message?.toLowerCase() || '';
    return errorMessage.includes('billing') || errorMessage.includes('quota');
  }
}

// Example of how to use the service:
/*
async function main() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("Please set the GEMINI_API_KEY environment variable.");
    return;
  }

  const geminiService = new GeminiService(apiKey);

  const response = await geminiService.generateContent({
    prompt: "Tell me a story about a brave little robot.",
  });

  if (response.success) {
    console.log("Generated text:", response.text);
    console.log("Model used:", response.modelUsed);
  } else {
    console.error("Error generating content:", response.error);
    console.log("Attempted model:", response.modelUsed);
  }
}

main();
*/
