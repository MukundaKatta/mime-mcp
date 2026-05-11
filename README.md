# mime-mcp

[![npm](https://img.shields.io/npm/v/@mukundakatta/mime-mcp.svg)](https://www.npmjs.com/package/@mukundakatta/mime-mcp)
[![mcp](https://img.shields.io/badge/protocol-MCP-blue.svg)](https://modelcontextprotocol.io)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

MCP server: look up MIME content-types from file extensions and vice versa.
Backed by the IANA MIME types database (via the `mime` package).

## Tools

### `from_extension`

```json
{ "ext": "report.pdf" }
```

→ `{ "content_type": "application/pdf" }`

Accepts a bare extension (`"json"`), a dotted extension (`".json"`), or a
full filename. Returns `null` if unknown.

### `to_extension`

```json
{ "content_type": "application/json" }
```

→ `{ "ext": "json" }`

## Configure

```json
{ "mcpServers": { "mime": { "command": "npx", "args": ["-y", "@mukundakatta/mime-mcp"] } } }
```

## License

MIT.
