const fs = require('fs');
let code = fs.readFileSync('scripts/language.js', 'utf8');

// Mock browser environment
const window = { Medikiosk: { recognition: null } };
const localStorage = { getItem: () => 'en' };
const document = { documentElement: { dir: '', lang: '' }, querySelectorAll: () => [] };

eval(code);

const lm = new LanguageManager();
console.log('Total EN keys:', Object.keys(lm.translations.en).length);
console.log('Total HI keys:', Object.keys(lm.translations.hi).length);
console.log('Total BN keys:', Object.keys(lm.translations.bn).length);

const enKeys = Object.keys(lm.translations.en);
const hiKeys = Object.keys(lm.translations.hi);
const bnKeys = Object.keys(lm.translations.bn);

const missingHi = enKeys.filter(k => !hiKeys.includes(k));
const missingBn = enKeys.filter(k => !bnKeys.includes(k));

console.log('\nMissing HI keys:', missingHi.length);
console.log('Missing BN keys:', missingBn.length);

fs.writeFileSync('missing.json', JSON.stringify({
  en: lm.translations.en,
  hi_missing: missingHi,
  bn_missing: missingBn
}, null, 2));
console.log('Wrote missing.json');
