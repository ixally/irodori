(() => {
  'use strict';
  const bab1Data = window.IRODORI_MATERIALS_NYUUMON_BAB1;
  const section = document.getElementById('materi');
  const entryLink = document.getElementById('material-hero-jump');
  if (!bab1Data || !section || !entryLink) return;

  const existingChapters = [
    { id: 'nyuumon-bab1', level: 'nyuumon', number: 1, data: bab1Data, description: 'Salam, ungkapan terima kasih, stiker pesan, dan latihan hiragana.' },
    { id: 'nyuumon-bab2', level: 'nyuumon', number: 2, data: window.IRODORI_MATERIALS_NYUUMON_BAB2 },
    { id: 'nyuumon-bab3', level: 'nyuumon', number: 3, data: window.IRODORI_MATERIALS_NYUUMON_BAB3 },
    { id: 'nyuumon-bab4', level: 'nyuumon', number: 4, data: window.IRODORI_MATERIALS_NYUUMON_BAB4 },
    { id: 'nyuumon-bab5', level: 'nyuumon', number: 5, data: window.IRODORI_MATERIALS_NYUUMON_BAB5 },
    { id: 'nyuumon-bab6', level: 'nyuumon', number: 6, data: window.IRODORI_MATERIALS_NYUUMON_BAB6 }
  ].filter(chapter => chapter.data && chapter.data.slides && chapter.data.slides.length);
  const expansion = window.IRODORI_MATERIALS_EXPANSION || {};
  const expansionChapters = Object.entries(expansion).flatMap(([level, entries]) =>
    Object.entries(entries || {}).map(([number, data]) => ({ id: `${level}-bab${number}`, level, number: Number(number), data }))
  );
  const levelOrder = { nyuumon: 0, s1: 1, s2: 2 };
  const chapters = [...existingChapters, ...expansionChapters]
    .filter(chapter => chapter.data && chapter.data.slides && chapter.data.slides.length)
    .sort((a, b) => (levelOrder[a.level] ?? 9) - (levelOrder[b.level] ?? 9) || a.number - b.number);
  const levelNames = { nyuumon: 'Nyuumon · A1', s1: 'Shokyuu 1 · A2', s2: 'Shokyuu 2 · A2' };
  let activeChapter = chapters[0];
  let activeLevel = 'nyuumon';
  let data = activeChapter.data;

  const $ = (id) => document.getElementById(id);
  const image = $('material-slide-image');
  const select = $('material-slide-select');
  const audioList = $('material-audio-list');
  const exercisePanel = $('material-exercise');
  const ratingBox = $('material-can-do-list');
  const catalog = $('material-catalog');
  const viewer = $('material-viewer');
  let ratingKey = 'irodori-materials-s1-b1-can-do-v1';
  let exerciseKey = 'irodori-nyuumon-b1-graded-v1';
  let index = 0;
  let ratings = {};
  try { ratings = JSON.parse(localStorage.getItem(ratingKey) || '{}') || {}; } catch { ratings = {}; }
  let gradedSubmissions = {};
  try { gradedSubmissions = JSON.parse(localStorage.getItem(exerciseKey) || '{}') || {}; } catch { gradedSubmissions = {}; }
  const freeAnswerKey = 'irodori-nyuumon-free-answers-v1';
  let freeResponses = {};
  try { freeResponses = JSON.parse(localStorage.getItem(freeAnswerKey) || '{}') || {}; } catch { freeResponses = {}; }
  const freeSubmissionKey = 'irodori-nyuumon-free-submissions-v1';
  let freeSubmissions = {};
  try { freeSubmissions = JSON.parse(localStorage.getItem(freeSubmissionKey) || '{}') || {}; } catch { freeSubmissions = {}; }

  const exercises = {
    3: {
      id: 'slide-04-greetings-typed-v1',
      type: 'typing',
      multiScript: true,
      title: 'Latihan · Salam ketika bertemu',
      instruction: 'Dengarkan audio 01-02 sampai 01-05, lalu ketik salam yang diucapkan. Gunakan hiragana, romaji, atau kanji yang setara.',
      items: [
        { label: 'Situasi 1 · Audio 01-02', answer: 'こんにちは', accepted: ['こんにちは', '今日は', 'konnichiwa', 'konnichiha', 'konnitiha'], expected: 'こんにちは。' },
        { label: 'Situasi 2 · Audio 01-03', answer: 'おはようございます', accepted: ['おはようございます', 'お早うございます', 'おはよう', 'お早う', 'ohayou gozaimasu', 'ohayo gozaimasu', 'ohayō gozaimasu', 'ohayou', 'ohayo', 'ohayō'], expected: 'おはようございます。' },
        { label: 'Situasi 3 · Audio 01-04', answer: 'こんばんは', accepted: ['こんばんは', '今晩は', 'konbanwa', 'konbanha'], expected: 'こんばんは。' },
        { label: 'Situasi 4 · Audio 01-05', answer: 'おはよう', accepted: ['おはよう', 'お早う', 'おはようございます', 'お早うございます', 'ohayou', 'ohayo', 'ohayō', 'ohayou gozaimasu', 'ohayo gozaimasu'], expected: 'おはよう。' }
      ]
    },
    7: {
      id: 'slide-08-parting-typed-v1',
      type: 'typing',
      multiScript: true,
      title: 'Latihan · Salam ketika berpisah',
      instruction: 'Dengarkan audio 01-10 sampai 01-13, lalu ketik ungkapan untuk setiap gelembung dialog sesuai urutan. Gunakan hiragana, romaji, atau kanji yang setara.',
      items: [
        { label: 'ア · Audio 01-10', answer: 'じゃあまた', accepted: ['じゃあまた', 'じゃあ、また', 'じゃまた', 'jaa mata', 'ja mata', 'jā mata', 'jya mata'], expected: 'じゃあ、また。' },
        { label: 'イ · Audio 01-10', answer: 'じゃあまた', accepted: ['じゃあまた', 'じゃあ、また', 'じゃまた', 'jaa mata', 'ja mata', 'jā mata', 'jya mata'], expected: 'じゃあ、また。' },
        { label: 'ウ · Audio 01-11', answer: 'じゃあまた', accepted: ['じゃあまた', 'じゃあ、また', 'じゃまた', 'jaa mata', 'ja mata', 'jā mata', 'jya mata'], expected: 'じゃあ、また。' },
        { label: 'エ · Audio 01-11', answer: '失礼します', accepted: ['失礼します', 'しつれいします', 'shitsurei shimasu', 'shitsureishimasu', 'shiturei shimasu', 'siturei shimasu'], expected: '失礼します。' },
        { label: 'オ · Audio 01-12', answer: 'お先に失礼します', accepted: ['お先に失礼します', 'おさきにしつれいします', 'osaki ni shitsurei shimasu', 'osakini shitsureishimasu', 'osaki ni shiturei shimasu'], expected: 'お先に失礼します。' },
        { label: 'カ · Audio 01-12', answer: 'お疲れ様でした', accepted: ['お疲れ様でした', 'お疲れさまでした', 'おつかれさまでした', 'otsukaresama deshita', 'otsukaresamadeshita', 'otsukaresama desita'], expected: 'お疲れ様でした。' },
        { label: 'キ · Audio 01-12', answer: 'お疲れ様', accepted: ['お疲れ様', 'お疲れさま', 'おつかれさま', 'otsukaresama', 'otsukare sama'], expected: 'お疲れ様。' },
        { label: 'ク · Audio 01-13', answer: 'じゃあまた', accepted: ['じゃあまた', 'じゃあ、また', 'じゃまた', 'jaa mata', 'ja mata', 'jā mata', 'jya mata'], expected: 'じゃあ、また。' },
        { label: 'ケ · Audio 01-13', answer: 'おやすみ', accepted: ['おやすみ', 'oyasumi'], expected: 'おやすみ。' },
        { label: 'コ · Audio 01-13', answer: 'おやすみなさい', accepted: ['おやすみなさい', 'oyasuminasai'], expected: 'おやすみなさい。' }
      ]
    },
    10: {
      id: 'slide-11-thanks-typed-v1',
      type: 'typing',
      multiScript: true,
      title: 'Latihan · Ungkapan terima kasih',
      instruction: 'Dengarkan audio 01-18 sampai 01-22 dan ketik ungkapan yang sesuai pada setiap balon. Gunakan hiragana, romaji, atau kanji yang setara.',
      items: [
        { label: 'ア · Audio 01-18', answer: 'ありがとうございます', accepted: ['ありがとうございます', '有難うございます', 'arigatou gozaimasu', 'arigato gozaimasu', 'arigatō gozaimasu', 'arigatougozaimasu'], expected: 'ありがとうございます。' },
        { label: 'イ · Audio 01-19', answer: 'すみません', accepted: ['すみません', '済みません', 'sumimasen'], expected: 'すみません。' },
        { label: 'ウ · Audio 01-20', answer: 'すみません', accepted: ['すみません', '済みません', 'sumimasen'], expected: 'すみません。' },
        { label: 'エ · Audio 01-20', answer: 'ありがとうございます', accepted: ['ありがとうございます', '有難うございます', 'arigatou gozaimasu', 'arigato gozaimasu', 'arigatō gozaimasu', 'arigatougozaimasu'], expected: 'ありがとうございます。' },
        { label: 'オ · Audio 01-21', answer: 'どうも', accepted: ['どうも', 'ドウモ', 'dōmo', 'doumo', 'doomo', 'domo'], expected: 'どうも。' },
        { label: 'カ · Audio 01-22', answer: 'どうもありがとう', accepted: ['どうもありがとう', 'どうも有難う', 'doumo arigatou', 'doumo arigato', 'dōmo arigatō', 'doomo arigatou', 'domo arigato'], expected: 'どうもありがとう。' }
      ]
    },
    13: {
      id: 'slide-14-apology-typed-v1',
      type: 'typing',
      multiScript: true,
      title: 'Latihan · Ungkapan maaf',
      instruction: 'Dengarkan audio 01-23, 01-24, dan 01-25, lalu ketik ungkapan untuk setiap situasi. Gunakan hiragana, romaji, atau kanji yang setara.',
      items: [
        { label: 'Situasi 6 · Audio 01-23', answer: 'すみません', accepted: ['すみません', '済みません', 'sumimasen'], expected: 'すみません。' },
        { label: 'Situasi 7 · Audio 01-24', answer: 'ごめん', accepted: ['ごめん', '御免', 'gomen'], expected: 'ごめん。' },
        { label: 'Situasi 8 · Audio 01-25', answer: 'すみません', accepted: ['すみません', '済みません', 'sumimasen'], expected: 'すみません。' }
      ]
    },
    18: {
      id: 'slide-19-stickers-typed-v1',
      type: 'typing',
      multiScript: true,
      title: 'Latihan · Stiker untuk situasi',
      instruction: 'Ketik ungkapan pada stiker yang cocok untuk tiap situasi. Untuk ucapan terima kasih, kedua ungkapan terima kasih yang terlihat di slide diterima.',
      items: [
        { label: '① Mengirim pesan pada pagi hari', answer: 'おはようございます', accepted: ['おはようございます', 'お早うございます', 'ohayou gozaimasu', 'ohayo gozaimasu'], expected: 'おはようございます。' },
        { label: '② Mengirim pesan sebelum tidur', answer: 'おやすみなさい', accepted: ['おやすみなさい', 'oyasuminasai'], expected: 'おやすみなさい。' },
        { label: '③ Menyampaikan terima kasih', answer: 'ありがとうございます', accepted: ['ありがとうございます', '有難うございます', 'arigatou gozaimasu', 'arigato gozaimasu', 'ありがとう', '有難う', 'arigatou', 'arigato'], expected: 'ありがとうございます atau ありがとう。' },
        { label: '④ Meminta maaf', answer: 'すみません', accepted: ['すみません', '済みません', 'sumimasen'], expected: 'すみません。' }
      ]
    },
    24: {
      id: 'slide-25-hiragana',
      type: 'typing',
      title: 'Latihan · Ketik kosakata Hiragana',
      instruction: 'Ketik ulang tujuh ungkapan dari slide. Setelah dikirim, hasil dinilai dan jawaban terkunci.',
      items: [
        { label: '① おはようございます。', answer: 'おはようございます', expected: 'おはようございます。' },
        { label: '② じゃあ、また。', answer: 'じゃあまた', expected: 'じゃあ、また。' },
        { label: '③ おやすみなさい。', answer: 'おやすみなさい', expected: 'おやすみなさい。' },
        { label: '④ しつれいします。', answer: 'しつれいします', expected: 'しつれいします。' },
        { label: '⑤ ありがとうございます。', answer: 'ありがとうございます', expected: 'ありがとうございます。' },
        { label: '⑥ どうも。', answer: 'どうも', expected: 'どうも。' },
        { label: '⑦ すみません。', answer: 'すみません', expected: 'すみません。' }
      ]
    }
  };

  // The source's slide 23 explicitly asks learners to type these eight visible words.
  const bab2Exercises = {
    22: {
      id: 'nyuumon-b2-slide-23-katakana-typed-v1',
      type: 'typing',
      multiScript: true,
      placeholder: 'Katakana, hiragana, atau romaji',
      title: 'Latihan · Ketik kosakata Katakana',
      instruction: 'Ketik delapan nama negara pada slide. Katakana, hiragana, atau romaji yang setara diterima. Setelah dikirim, hasil dinilai dan jawaban dikunci.',
      items: [
        { label: '① アメリカ', answer: 'アメリカ', accepted: ['アメリカ', 'amerika'], expected: 'アメリカ' },
        { label: '② インドネシア', answer: 'インドネシア', accepted: ['インドネシア', 'indoneshia', 'indonesia'], expected: 'インドネシア' },
        { label: '③ オーストラリア', answer: 'オーストラリア', accepted: ['オーストラリア', 'おおすとらりあ', 'oosutoraria', 'osutoraria', 'ōsutoraria', 'o-sutoraria'], expected: 'オーストラリア' },
        { label: '④ タイ', answer: 'タイ', accepted: ['タイ', 'tai'], expected: 'タイ' },
        { label: '⑤ フィリピン', answer: 'フィリピン', accepted: ['フィリピン', 'firipin'], expected: 'フィリピン' },
        { label: '⑥ ブラジル', answer: 'ブラジル', accepted: ['ブラジル', 'burajiru'], expected: 'ブラジル' },
        { label: '⑦ ベトナム', answer: 'ベトナム', accepted: ['ベトナム', 'betonamu'], expected: 'ベトナム' },
        { label: '⑧ ロシア', answer: 'ロシア', accepted: ['ロシア', 'roshia', 'rosia'], expected: 'ロシア' }
      ]
    }
  };

  function normalizeAnswer(value) {
    return String(value || '').normalize('NFKC').toLowerCase()
      .replace(/[āá]/gu, 'a').replace(/[īí]/gu, 'i').replace(/[ūú]/gu, 'u').replace(/[ēé]/gu, 'e').replace(/[ōó]/gu, 'o')
      .replace(/[ァ-ヶ]/gu, character => String.fromCharCode(character.charCodeAt(0) - 0x60))
      .replace(/[\s。、，,.！？!?・「」『』()（）]/gu, '');
  }
  function isAnswerCorrect(value, item) {
    const accepted = item.accepted || [item.answer];
    return accepted.some(candidate => normalizeAnswer(value) === normalizeAnswer(candidate));
  }

  function renderExercise(slideIndex) {
    exercisePanel.replaceChildren();
    const expansionExercise = activeChapter.data.exercises?.[slideIndex];
    const existingExercise = activeChapter.level !== 'nyuumon' ? undefined : activeChapter.number === 1
      ? exercises[slideIndex]
      : activeChapter.number === 2
        ? (bab2Exercises[slideIndex] || window.IRODORI_MATERIAL_EXERCISES?.[2]?.[slideIndex])
        : window.IRODORI_MATERIAL_EXERCISES?.[activeChapter.number]?.[slideIndex];
    const exercise = expansionExercise || existingExercise;
    if (!exercise) {
      exercisePanel.hidden = true;
      return;
    }

    exercisePanel.hidden = false;
    exercisePanel.dataset.exerciseType = exercise.type;
    const form = document.createElement('form');
    form.className = 'material-exercise-card';
    const heading = document.createElement('div');
    heading.className = 'material-exercise-heading';
    const title = document.createElement('h4');
    title.textContent = exercise.title;
    const instruction = document.createElement('p');
    instruction.textContent = exercise.instruction;
    heading.append(title, instruction);

    const fields = document.createElement('div');
    fields.className = 'material-exercise-items';
    const feedbacks = [];
    const controls = [];
    const isOpenItem = item => item.open === true || exercise.type === 'open';
    const openItems = exercise.items.map((item, i) => isOpenItem(item) ? i : -1).filter(i => i >= 0);
    const gradedItems = exercise.items.map((item, i) => !isOpenItem(item) ? i : -1).filter(i => i >= 0);
    exercise.items.forEach((item, itemIndex) => {
      const row = document.createElement('div');
      row.className = 'material-exercise-item';
      const label = document.createElement('label');
      label.className = 'material-exercise-label';
      label.textContent = item.label;
      const control = exercise.type === 'choice'
        ? document.createElement('select')
        : item.multiline ? document.createElement('textarea') : document.createElement('input');
      control.className = 'material-answer-field';
      control.dataset.answerIndex = String(itemIndex);
      control.required = item.optional !== true;
      if (exercise.type === 'choice') {
        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = 'Pilih ungkapan';
        const optionE = document.createElement('option');
        optionE.value = 'e';
        optionE.textContent = 'e. すみません。';
        const optionF = document.createElement('option');
        optionF.value = 'f';
        optionF.textContent = 'f. ごめん。';
        control.append(placeholder, optionE, optionF);
      } else {
        if (control instanceof HTMLInputElement) control.type = 'text';
        else control.rows = 2;
        control.lang = 'ja';
        control.inputMode = 'text';
        control.autocomplete = 'off';
        control.spellcheck = false;
        control.placeholder = item.placeholder || exercise.placeholder || (exercise.multiScript ? 'Hiragana, katakana, kanji, atau romaji' : 'Ketik jawaban');
      }
      label.htmlFor = `material-answer-${exercise.id}-${itemIndex}`;
      control.id = label.htmlFor;
      const feedback = document.createElement('p');
      feedback.className = 'material-exercise-feedback';
      feedback.hidden = true;
      feedback.setAttribute('aria-live', 'polite');
      row.append(label, control, feedback);
      fields.append(row);
      controls.push(control);
      feedbacks.push(feedback);
    });

    const savedFree = Array.isArray(freeResponses[exercise.id]) ? freeResponses[exercise.id] : [];
    controls.forEach((control, i) => {
      if (savedFree[i] !== undefined) control.value = savedFree[i];
    });
    openItems.forEach(i => {
      if (savedFree[i] !== undefined) controls[i].value = savedFree[i];
    });

    const actions = document.createElement('div');
    actions.className = 'material-exercise-actions';
    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.className = 'material-exercise-submit';
    submit.textContent = gradedItems.length
      ? (openItems.length ? 'Kirim, nilai & kunci' : 'Kirim dan nilai jawaban')
      : 'Simpan dan kunci jawaban bebas';
    const status = document.createElement('p');
    status.className = 'material-exercise-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    actions.append(submit, status);
    form.append(heading, fields, actions);
    exercisePanel.append(form);

    const applySubmission = (submission) => {
      if (!submission || !Array.isArray(submission.answers) || submission.answers.length !== controls.length) return false;
      const outcomes = submission.outcomes || submission.answers.map((answer, i) => isOpenItem(exercise.items[i])
        ? null
        : exercise.type === 'choice' ? answer === exercise.items[i].answer : isAnswerCorrect(answer, exercise.items[i]));
      const currentFree = Array.isArray(freeResponses[exercise.id]) ? freeResponses[exercise.id] : [];
      const freeIsLocked = freeSubmissions[exercise.id] === true;
      controls.forEach((control, i) => {
        const feedback = feedbacks[i];
        if (isOpenItem(exercise.items[i])) {
          if (currentFree[i] !== undefined) control.value = currentFree[i];
          else if (submission.answers[i] !== undefined) control.value = submission.answers[i];
          control.disabled = freeIsLocked;
          control.removeAttribute('aria-invalid');
          const hasSavedText = String(control.value || '').trim().length > 0;
          feedback.hidden = !hasSavedText;
          feedback.classList.remove('is-correct', 'is-incorrect');
          feedback.textContent = hasSavedText
            ? freeIsLocked ? 'Jawaban bebas tersimpan dan dikunci; tidak dinilai benar/salah.' : 'Tersimpan otomatis sebagai jawaban bebas; belum dikunci dan tidak dinilai benar/salah.'
            : '';
          return;
        }
        control.value = submission.answers[i];
        control.disabled = true;
        control.setAttribute('aria-invalid', String(!outcomes[i]));
        feedback.hidden = false;
        feedback.classList.toggle('is-correct', Boolean(outcomes[i]));
        feedback.classList.toggle('is-incorrect', !outcomes[i]);
        if (outcomes[i]) {
          feedback.textContent = 'Benar.';
        } else {
          const expected = exercise.items[i].expected;
          feedback.replaceChildren(document.createTextNode('Belum tepat. Jawaban: '));
          feedback.append(window.IRODORI_CREATE_FURIGANA_FRAGMENT
            ? window.IRODORI_CREATE_FURIGANA_FRAGMENT(expected, exercise.items[i])
            : document.createTextNode(String(expected ?? '')));
        }
      });
      if (openItems.length) {
        submit.disabled = freeIsLocked;
        submit.textContent = freeIsLocked ? 'Jawaban bebas sudah dikunci' : 'Simpan dan kunci jawaban bebas';
        if (gradedItems.length) {
          const score = Number.isFinite(submission.score) ? submission.score : outcomes.filter(Boolean).length;
          const total = Number.isFinite(submission.total) ? submission.total : gradedItems.length;
          status.textContent = freeIsLocked
            ? `Hasil: ${score} dari ${total} berkunci benar. Isian bebas dikirim dan dikunci tanpa penilaian benar/salah.`
            : `Hasil: ${score} dari ${total} berkunci benar. Isian bebas tersimpan otomatis; gunakan tombol untuk menguncinya.`;
          form.classList.add('is-graded');
        } else {
          status.textContent = freeIsLocked
            ? 'Jawaban bebas dikirim dan dikunci; tidak dinilai benar/salah.'
            : 'Jawaban bebas tersimpan otomatis; tekan tombol untuk mengirim dan menguncinya. Tidak dinilai benar/salah.';
          form.classList.remove('is-graded');
        }
      } else {
        submit.disabled = true;
        submit.textContent = 'Jawaban sudah dikunci';
        const score = Number.isFinite(submission.score) ? submission.score : outcomes.filter(Boolean).length;
        status.textContent = `Hasil: ${score} dari ${controls.length} benar. Jawaban sudah dinilai dan dikunci.`;
        form.classList.add('is-graded');
      }
      return true;
    };

    if (!gradedSubmissions[exercise.id] && gradedItems.length && freeSubmissions[exercise.id] === true
      && controls.every((_, i) => typeof savedFree[i] === 'string')) {
      const answers = controls.map((_, i) => savedFree[i]);
      const outcomes = answers.map((answer, i) => isOpenItem(exercise.items[i]) ? null : exercise.type === 'choice'
        ? answer === exercise.items[i].answer
        : isAnswerCorrect(answer, exercise.items[i]));
      gradedSubmissions[exercise.id] = {
        answers,
        outcomes,
        score: outcomes.filter(outcome => outcome === true).length,
        total: gradedItems.length,
        submittedAt: Date.now()
      };
      try { localStorage.setItem(exerciseKey, JSON.stringify(gradedSubmissions)); } catch {}
    }

    const priorSubmission = gradedSubmissions[exercise.id];
    if (!openItems.length && priorSubmission && Array.isArray(priorSubmission.answers)
      && priorSubmission.answers.length === controls.length && Array.isArray(priorSubmission.outcomes)
      && priorSubmission.outcomes.some(outcome => outcome === null)) {
      const outcomes = priorSubmission.answers.map((answer, i) => exercise.type === 'choice'
        ? answer === exercise.items[i].answer
        : isAnswerCorrect(answer, exercise.items[i]));
      gradedSubmissions[exercise.id] = {
        ...priorSubmission,
        outcomes,
        score: outcomes.filter(Boolean).length,
        total: gradedItems.length
      };
      try { localStorage.setItem(exerciseKey, JSON.stringify(gradedSubmissions)); } catch {}
    }

    const saved = gradedSubmissions[exercise.id];
    if (saved) applySubmission(saved);
    else if (openItems.length && !gradedItems.length) {
      const freeIsLocked = freeSubmissions[exercise.id] === true;
      submit.disabled = freeIsLocked;
      submit.textContent = freeIsLocked ? 'Jawaban bebas sudah dikunci' : 'Simpan dan kunci jawaban bebas';
      openItems.forEach(i => {
        const hasSavedText = String(controls[i].value || '').trim().length > 0;
        controls[i].disabled = freeIsLocked;
        feedbacks[i].hidden = !hasSavedText;
        feedbacks[i].textContent = hasSavedText
          ? freeIsLocked ? 'Jawaban bebas tersimpan dan dikunci; tidak dinilai benar/salah.' : 'Tersimpan otomatis; belum dikunci dan tidak dinilai benar/salah.'
          : '';
      });
      status.textContent = freeIsLocked
        ? 'Jawaban bebas dikirim dan dikunci; tidak dinilai benar/salah.'
        : 'Jawaban bebas tersimpan otomatis; tekan tombol untuk mengirim dan menguncinya. Tidak dinilai benar/salah.';
    }

    controls.forEach((control, i) => {
      if (!isOpenItem(exercise.items[i])) return;
      control.addEventListener('input', () => {
        if (freeSubmissions[exercise.id] === true) return;
        const responses = Array.isArray(freeResponses[exercise.id]) ? freeResponses[exercise.id] : [];
        responses[i] = control.value;
        freeResponses[exercise.id] = responses;
        try { localStorage.setItem(freeAnswerKey, JSON.stringify(freeResponses)); } catch {}
        const feedback = feedbacks[i];
        const hasSavedText = String(control.value || '').trim().length > 0;
        feedback.hidden = !hasSavedText;
        feedback.classList.remove('is-correct', 'is-incorrect');
        feedback.textContent = hasSavedText ? 'Tersimpan otomatis; belum dikunci dan tidak dinilai benar/salah.' : '';
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const answers = controls.map(control => control.value);
      if (openItems.length) {
        const responses = Array.isArray(freeResponses[exercise.id]) ? freeResponses[exercise.id] : [];
        openItems.forEach(i => { responses[i] = answers[i]; });
        freeResponses[exercise.id] = responses;
        try { localStorage.setItem(freeAnswerKey, JSON.stringify(freeResponses)); } catch {}
        freeSubmissions[exercise.id] = true;
        try { localStorage.setItem(freeSubmissionKey, JSON.stringify(freeSubmissions)); } catch {}
      }
      if (gradedItems.length && !gradedSubmissions[exercise.id]) {
        const outcomes = answers.map((answer, i) => isOpenItem(exercise.items[i]) ? null : exercise.type === 'choice'
          ? answer === exercise.items[i].answer
          : isAnswerCorrect(answer, exercise.items[i]));
        const submission = { answers, outcomes, score: outcomes.filter(outcome => outcome === true).length, total: gradedItems.length, submittedAt: Date.now() };
        gradedSubmissions[exercise.id] = submission;
        try { localStorage.setItem(exerciseKey, JSON.stringify(gradedSubmissions)); } catch {}
      }
      const gradedSubmission = gradedSubmissions[exercise.id];
      if (gradedSubmission) applySubmission(gradedSubmission);
      else {
        openItems.forEach(i => {
          const feedback = feedbacks[i];
          feedback.hidden = !String(controls[i].value || '').trim();
          feedback.textContent = feedback.hidden ? '' : 'Jawaban bebas tersimpan dan dikunci; tidak dinilai benar/salah.';
          controls[i].disabled = true;
        });
        submit.disabled = true;
        submit.textContent = 'Jawaban bebas sudah dikunci';
        status.textContent = 'Jawaban bebas dikirim dan dikunci; tidak dinilai benar/salah.';
      }
    });
  }

  function populateSlides() {
    select.replaceChildren();
    data.slides.forEach((slide, i) => {
      const option = document.createElement('option');
      option.value = String(i);
      option.textContent = `${String(i + 1).padStart(2, '0')} · ${slide.title}`;
      select.append(option);
    });
  }

  function pauseLessonAudio() {
    audioList.querySelectorAll('audio').forEach(player => player.pause());
  }

  function audioKind(track) {
    if (activeChapter.level !== 'nyuumon' || activeChapter.number !== 1) return 'Choukai · audio tertanam';
    if (track <= 5 || (track >= 10 && track <= 13) || (track >= 18 && track <= 25)) return 'Kiku · dengarkan';
    if ((track >= 6 && track <= 9) || (track >= 14 && track <= 17) || (track >= 26 && track <= 29)) return 'Hanasu · berbicara';
    if (track <= 33) return 'Hiragana · dengar dan ulangi';
    return 'Hiragana · pelafalan';
  }

  function renderAudio(slide) {
    pauseLessonAudio();
    audioList.replaceChildren();
    const audioHeading = $('material-audio-heading');
    const empty = $('material-audio-empty');
    audioHeading.hidden = slide.audio.length === 0;
    empty.hidden = slide.audio.length !== 0;
    for (const track of slide.audio) {
      const row = document.createElement('div');
      row.className = 'material-audio-row';
      const copy = document.createElement('div');
      copy.className = 'material-audio-copy';
      const label = document.createElement('strong');
      const trackMeta = (data.audioTracks || {})[track] || {};
      label.textContent = trackMeta.label || `Audio ${String(activeChapter.number).padStart(2, '0')}-${String(track).padStart(2, '0')}`;
      const kind = document.createElement('small');
      kind.textContent = trackMeta.kind || audioKind(track);
      copy.append(label, kind);
      const player = document.createElement('audio');
      player.controls = true;
      player.preload = 'none';
      player.src = `assets/materials/${activeChapter.level}/bab${activeChapter.number}/${trackMeta.file || `audio/audio-${String(track).padStart(2, '0')}.mp3`}`;
      player.setAttribute('aria-label', `${label.textContent}, ${kind.textContent}`);
      player.addEventListener('play', () => {
        audioList.querySelectorAll('audio').forEach(other => { if (other !== player) other.pause(); });
      });
      row.append(copy, player);
      audioList.append(row);
    }
  }

  function render() {
    const slide = data.slides[index];
    $('material-slide-title').textContent = slide.title;
    $('material-slide-description').textContent = slide.explanation || slide.description || 'Perhatikan isi slide, lalu hubungkan dengan contoh dan latihan pada bab ini.';
    $('material-slide-section').textContent = slide.section;
    $('material-slide-counter').textContent = `Slide ${index + 1} dari ${data.slides.length}`;
    image.src = `assets/materials/${activeChapter.level}/bab${activeChapter.number}/slides/slide-${String(index + 1).padStart(2, '0')}.webp`;
    image.alt = `Slide ${index + 1}: ${slide.title}. ${slide.description}`;
    renderExercise(index);
    select.value = String(index);
    $('material-prev').disabled = index === 0;
    $('material-next').disabled = index === data.slides.length - 1;
    const progress = section.querySelector('.material-progress');
    progress.setAttribute('aria-valuemax', String(data.slides.length));
    progress.setAttribute('aria-valuenow', String(index + 1));
    $('material-progress-fill').style.width = `${((index + 1) / data.slides.length) * 100}%`;
    renderAudio(slide);
  }

  function showSlide(next) {
    index = Math.max(0, Math.min(data.slides.length - 1, next));
    render();
  }
  $('material-prev').addEventListener('click', () => showSlide(index - 1));
  $('material-next').addEventListener('click', () => showSlide(index + 1));
  select.addEventListener('change', () => showSlide(Number(select.value)));
  document.addEventListener('keydown', event => {
    if (section.hidden || viewer.hidden || section.classList.contains('is-panel-hidden') || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target.closest('input, select, textarea, audio, button, a')) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); showSlide(index - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); showSlide(index + 1); }
  });

  function renderRatingItems() {
    ratingBox.replaceChildren();
    const targets = data.canDo || [];
    $('material-can-do').hidden = targets.length === 0;
    $('material-can-do-heading').textContent = `Cek target Can-do Bab ${activeChapter.number}`;
    for (const target of targets) {
      const row = document.createElement('div');
      row.className = 'material-can-do-item';
      row.dataset.candoId = target.id;
      const text = document.createElement('p');
      text.textContent = target.text;
      const buttons = document.createElement('div');
      buttons.className = 'material-rating-buttons';
      buttons.setAttribute('role', 'group');
      buttons.setAttribute('aria-label', `Nilai target: ${target.text}`);
      ['masih sulit', 'bisa', 'bisa dengan baik'].forEach((label, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.score = String(i + 1);
        button.textContent = '★'.repeat(i + 1);
        button.setAttribute('aria-label', `${i + 1} bintang: ${label}`);
        button.setAttribute('aria-pressed', 'false');
        buttons.append(button);
      });
      row.append(text, buttons);
      ratingBox.append(row);
    }
  }

  function refreshRatings() {
    let count = 0;
    ratingBox.querySelectorAll('.material-can-do-item').forEach(row => {
      const saved = Number(ratings[row.dataset.candoId] || 0);
      if (saved >= 1 && saved <= 3) count += 1;
      row.querySelectorAll('button[data-score]').forEach(button => {
        const score = Number(button.dataset.score);
        button.setAttribute('aria-pressed', String(score === saved));
        button.classList.toggle('is-selected', score === saved);
      });
    });
    const total = (data.canDo || []).length;
    $('material-rating-summary').textContent = count === total
      ? 'Semua target sudah dinilai'
      : `${count} dari ${total} target dinilai`;
  }

  ratingBox.addEventListener('click', event => {
    const button = event.target.closest('button[data-score]');
    if (!button) return;
    const row = button.closest('[data-cando-id]');
    ratings[row.dataset.candoId] = Number(button.dataset.score);
    try { localStorage.setItem(ratingKey, JSON.stringify(ratings)); } catch {}
    refreshRatings();
  });

  function openChapter(chapterId) {
    const chapter = chapters.find(item => item.id === chapterId && item.level === activeLevel);
    if (!chapter) return;
    pauseLessonAudio();
    activeChapter = chapter;
    data = chapter.data;
    index = 0;
    const isOriginalBab1 = chapter.level === 'nyuumon' && chapter.number === 1;
    ratingKey = isOriginalBab1 ? 'irodori-materials-s1-b1-can-do-v1' : `irodori-materials-${chapter.level}-b${chapter.number}-can-do-v1`;
    exerciseKey = isOriginalBab1 ? 'irodori-nyuumon-b1-graded-v1' : `irodori-${chapter.level}-b${chapter.number}-graded-v1`;
    try { ratings = JSON.parse(localStorage.getItem(ratingKey) || '{}') || {}; } catch { ratings = {}; }
    try { gradedSubmissions = JSON.parse(localStorage.getItem(exerciseKey) || '{}') || {}; } catch { gradedSubmissions = {}; }
    $('material-heading').textContent = data.title;
    $('material-description').textContent = data.description || chapter.description || 'Jelajahi materi sumber dan putar audio Choukai pada slide yang relevan.';
    $('material-path-level').textContent = levelNames[chapter.level].split(' · ')[0];
    $('material-path-chapter').textContent = `Bab ${chapter.number}`;
    $('material-level-tag').textContent = `${levelNames[chapter.level].split(' · ')[0].toUpperCase()} · BAB ${chapter.number}`;
    $('material-path').hidden = false;
    $('material-catalog-count').hidden = true;
    catalog.hidden = true;
    viewer.hidden = false;
    populateSlides();
    renderRatingItems();
    refreshRatings();
    render();
    const heading = $('material-heading');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function openCatalog() {
    pauseLessonAudio();
    viewer.hidden = true;
    catalog.hidden = false;
    $('material-path').hidden = true;
    $('material-level-kicker').textContent = `MATERI / ${(levelNames[activeLevel] || activeLevel).toUpperCase()}`;
    $('material-heading').textContent = 'Pilih bab yang mau dicoba';
    $('material-description').textContent = 'Hanya bab yang sudah tersedia pada level ini ditampilkan. Pilih bab untuk membuka slide, audio Choukai, dan aktivitas dari materi sumber.';
    catalog.replaceChildren();
    const available = chapters.filter(chapter => chapter.level === activeLevel);
    const count = $('material-catalog-count');
    count.textContent = `${available.length} bab tersedia`;
    count.hidden = available.length === 0;
    for (const chapter of available) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'material-chapter-card';
      button.dataset.materialId = chapter.id;
      const top = document.createElement('span');
      top.className = 'material-chapter-top';
      const number = document.createElement('span');
      number.textContent = `BAB ${String(chapter.number).padStart(2, '0')}`;
      const level = document.createElement('span');
      level.textContent = levelNames[chapter.level].toUpperCase();
      top.append(number, level);
      const title = document.createElement('strong');
      title.className = 'material-chapter-title';
      title.textContent = chapter.data.title;
      const description = document.createElement('span');
      description.className = 'material-chapter-description';
      description.textContent = chapter.data.description || chapter.description || 'Pelajari slide dan audio dari presentasi sumber.';
      const foot = document.createElement('span');
      foot.className = 'material-chapter-foot';
      const meta = document.createElement('span');
      const audioCount = new Set(chapter.data.slides.flatMap(slide => slide.audio)).size;
      meta.textContent = `${chapter.data.slides.length} slide · ${audioCount} audio`;
      const action = document.createElement('span');
      action.textContent = `Coba Bab ${chapter.number} →`;
      foot.append(meta, action);
      button.append(top, title, description, foot);
      button.addEventListener('click', () => openChapter(chapter.id));
      catalog.append(button);
    }
    if (!available.length) {
      const empty = document.createElement('div');
      empty.className = 'material-empty-state';
      const title = document.createElement('h3');
      title.textContent = `Materi ${levelNames[activeLevel].split(' · ')[0]} belum tersedia`;
      const text = document.createElement('p');
      text.textContent = 'Belum ada bab materi yang ditambahkan untuk level ini. Kotoba, kanji, latihan, dan catatan yang sudah tersedia tetap dapat diakses melalui tab masing-masing.';
      empty.append(title, text);
      catalog.append(empty);
    }
  }

  window.setMaterialsLevel = (level) => {
    activeLevel = level;
    const available = chapters.some(chapter => chapter.level === level);
    section.hidden = false;
    entryLink.hidden = !available;
    document.body.classList.toggle('has-materials-level', available);
    openCatalog();
  };
  window.openMaterialCatalog = openCatalog;
  window.pauseMaterialAudio = pauseLessonAudio;
  $('material-back').addEventListener('click', () => {
    openCatalog();
    $('material-heading').focus({ preventScroll: true });
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  openCatalog();
})();
