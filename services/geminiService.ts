
import { GoogleGenAI, Type } from "@google/genai";
import { ShortageAnalysis } from "../types";

const API_KEY = process.env.API_KEY || "";

export const analyzeShortage = async (medicineName: string): Promise<ShortageAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const prompt = `Analyze the current shortage situation for the medicine: ${medicineName}. 
  Investigate and provide a detailed breakdown of causes including demand spikes, supply chain delays, seasonal disease prevalence, and regulatory bottlenecks. 
  Use search grounding to find real-time news about this drug.
  
  Return the analysis in a structured format with:
  1. A primary cause summary.
  2. Severity level (Low/Moderate/High/Critical).
  3. Specific details on Demand Increase, Supply Delay, Seasonal Factors, and Regulatory Issues.
  4. 6 months of simulated data points for supply vs demand trends.
  5. List of common therapeutic alternatives.
  6. Estimated resolution timeframe.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          medicineName: { type: Type.STRING },
          primaryCause: { type: Type.STRING },
          severity: { type: Type.STRING },
          causes: {
            type: Type.OBJECT,
            properties: {
              demandIncrease: { type: Type.STRING },
              supplyDelay: { type: Type.STRING },
              seasonalFactors: { type: Type.STRING },
              regulatoryIssues: { type: Type.STRING }
            },
            required: ["demandIncrease", "supplyDelay", "seasonalFactors", "regulatoryIssues"]
          },
          trendData: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                demand: { type: Type.NUMBER },
                supply: { type: Type.NUMBER }
              },
              required: ["name", "demand", "supply"]
            }
          },
          therapeuticAlternatives: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          estimatedResolution: { type: Type.STRING }
        },
        required: ["medicineName", "primaryCause", "severity", "causes", "trendData", "therapeuticAlternatives", "estimatedResolution"]
      }
    }
  });

  const text = response.text;
  const parsedData = JSON.parse(text);
  
  // Extract search grounding sources if available
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const sources = groundingChunks
    .filter((chunk: any) => chunk.web)
    .map((chunk: any) => ({
      title: chunk.web.title,
      uri: chunk.web.uri
    }));

  return {
    ...parsedData,
    sources
  };
};
