/**
 * @uyghurcommunity/grammar — Uyghur noun inflection that follows the language's
 * vowel harmony, voicing, vowel raising, rounding and elision rules.
 *
 *   inflect('كىتاب', { plural: true, possessor: '1pl', case: 'dative' })
 *   // → 'كىتابلىرىمىزغا' ("to our books")
 *
 * Every rule was checked against how often each competing spelling occurs in
 * Uyghur Wikipedia; anything the corpus could not settle is reported in
 * `inflectNoun(...).uncertain`.
 */

export { inflect, inflectNoun, pluralOf, possessive, withCase, innerRaising, finalRaising, POSSESSORS, CASES } from './noun.js';
export { harmony } from './harmony.js';
export { KNOWN_HARMONY, ELISION, VOICELESS, FINAL_VOWEL_KEEPS, INNER_KEEPS, ONE_SYLLABLE_A_KEEPS } from './data.js';
