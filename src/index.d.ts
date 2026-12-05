export type Possessor = '1sg' | '2sg' | '2sg-formal' | '3' | '1pl' | '2pl';
export type Case = 'genitive' | 'accusative' | 'dative' | 'locative' | 'ablative' | 'similitude' | 'equative';
export type Harmony = 'back' | 'front';

export interface InflectOptions {
  /** Add the plural ‑لار/‑لەر. */
  plural?: boolean;
  /** Add a possessive suffix (‑ىم، ‑ىڭ، ‑ىڭىز، ‑ى/‑سى، ‑ىمىز، ‑ىڭلار). */
  possessor?: Possessor;
  /** Add a case suffix. */
  case?: Case;
  /** Force the vowel-harmony class instead of deriving it from the spelling. */
  harmony?: Harmony;
  /** Force (true) or block (false) raising of the stem's last ا/ە before a vowel-initial suffix. */
  raise?: boolean;
}

export interface InflectionResult {
  /** The inflected word. */
  form: string;
  /** The stem as given. */
  stem: string;
  /** The (possibly changed) stem followed by each suffix. */
  parts: string[];
  /** The harmony class used. */
  harmony: Harmony;
  /** Choices the rules could not settle with confidence; empty when every choice is certain. */
  uncertain: string[];
}

export interface HarmonyResult {
  harmony: Harmony;
  /** false when the class is a default guess. */
  certain: boolean;
  reason: string;
}

export interface RaisingDecision {
  raise: boolean;
  certain: boolean;
  reason?: string;
}

export const POSSESSORS: readonly Possessor[];
export const CASES: readonly Case[];

export function inflect(stem: string, options?: InflectOptions): string;
export function inflectNoun(stem: string, options?: InflectOptions): InflectionResult;
export function pluralOf(stem: string, options?: Omit<InflectOptions, 'plural'>): string;
export function possessive(stem: string, possessor: Possessor, options?: Omit<InflectOptions, 'possessor'>): string;
export function withCase(stem: string, grammaticalCase: Case, options?: Omit<InflectOptions, 'case'>): string;
export function harmony(stem: string): HarmonyResult;
export function innerRaising(stem: string): RaisingDecision;
export function finalRaising(stem: string): RaisingDecision;

export const KNOWN_HARMONY: Readonly<Record<string, Harmony>>;
export const ELISION: Readonly<Record<string, string>>;
export const VOICELESS: ReadonlySet<string>;
export const FINAL_VOWEL_KEEPS: ReadonlySet<string>;
export const INNER_KEEPS: ReadonlySet<string>;
export const ONE_SYLLABLE_A_KEEPS: ReadonlySet<string>;
