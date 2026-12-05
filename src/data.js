/**
 * Letter classes and small word tables.
 *
 * Every rule and table entry here was checked against how often each competing
 * spelling occurs in the 60,000-word Uyghur Wikipedia frequency list
 * (@uyghurcommunity/spell-lexicon-wiki). The counts are quoted next to the
 * entries so a reader can audit them. None of this has been reviewed by a
 * native-speaker linguist yet.
 */

export const VOWELS = new Set(['ا', 'ە', 'و', 'ۇ', 'ۆ', 'ۈ', 'ې', 'ى']);
export const BACK_VOWELS = new Set(['ا', 'و', 'ۇ']);
export const FRONT_VOWELS = new Set(['ە', 'ۆ', 'ۈ']);
/** ى and ې occur in both back and front words, so they say nothing about harmony. */
export const NEUTRAL_VOWELS = new Set(['ى', 'ې']);

/**
 * Final letters after which suffixes take their voiceless form (‑قا/‑كە,
 * ‑تا/‑تە, ‑تىن). Final ب and د are pronounced voiceless and behave the same:
 * كىتابقا 180 / كىتابغا 0, كىتابتا 147 / كىتابدا 0, ئەۋلادقا 72 / ئەۋلادغا 0.
 * Final ھ too: ئاللاھتىن 164 / ئاللاھدىن 18, پادىشاھتىن 12 / 0.
 */
export const VOICELESS = new Set(['پ', 'ت', 'چ', 'خ', 'س', 'ش', 'ف', 'ق', 'ك', 'ب', 'د', 'ھ']);

/**
 * Stems whose vowels are only ى/ې and that contain none of ق غ خ ك گ, so
 * neither their vowels nor their consonants show the harmony class.
 * Evidence: inflected forms (plural, dative, locative) attested ≥ 10 times, of
 * which ≥ 95% take this class, e.g. ئىشلار 1131 / ئىشلەر 6, كىشىلەر 2021 / 0.
 */
export const KNOWN_HARMONY = Object.freeze({
  // front
  'بىر': 'front', 'بىز': 'front', 'سىز': 'front', 'بىلىم': 'front', 'ئىلىم': 'front',
  // back
  'يىل': 'back', 'مىڭ': 'back', 'ئىش': 'back', 'تىل': 'back', 'دىن': 'back',
  'دېڭىز': 'back', 'مېتىر': 'back', 'شېئىر': 'back', 'زېمىن': 'back', 'سىرت': 'back',
  'ئىت': 'back', 'ئىشچى': 'back', 'بېسىم': 'back', 'سىر': 'back', 'يىلتىز': 'back',
  'ئېتىز': 'back', 'شىر': 'back', 'تىزىم': 'back', 'ئىز': 'back',
  'مىسىر': 'back', 'بېيجىڭ': 'back', 'چىن': 'back', 'رىم': 'back', 'جىن': 'back', 'ھىندى': 'back',
});

/**
 * Stems that drop their last vowel before a vowel-initial suffix:
 * ئوغلى 1173 / ئوغۇلى 0, كۆڭلى 291 / 0, شەكلى 788 / 7, ئىسمى 1104 / 24,
 * ئەقلى 169 / 0, بۇرنى 25 / 0. Not ئېغىز (ئېغىزى 186 / ئېغزى 0).
 */
export const ELISION = Object.freeze({
  'ئوغۇل': 'ئوغل',
  'كۆڭۈل': 'كۆڭل',
  'شەكىل': 'شەكل',
  'ئىسىم': 'ئىسم',
  'ئەقىل': 'ئەقل',
  'بۇرۇن': 'بۇرن',
});

/** Endings whose last ا/ە always raises to ى before a vowel-initial suffix. */
export const ALWAYS_RAISING_ENDINGS = ['غان', 'قان', 'گەن', 'كەن', 'لار', 'لەر'];

/**
 * Stems whose final ا/ە does NOT raise to ى, against the general rule
 * (≥ 90% of ≥ 15 attested inflected forms keep it): مەنبەلەر 634 / 0,
 * ئەزالار 1084 / 0, جازا 2592 / 13. Mostly loanwords and names.
 */
export const FINAL_VOWEL_KEEPS = new Set([
  'مەنبە', 'خەلقئارا', 'ئىجرا', 'جازا', 'ياۋروپا', 'ياۋرۇپا', 'ھاۋا', 'خاتا', 'تەۋە', 'دەۋا', 'باھا', 'ئەزا',
  'دۇئا', 'ئابدۇللا', 'خۇدا', 'مۇداپىئە', 'ۋەقە', 'مۇسا', 'تائالا', 'بىنا', 'قەھۋە', 'مۇرەسسە', 'ئۆلىما',
  'ئەنقەرە', 'جاپا', 'ساھە', 'جۈمە', 'ئەيسا', 'كۇچا', 'ئىمزا', 'سادا', 'كانادا', 'بۇخارا', 'قەلئە', 'پەتىۋا',
  'ئائىشە', 'قاھىرە', 'ۋاپا', 'سىنا', 'تەقەززا', 'ئىملا', 'موسكۋا', 'پۇقرا', 'ساپا',
]);

/** Stems ending ‑يە whose final ە does raise (most ‑يە stems keep it): ناھىيىسى، پارتىيىسى. */
export const FINAL_YE_RAISES = new Set(['ناھىيە', 'پارتىيە', 'تەربىيە']);

/**
 * One-syllable stems with ا that keep it before a vowel-initial suffix
 * (most change it to ې: باش → بېشى 425 / 40, تاش → تېشى 283 / 0).
 */
export const ONE_SYLLABLE_A_KEEPS = new Set(['سان', 'خان', 'نام', 'جاي', 'باب', 'شاھ', 'تار', 'ياز', 'ئاغ']);

/**
 * Stems whose last ا/ە stays put before a vowel-initial suffix, against the
 * inner-raising rule: سەۋەبى 457 / سەۋىبى 0، قاغانى 88 / 0، جەمەتى 0 raised /
 * 162 kept across possessive forms. Mostly names, titles and Arabic loans.
 */
export const INNER_KEEPS = new Set([
  'ئەرەب', 'قاغان', 'خاقان', 'سەۋەب', 'مەسلىھەت', 'قەيسەر', 'مىجەز', 'جەمەت',
  'كاشغەر', 'جىيەن', 'ئەدەب', 'پىغان', 'نەسەب', 'بىڭتۇەن',
]);
