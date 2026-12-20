#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { loadContract } from './contract.mjs';

const { read, version, manifest, registry } = loadContract();
const server = new McpServer({ name: 'web-hig', version });
const purposes = {
  reading_or_storytelling: 'content',
  browsing_or_transacting: 'commerce',
  operating_or_creating: 'application',
  signing_in_or_recovering_access: 'auth',
};
const result = (data) => ({
  content: [{ type: 'text', text: JSON.stringify({ version, ...data }) }],
});
const unknown = (message) => ({
  isError: true,
  content: [{ type: 'text', text: message }],
});
const lookup = { annotations: { readOnlyHint: true, openWorldHint: false } };

server.registerTool(
  'resolve_archetype',
  {
    ...lookup,
    description:
      'Resolve one route by its primary user task. For mixed products, call separately for each route.',
    inputSchema: { purpose: z.enum(Object.keys(purposes)) },
  },
  ({ purpose }) => {
    const archetype = purposes[purpose];
    return result({ archetype, ...manifest.archetype_packs[archetype] });
  },
);

server.registerTool(
  'get_rule',
  {
    ...lookup,
    description:
      'Look up one canonical HIG rule by ID, including the module to load for its wording.',
    inputSchema: { id: z.string().regex(/^HIG-[A-Z0-9]+-\d{3}$/) },
  },
  ({ id }) =>
    Object.hasOwn(registry.rules, id)
      ? result({ id, ...registry.rules[id] })
      : unknown('Unknown Web HIG rule ' + id),
);

server.registerTool(
  'load_topic_module',
  {
    ...lookup,
    description: 'Load a pinned rule module by manifest key. Omit topic to list available modules.',
    inputSchema: { topic: z.string().optional() },
  },
  ({ topic }) => {
    if (!topic) return result({ topics: Object.keys(manifest.modules) });
    if (!Object.hasOwn(manifest.modules, topic)) return unknown('Unknown Web HIG topic ' + topic);
    const { file, rules } = manifest.modules[topic];
    return result({ topic, file, rules, markdown: read(file) });
  },
);

await server.connect(new StdioServerTransport());
