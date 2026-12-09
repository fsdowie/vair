// How an AI answer is finished before anyone sees it: never cut off mid-word,
// and ending with links that work. The AI doesn't write links (that costs
// tokens and it can get them wrong); they're added here from the Law it cited
// and the rules it answered under. Used by ask-referee for new answers, by
// get-recent-questions for saved ones, and by the website (src/RefereeLLM.jsx)
// to show the links as buttons, so keep it free of Deno and https:// imports.
import { DEFAULT_RULESET, rulesetById, RULESETS } from './rulesets.ts';

const IFAB = 'https://www.theifab.com/laws/latest/';
// Index 0 is Law 1.
const LAWS = [
  ['The Field of Play', 'the-field-of-play'],
  ['The Ball', 'the-ball'],
  ['The Players', 'the-players'],
  ["The Players' Equipment", 'the-players-equipment'],
  ['The Referee', 'the-referee'],
  ['The Other Match Officials', 'the-other-match-officials'],
  ['The Duration of the Match', 'the-duration-of-the-match'],
  ['The Start and Restart of Play', 'the-start-and-restart-of-play'],
  ['The Ball In and Out of Play', 'the-ball-in-and-out-of-play'],
  ['Determining the Outcome of a Match', 'determining-the-outcome-of-a-match'],
  ['Offside', 'offside'],
  ['Fouls and Misconduct', 'fouls-and-misconduct'],
  ['Free Kicks', 'free-kicks'],
  ['The Penalty Kick', 'the-penalty-kick'],
  ['The Throw-in', 'the-throw-in'],
  ['The Goal Kick', 'the-goal-kick'],
  ['The Corner Kick', 'the-corner-kick'],
].map(([name, slug], i) => ({ label: `Read Law ${i + 1}: ${name}`, url: `${IFAB}${slug}/` }));

const LABELS = new Map([...LAWS, ...RULESETS.map((r) => ({ label: r.linkLabel, url: r.link }))].map((l) => [l.url, l.label]));

// The league's own rules first, then the first IFAB Law the answer cites.
function linksFor(text: string, ruleset: string): string[] {
  const { id, link } = rulesetById(ruleset);
  const law = id === 'subbuteo' ? undefined : LAWS[Number(text.match(/\bLaw (\d{1,2})\b/)?.[1]) - 1]?.url;
  if (id !== DEFAULT_RULESET) return law ? [link, law] : [link];
  if (law) return [law];
  // No Law to point at: the whole book, unless it isn't a ruling at all
  // (e.g. "who made VAiR?").
  return /\bLaws?\b|\bIFAB\b/.test(text) ? [link] : [];
}

// Back to the last complete sentence or bullet.
function trimToComplete(text: string): string {
  const lines = text.split('\n');
  const last = lines.pop() ?? '';
  const ends = [...last.matchAll(/[.!?]["')*”]*(?=\s)/g)]
    .filter((m) => !/(\b(e\.g|i\.e|vs|etc|approx|no)|^\s*\d+)$/i.test(last.slice(0, m.index)));
  const end = ends.at(-1);
  if (end) lines.push(last.slice(0, end.index + end[0].length));
  // Don't end on a heading or "for example:" with nothing under it
  while (lines.length > 0 && /^$|:\**$/.test(lines[lines.length - 1].trim())) lines.pop();
  return lines.join('\n').trimEnd() || `${text.trimEnd()}…`;
}

// truncated: the AI ran into its token limit. Safe to run on an answer that
// has already been finished.
export function finishAnswer(content: string, ruleset: string, truncated = false): string {
  let text = content.trim();
  // Answers saved before this file existed ended "… (more) <url>" when cut
  // off or, earlier still, just stopped.
  const marked = text.replace(/…? ?\(more\) https?:\/\/\S+$/, '');
  let cut = truncated || marked !== text;
  text = marked
    // A link on its own line ("Law 7: https://…"), or ending the last one
    .replace(/^(?:[^\n.!?:]{0,40}:)?[ \t]*https?:\/\/\S+[ \t]*$/gm, '')
    .replace(/[ \t]*[—–:-]?[ \t]*https?:\/\/\S+$/, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  cut ||= text.length > 600 && text === marked && /[a-z0-9,]$/i.test(text);
  if (cut) text = trimToComplete(text);
  const links = linksFor(text, ruleset);
  return links.length > 0 ? `${text}\n\n${links.join('\n')}` : text;
}

// The other way round, for showing: the text, and its closing links as buttons.
export function splitAnswer(content: string): { text: string; links: { url: string; label: string }[] } {
  const lines = content.trimEnd().split('\n');
  const links: { url: string; label: string }[] = [];
  while (lines.length > 0) {
    const url = lines[lines.length - 1].trim();
    const label = LABELS.get(url);
    if (!label) break;
    links.unshift({ url, label });
    lines.pop();
  }
  return { text: lines.join('\n').trimEnd(), links };
}
