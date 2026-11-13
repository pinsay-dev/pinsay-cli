// A short, safe label for the browser a comment was written in ("Chrome 131 · macOS").
// The user agent is page-supplied (untrusted): the label is built only from the fixed names below and ASCII
// digits, so no text from the page reaches the agent. Same rules as the API's BrowserLabel.cs and the
// dashboard's browser-label.ts; keep the three in step (same test vectors).
const BROWSERS: ReadonlyArray<readonly [string, RegExp]> = [
  ['Edge', /\bEdg(?:e|A|iOS)?\/([0-9]{1,4})/],
  ['Opera', /\bOPR\/([0-9]{1,4})/],
  ['Samsung Internet', /\bSamsungBrowser\/([0-9]{1,4})/],
  ['Firefox', /\b(?:Firefox|FxiOS)\/([0-9]{1,4})/],
  ['Chrome', /\b(?:HeadlessChrome|Chrome|CriOS)\/([0-9]{1,4})/],
  ['Safari', /\bVersion\/([0-9]{1,4})[^ ]* .*\bSafari\//],
];

function osLabel(ua: string): string | null {
  let m: RegExpExecArray | null;
  if ((m = /\b(?:iPhone|iPad|iPod)\b.*?\bOS ([0-9]{1,3})[_.]/.exec(ua))) return `iOS ${m[1]}`;
  if ((m = /\bAndroid ([0-9]{1,3})/.exec(ua))) return `Android ${m[1]}`;
  if (/\bCrOS\b/.test(ua)) return 'ChromeOS';
  if (/\bMac OS X\b/.test(ua)) return 'macOS';
  if (/\bWindows\b/.test(ua)) return 'Windows';
  if (/\bLinux\b/.test(ua)) return 'Linux';
  return null;
}

export function browserLabel(ua: unknown): string | null {
  if (typeof ua !== 'string' || ua.trim() === '') return null;
  // Printable ASCII only, so the JS and .NET regex engines (\b, ., line terminators) see the same text.
  const s = ua.slice(0, 512).replace(/[^\x20-\x7E]/g, ' ');
  let browser: string | null = null;
  for (const [name, re] of BROWSERS) {
    const m = re.exec(s);
    if (m) {
      browser = `${name} ${m[1]}`;
      break;
    }
  }
  const parts = [browser, osLabel(s)].filter((p): p is string => p !== null);
  return parts.length > 0 ? parts.join(' · ') : null;
}
