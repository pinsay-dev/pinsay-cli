/** `[GitHub #89]`, `[Jira WEB-123]`, `[ClickUp #86b2x9a1c]` `[Fareeqy #tsk-8f2a91]` or `[Mudeer #PIN-6]` for a comment linked to an issue tracker, else ''. Values are re-checked
 *  (positive integer / Jira key pattern / ClickUp id pattern): they are printed into prompts, so nothing else from the server gets through. */
const JIRA_KEY = /^[A-Z][A-Z0-9_]{0,49}-[1-9][0-9]{0,9}$/;
const CLICKUP_KEY = /^[A-Za-z0-9_-]{1,50}$/;
const FAREEQY_KEY = /^tsk-[A-Za-z0-9_-]{1,60}$/;
const MUDEER_KEY = /^[A-Za-z0-9]{1,10}-[0-9]{1,9}$/;

export function externalIssueTag(
  item: { externalIssue?: { provider?: unknown; number?: unknown; key?: unknown; state?: unknown } | null } | null | undefined,
): string {
  const ext = item?.externalIssue;
  if (!ext) return '';
  if (ext.provider === 'github') {
    const n = Number(ext.number);
    return Number.isInteger(n) && n > 0 ? `[GitHub #${n}]` : '';
  }
  if (ext.provider === 'jira' && typeof ext.key === 'string' && JIRA_KEY.test(ext.key)) {
    return `[Jira ${ext.key}]`;
  }
  if (ext.provider === 'clickup' && typeof ext.key === 'string' && CLICKUP_KEY.test(ext.key)) {
    return `[ClickUp #${ext.key}]`;
  }
  if (ext.provider === 'fareeqy' && typeof ext.key === 'string' && FAREEQY_KEY.test(ext.key)) {
    return `[Fareeqy #${ext.key}]`;
  }
  if (ext.provider === 'mudeer' && typeof ext.key === 'string' && MUDEER_KEY.test(ext.key)) {
    return `[Mudeer #${ext.key}]`;
  }
  return '';
}
