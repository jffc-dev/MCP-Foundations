import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const NWS_API_BASE = "https://api.weather.gov";
const USER_AGENT = "weather-app/1.0";

// Create server instance
const server = new McpServer({
  name: "weather",
  version: "1.0.0",
});

server.registerTool('add-numbers', {
    description: "Adds two numbers together",
    inputSchema: z.object({
      a: z.number().describe("The first number to add"),
      b: z.number().describe("The second number to add")
    }),
}, async ({ a, b }) => {
  return {
    content: [{ type: "text", text: String(a + b) }]
  };
});

server.registerTool('get-github-repos', {
    description: "Get a list of public GitHub repositories for a given user",
    inputSchema: z.object({
        username: z.string().describe("The GitHub username")
    }),
}, async ({ username }) => {
    const response = await fetch(`https://api.github.com/users/${username}/repos`, {
        headers: {
            'User-Agent': USER_AGENT
        }
    });

    if(!response.ok) throw new Error(`Failed to fetch repos for user ${username}: ${response.statusText}`);

    const respos = await response.json();
    const reposList = respos.map((repo: any, i: number) => `${i + 1}. ${repo.name}`).join("\n\n");

    return {
        content: [{ type: "text", text: String(reposList) }]
    };
});

async function main () {
    const transport = new StdioServerTransport();
    await server.connect(transport);
}

main().catch((error) => {
    console.error("Error starting server:", error);
    process.exit(1);
});