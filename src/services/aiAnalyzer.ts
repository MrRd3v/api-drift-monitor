import { GoogleGenerativeAI } from "@google/generative-ai";
import * as dotenv from "dotenv";
import { SchemaDiff } from "./diffEngine.js";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export interface AIAnalysis {
  severity: "BREAKING" | "NON_BREAKING" | "INFO";
  summary: string;
  recommendedAction: string;
}

/**
 * Analyzes a structural diff using Gemini AI to determine impact and recommendations.
 */
export async function analyzeSchemaDiff(diffResult: SchemaDiff): Promise<AIAnalysis> {
  const model = genAI.getGenerativeModel({
    model: "gemini-3.6-flash",
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const prompt = `
    Analyze the following API schema diff and determine its impact.
    Return a JSON object with:
    - severity: "BREAKING" if fields were removed or types changed, "NON_BREAKING" if only fields were added, or "INFO" if no changes.
    - summary: A concise explanation of the changes.
    - recommendedAction: Specific instructions for the client (e.g., "Update models", "Check for possible errors in consumers").

    Schema Diff:
    ${JSON.stringify(diffResult, null, 2)}
  `;

  const result = await model.generateContent(prompt);
  const response = result.response;
  const text = response.text();
  
  return JSON.parse(text) as AIAnalysis;
}
