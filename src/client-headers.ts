import { BUILD_CLI_VERSION } from './build-constants.js';

/**
 * Headers that tell the PinSay server which client is calling (channel usage counts, SPEC AC1).
 * Operational metadata only: the CLI version, the top-level command name, the IANA time zone and the
 * Node major version + OS family. Never arguments, paths, repo names or tokens.
 */
let currentCommand: string | undefined;

/** Set once in main() from the first positional (e.g. `init`, `apply`, `mcp`). */
export function setClientCommand(command: string | undefined): void {
  currentCommand = command && /^[a-z][a-z0-9-]{0,39}$/.test(command) ? command : undefined;
}

function timeZone(): string | undefined {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return tz && tz.length <= 64 ? tz : undefined;
  } catch {
    return undefined;
  }
}

export function userAgent(): string {
  const nodeMajor = process.versions.node.split('.')[0];
  return `@pinsay/cli/${BUILD_CLI_VERSION} (node ${nodeMajor}; ${process.platform})`;
}

export function clientHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'X-PinSay-Client': 'cli',
    'X-PinSay-Client-Version': BUILD_CLI_VERSION,
    'User-Agent': userAgent(),
  };
  if (currentCommand) headers['X-PinSay-Command'] = currentCommand;
  const tz = timeZone();
  if (tz) headers['X-PinSay-TZ'] = tz;
  return headers;
}
