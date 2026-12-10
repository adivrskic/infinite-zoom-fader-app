// The hosted MCP server at /mcp. Assistants connect to https://infinite-zoom-fader.netlify.app/mcp
// to read the component's docs and write code with it. Every tool is read-only and needs no sign-in.
import { createFaderMcpServer } from "infinite-zoom-fader/mcp";

const mcp = createFaderMcpServer();

export default (request: Request): Promise<Response> => mcp.handle(request);

export const config = { path: "/mcp" };
