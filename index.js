import dotenv from "dotenv";
import { z } from "zod";
import { tool } from "@langchain/core/tools";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { createAgent } from "langchain";
import { getJson } from "serpapi";

dotenv.config();

// 1. Define the SerpApi Search Tool using Zod schema
const serpApiNewsTool = tool(
  async ({ query }) => {
    try {
      // Execute live web search via SerpApi
      const res = await getJson({
        engine: "google_news",
        q: query,
        api_key: process.env.SERPAPI_API_KEY,
      });

      const results = res.news_results || [];
      if (results.length === 0) return "No news found for this topic.";

      // Return top 5 news headlines with links and sources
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
    description: "Fetches current news headlines, updates, and articles for a given topic or query.",
    schema: z.object({
      query: z.string().describe("The search keyword or topic to get current news about."),
    }),
  }
);

// 2. Initialize Gemini Model via LangChain
const model = new ChatGoogleGenerativeAI({
  model: "gemini-3.5-flash-lite",
  apiKey: process.env.GOOGLE_API_KEY,
  temperature: 0.2,
});

// 3. Create the Agent with Tools
const agent = createAgent({
  model: model,
  tools: [serpApiNewsTool],
});

// 4. Run the Agent
async function runAgent(userInput) {
  console.log(`\nUser: ${userInput}\n`);
  
  const response = await agent.invoke({
    messages: [{ role: "user", content: userInput }],
  });

  // Extract final text output from messages
  const lastMessage = response.messages[response.messages.length - 1];
  console.log(`Agent Response:\n${lastMessage.content}`);
}

// Example Execution
runAgent("there is url : https://github.com/yashkhandelwal16, go to url and give details of particular github account owner everything?");
