import { SITE_URL } from "infinite-zoom-fader/config";
import { Code, Command } from "./Code";

const MCP_URL = new URL("mcp", SITE_URL).href;

const TOOLS = [
  ["describe_component", "Reads these docs, all of them or one topic such as props or accessibility."],
  ["generate_snippet", "Writes a ready-to-paste component with the settings and photos you describe, and a link to preview them here."],
  ["check_settings", "Explains what a set of settings looks like and how long a full loop takes, and corrects anything out of range."],
] as const;

const localConfig = `{
  "mcpServers": {
    "infinite-zoom-fader": {
      "command": "npx",
      "args": ["-y", "infinite-zoom-fader"]
    }
  }
}`;

export function AiSection() {
  return (
    <section id="ai" className="section" aria-labelledby="ai-title">
      <div className="container container-narrow prose">
        <h2 id="ai-title">Use it with AI assistants</h2>
        <p>
          The package includes a Model Context Protocol (MCP) server, so assistants such as Claude, ChatGPT, Cursor and VS Code can read these
          docs and write working code with the component. Its tools only read documentation and write code. They change nothing, cost
          nothing and send nothing anywhere, and there is no sign-in.
        </p>

        <h3 id="hosted-server">Hosted server</h3>
        <p>Nothing to install. Add this address as a custom connector in Claude or ChatGPT, or as an HTTP server in your editor.</p>
        <Command command={MCP_URL} label="Copy address" prompt={false} />
        <p>In Claude Code:</p>
        <Command command={`claude mcp add --transport http infinite-zoom-fader ${MCP_URL}`} />

        <h3 id="local-server">Local server</h3>
        <p>
          The package runs the same server over stdio with <code>npx</code>, so it works offline and always matches the version you have
          installed.
        </p>
        <Command command="claude mcp add infinite-zoom-fader -- npx -y infinite-zoom-fader" />
        <p>For other assistants, add it to their MCP settings file:</p>
        <Code code={localConfig} copyLabel="Copy settings" title="mcp.json" />

        <h3 id="tools">Tools</h3>
        <div className="props">
          {TOOLS.map(([name, text]) => (
            <div className="prop" key={name}>
              <div className="prop-head">
                <code className="prop-name">{name}</code>
              </div>
              <p>{text}</p>
            </div>
          ))}
        </div>

        <h3 id="plain-docs">Plain text docs</h3>
        <p>
          The whole documentation is also one Markdown file at <a href="/llms.txt">/llms.txt</a>, which assistants can read without the
          server. The props are described as a JSON Schema in the package, at <code>infinite-zoom-fader/schema.json</code>, and{" "}
          <code>infinite-zoom-fader/config</code> exports the defaults, the validation and the code generator this page uses.
        </p>
      </div>
    </section>
  );
}
