// The rulesets VAiR knows: the one list behind the dropdown next to the
// question, the tags and filter on Trending Questions, and which rulebooks
// ask-referee sends. Also imported by the website (src/RefereeLLM.jsx), so
// keep this file free of Deno and https:// imports.
import { SUBBUTEO } from './subbuteo.ts';

export const HIGH_SCHOOL = [/\bnfhs\b/i, /high[\s-]*schools?\b/i, /\bhs\b/i, /\bvarsity\b/i, /\bjv\b/i,
  /\bwiaa\b/i, /\bwoa\b/i, /\bosaa\b/i, /\bidhsaa\b/i, /\bcif\b/i, /\buil\b/i, /\bghsa\b/i,
  /\bfhsaa\b/i, /state association/i];
export const COLLEGE = [/\bncaa\b/i, /\bnaia\b/i, /\bcolleges?\b/i, /\bcollegiate\b/i, /\buniversity\b/i];
export const ECNL = [/\becnl\b/i, /elite clubs national/i];
export const EA = [/\bea\b/i, /elite academy/i];
export const N1 = [/\bn1\b/i, /national\s*(1|one)\b/i, /\bwpl\b/i, /washington premier/i];
export const MLS_NEXT = [/\bmls\b/i, /academy division/i];

export type Ruleset = {
  id: string;
  label: string; // dropdown
  tag: string; // short form on trending questions
  keyword: string; // naming this in a question loads the ruleset's rulebooks
  link: string;
};

export const DEFAULT_RULESET = 'ifab';

// In dropdown order.
export const RULESETS: Ruleset[] = [
  { id: 'ifab', label: 'IFAB Laws', tag: 'IFAB', keyword: '', link: 'https://www.theifab.com/laws/latest/' },
  { id: 'ecnl', label: 'ECNL', tag: 'ECNL', keyword: 'ECNL', link: 'https://www.theecnl.com/' },
  { id: 'ea', label: 'Elite Academy (EA)', tag: 'EA', keyword: 'EA', link: 'https://eliteacademyleague.com/' },
  { id: 'n1', label: 'National 1', tag: 'National 1', keyword: 'N1', link: 'https://national1league.org/' },
  { id: 'mls_next', label: 'MLS NEXT Academy', tag: 'MLS NEXT', keyword: 'MLS NEXT Academy Division', link: 'https://www.mlssoccer.com/mlsnext/academy-division/' },
  { id: 'nfhs', label: 'High School (NFHS)', tag: 'NFHS', keyword: 'NFHS', link: 'https://www.nfhs.org/sports/soccer/rules' },
  { id: 'wiaa', label: 'Washington HS (WIAA)', tag: 'WIAA', keyword: 'WIAA', link: 'https://www.mywiaa.wiaa.com/soccer-resources-welcome/' },
  { id: 'ncaa', label: 'College (NCAA)', tag: 'NCAA', keyword: 'NCAA', link: 'https://ncaaorg.s3.amazonaws.com/championships/sports/soccer/rules/PRXSO_RulesBook.pdf' },
  { id: 'subbuteo', label: 'Subbuteo', tag: 'Subbuteo', keyword: 'Subbuteo', link: 'https://www.englishsubbuteoassociation.com/' },
];

export const rulesetById = (id: unknown): Ruleset => RULESETS.find((r) => r.id === id) ?? RULESETS[0];

// The ruleset a text names, or IFAB when it names none. The order decides
// when several are named: Washington and college before generic high school.
export function detectRuleset(text: string): string {
  const has = (patterns: RegExp[]) => patterns.some((p) => p.test(text));
  if (SUBBUTEO.test(text)) return 'subbuteo';
  if (has(COLLEGE)) return 'ncaa';
  if (/\bwiaa\b/i.test(text) || (/\bwashington\b(?!\s+premier)/i.test(text) && has(HIGH_SCHOOL))) return 'wiaa';
  if (has(HIGH_SCHOOL)) return 'nfhs';
  if (has(ECNL)) return 'ecnl';
  if (has(EA)) return 'ea';
  if (has(N1)) return 'n1';
  if (has(MLS_NEXT)) return 'mls_next';
  return DEFAULT_RULESET;
}

// What a question is answered and tagged as: the dropdown's choice, except
// that on the IFAB default a league named in the question wins.
export const effectiveRuleset = (selected: unknown, question: string): string => {
  const { id } = rulesetById(selected);
  return id === DEFAULT_RULESET ? detectRuleset(question) : id;
};
