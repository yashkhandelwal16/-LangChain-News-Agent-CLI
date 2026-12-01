# LangChain News Agent for Node.js

A terminal-based news assistant built with **Node.js**, **LangChain**, **Google Gemini**, and **SerpApi**. It accepts natural-language questions in an interactive CLI and uses Google News search when live or recent information is requested.

## Features

- Interactive terminal chat interface
- Google Gemini-powered responses
- Live Google News search through SerpApi
- Structured news results with title, source, snippet, link, and date
- Graceful handling of empty search results and API errors
- Environment-based API key configuration

## How It Works

1. `dotenv` loads credentials from `.env`.
2. `ChatGoogleGenerativeAI` creates a Gemini chat model.
3. LangChain creates an agent with a `get_latest_news` tool.
4. The tool calls SerpApi's `google_news` engine for the user's topic.
5. The five most relevant news results are passed back to the agent.
6. The agent combines the results with the user's question and prints the response in the terminal.

The main implementation is in [index.js](./index.js).

## Prerequisites

- Node.js 18 or newer
- npm
- A Google Gemini API key
- A SerpApi API key

## Installation

Clone the repository and enter the project directory:

```bash
git clone <repository-url>
cd langchain_agent_nodejs
```

Install the dependencies:

```bash
npm install
```

## Configuration

Create a `.env` file in the project root:

```dotenv
GOOGLE_API_KEY=your_google_gemini_api_key
SERPAPI_API_KEY=your_serpapi_api_key
```

| Variable | Required | Description |
| --- | :---: | --- |
| `GOOGLE_API_KEY` | Yes | API key for Google Gemini |
| `SERPAPI_API_KEY` | Yes | API key for SerpApi Google News searches |

Do not commit `.env` or place real API keys in source files. The existing [`.gitignore`](./.gitignore) excludes `.env`.

## Usage

Start the interactive chat:

```bash
node index.js
```

Example session:

```text
==================================================
🤖 LangChain News Agent CLI Ready!
Ask any question. Type 'exit' or 'quit' to end.
==================================================

╭─ You
│ What are today's biggest technology news stories?
╰───────────────────────────────────────────────────────────────────────────────

🤖 Agent:
[Current news summary based on Google News search results]
```

Type `exit` or `quit` to stop the program.

## Example Prompts

- “What is the latest news about artificial intelligence?”
- “Find recent updates about the global economy.”
- “Summarize today's top technology headlines.”
- “What happened in Formula 1 this week?”
- “Are there any recent reports about space exploration?”

## Project Structure

```text
langchain_agent_nodejs/
├── index.js          # CLI entry point, Gemini model, agent, and SerpApi tool
├── package.json      # Project metadata and dependencies
├── package-lock.json # Reproducible npm dependency versions
├── .env              # Local API keys (not committed)
├── .gitignore        # Ignored local files
└── README.md         # Project documentation
```

## Dependencies

- `langchain` - creates and runs the agent
- `@langchain/core` - provides the tool abstraction
- `@langchain/google-genai` - connects to Google Gemini
- `@langchain/community` - community LangChain integrations
- `serpapi` - calls the Google News search API
- `zod` - validates tool parameters
- `dotenv` - loads environment variables

## Troubleshooting

### Missing API key

Make sure `.env` exists in the project root and contains both variable names:

```text
GOOGLE_API_KEY=...
SERPAPI_API_KEY=...
```

Restart the process after changing `.env`.

### Model or API authentication error

- Verify that each API key is valid and active.
- Confirm that the Gemini API is enabled for the associated Google project.
- Check that the SerpApi account has available search capacity.

### `Cannot find package` or dependency error

Reinstall dependencies from the project root:

```bash
rm -rf node_modules
npm install
```

On Windows PowerShell, remove dependencies with:

```powershell
Remove-Item -Recurse -Force node_modules
npm install
```

### No news results

Try a narrower or more specific search query. The tool returns `"No news found for this topic."` when Google News has no usable `news_results`.

## Development

There is currently no separate test or build script. Run the application directly:

```bash
npm install
node index.js
```

This project uses ECMAScript modules, as specified by `"type": "module"` in `package.json`.

## Security

- Never commit `.env` or API credentials.
- Rotate a key immediately if it has been exposed.
- Avoid passing sensitive or private data in prompts.
- Apply application-level limits before exposing this CLI as a public service.
