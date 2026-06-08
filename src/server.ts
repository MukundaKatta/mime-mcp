#!/usr/bin/env node
/**
 * mime MCP server. Two tools: `from_extension` and `to_extension`.
 *
 * Looks up the IANA-registered MIME content-type for a given file extension.
 * Backed by the `mime` npm package which bundles the IANA MIME types
 * database.
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import mime from 'mime';

const VERSION = '0.1.0';

/**
 * Return the MIME content-type for a bare extension (`"json"`, `".json"`, or
 * `"file.json"`). Returns null for unknown types or non-string input.
 */
export function fromExtension(input: string): string | null {
  if (typeof input !== 'string') return null;
  return mime.getType(input);
}

/**
 * Inverse: best-guess extension for a content-type (e.g. `"application/json" → "json"`).
 * Returns null for unknown content-types or non-string input.
 */
export function toExtension(contentType: string): string | null {
  if (typeof contentType !== 'string') return null;
  // `mime.getExtension("")` returns "" rather than null; normalise the empty /
  // falsy result so callers always get a real extension or null.
  return mime.getExtension(contentType) || null;
}

const server = new Server({ name: 'mime', version: VERSION }, { capabilities: { tools: {} } });

const TOOLS = [
  {
    name: 'from_extension',
    description:
      'Look up the MIME content-type for a file extension or filename. Returns null if unknown.',
    inputSchema: {
      type: 'object',
      properties: {
        ext: {
          type: 'string',
          description: 'Extension or filename (e.g. "json", ".png", "report.pdf").',
        },
      },
      required: ['ext'],
    },
  },
  {
    name: 'to_extension',
    description:
      'Return the best-guess file extension for a MIME content-type (e.g. "application/json" → "json"). Returns null if unknown.',
    inputSchema: {
      type: 'object',
      properties: { content_type: { type: 'string' } },
      required: ['content_type'],
    },
  },
] as const;

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args } = req.params;
  try {
    if (name === 'from_extension') {
      const ext = (args as Record<string, unknown> | undefined)?.ext;
      if (typeof ext !== 'string') {
        return errorResult('from_extension requires a string "ext" argument');
      }
      return jsonResult({ content_type: fromExtension(ext) });
    }
    if (name === 'to_extension') {
      const contentType = (args as Record<string, unknown> | undefined)?.content_type;
      if (typeof contentType !== 'string') {
        return errorResult('to_extension requires a string "content_type" argument');
      }
      return jsonResult({ ext: toExtension(contentType) });
    }
    return errorResult('unknown tool: ' + name);
  } catch (err) {
    return errorResult('mime tool failed: ' + (err as Error).message);
  }
});

function jsonResult(value: unknown) {
  return { content: [{ type: 'text', text: JSON.stringify(value, null, 2) }] };
}
function errorResult(message: string) {
  return { isError: true, content: [{ type: 'text', text: message }] };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  process.stderr.write(`mime MCP server v${VERSION} ready on stdio\n`);
}
