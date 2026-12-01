import dotenv from "dotenv";
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { z } from "zod";
import { tool } from "@langchain/core/tools";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { createAgent } from "langchain";
import { getJson } from "serpapi";

dotenv.config();

// 1. Define SerpApi Search Tool
const serpApiNewsTool = tool(
  async ({ query }) => {
    try {
      console.log(`\n🔍 [Searching Google News via SerpApi for: "${query}"]...\n`);

      const res = await getJson({
        engine: "google_news",
        q: query,
        api_key: process.env.SERPAPI_API_KEY,
      });

      const results = res.news_results || [];
      if (results.length === 0) return "No news found for this topic.";

      return results.slice(0, 5).map((item) => ({
        title: item.title,
        source: item.source?.name || "Unknown",
        snippet: item.snippet,
        link: item.link,
        date: item.date,
      }));
    } catch (error) {
      return `Failed to fetch news: ${error.message}`;
    }
  },
  {
    name: "get_latest_news",
    description: "REQUIRED for fetching live, real-time news headlines, recent articles, and current updates.",
    schema: z.object({
      query: z.string().describe("The search keyword or topic to get current news about."),
    }),
  }
);

// 2. Initialize Gemini Model
const model = new ChatGoogleGenerativeAI({
  model: "gemini-3.5-flash-lite",
  apiKey: process.env.GOOGLE_API_KEY,
  temperature: 0.1,
});

// 3. Create Agent with System Prompt
const agent = createAgent({
  model: model,
  tools: [serpApiNewsTool],
  prompt: "You are an AI news assistant. You MUST use the `get_latest_news` tool to fetch live articles whenever the user asks for news, updates, or current events.",
});

// 4. Interactive Terminal CLI Loop
async function startTerminalChat() {
  const rl = readline.createInterface({ input, output });

  console.log("==================================================");
  console.log("🤖 LangChain News Agent CLI Ready!");
  console.log("Ask any question. Type 'exit' or 'quit' to end.");
  console.log("==================================================\n");

  while (true) {
    const userInput = await rl.question("\n╭─ You\n│ ");
    output.write(`╰${"─".repeat(Math.max(1, (output.columns ?? 80) - 1))}\n`);

    // Check for exit command
    if (userInput.trim().toLowerCase() === "exit" || userInput.trim().toLowerCase() === "quit") {
      console.log("\n👋 Exiting chat. Goodbye!");
      rl.close();
      break;
    }

    if (!userInput.trim()) continue;

    try {
      const response = await agent.invoke({
        messages: [{ role: "user", content: userInput }],
      });

      const lastMessage = response.messages[response.messages.length - 1];
      console.log(`\n🤖 Agent:\n${lastMessage.content}`);
    } catch (err) {
      console.error(`\n❌ Error processing query: ${err.message}`);
    }
  }
}

startTerminalChat();
