import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inflect, inflectNoun, harmony, pluralOf, possessive, withCase, finalRaising, innerRaising } from '../src/index.js';

// Every expected form below occurs in Uyghur Wikipedia (counts in brackets are
// from the 60,000-word frequency list) and beats its rivals there.
const ATTESTED = [
  // case, harmony and voicing
  ['كىتاب', { case: 'dative' }, 'كىتابقا'],
  ['تاغ', { case: 'locative' }, 'تاغدا'],
  ['يۈرەك', { case: 'dative' }, 'يۈرەككە'],
  ['بالا', { case: 'dative' }, 'بالىغا'],
  ['دۇنيا', { case: 'locative' }, 'دۇنيادا'],
  ['ئىش', { case: 'dative' }, 'ئىشقا'],
  ['تىل', { case: 'dative' }, 'تىلغا'],
  ['بىز', { case: 'dative' }, 'بىزگە'],
  ['ئىز', { case: 'locative' }, 'ئىزدا'],
  ['بالا', { case: 'similitude' }, 'بالىدەك'],
  // possessives
  ['بالا', { possessor: '3' }, 'بالىسى'],
  ['ئانا', { possessor: '1sg' }, 'ئانام'],
  ['ئانا', { possessor: '1pl' }, 'ئانىمىز'],
  ['بالا', { possessor: '2sg-formal' }, 'بالىڭىز'],
  ['مەكتەپ', { possessor: '3' }, 'مەكتىپى'],
  ['كىتاب', { possessor: '3' }, 'كىتابى'],
  ['دوست', { possessor: '1sg' }, 'دوستۇم'],
  ['ئۆي', { possessor: '1sg' }, 'ئۆيۈم'],
  ['قول', { possessor: '2sg' }, 'قولۇڭ'],
  ['قول', { possessor: '1pl' }, 'قولىمىز'],
  ['ئوغۇل', { possessor: '1sg' }, 'ئوغلۇم'],
  ['كۆڭۈل', { possessor: '3' }, 'كۆڭلى'],
  ['ئېغىز', { possessor: '3' }, 'ئېغىزى'],
  ['يەر', { possessor: '3' }, 'يېرى'],
  ['باش', { possessor: '3' }, 'بېشى'],
  ['سەۋەب', { possessor: '3' }, 'سەۋەبى'],
  // plural and combinations
  ['كىشى', { plural: true, case: 'dative' }, 'كىشىلەرگە'],
  ['كىتاب', { plural: true, case: 'accusative' }, 'كىتابلارنى'],
  ['كىتاب', { plural: true, possessor: '3' }, 'كىتابلىرى'],
  ['كىتاب', { possessor: '3', case: 'dative' }, 'كىتابىغا'],
  ['ئۆي', { possessor: '3', case: 'locative' }, 'ئۆيىدە'],
  ['شەھەر', { possessor: '3', case: 'dative' }, 'شەھىرىگە'],
  ['دۆلەت', { possessor: '1pl', case: 'locative' }, 'دۆلىتىمىزدە'],
  ['يۇرت', { possessor: '1pl', case: 'dative' }, 'يۇرتىمىزغا'],
  ['ئانا', { possessor: '1sg', case: 'dative' }, 'ئانامغا'],
  ['مەنبە', { plural: true }, 'مەنبەلەر'],
  ['ئەزا', { plural: true }, 'ئەزالار'],
  ['ئۇيغۇرچە', { case: 'dative' }, 'ئۇيغۇرچىغا'],
];

test('reproduces corpus-attested forms', () => {
  for (const [stem, options, expected] of ATTESTED) {
    assert.equal(inflect(stem, options), expected, `${stem} ${JSON.stringify(options)}`);
  }
});

test('the README example', () => {
  assert.equal(inflect('كىتاب', { plural: true, possessor: '1pl', case: 'dative' }), 'كىتابلىرىمىزغا');
});

test('harmony', () => {
  assert.deepEqual([harmony('كىتاب').harmony, harmony('مەكتەپ').harmony, harmony('ئۆي').harmony], ['back', 'front', 'front']);
  assert.equal(harmony('ئىش').harmony, 'back');
  assert.equal(harmony('ئىچىدىكى').harmony, 'front');
  const guess = harmony('سىلى');
  assert.equal(guess.certain, false);
});

test('uncertain choices are reported, and overrides are honoured', () => {
  const r = inflectNoun('سىلى', { case: 'dative' });
  assert.ok(r.uncertain.length > 0);
  assert.equal(inflect('سىلى', { case: 'dative', harmony: 'front' }), 'سىلىگە');
  assert.equal(inflect('سان', { possessor: '3' }), 'سانى');
  assert.equal(inflect('مەكتەپ', { possessor: '3', raise: false }), 'مەكتەپى');
});

test('raising decisions', () => {
  assert.equal(finalRaising('بالا').raise, true);
  assert.equal(finalRaising('دۇنيا').raise, false);
  assert.equal(finalRaising('ناھىيە').raise, true);
  assert.equal(finalRaising('مەنىيە').certain, false);
  assert.equal(innerRaising('مەكتەپ').raise, true);
  assert.equal(innerRaising('يول').raise, false);
  assert.equal(innerRaising('سەۋەب').raise, false);
});

test('helpers and input validation', () => {
  assert.equal(pluralOf('بالا'), 'بالىلار');
  assert.equal(possessive('كىتاب', '1sg'), 'كىتابىم');
  assert.equal(withCase('ئۆي', 'ablative'), 'ئۆيدىن');
  assert.throws(() => inflect('كىتاب', { case: 'vocative' }));
  assert.throws(() => inflect('كىتاب', { possessor: '4' }));
});
