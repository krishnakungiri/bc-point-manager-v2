
import { GoogleGenAI } from "@google/genai";
import { Transaction } from "../types/models";
import { TransactionType } from "../types/enums";

// Helper to format currency
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
};

export const generateReportAnalysis = async (transactions: Transaction[], startDate: string, endDate: string): Promise<string> => {
  const apiKey = process.env.API_KEY;
  
  if (!apiKey) {
    return "API Key not found. Please provide a valid API Key to use AI features.";
  }

  const ai = new GoogleGenAI({ apiKey });
  
  // Prepare data summary
  const totalIn = transactions
    .filter(t => t.type === TransactionType.CASH_IN)
    .reduce((acc, t) => acc + t.amount, 0);
    
  const totalOut = transactions
    .filter(t => t.type === TransactionType.CASH_OUT)
    .reduce((acc, t) => acc + t.amount, 0);
    
  const totalComm = transactions.reduce((acc, t) => acc + t.commission, 0);
  
  const summary = `
    Report Period: ${startDate} to ${endDate}
    Total Transactions: ${transactions.length}
    Total Cash In: ${formatCurrency(totalIn)}
    Total Cash Out: ${formatCurrency(totalOut)}
    Total Commission Earned: ${formatCurrency(totalComm)}
    Net Flow: ${formatCurrency(totalIn - totalOut)}
  `;

  // Sample of recent transactions for context (limit to 20 to save tokens)
  const recentTx = transactions.slice(0, 20).map(t => 
    `- ${t.date.split('T')[0]}: ${t.type} of ${t.amount} by ${t.customerName} (${t.description || 'No desc'})`
  ).join('\n');

  const prompt = `
    You are a financial analyst for a Banking Correspondent (BC) Point. 
    Analyze the following transaction data summary and recent activity.
    
    Data Summary:
    ${summary}

    Recent Activity Sample:
    ${recentTx}

    Please provide:
    1. A brief executive summary of performance.
    2. Key observations on cash flow trends.
    3. Suggestion for improving commission earnings based on the mix.
    4. Keep the tone professional and encouraging.
    5. Keep it under 200 words.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to generate analysis. Please try again later.";
  }
};
