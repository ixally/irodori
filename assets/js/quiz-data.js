/* Irodori vocabulary quiz bank.
   Source vocabulary: Nyuumon, Shokyuu 1, Shokyuu 2.
   Questions are original practice prompts based on the vocabulary entries. */
const QUIZ_BANK = { nyuumon: [], s1: [], s2: [] };
const QUIZ_CONTEXT_RUBY = {};

window.addEventListener('DOMContentLoaded', () => {
  const normalize = (value) => String(value ?? '').trim();
  const addWord = (level, chapter, word, reading, meaning) => {
    word = normalize(word);
    reading = normalize(reading);
    meaning = normalize(meaning);
    chapter = Number(chapter);
    if (!word || !reading || !meaning || !Number.isInteger(chapter) || chapter < 1 || chapter > 18) return;

    const base = { word, reading, meaning, bab: chapter, origin: 'irodori-vocabulary' };
    QUIZ_BANK[level].push({
      ...base,
      type: 'reading',
      answer: reading,
      sentence: `「【${word}】」の読み方は何ですか。`,
      translation: `Apa bacaan dari kata 「${word}」?`
    });
    QUIZ_BANK[level].push({
      ...base,
      type: 'meaning',
      answer: meaning,
      sentence: `「【${word}】」はどういう意味ですか。`,
      translation: `Apa arti dari kata 「${word}」?`
    });
  };

  // Nyuumon / Starter
  (Array.isArray(KOTOBA_DATA) ? KOTOBA_DATA : []).forEach(item => {
    addWord('nyuumon', item.chapter, item.jp, item.reading, item.meaning);
  });

  // Shokyuu 1 / Elementary 1
  (Array.isArray(KOTOBA_SHOKYUU1_DATA) ? KOTOBA_SHOKYUU1_DATA : []).forEach(item => {
    addWord('s1', item.chapter, item.jp, item.reading, item.meaning);
  });

  // Shokyuu 2 / Elementary 2
  const s2Words = Array.isArray(COURSE_WORDS?.s2) ? COURSE_WORDS.s2 : [];
  s2Words.forEach(item => {
    addWord('s2', item.bab, item.kata, item.kana, item.arti);
  });

  // Remove duplicate entries while preserving the first occurrence.
  for (const level of Object.keys(QUIZ_BANK)) {
    const seen = new Set();
    QUIZ_BANK[level] = QUIZ_BANK[level].filter(q => {
      const key = `${q.bab}|${q.word}|${q.reading}|${q.meaning}|${q.type}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
});
