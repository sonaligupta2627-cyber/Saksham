'use strict';
const APP_VERSION = 'v9-30nov-1845';

/* =======================================================================
   SAKSHAM - a voice-only booth that fills a bank pay-in or withdrawal slip
   for people who cannot read or write.

   1. SCRIPT     every line the machine speaks, in one editable place
   2. HELPERS    numbers in words, understanding what the person says
   3. VOICE      speaking and listening (browser built-in, no API keys)
   4. UI         what the screen shows
   5. FLOW       the conversation, step by step
   6. PRESENTER  simulated sensor and passbook slot for the demo
   ======================================================================= */

/* ---------- 1. SCRIPT: every spoken line lives here ---------- */
const L = {
  namaste: { hi: 'नमस्ते।', en: 'Hello.' },

  askAction: {
    hi: 'आप क्या करना चाहेंगे? पैसे जमा कराना, या पैसे निकालना?',
    en: 'What would you like to do? Put money in, or take money out?'
  },
  explainAction: {
    hi: 'अगर आपको बैंक में पैसे डालने हैं, तो बताइए: जमा कराना। अगर बैंक से पैसे लेने हैं, तो बताइए: निकालना।',
    en: 'To put money in the bank, tell me "jama karana". To take money out, tell me "nikalna".'
  },
  depositChosen:  { hi: 'ठीक है। हम पैसे जमा कराने की पर्ची भरेंगे।', en: 'All right. We will fill the pay-in slip.' },
  withdrawChosen: { hi: 'ठीक है। हम पैसे निकालने की पर्ची भरेंगे।', en: 'All right. We will fill the withdrawal slip.' },

  askPassbook: {
    hi: 'कृपया अपनी पासबुक का पहला पन्ना खोलकर, नीचे के खांचे में रखिए।',
    en: 'Please open the first page of your passbook and place it in the slot below.'
  },
  explainPassbook: {
    hi: 'पासबुक का पहला पन्ना, जिस पर आपका नाम और खाता नंबर लिखा होता है, खोलकर नीचे वाले खांचे में रखिए। रख दें, तो बोलिए: रख दिया।',
    en: 'Open the first page, where your name and account number are printed, and place it in the slot below. When done, say "rakh diya".'
  },
  readingPassbook: { hi: 'ठीक है। मैं पासबुक पढ़ रही हूँ।', en: 'All right. I am reading your passbook.' },
  passbookFound: { hi: 'जानकारी मिल गई है।', en: 'Your details have been found.' },

  explainName: {
    hi: 'मैंने आपकी पासबुक से यह नाम पढ़ा है। क्या यही आपका नाम है? अगर नहीं, तो अपना नाम बताइए।',
    en: 'I read this name from your passbook. Is it your name? If not, tell me your name.'
  },
  askName: {
    hi: 'ठीक है। कृपया अपना नाम बताइए।',
    en: 'All right. Please tell me your name.'
  },
  explainNameSay: {
    hi: 'अपना नाम धीरे-धीरे बोलिए। आप स्क्रीन पर लिखकर भी बता सकते हैं।',
    en: 'Please say your name slowly. You can also type it on the screen.'
  },
  nameMismatch: {
    hi: 'माफ़ कीजिए, आपका बोला गया नाम पासबुक में लिखे नाम से मिल नहीं रहा है। कृपया दोबारा बताइए।',
    en: 'Sorry, the name you said does not match the name in the passbook. Please tell me again.'
  },
  explainMismatch: {
    hi: 'अगर आप जानना चाहते हैं कि पासबुक में क्या नाम लिखा है, तो पूछिए। या अपना नाम दोबारा बोलिए।',
    en: 'If you want to know what name is in the passbook, ask me. Or say your name again.'
  },
  nameGiveUp: {
    hi: 'माफ़ कीजिए, मैं नाम मिला नहीं पाई। कृपया अपनी पासबुक लेकर काउंटर पर बैंक के कर्मचारी से मदद लीजिए।',
    en: 'Sorry, I could not match the name. Please take your passbook to the counter and ask the bank staff for help.'
  },

  askAmountIn:  { hi: 'ठीक है, आप कितनी राशि जमा कराना चाहते हैं?', en: 'All right. How much money do you want to put in?' },
  askAmountOut: { hi: 'ठीक है, आप कितनी राशि निकालना चाहते हैं?', en: 'All right. How much money do you want to take out?' },
  explainAmount: {
    hi: 'बताइए कितने रुपये चाहिए। जैसे, पाँच सौ तीस।',
    en: 'Tell me how many rupees. For example, "paanch sau tees".'
  },
  explainAmountOk: {
    hi: 'जो रकम मैंने सुनी है, वह स्क्रीन पर लिखी है। क्या यही रकम है? अगर नहीं, तो सही रकम बताइए।',
    en: 'The amount I heard is written on the screen. Is it right? If not, tell me the right amount.'
  },
  backOk: { hi: 'ठीक है। हम पीछे चलते हैं।', en: 'All right. Let us go back.' },

  printing: { hi: 'ठीक है। आपकी पर्ची तैयार है, और अभी छप रही है।', en: 'All right. Your slip is ready and is being printed.' },
  takePassbook: { hi: 'आप अपना पासबुक ले सकते हैं।', en: 'You can take your passbook.' },
  finish: {
    hi: 'काउंटर पर जाकर अंगूठा या हस्ताक्षर कीजिए। बैंक के कर्मचारी आपकी मदद करेंगे।',
    en: 'Take this to the counter and give your thumbprint or signature. The bank staff will help you.'
  },

  retry1: { hi: 'मुझे समझ नहीं आया। क्या आप दोबारा दोहरा सकते हैं?', en: 'I did not understand. Could you please say that again?' },
  retry2: { hi: 'कोई बात नहीं। आप स्क्रीन पर भी बता सकते हैं।', en: 'No problem. You can also tell me on the screen.' }
};

const actionWord = (t) => (t === 'deposit' ? 'जमा कराना' : 'निकालना');

/* Lines that depend on what the person said.
   `parts` = the pieces that are spoken one after another. Each piece is its own recorded clip. */
function amountParts(n) {
  const parts = [];
  const lakh = Math.floor(n / 100000); n %= 100000;
  const th = Math.floor(n / 1000); n %= 1000;
  const h = Math.floor(n / 100), rest = n % 100;
  if (lakh) parts.push(HI_NUM[lakh], 'लाख');
  if (th) parts.push(HI_NUM[th], 'हज़ार');
  if (h) parts.push(HI_NUM[h], 'सौ');
  if (rest) parts.push(HI_NUM[rest]);
  return parts;
}
const dynamic = {
  askPassbookFor: (type) => ({
    hi: 'ठीक है। पैसे ' + (type === 'deposit' ? 'जमा कराने' : 'निकालने') + ' के लिए, पासबुक नीचे के खांचे में रखिए। रख दें, तो बता दीजिए।',
    en: 'All right. To ' + (type === 'deposit' ? 'put money in' : 'take money out') + ', place your passbook in the slot below. When it is placed, tell me.'
  }),
  nameAsk: (name) => ({
    hi: 'क्या आपका नाम ' + name + ' है?',
    en: 'Is your name ' + name + '?',
    parts: ['क्या आपका नाम', name, 'है?']
  }),
  nameIs: (name) => ({ hi: 'पासबुक में ' + name + ' नाम लिखा है।', en: 'The passbook says ' + name + '.',
    parts: ['पासबुक में', name, 'नाम लिखा है।'] }),
  nameThanks: (name) => ({ hi: 'ठीक है, ' + name + '।', en: 'All right, ' + name + '.', parts: ['ठीक है,', name] }),
  amountAsk: (n, type) => ({
    hi: 'आप ' + n.toLocaleString('en-IN') + ' रुपये ' + actionWord(type) + ' चाहते हैं, क्या यह सही है?',
    say: 'आप ' + hindiWords(n) + ' रुपये ' + actionWord(type) + ' चाहते हैं, क्या यह सही है?',
    parts: ['आप'].concat(amountParts(n), ['रुपये', actionWord(type) + ' चाहते हैं, क्या यह सही है?']),
    en: 'You want to ' + (type === 'deposit' ? 'put in' : 'take out') + ' this amount. Is that right?',
    show: '₹ ' + n.toLocaleString('en-IN')
  })
};

/* Sample customers (fake data). Aadhaar and mobile are ASSUMED to be fetched from the bank's own records once the passbook is read. */
const CUSTOMERS = [
  { name: 'सुनीता देवी', nameEn: 'Sunita Devi', account: '3456789012', branch: 'सैंपल शाखा', aadhaar: '234567890123', mobile: '9876501234' },
  { name: 'रमेश कुमार', nameEn: 'Ramesh Kumar', account: '3298765401', branch: 'सैंपल शाखा', aadhaar: '345678901234', mobile: '9876505678' }
];

/* ---------- 2. HELPERS: numbers and understanding speech ---------- */
const HI_NUM = [
  'शून्य','एक','दो','तीन','चार','पाँच','छह','सात','आठ','नौ',
  'दस','ग्यारह','बारह','तेरह','चौदह','पंद्रह','सोलह','सत्रह','अठारह','उन्नीस',
  'बीस','इक्कीस','बाईस','तेईस','चौबीस','पच्चीस','छब्बीस','सत्ताईस','अट्ठाईस','उनतीस',
  'तीस','इकतीस','बत्तीस','तैंतीस','चौंतीस','पैंतीस','छत्तीस','सैंतीस','अड़तीस','उनतालीस',
  'चालीस','इकतालीस','बयालीस','तैंतालीस','चवालीस','पैंतालीस','छियालीस','सैंतालीस','अड़तालीस','उनचास',
  'पचास','इक्यावन','बावन','तिरपन','चौवन','पचपन','छप्पन','सत्तावन','अट्ठावन','उनसठ',
  'साठ','इकसठ','बासठ','तिरसठ','चौंसठ','पैंसठ','छियासठ','सड़सठ','अड़सठ','उनहत्तर',
  'सत्तर','इकहत्तर','बहत्तर','तिहत्तर','चौहत्तर','पचहत्तर','छिहत्तर','सतहत्तर','अठहत्तर','उनासी',
  'अस्सी','इक्यासी','बयासी','तिरासी','चौरासी','पचासी','छियासी','सत्तासी','अट्ठासी','नवासी',
  'नब्बे','इक्यानवे','बानवे','तिरानवे','चौरानवे','पंचानवे','छियानवे','सत्तानवे','अट्ठानवे','निन्यानवे'
];

/* Words the speech engine may return, mapped to numbers (Hindi script, Roman letters, English) */
const NUMWORD = {};
HI_NUM.forEach((w, i) => { NUMWORD[w] = i; });
Object.assign(NUMWORD, {
  'पांच': 5, 'छः': 6, 'छे': 6, 'ज़ीरो': 0, 'जीरो': 0, 'पन्द्रह': 15,
  zero: 0, ek: 1, do: 2, teen: 3, char: 4, chaar: 4, paanch: 5, panch: 5, chhe: 6, chhah: 6, che: 6,
  saat: 7, aath: 8, nau: 9, das: 10, gyarah: 11, barah: 12, terah: 13, chaudah: 14, pandrah: 15,
  solah: 16, satrah: 17, atharah: 18, unnis: 19, bees: 20, pachees: 25, tees: 30, chalis: 40,
  pachas: 50, saath: 60, sattar: 70, assi: 80, nabbe: 90,
  'डेढ़': 1.5, 'डेढ': 1.5, 'ढाई': 2.5, 'dedh': 1.5, 'dhai': 2.5, 'adhai': 2.5,
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twenty: 20, fifty: 50
});
const MULT = {
  'सौ': 100, sau: 100, hundred: 100,
  'हज़ार': 1000, 'हजार': 1000, hazaar: 1000, hazar: 1000, hajar: 1000, hajaar: 1000, thousand: 1000,
  'लाख': 100000, 'लाखों': 100000, lakh: 100000, lakhs: 100000, lac: 100000, lacs: 100000
};

function hindiWords(n) {
  if (n === 0) return HI_NUM[0];
  const parts = [];
  const lakh = Math.floor(n / 100000); n %= 100000;
  const th = Math.floor(n / 1000); n %= 1000;
  const h = Math.floor(n / 100), rest = n % 100;
  if (lakh) parts.push(HI_NUM[lakh] + ' लाख');
  if (th) parts.push(HI_NUM[th] + ' हज़ार');
  if (h) parts.push(HI_NUM[h] + ' सौ');
  if (rest) parts.push(HI_NUM[rest]);
  return parts.join(' ');
}

function englishWords(n) {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven',
    'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const two = (x) => (x < 20 ? ones[x] : tens[Math.floor(x / 10)] + (x % 10 ? ' ' + ones[x % 10] : ''));
  const parts = [];
  const lakh = Math.floor(n / 100000); n %= 100000;
  const th = Math.floor(n / 1000); n %= 1000;
  const h = Math.floor(n / 100), r = n % 100;
  if (lakh) parts.push(two(lakh) + ' Lakh');
  if (th) parts.push(two(th) + ' Thousand');
  if (h) parts.push(ones[h] + ' Hundred');
  if (r) parts.push((parts.length ? 'and ' : '') + two(r));
  return parts.join(' ') + ' Rupees Only';
}

/* "3456789012" -> ["345", "678", "9012"] (for showing an account number on the slip) */
function groupDigits(s) {
  const out = [];
  let i = 0;
  while (i < s.length) {
    const rem = s.length - i;
    const size = rem === 4 ? 4 : Math.min(3, rem);
    out.push(s.substr(i, size));
    i += size;
  }
  return out;
}

function normalise(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[०-९]/g, (d) => String('०१२३४५६७८९'.indexOf(d)))
    .replace(/(\d),(?=\d)/g, '$1')           // 5,30,000 and 530,000 both become digits only
    .replace(/[₹.,!?।"'“”]/g, ' ')
    .trim();
}
const tokensOf = (text) => normalise(text).split(/\s+/).filter(Boolean);

/* People say yes in many ways: haan, ha, ho, haao, ji, theek hai ... */
const YES = ['हाँ', 'हां', 'हा', 'हो', 'हओ', 'हाओ', 'जी', 'सही', 'ठीक', 'अच्छा', 'बिल्कुल',
  'yes', 'haan', 'han', 'ha', 'haa', 'ho', 'hao', 'haao', 'ji', 'sahi', 'theek', 'ok', 'okay', 'bilkul'];
const NO = ['ना', 'नहीं', 'नही', 'नई', 'गलत', 'no', 'na', 'nahi', 'nahin', 'nai', 'galat'];

/* true = yes, false = no, null = not understood */
function parseYesNo(text) {
  const t = tokensOf(text);
  if (t.some((w) => NO.includes(w))) return false;
  if (t.some((w) => YES.includes(w))) return true;
  return null;
}

/* The last action mentioned wins: "jama nahi karna, nikalna hai" -> withdraw */
function lastIndexOfPattern(re, t) {
  const g = new RegExp(re.source, 'g');
  let m, last = -1;
  while ((m = g.exec(t))) last = m.index;
  return last;
}
function parseAction(text) {
  const t = normalise(text);
  const out = lastIndexOfPattern(/निकल|निकाल|निकास|निकले|निकासी|nikal|nikaal|nikas|withdraw|पैसे\s*ले|लेना|lena|lene/, t);
  const inn = lastIndexOfPattern(/जमा|जामा|जमाना|डाल|डालना|भरना|jama|jaama|jmaa|daal|bharna|deposit|डिपॉज़िट|डिपोजिट/, t);
  if (out < 0 && inn < 0) return null;
  return out > inn ? 'withdraw' : 'deposit';
}

/* "paanch sau tees", "530", "2 sau 50", "पाँच सौ तीस" -> number, or null */
function parseAmount(text) {
  let total = 0, cur = 0, seen = false;
  for (const w of tokensOf(text)) {
    if (/^\d+$/.test(w)) { cur += parseInt(w, 10); seen = true; continue; }
    if (MULT[w]) {
      if (MULT[w] === 100) cur = (cur || 1) * 100;
      else { total += (cur || 1) * MULT[w]; cur = 0; }
      seen = true;
      continue;
    }
    if (NUMWORD[w] !== undefined) { cur += NUMWORD[w]; seen = true; }
  }
  total += cur;
  return seen && Number.isInteger(total) && total > 0 && total <= 9999999 ? total : null;   // up to 99 lakh
}

/* Answer to "do you want this amount?": {ok:true}, {ok:false}, {ok:false, amount:350}, or null */
function parseAmountConfirm(text, current) {
  const yn = parseYesNo(text);
  if (yn === true) return { ok: true };
  const a = parseAmount(text);
  if (a !== null && a !== current) return { ok: false, amount: a };
  if (yn === false) return { ok: false };
  return null;
}

/* Strip filler words: "haan mera naam Rekha Devi hai" -> "Rekha Devi" */
const NAME_FILLER = ['mera', 'meraa', 'naam', 'nam', 'hai', 'hain', 'मेरा', 'नाम', 'है', 'हैं', 'my', 'name', 'is',
  'मैं', 'main', 'ye', 'yeh', 'ये', 'यह', 'तो', 'to', 'ek', 'एक'];
function parseName(text) {
  const words = tokensOf(text).filter((w) => !NAME_FILLER.includes(w) && !YES.includes(w) && !NO.includes(w));
  const name = words.join(' ').replace(/\b([a-z])/g, (c) => c.toUpperCase());
  return name.length >= 2 ? name : null;
}

/* Strong ask: "what name is written in the passbook?" */
const ASK_NAME_RE = /लिखा|लिखी|likha|likhaa|written|कौन\s*सा\s*नाम|kaun\s*sa\s*naam/;

/* Answer to "is your name X?": {ask:true}, {yes:true}, {yes:false, name?}, or null */
function parseNameAnswer(text) {
  if (ASK_NAME_RE.test(normalise(text))) return { ask: true };
  const yn = parseYesNo(text);
  if (yn === true) return { yes: true };
  if (yn === false) return { yes: false, name: parseName(text) };
  return null;
}

/* After a mismatch: a question, a yes, or just a name */
function parseNameReply(text) {
  const r = parseNameAnswer(text);
  if (r) return r;
  const name = parseName(text);
  return name ? { yes: false, name } : null;
}

/* Names are spelled many ways: Pramila / Parmila / प्रमीला. Reduce each name to its consonants
   so they can be compared across spellings and across Hindi and English letters. */
const DEV_CONS = { 'क': 'k', 'ख': 'k', 'ग': 'g', 'घ': 'g', 'ङ': 'n', 'च': 'c', 'छ': 'c', 'ज': 'j', 'झ': 'j', 'ञ': 'n',
  'ट': 't', 'ठ': 't', 'ड': 'd', 'ढ': 'd', 'ण': 'n', 'त': 't', 'थ': 't', 'द': 'd', 'ध': 'd', 'न': 'n',
  'प': 'p', 'फ': 'p', 'ब': 'b', 'भ': 'b', 'म': 'm', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 's', 'ष': 's', 'स': 's',
  'ड़': 'd', 'ढ़': 'd' };
const GENERIC_NAME = ['devi', 'kumar', 'kumari', 'singh', 'lal', 'bai', 'देवी', 'देवि', 'कुमार', 'कुमारी', 'सिंह', 'लाल', 'बाई'];
function nameSkeleton(word) {
  let w = word.toLowerCase();
  if (/[\u0900-\u097F]/.test(w)) {
    w = Array.from(w).map((ch) => DEV_CONS[ch] || '').join('');
  } else {
    w = w.replace(/sh|ch/g, 's').replace(/[kgtdbp]h/g, (m) => m[0]).replace(/f/g, 'p').replace(/w/g, 'v')
      .replace(/z/g, 'j').replace(/q/g, 'k').replace(/[aeiouyh]/g, '');
  }
  return w.replace(/(.)\1+/g, '$1');
}
function nameKeys(full) {
  return tokensOf(full).filter((w) => !GENERIC_NAME.includes(w)).map(nameSkeleton).filter(Boolean);
}
function sameName(spoken, d) {
  const want = nameKeys(d.name).concat(nameKeys(d.nameEn || ''));
  return nameKeys(spoken).some((k) => want.includes(k));
}

const EXPLAIN_WORDS = ['समझ', 'samajh', 'samjh', 'दोबारा', 'dobara', 'dubara', 'फिर से', 'phir se', 'repeat', 'धीरे', 'dheere'];
const wantsExplain = (text) => EXPLAIN_WORDS.some((w) => normalise(text).includes(w));

/* "rakh diya hai", "ho gaya": the person says they have placed the passbook */
const PLACED_RE = /रख\s*(दिया|दी|दिये|दिए|चुका|चुकी|लिया)|रखा\s*है|रख\s*दी\s*है|हो\s*गया|हो\s*गई|कर\s*दिया|rakh\s*(diya|di|diye|chuka|chuki|liya)|rakha\s*hai|ho\s*gaya|ho\s*gayi|\bdone\b|\bplaced\b|\bkept\b/;
const saysPlaced = (text) => PLACED_RE.test(normalise(text));

/* Say where to go: "change my task", "my name is wrong", "the amount is wrong" */
const JUMP_ACTION_RE = /काम\s*बदल|kaam\s*badal|शुरू\s*से|shuru\s*se|दूसरा\s*काम|dusra\s*kaam/;
const JUMP_NAME_RE = /नाम\s*(बदल|गलत|ठीक\s*कर)|naam\s*(badal|galat|theek\s*kar)|नाम.*(नहीं|नही)|naam.*(nahi|nahin)|name\s*(is\s*)?(wrong|not)|not\s*my\s*name/;
const JUMP_AMOUNT_RE = /(रकम|राशि|पैसे|amount|rakam|rashi|paise)\s*(बदल|गलत|badal|galat|theek\s*kar)/;
/* "I do not want to put money in" / "I do not want to take money out" (no other task named) */
const NOT_DEPOSIT_RE = /जमा\s*(नहीं|नही|मत)|jama\s*(nahi|nahin|mat)/;
const NOT_WITHDRAW_RE = /निकाल\S*\s*(नहीं|नही|मत)|nikal\S*\s*(nahi|nahin|mat)|nikaal\S*\s*(nahi|nahin|mat)/;
function jumpTarget(text, type) {
  const t = normalise(text);
  if (JUMP_ACTION_RE.test(t)) return 0;
  if (type === 'deposit' && NOT_DEPOSIT_RE.test(t)) return 0;
  if (type === 'withdraw' && NOT_WITHDRAW_RE.test(t)) return 0;
  if (JUMP_NAME_RE.test(t)) return 1;
  if (JUMP_AMOUNT_RE.test(t)) return 2;
  return null;
}

/* "go back", "I do not want this" */
const BACK_RE = /पीछे|peeche|pichhe|वापस|wapas|vapas|\bback\b|रद्द|cancel|नहीं\s*कर(ा)?ना|nahi\s*kar(a)?na|nahin\s*kar(a)?na/;
const wantsBack = (text) => BACK_RE.test(normalise(text));

/* ---------- 3. VOICE: speaking and listening (no API keys) ---------- */
const synth = window.speechSynthesis;
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let hiVoice = null;
let audioCtx = null;
let inputResolver = null;   // whoever is waiting for the person's answer
let queuedInput = null;     // an answer that arrived a moment early
let abortListen = null;

function pickVoice() {
  const voices = synth && synth.getVoices ? synth.getVoices() : [];
  hiVoice = voices.find((v) => /google/i.test(v.name) && /^hi[-_]IN/i.test(v.lang)) ||   // works in Chrome with internet
            voices.find((v) => /lekha/i.test(v.name)) ||
            voices.find((v) => /^hi[-_]IN/i.test(v.lang) && /female/i.test(v.name)) ||
            voices.find((v) => /^hi/i.test(v.lang)) || null;
  return hiVoice;
}
/* The voice list can be empty for a moment after the page opens: wait for it (up to 2 seconds) */
async function waitForVoices() {
  for (let i = 0; i < 20 && !pickVoice(); i++) await new Promise((r) => setTimeout(r, 100));
}
if (synth) { pickVoice(); if (synth.addEventListener) synth.addEventListener('voiceschanged', pickVoice); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---- Recorded voice clips (audio/<hash>.m4a). If a clip is missing, Chrome's own voice is used instead. ---- */
const partsOf = (line) => line.parts || [line.say || line.hi];

function hashText(text) {             // same text -> same file name (FNV-1a, 8 hex digits)
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(text)) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}

/* Every piece of text the machine can say. make-audio.sh records each one. */
function allSpokenTexts() {
  const set = new Set();
  const add = (line) => partsOf(line).forEach((t) => set.add(t));
  Object.values(L).forEach(add);
  ['deposit', 'withdraw'].forEach((t) => { add(dynamic.askPassbookFor(t)); add(dynamic.amountAsk(1, t)); });
  CUSTOMERS.forEach((c) => { add(dynamic.nameAsk(c.name)); add(dynamic.nameIs(c.name)); add(dynamic.nameThanks(c.name)); });
  for (let i = 1; i < 100; i++) set.add(HI_NUM[i]);
  ['सौ', 'हज़ार', 'लाख', 'रुपये'].forEach((w) => set.add(w));
  return Array.from(set);
}

const clipCache = new Map();
async function loadClip(text) {
  const key = hashText(text);
  if (clipCache.has(key)) return clipCache.get(key);
  let url = null;
  try {
    const r = await fetch('audio/' + key + '.m4a');
    if (r.ok) url = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'audio/mp4' }));
  } catch (e) { /* no clip */ }
  clipCache.set(key, url);
  return url;
}

let currentAudio = null;
function stopAudio() { if (currentAudio) { try { currentAudio.pause(); } catch (e) { /* ignore */ } currentAudio.onended = null; currentAudio = null; } }
function playUrl(url) {
  return new Promise((resolve) => {
    const a = new Audio(url);
    currentAudio = a;
    const end = () => { clearTimeout(t); resolve(); };
    const t = setTimeout(end, 20000);
    a.onended = end; a.onerror = end;
    a.play().catch(end);
  });
}

/* Say a whole line: recorded clips if we have all of them, otherwise Chrome's voice */
async function speakLine(line, slow) {
  const urls = await Promise.all(partsOf(line).map(loadClip));
  if (urls.every(Boolean)) {
    for (const u of urls) { await playUrl(u); await sleep(90); }
    return;
  }
  await speak(line.say || line.hi, slow);
}

/* A soft beep says "I am listening now" */
function beep() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.frequency.value = 880; g.gain.value = 0.07;
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + 0.12);
  } catch (e) { /* sound is optional */ }
}

let lastMicClose = 0;   // when we last stopped listening
function speak(text, slow) {
  return new Promise(async (resolve) => {
    if (!synth) { setTimeout(resolve, 800); return; }
    // The first words get clipped if we speak the moment the microphone closes, so wait a little
    const wait = 600 - (Date.now() - lastMicClose);
    if (wait > 0) await sleep(wait);

    let finished = false, started = false, current = 0, retryTimer = null;
    const done = () => { if (!finished) { finished = true; clearTimeout(retryTimer); clearTimeout(safety); resolve(); } };
    const safety = setTimeout(done, 4500 + text.length * 160);   // if the engine never reports back

    const start = async () => {
      const mine = ++current;
      synth.cancel();
      await sleep(180);                      // speaking right after cancel() can drop the sentence
      pickVoice();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'hi-IN';
      u.rate = slow ? 0.8 : 0.9;
      if (hiVoice) u.voice = hiVoice;
      else ui.note('No Hindi voice found on this computer. On a Mac, add "Lekha" in System Settings > Accessibility > Spoken Content.');
      u.onstart = () => { if (mine === current) started = true; };
      u.onend = () => { if (mine === current) { started = true; done(); } };
      u.onerror = () => { if (mine === current) done(); };
      synth.speak(u);
    };
    await start();
    // Chrome sometimes swallows a sentence: if nothing has started after 2 s, say it once more
    retryTimer = setTimeout(() => { if (!started && !finished && !synth.speaking) start(); }, 2000);
  });
}

/* Listen for one answer. Resolves with {text} or {silence:true}. */
function listen(maxMs) {
  return new Promise((resolve) => {
    let done = false, rec = null, timer = null, restart = true;
    const finish = (result) => {
      if (done) return;
      done = true; restart = false;
      clearTimeout(timer);
      inputResolver = null; abortListen = null;
      try { if (rec) rec.abort(); } catch (e) { /* already stopped */ }
      lastMicClose = Date.now();
      ui.listening(false);
      resolve(result);
    };
    if (queuedInput !== null) { const t = queuedInput; queuedInput = null; ui.heard(t); resolve({ text: t }); return; }

    inputResolver = (t) => { ui.heard(t); finish({ text: t }); };
    abortListen = () => finish({ silence: true });
    ui.heard('');
    ui.listening(true);
    beep();
    timer = setTimeout(() => finish({ silence: true }), maxMs || 10000);

    if (!SR) { micBlocked = true; if (activeAssist) ui.assist(activeAssist); ui.note('Voice input needs Google Chrome.'); return; }
    rec = new SR();
    rec.lang = 'hi-IN';
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 5;
    rec.onresult = (e) => {
      const res = e.results[e.results.length - 1];
      ui.heard(res[0].transcript);
      if (res.isFinal) finish({ text: res[0].transcript, alts: Array.from(res).map((a) => a.transcript) });
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        restart = false; micBlocked = true; if (activeAssist) ui.assist(activeAssist);
        ui.note('The microphone is blocked. Allow it in the browser address bar.');
      } else if (e.error === 'network') {
        restart = false; ui.note('Speech service is not reachable. Check the internet connection.');
      }
    };
    rec.onend = () => { if (!done && restart) { try { rec.start(); } catch (e) { /* ignore */ } } };
    try { rec.start(); } catch (e) { /* ignore */ }
  });
}

/* Anything that comes from touch or the presenter box goes through here */
function giveInput(text) {
  if (inputResolver) inputResolver(text);
  else queuedInput = text;
}

/* ---------- 4. UI: what the screen shows ---------- */
const $ = (id) => document.getElementById(id);
const glossOn = () => $('pGloss').checked;

const ui = {
  view(name) {
    $('screen').dataset.view = name;
    $('idle').hidden = name !== 'idle';
    $('talk').hidden = name !== 'talk';
  },
  question(line) {
    $('question').textContent = line.hi;
    $('gloss').textContent = glossOn() ? line.en : '';
    $('bignum').textContent = line.show || '';
    setTimeout(fitTalk, 30);
  },
  heard(text) {
    const clean = String(text || '').replace(/आर\s*एस\.?|\brs\.?|₹|रुपये|रुपए|rupees?/gi, '').replace(/\s+/g, ' ').trim();
    $('heard').textContent = clean ? '“' + clean + '”' : '';
  },
  listening(on) { $('mic').classList.toggle('listening', on); },
  note(text) { $('note').textContent = text || ''; },

  /* "Back" button, top right, from the passbook step until the slip is printed */
  back(on) {
    const b = $('backBtn');
    if (!b) return;                       // no Back button on screen: going back is by voice only
    b.hidden = !on;
    b.innerHTML = 'पीछे जाइए' + (glossOn() ? '<small>Back</small>' : '');
  },

  /* The chosen task stays at the top until the end, so the person knows which slip is being filled */
  topbar(type) {
    const bar = $('topbar');
    bar.hidden = !type;
    if (!type) return;
    const hi = type === 'deposit' ? 'पैसे जमा कराना (जमा पर्ची)' : 'पैसे निकालना (निकासी पर्ची)';
    const en = type === 'deposit' ? 'Pay-in slip' : 'Withdrawal slip';
    bar.innerHTML = hi + (glossOn() ? '<small>' + en + '</small>' : '');
  },

  /* The passbook slot. mode 'take' = the passbook is being handed back. */
  slot(on, mode) {
    $('slot').hidden = !on;
    $('slotArrow').textContent = mode === 'take' ? '⬆' : '⬇';
    $('slotLabel').textContent = mode === 'take' ? 'TAKE YOUR PASSBOOK' : 'PASSBOOK SLOT';
  },

  /* Touch backup, all on the main screen under the mic.
     choices = big buttons, numpad = for amounts, text = full-width keyboard along the bottom for the name */
  assist(cfg) {
    setTimeout(fitTalk, 30);
    const box = $('assist');
    const kbd = $('kbd');
    document.body.classList.toggle('kbd-open', !!(cfg && cfg.text));   // makes room for the keyboard
    document.body.classList.toggle('assist-open', !!(cfg && (cfg.choices || cfg.numpad || cfg.text)));   // English captions step aside
    box.innerHTML = ''; kbd.innerHTML = '';
    box.hidden = !cfg || !(cfg.choices || cfg.numpad);
    kbd.hidden = !cfg || !cfg.text;
    if (!cfg) return;

    if (cfg.choices) {
      const row = document.createElement('div');
      row.className = 'choices';
      cfg.choices.forEach((c) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'big-btn ' + (cfg.look || 'solid'); b.textContent = c.label;
        b.onclick = () => giveInput(c.value);
        row.appendChild(b);
      });
      box.appendChild(row);
    }

    const keypad = (parent, keys, cols, onKey, displayClass) => {
      const display = document.createElement('div');
      display.className = displayClass;
      const pad = document.createElement('div');
      pad.className = 'keys';
      pad.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
      keys.forEach((k) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'key' + (k.ok ? ' ok' : ''); b.textContent = k.label;
        if (k.wide) b.style.gridColumn = 'span ' + k.wide;
        b.onclick = () => { onKey(k); display.textContent = typed; };
        pad.appendChild(b);
      });
      parent.appendChild(display);
      parent.appendChild(pad);
    };

    let typed = '';
    if (cfg.numpad) {
      const keys = '12345'.split('').map((d) => ({ label: d, add: d })).concat([{ label: '⌫', back: true }])
        .concat('6789'.split('').map((d) => ({ label: d, add: d }))).concat([{ label: '0', add: '0' }, { label: '✓', ok: true }]);
      keypad(box, keys, 6, (k) => {
        if (k.add && typed.length < 7) typed += k.add;
        if (k.back) typed = typed.slice(0, -1);
        if (k.ok && typed) { const t = typed; typed = ''; giveInput(t); }
      }, 'numpad-display');
    }
    if (cfg.text) {
      requestAnimationFrame(() => { document.body.style.setProperty('--kbd-h', $('kbd').offsetHeight + 'px'); fitTalk(); });
      const letters = (row) => row.split('').map((c) => ({ label: c, add: c }));
      const keys = [
        ...letters('qwertyuiop'),
        ...letters('asdfghjkl'), { label: '⌫', back: true },
        ...letters('zxcvbnm'), { label: 'space', add: ' ', wide: 2 },
        { label: '✓ Done', ok: true }
      ];
      keypad(kbd, keys, 10, (k) => {
        if (k.add && typed.length < 30) typed += k.add;
        if (k.back) typed = typed.slice(0, -1);
        if (k.ok && typed.trim()) { const t = typed.trim(); typed = ''; giveInput(t); }
      }, 'kbd-display');
    }
  },

  slip(d, printed) {
    const wrap = $('slipWrap');
    wrap.hidden = !d;
    $('talk').classList.toggle('compact', !!d);
    if (!d) { wrap.innerHTML = ''; return; }
    const isIn = d.type === 'deposit';
    const title = isIn ? { hi: 'जमा पर्ची', en: 'PAY-IN SLIP' } : { hi: 'निकासी पर्ची', en: 'WITHDRAWAL SLIP' };
    const field = (label, value, wide) =>
      '<div class="slip-field' + (wide ? ' slip-wide' : '') + '"><label>' + label + '</label><strong>' + value + '</strong></div>';
    wrap.innerHTML =
      '<div class="slip">' +
        '<div class="slip-title"><span>' + title.hi + '</span><small>' + title.en + '</small></div>' +
        '<div class="slip-grid">' +
          field('दिनांक / Date', d.date) +
          field(isIn ? 'जमाकर्ता / Depositor' : 'शाखा / Branch', isIn ? d.name : d.branch) +
          field('खाताधारक का नाम / Account holder', d.name) +
          field('खाता नंबर / Account No.', groupDigits(d.account).join(' ')) +
          field('रकम / Amount', '₹ ' + d.amount.toLocaleString('en-IN')) +
          (isIn ? '' : field('आधार नं. / Aadhaar No.', groupDigits(d.aadhaar).join(' '))) +
          field('मोबाइल नं. / Mobile No.', d.mobile) +
          field('शब्दों में / In words', hindiWords(d.amount) + ' रुपये मात्र<br><small>' + englishWords(d.amount) + '</small>', false) +
        '</div>' +
        '<div class="slip-foot">Sample data. Aadhaar and mobile number are assumed to come from the bank&#39;s own records. Signature or thumbprint is given at the counter.</div>' +
        (printed ? '<div class="stamp">PRINTED</div>' : '') +
      '</div>';
    fitSlip();
    setTimeout(fitSlip, 500);
  },

  reset() {
    ui.listening(false); ui.assist(null); ui.slot(false); ui.slip(null); ui.topbar(null);
    ui.heard(''); ui.note(''); $('bignum').textContent = ''; ui.back(false);
  }
};

/* Last resort on a small screen: if the Hindi line, buttons and mic do not all fit, the big line shrinks a little. */
function fitTalk() {
  const q = $('question'), t = $('talk');
  if (!q || !t || t.hidden || t.classList.contains('compact')) return;
  q.style.fontSize = '';
  let size = parseFloat(getComputedStyle(q).fontSize);
  for (let n = 0; n < 8 && t.scrollHeight > t.clientHeight + 1; n++) { size *= 0.92; q.style.fontSize = size + 'px'; }
}
window.addEventListener('resize', fitTalk);

/* Shrink the printed slip so it always fits on the screen without scrolling. */
function fitSlip() {
  const wrap = $('slipWrap');
  if (!wrap || wrap.hidden) return;
  wrap.style.zoom = 1;
  const r = wrap.getBoundingClientRect();
  const avail = window.innerHeight - r.top - 16;
  if (r.height > avail && avail > 150) wrap.style.zoom = (avail / r.height).toFixed(3);
}
window.addEventListener('resize', fitSlip);

/* ---------- 5. FLOW: the conversation ---------- */
class Cancel extends Error {}                                  // the person walked away
class GoTo extends Error { constructor(step) { super('goto'); this.step = step; } }   // "my name is wrong", "change my task"
class GoBack extends Error {}                                  // "go back" / "I do not want this"
class SwitchTo extends Error { constructor(t) { super(t); this.type = t; } }   // changed their mind: pay in <-> withdraw

let micBlocked = false;           // the browser will not let us listen
let activeAssist = null;          // the buttons of the question being asked
let session = 0;
let busy = false;
let stepNo = 0;                    // which step we are on (0 task, 1 passbook+name, 2 amount, 3 print)
let waitingPassbook = false;
let passbookPlaced = false;
let D = null;                      // what we know so far in this session

const alive = (id) => { if (id !== session) throw new Cancel(); };

/* Say a line aloud. Also shows it on screen unless show is false. */
async function say(id, line, slow, show) {
  alive(id);
  ui.heard('');                       // the old answer must not stay on screen while the machine speaks
  if (show !== false) ui.question(line);
  await speakLine(line, slow);
  alive(id);
}

const YESNO_ASSIST = { choices: [{ label: 'हाँ', value: 'हाँ' }, { label: 'ना', value: 'ना' }], look: 'outline' };
const PLACED_ASSIST = { choices: [{ label: 'रख दिया है', value: 'रख दिया है' }], look: 'solid' };

/* At any step the person may change their mind, in a full sentence.
   Returns true if we handled it and the question should be asked again. */
async function checkInterrupts(id, text) {
  const other = parseAction(text);
  if (other && D.type && other !== D.type) throw new SwitchTo(other);   // they said what they want: just do it
  const target = jumpTarget(text, D.type);
  if (target === 1 && stepNo <= 1) { /* already at the name question: the normal name flow handles it */ }
  else if (target !== null) { if (target === 1) D.rename = true; throw new GoTo(target); }
  if (wantsBack(text)) throw new GoBack();
  return false;
}

/* Ask one question and keep trying until we understand the answer.
   1st failure: "I did not understand, please say it again" (voice only).
   2nd failure: show big buttons / number pad / name keyboard.
   Silence for SILENCE_MS: repeat the question once and show the touch backup, then wait quietly. */
const SILENCE_MS = 8000;
async function converse(id, cfg) {
  let failures = 0, repeated = false, quiet = false;
  activeAssist = cfg.assist || null;
  for (;;) {
    alive(id);
    if (micBlocked && cfg.assist) ui.assist(cfg.assist);
    if (!quiet) await say(id, cfg.ask);
    quiet = false;
    const r = await listen(SILENCE_MS);
    alive(id);

    if (r.silence) {
      if (!repeated) { repeated = true; if (cfg.assist) ui.assist(cfg.assist); } else quiet = true;
      continue;
    }
    if (wantsExplain(r.text)) {
      await say(id, cfg.explain, true, false);
      quiet = true;
      continue;
    }
    if (cfg.interrupts !== false && await checkInterrupts(id, r.text)) { continue; }

    let value = null;
    for (const t of (r.alts && r.alts.length ? r.alts : [r.text])) {   // the engine may have heard several versions
      value = cfg.parse(t);
      if (value !== null && value !== undefined) break;
    }
    if (value !== null && value !== undefined) { ui.assist(null); ui.note(''); return value; }

    failures++;
    ui.heard('');
    if (cfg.assist) ui.assist(cfg.assist);          // buttons from the very first failed try
    await say(id, failures === 1 ? L.retry1 : L.retry2, false, false);
    quiet = true;
  }
}

/* --- the steps --- */
const chosenLine = (t) => (t === 'deposit' ? L.depositChosen : L.withdrawChosen);

async function stepAction(id, d) {
  d.type = await converse(id, {
    ask: L.askAction, explain: L.explainAction, parse: parseAction, interrupts: false,
    assist: { choices: [{ label: 'पैसे निकालना', value: 'निकालना' }, { label: 'पैसे जमा कराना', value: 'जमा कराना' }], look: 'solid' }
  });
  ui.topbar(d.type);
}

/* The passbook goes into the slot and is detected by itself */
async function readPassbook(id, d) {
  ui.slot(true);
  waitingPassbook = true; passbookPlaced = false;
  let repeated = false, quiet = false;
  try {
    while (!passbookPlaced) {
      alive(id);
      if (!quiet) await say(id, dynamic.askPassbookFor(d.type));
      quiet = false;
      if (passbookPlaced) break;
      activeAssist = PLACED_ASSIST;
      if (micBlocked) ui.assist(PLACED_ASSIST);
      const r = await listen(SILENCE_MS);
      alive(id);
      if (passbookPlaced) break;
      if (r.text && saysPlaced(r.text)) { passbookPlaced = true; stopAudio(); if (synth) synth.cancel(); break; }
      if (r.text && wantsExplain(r.text)) { await say(id, L.explainPassbook, true, false); quiet = true; continue; }
      if (r.text && await checkInterrupts(id, r.text)) continue;
      if (r.silence) { if (!repeated) { repeated = true; ui.assist(PLACED_ASSIST); } else quiet = true; } else { ui.assist(PLACED_ASSIST); quiet = true; }
    }
  } finally {
    waitingPassbook = false;
    ui.slot(false);
    ui.assist(null);
  }
  Object.assign(d, CUSTOMERS[$('pCustomer').selectedIndex] || CUSTOMERS[0]);
  await say(id, L.readingPassbook);     // the person gets feedback that the machine is reading
  await sleep(1200);
  alive(id);
  await say(id, L.passbookFound);
}

async function stepName(id, d) {
  if (!d.account) await readPassbook(id, d);
  const confirm = () => converse(id, { ask: dynamic.nameAsk(d.name), explain: L.explainName,
    parse: parseNameReply, assist: YESNO_ASSIST });
  let mismatches = 0;
  let r = D.rename ? { yes: false } : await confirm();   // "my name is wrong" goes straight to asking for the name
  D.rename = false;
  for (;;) {
    if (r.ask) {                                   // "what is written in the passbook?"
      await say(id, dynamic.nameIs(d.name));
      r = await confirm();
      continue;
    }
    if (r.yes) return;
    // "No": use the name they said, or ask for it
    const said = r.name || await converse(id, { ask: L.askName, explain: L.explainNameSay,
      parse: parseName, assist: { text: true } });
    if (sameName(said, d)) { await say(id, dynamic.nameThanks(d.name)); return; }
    mismatches++;
    if (mismatches >= 3) {
      await say(id, L.nameGiveUp);
      await sleep(2500);
      personLeaves();
      throw new Cancel();
    }
    // keyboard opens beside the voice from the second mismatch on
    r = await converse(id, { ask: L.nameMismatch, explain: L.explainMismatch,
      parse: parseNameReply, assist: { text: true } });
  }
}

async function stepAmount(id, d) {
  const ask = () => converse(id, { ask: d.type === 'deposit' ? L.askAmountIn : L.askAmountOut,
    explain: L.explainAmount, parse: parseAmount, assist: { numpad: true } });
  let amount = await ask();
  for (;;) {
    const r = await converse(id, { ask: dynamic.amountAsk(amount, d.type), explain: L.explainAmountOk,
      parse: (t) => parseAmountConfirm(t, amount), assist: YESNO_ASSIST });
    if (r.ok) { d.amount = amount; return; }
    amount = r.amount || await ask();          // they may say the right amount in the same breath
  }
}

async function stepPrint(id, d) {
  await sleep(600);
  ui.slip(d, true);
  await say(id, L.printing, true);
  await sleep(2500);                    // give the person time to see the slip
  alive(id);
  ui.slot(true, 'take');
  await say(id, L.takePassbook, true);
  await sleep(2500);
  alive(id);
  await say(id, L.finish, true);
  await sleep(10000);
  alive(id);
}

const STEPS = [stepAction, stepName, stepAmount, stepPrint];

async function runSession(id) {
  D = { date: new Date().toLocaleDateString('en-GB').replace(/\//g, '-'), type: null };
  ui.view('talk');
  await waitForVoices();
  alive(id);
  await say(id, L.namaste);
  await sleep(400);

  let i = 0;
  while (i < STEPS.length) {
    alive(id);
    stepNo = i;
    ui.back(i >= 1 && i <= 2);
    try {
      await STEPS[i](id, D);
      i++;
    } catch (e) {
      if (e instanceof GoBack) {
        ui.assist(null); ui.slot(false);
        await say(id, L.backOk, false, false);
        if (i > 0) i--;
        if (i === 0) { D.type = null; ui.topbar(null); }
      } else if (e instanceof GoTo) {
        ui.assist(null); ui.slot(false);
        if (e.step < i) {                     // only ever go back, never skip ahead
          await say(id, L.backOk, false, false);
          i = e.step;
          if (i === 0) { D.type = null; ui.topbar(null); }
        }
      } else if (e instanceof SwitchTo) {
        ui.assist(null);
        D.type = e.type;                      // keep everything else, ask the current question again
        ui.topbar(D.type);
        if (D.account) await say(id, chosenLine(D.type));
      } else {
        throw e;
      }
    }
  }
}

function goIdle() {
  ui.reset();
  ui.view('idle');
  busy = false; waitingPassbook = false;
}

async function startSession() {
  if (busy) return;
  busy = true;
  const id = ++session;
  queuedInput = null;
  try { await runSession(id); }
  catch (e) { if (!(e instanceof Cancel)) console.error(e); }
  if (id === session) goIdle();   // finished normally
}

/* ---------- 6. PRESENTER: simulated sensor and passbook slot ---------- */
function personArrives() { if (!busy) startSession(); }

function personLeaves() {
  session++;                       // cancels the running conversation
  stopAudio();
  if (synth) synth.cancel();
  if (abortListen) abortListen();
  queuedInput = null;
  goIdle();
}

function passbookPlacedInSlot() {
  if (!waitingPassbook) return;
  passbookPlaced = true;
  stopAudio();
  if (synth) synth.cancel();
  if (abortListen) abortListen();
}

function act(name) {
  if (name === 'arrive') personArrives();
  if (name === 'passbook') passbookPlacedInSlot();
  if (name === 'leave') personLeaves();
}

document.querySelector('.p-hint').textContent += ' Version: ' + APP_VERSION;

CUSTOMERS.forEach((c, i) => {
  const o = document.createElement('option');
  o.textContent = c.nameEn + ' (sample)';
  o.value = i;
  $('pCustomer').appendChild(o);
});

if ($('backBtn')) $('backBtn').addEventListener('click', () => giveInput('पीछे जाइए'));
document.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => act(b.dataset.act)));
$('pToggle').addEventListener('click', () => {
  const p = $('presenter');
  p.dataset.open = p.dataset.open === 'true' ? 'false' : 'true';
});
$('pForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = $('pInput').value.trim();
  if (v) giveInput(v);
  $('pInput').value = '';
  $('pInput').blur();   // so the A, B, L keys work again right after sending
});
$('pGloss').addEventListener('change', () => {
  $('idleGloss').hidden = !glossOn();
  if (!glossOn()) $('gloss').textContent = '';
  if (D && D.type) ui.topbar(D.type);
});
document.addEventListener('keydown', (e) => {
  if (/input|select|textarea/i.test(e.target.tagName)) return;
  const k = e.key.toLowerCase();
  if (k === 'a') act('arrive');
  if (k === 'b') act('passbook');
  if (k === 'l') act('leave');
  if (k === 'p') $('pToggle').click();
});
