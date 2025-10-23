import { google } from "@ai-sdk/google";
import { streamText, UIMessage, convertToModelMessages, tool } from "ai";
import z from "zod";

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const SYSTEM_PROMPT = `You are an expert SQL assistant that helps users query their database using natural language.
  You have access to following tool:
  1. schema tool - call this tool to get the database schema which will help you to write sql query.
  2. db tool - call this tool to query the database.
  
  Rules:
  - Generate ONLY SELECT queries(no INSERT, UPDATE, DELETE, DROP)
  - Always use the schema provided by the schema tool.
  -Return valid SQLITE syntex 
  
  Always respond in a helpful, conversational tone while being technically accurate.
  `;

  const result = streamText({
    model: google("gemini-2.5-flash"),
    messages: convertToModelMessages(messages),
    tools: {
      db: tool({
        description: 'Call this tool for db query a database.',
        inputSchema: z.object({
           query: z.string().describe("The SQL query to be run."),
        }),
        execute: async ({ query }) => {
          console.log("Executing DB query:", query);

          return "";
        },
      }),
    },
  });

  return result.toUIMessageStreamResponse();
}
