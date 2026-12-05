#!/usr/bin/env node
/**
 * Measure the inflection rules against Uyghur Wikipedia.
 *
 * For every frequent word in the 60,000-word frequency list
 * (@uyghurcommunity/spell-lexicon-wiki), and for each suffix pattern, this
 * generates the form the package chooses plus its plausible rivals: the other
 * harmony class, the other voicing, and the raised or unraised stem. When at
 * least one of them is attested (count ≥ MIN_ATTESTED), the choice counts as
 * correct if no rival is more frequent than it.
 *
 * Usage: npm run validate   (needs the dev dependency)
 * The word list is CC BY-SA 4.0; it is only read here, never shipped.
 */
import { loadWikiWordList } from '@uyghurcommunity/spell-lexicon-wiki';
import { inflectNoun } from '../src/index.js';

const MIN_STEM_COUNT = 20;
const MIN_ATTESTED = 5;
const PATTERNS = {
  'plural': { plural: true },
  '3rd possessive': { possessor: '3' },
  '1sg possessive': { possessor: '1sg' },
  'dative': { case: 'dative' },
  'locative': { case: 'locative' },
  'ablative': { case: 'ablative' },
  'plural + 3rd': { plural: true, possessor: '3' },
  '3rd + dative': { possessor: '3', case: 'dative' },
};
const VOICING = { 'غا': 'قا', 'قا': 'غا', 'گە': 'كە', 'كە': 'گە', 'دا': 'تا', 'تا': 'دا', 'دە': 'تە', 'تە': 'دە', 'دىن': 'تىن', 'تىن': 'دىن' };

const { words, frequencies } = await loadWikiWordList();
const count = (w) => frequencies.get(w) ?? 0;
const stems = words.filter((w) => count(w) >= MIN_STEM_COUNT && w.length >= 2);

const results = {};
for (const [name, options] of Object.entries(PATTERNS)) {
  const r = (results[name] = { certain: [0, 0], uncertain: [0, 0], wrong: [] });
  for (const stem of stems) {
    const chosen = inflectNoun(stem, options);
    const rivals = new Set();
    rivals.add(inflectNoun(stem, { ...options, harmony: chosen.harmony === 'back' ? 'front' : 'back' }).form);
    if (options.possessor) {
      for (const raise of [true, false]) rivals.add(inflectNoun(stem, { ...options, raise }).form);
    }
    const last = chosen.parts[chosen.parts.length - 1];
    if (VOICING[last]) rivals.add(chosen.parts.slice(0, -1).join('') + VOICING[last]);
    if (chosen.parts[0] !== stem) rivals.add(stem + chosen.parts.slice(1).join(''));
    rivals.delete(chosen.form);

    const best = Math.max(0, ...[...rivals].map(count));
    if (Math.max(count(chosen.form), best) < MIN_ATTESTED) continue;
    const bucket = chosen.uncertain.length ? r.uncertain : r.certain;
    const correct = count(chosen.form) >= best;
    bucket[0] += correct ? 1 : 0;
    bucket[1] += 1;
    if (!correct && !chosen.uncertain.length && r.wrong.length < 8) {
      const rival = [...rivals].sort((a, b) => count(b) - count(a))[0];
      r.wrong.push(`${chosen.form} ${count(chosen.form)} < ${rival} ${count(rival)}`);
    }
  }
}

const pct = ([ok, n]) => (n ? `${((100 * ok) / n).toFixed(1)}% of ${n}` : 'n/a');
console.log(`Stems: ${stems.length} words seen ≥ ${MIN_STEM_COUNT} times. A form is checked when it or a rival occurs ≥ ${MIN_ATTESTED} times.\n`);
for (const [name, r] of Object.entries(results)) {
  console.log(`${name.padEnd(16)} certain: ${pct(r.certain).padEnd(16)} flagged uncertain: ${pct(r.uncertain)}`);
  if (r.wrong.length) console.log(`  certain but beaten: ${r.wrong.join(' · ')}`);
}
