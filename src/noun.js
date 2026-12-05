import { ALWAYS_RAISING_ENDINGS, ELISION, FINAL_VOWEL_KEEPS, FINAL_YE_RAISES, INNER_KEEPS, ONE_SYLLABLE_A_KEEPS, VOICELESS, VOWELS } from './data.js';
import { harmony as harmonyOf } from './harmony.js';

/** Possessors, in the order grammars list them. '3' covers his/her/its/their. */
export const POSSESSORS = Object.freeze(['1sg', '2sg', '2sg-formal', '3', '1pl', '2pl']);

/** Cases after the nominative (which has no suffix). */
export const CASES = Object.freeze(['genitive', 'accusative', 'dative', 'locative', 'ablative', 'similitude', 'equative']);

const vowelCount = (w) => [...w].filter((c) => VOWELS.has(c)).length;
const endsInVowel = (w) => VOWELS.has(w[w.length - 1]);

function lastVowelIndex(w) {
  for (let i = w.length - 1; i >= 0; i--) if (VOWELS.has(w[i])) return i;
  return -1;
}

/**
 * Whether a stem's final ا/ە becomes ى before a suffix, in words of two or
 * more syllables: بالىلار 945 / بالالار 5, ئائىلىدە 145 / 0. Not after ي
 * (دۇنيادا 768 / دۇنيىدا 0; ‑يە stems mostly keep it too), and not in the
 * words of FINAL_VOWEL_KEEPS (مەنبەلەر، ئەزالار).
 *
 * @returns {{raise: boolean, certain: boolean, reason?: string}}
 */
export function finalRaising(stem) {
  const last = stem[stem.length - 1];
  if ((last !== 'ا' && last !== 'ە') || vowelCount(stem) < 2) return { raise: false, certain: true };
  if (FINAL_VOWEL_KEEPS.has(stem)) return { raise: false, certain: true, reason: 'known to keep its final vowel' };
  if (FINAL_YE_RAISES.has(stem)) return { raise: true, certain: true, reason: 'known ‑يە stem that raises' };
  if (stem[stem.length - 2] === 'ي') {
    if (last === 'ا') return { raise: false, certain: true, reason: '‑يا keeps ا' };
    return { raise: false, certain: false, reason: '‑يە stems usually keep ە (about two in three in the corpus)' };
  }
  return { raise: true, certain: true, reason: 'final ا/ە raises to ى' };
}

const raiseFinal = (stem) => `${stem.slice(0, -1)}ى`;

/** The raised vowel: ې in a one-syllable stem (يەر → يېرى، باش → بېشى), else ى. */
const raisedVowel = (stem) => (vowelCount(stem) === 1 ? 'ې' : 'ى');

/**
 * Whether a consonant-final stem's last ا/ە becomes ى before a vowel-initial
 * suffix (مەكتەپ → مەكتىپى, but كىتاب → كىتابى). Measured on the corpus:
 * a final ە syllable raises ≈95% of the time; a final ا syllable depends on the
 * word, so those results are reported as uncertain.
 */
export function innerRaising(stem) {
  const i = lastVowelIndex(stem);
  const v = stem[i];
  if (v !== 'ا' && v !== 'ە') return { raise: false, certain: true, reason: 'last vowel is not ا/ە' };
  if (INNER_KEEPS.has(stem)) return { raise: false, certain: true, reason: 'known to keep its last vowel' };
  if (stem.length - 1 - i !== 1) return { raise: false, certain: true, reason: 'ends in two consonants' };
  if (vowelCount(stem) < 2) {
    // One syllable: ە → ې (يېرى 467 / 0، گېپى 114 / 0); ا → ې in most words (بېشى، تېشى، قېنى).
    if (v === 'ە') return { raise: true, certain: true, reason: 'one-syllable stem with ە' };
    if (ONE_SYLLABLE_A_KEEPS.has(stem)) return { raise: false, certain: true, reason: 'known to keep ا' };
    return { raise: true, certain: false, reason: 'one-syllable stem with ا: usually becomes ې, but some keep ا (سانى، نامى)' };
  }
  if (ALWAYS_RAISING_ENDINGS.some((e) => stem.endsWith(e))) return { raise: true, certain: true, reason: 'participle or plural ending' };
  if (v === 'ە') return { raise: true, certain: true, reason: 'final syllable with ە' };
  let j = i - 1;
  while (j >= 0 && !VOWELS.has(stem[j])) j--;
  if (stem[j] === 'و') return { raise: true, certain: false, reason: 'final ا syllable after و: usually raises' };
  return { raise: false, certain: false, reason: `final ا syllable after ${stem[j]}: usually keeps ا` };
}

/** Raise the last vowel if it is ا/ە; any other stem is returned unchanged. */
const raiseInner = (stem) => {
  const i = lastVowelIndex(stem);
  if (stem[i] !== 'ا' && stem[i] !== 'ە') return stem;
  return `${stem.slice(0, i)}${raisedVowel(stem)}${stem.slice(i + 1)}`;
};

/** ۇ after a back rounded vowel, ۈ after a front rounded one, else ى (دوستۇم، ئۆيۈم، كىتابىم). */
function roundedLinkVowel(stem) {
  const v = stem[lastVowelIndex(stem)];
  if (v === 'و' || v === 'ۇ') return 'ۇ';
  if (v === 'ۆ' || v === 'ۈ') return 'ۈ';
  return 'ى';
}

function possessiveSuffix(person, { afterVowel, back, link }) {
  const lar = back ? 'لار' : 'لەر';
  if (afterVowel) {
    return { '1sg': 'م', '2sg': 'ڭ', '2sg-formal': 'ڭىز', 3: 'سى', '1pl': 'مىز', '2pl': `ڭ${lar}` }[person];
  }
  return {
    '1sg': `${link}م`, // دوستۇم 113 / دوستىم 0
    '2sg': `${link}ڭ`, // قولۇڭ 30 / قولىڭ 0
    '2sg-formal': 'ىڭىز',
    3: 'ى',
    '1pl': 'ىمىز', // قولىمىز 19 / قولۇمىز 0
    '2pl': `${link}ڭ${lar}`,
  }[person];
}

function caseSuffix(grammaticalCase, word, back) {
  const last = word[word.length - 1];
  const voiceless = VOICELESS.has(last);
  switch (grammaticalCase) {
    case 'genitive': return 'نىڭ';
    case 'accusative': return 'نى';
    // After غ/گ the dative also takes its voiceless form: تاغقا 104 / تاغغا 0.
    case 'dative': return voiceless || last === 'غ' || last === 'گ' ? (back ? 'قا' : 'كە') : (back ? 'غا' : 'گە');
    case 'locative': return voiceless ? (back ? 'تا' : 'تە') : (back ? 'دا' : 'دە');
    case 'ablative': return voiceless ? 'تىن' : 'دىن';
    case 'similitude': return voiceless ? 'تەك' : 'دەك';
    case 'equative': return 'چە';
    default: throw new TypeError(`Unknown case "${grammaticalCase}". Use one of: ${CASES.join(', ')}.`);
  }
}

/**
 * @typedef {object} InflectOptions
 * @property {boolean} [plural]
 * @property {'1sg'|'2sg'|'2sg-formal'|'3'|'1pl'|'2pl'} [possessor]
 * @property {'genitive'|'accusative'|'dative'|'locative'|'ablative'|'similitude'|'equative'} [case]
 * @property {'back'|'front'} [harmony]  override the stem's harmony class
 * @property {boolean} [raise]           override whether the last ا/ە raises before a vowel-initial suffix
 *
 * @typedef {object} Inflection
 * @property {string} form            the inflected word
 * @property {string} stem
 * @property {string[]} parts         the stem as written in the form, then each suffix
 * @property {'back'|'front'} harmony
 * @property {string[]} uncertain     why the form might be wrong, if anything; empty when every rule was certain
 */

/**
 * Inflect a Uyghur noun: stem + plural + possessive + case, in that order,
 * with vowel harmony, voicing, vowel raising, rounding and elision applied.
 *
 * @param {string} stem  the dictionary form, in Uyghur Arabic script
 * @param {InflectOptions} [options]
 * @returns {Inflection}
 */
export function inflectNoun(stem, { plural = false, possessor, case: grammaticalCase, harmony, raise } = {}) {
  const base = String(stem ?? '').trim();
  if (!base) throw new TypeError('Give a noun stem.');
  if (/\s/.test(base)) throw new TypeError('Give a single word; inflect the last word of a phrase.');
  if (possessor !== undefined && !POSSESSORS.includes(String(possessor))) {
    throw new TypeError(`Unknown possessor "${possessor}". Use one of: ${POSSESSORS.join(', ')}.`);
  }
  const person = possessor === undefined ? undefined : String(possessor);
  if (grammaticalCase !== undefined && !CASES.includes(grammaticalCase)) caseSuffix(grammaticalCase, base, true);
  if (harmony !== undefined && harmony !== 'back' && harmony !== 'front') throw new TypeError('harmony must be "back" or "front".');

  const uncertain = [];
  let h = harmony ? { harmony, certain: true } : harmonyOf(base);
  // ‑چە is an invariant suffix, so an inflected ‑چە word follows the word before it:
  // ئۇيغۇرچىغا 145 / ئۇيغۇرچىگە 0، پارچىلار 29 / پارچىلەر 0.
  if (!harmony && base.endsWith('چە') && vowelCount(base) >= 2 && (plural || person || grammaticalCase)) {
    const before = harmonyOf(base.slice(0, -2));
    if (before.certain) h = { ...before, reason: '‑چە follows the word before it' };
  }
  if (!h.certain) uncertain.push(`harmony: ${h.reason}`);
  const back = h.harmony === 'back';

  let word = base;
  const suffixes = [];
  // The bare stem's final ا/ە raises before any suffix except a lone possessive ‑م/‑ڭ (ئانام 208 / ئانىم 0).
  const final = finalRaising(base);
  const bareFinalRaise = final.raise;
  if (!final.certain && (plural || person || grammaticalCase)) uncertain.push(`final vowel: ${final.reason}`);

  if (plural) {
    if (bareFinalRaise) word = raiseFinal(word);
    suffixes.push(back ? 'لار' : 'لەر');
  }

  if (person) {
    if (plural) {
      // كىتابلار + ى → كىتابلىرى (135 / كىتابلارى 0)
      suffixes[suffixes.length - 1] = 'لىر';
      suffixes.push(possessiveSuffix(person, { afterVowel: false, back, link: 'ى' }));
    } else if (endsInVowel(base)) {
      if (bareFinalRaise && person !== '1sg' && person !== '2sg' && person !== '2pl') word = raiseFinal(word);
      suffixes.push(possessiveSuffix(person, { afterVowel: true, back }));
    } else {
      if (Object.hasOwn(ELISION, base)) {
        word = ELISION[base];
      } else {
        const decision = raise === undefined ? innerRaising(base) : { raise, certain: true };
        if (!decision.certain) uncertain.push(`vowel raising: ${decision.reason}; pass { raise } to override`);
        if (decision.raise) word = raiseInner(word);
      }
      suffixes.push(possessiveSuffix(person, { afterVowel: false, back, link: roundedLinkVowel(word) }));
    }
    if (person === '2pl') uncertain.push('2pl possessive (‑ڭلار) is from standard grammar; it is not attested in the corpus used to check these rules');
    if (person === '2sg-formal' && !endsInVowel(base)) uncertain.push('2sg-formal after a consonant (‑ىڭىز) is not attested in the corpus used to check these rules');
  }

  if (grammaticalCase) {
    if (!plural && !person && bareFinalRaise) word = raiseFinal(word);
    const sofar = word + suffixes.join('');
    suffixes.push(caseSuffix(grammaticalCase, sofar, back));
  }

  return { form: word + suffixes.join(''), stem: base, parts: [word, ...suffixes], harmony: h.harmony, uncertain };
}

/**
 * The inflected form only. See `inflectNoun` for the options and for the
 * `uncertain` notes this drops.
 *
 * @param {string} stem
 * @param {InflectOptions} [options]
 * @returns {string}
 */
export function inflect(stem, options) {
  return inflectNoun(stem, options).form;
}

/** كىتاب → كىتابلار */
export const pluralOf = (stem, options) => inflect(stem, { ...options, plural: true });

/** كىتاب, '1sg' → كىتابىم */
export const possessive = (stem, possessor, options) => inflect(stem, { ...options, possessor });

/** كىتاب, 'dative' → كىتابقا */
export const withCase = (stem, grammaticalCase, options) => inflect(stem, { ...options, case: grammaticalCase });
