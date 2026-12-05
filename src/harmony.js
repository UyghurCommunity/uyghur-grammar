import { BACK_VOWELS, FRONT_VOWELS, KNOWN_HARMONY } from './data.js';

/**
 * @typedef {object} HarmonyResult
 * @property {'back'|'front'} harmony
 * @property {boolean} certain   false when the class is a default guess
 * @property {string} reason     how it was decided
 */

/**
 * The vowel-harmony class of a stem: whether suffixes take their back form
 * (‑لار، ‑غا، ‑دا) or their front form (‑لەر، ‑گە، ‑دە).
 *
 * 1. Known stems (KNOWN_HARMONY) are looked up.
 * 2. Stems ending in ‑كى or ‑لىك are front (ئىچىدىكى، مۇمكىنچىلىك).
 * 3. Otherwise the last back (ا و ۇ) or front (ە ۆ ۈ) vowel decides.
 * 4. With only ى/ې, the consonants ق غ خ mean back, ك گ mean front.
 * 5. Otherwise the class can't be told from spelling: back is returned, since it
 *    is the more common class for such stems in the corpus, with certain: false.
 *
 * @param {string} stem
 * @returns {HarmonyResult}
 */
export function harmony(stem) {
  const word = String(stem ?? '').trim();
  if (Object.hasOwn(KNOWN_HARMONY, word)) return { harmony: KNOWN_HARMONY[word], certain: true, reason: 'known word' };
  if (word.endsWith('كى') || word.endsWith('لىك')) return { harmony: 'front', certain: true, reason: 'ends in ‑كى/‑لىك' };
  for (let i = word.length - 1; i >= 0; i--) {
    if (BACK_VOWELS.has(word[i])) return { harmony: 'back', certain: true, reason: `last vowel ${word[i]}` };
    if (FRONT_VOWELS.has(word[i])) return { harmony: 'front', certain: true, reason: `last vowel ${word[i]}` };
  }
  if (/[قغخ]/.test(word)) return { harmony: 'back', certain: true, reason: 'contains ق/غ/خ' };
  if (/[كگ]/.test(word)) return { harmony: 'front', certain: true, reason: 'contains ك/گ' };
  return { harmony: 'back', certain: false, reason: 'only ى/ې vowels: guessed back; pass { harmony } to override' };
}
