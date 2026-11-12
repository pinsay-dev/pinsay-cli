// Writes the expected outputs of the hosted MCP server's parity tests (pinsay-api/Tests/HostedMcpShapeTests.cs):
// the CLI's own shaping functions run on the hand-written inputs in pinsay-api/Tests/Fixtures/mcp/, with nothing
// saved to disk (`saved` = null). Run: cd pinsay-cli && npx tsx scripts/mcp-parity-fixtures.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_TOOLS } from '../src/mcp/schemas.js';
import { queueResult, reshapeComment, summaryItem } from '../src/mcp/tools.js';
import { resolveStatus, statusJson, unknownStatusError } from '../src/statuses.js';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'pinsay-api', 'Tests', 'Fixtures', 'mcp');
const read = (name: string): any => JSON.parse(readFileSync(join(dir, name), 'utf8'));
const write = (name: string, value: unknown): void =>
  writeFileSync(join(dir, name), JSON.stringify(value, null, 2) + '\n');

const statuses = read('statuses.input.json');
write('statuses.expected.json', {
  probes: statuses.probes.map((p: any) => statusJson(p, statuses.catalog)),
  resolve: statuses.unknown.map((input: string) => ({
    input,
    resolved: resolveStatus(input, statuses.catalog) ?? null,
    error: unknownStatusError(input, statuses.catalog),
  })),
});

const list = read('list.input.json');
write('list.expected.json', {
  items: (list.res?.items ?? []).map((item: any) => summaryItem(item, statuses.catalog)),
  page: list.res?.pagination?.pageNumber ?? list.page,
  totalPages: list.res?.pagination?.totalPages ?? 1,
});

for (const name of ['queue', 'queue-fallback']) {
  const input = read(`${name}.input.json`);
  const result = await queueResult(input.res, input.commitStyle, input.note, { memberRules: input.memberRules });
  write(`${name}.expected.json`, result);
}

const comment = read('comment.input.json');
write('comment.expected.json', reshapeComment(comment.raw, comment.raw?.page, null));


write(
  'cli-schemas.json',
  Object.fromEntries(ALL_TOOLS.map((t) => [t.name, t.inputSchema])),
);
