// Data kosakata: Bab 3–18, Irodori Starter A1.
const firstSeen = new Map();
for(const entry of STARTER_VOCAB){for(const ch of entry.kata){if(/\p{Script=Han}/u.test(ch) && !firstSeen.has(ch))firstSeen.set(ch,entry);}}
// Contoh jawaban dipilih berdasarkan kanji yang sedang diuji,
// bukan kata pertama yang kebetulan memuat karakter tersebut.
// Contoh: 本 => 本（ほん）buku, bukan 日本（にほん）Jepang.
const STARTER_KANJI = Array.from(firstSeen,([char,firstExample])=>{
 const single=STARTER_VOCAB.find(v=>v.kata===char);
 const example={...(single||firstExample),...(KANJI_ANSWER_OVERRIDES[char]||{})};
 return {char,example,bab:firstExample.bab,on:KANJI_META[char].on,kun:KANJI_META[char].kun};
});

const kanaMap = {
 'あ':'a','い':'i','う':'u','え':'e','お':'o','か':'ka','き':'ki','く':'ku','け':'ke','こ':'ko','さ':'sa','し':'shi','す':'su','せ':'se','そ':'so','た':'ta','ち':'chi','つ':'tsu','て':'te','と':'to','な':'na','に':'ni','ぬ':'nu','ね':'ne','の':'no','は':'ha','ひ':'hi','ふ':'fu','へ':'he','ほ':'ho','ま':'ma','み':'mi','む':'mu','め':'me','も':'mo','や':'ya','ゆ':'yu','よ':'yo','ら':'ra','り':'ri','る':'ru','れ':'re','ろ':'ro','わ':'wa','を':'wo','ん':'n','が':'ga','ぎ':'gi','ぐ':'gu','げ':'ge','ご':'go','ざ':'za','じ':'ji','ず':'zu','ぜ':'ze','ぞ':'zo','だ':'da','ぢ':'ji','づ':'zu','で':'de','ど':'do','ば':'ba','び':'bi','ぶ':'bu','べ':'be','ぼ':'bo','ぱ':'pa','ぴ':'pi','ぷ':'pu','ぺ':'pe','ぽ':'po',
 'きゃ':'kya','きゅ':'kyu','きょ':'kyo','しゃ':'sha','しゅ':'shu','しょ':'sho','ちゃ':'cha','ちゅ':'chu','ちょ':'cho','にゃ':'nya','にゅ':'nyu','にょ':'nyo','ひゃ':'hya','ひゅ':'hyu','ひょ':'hyo','みゃ':'mya','みゅ':'myu','みょ':'myo','りゃ':'rya','りゅ':'ryu','りょ':'ryo','ぎゃ':'gya','ぎゅ':'gyu','ぎょ':'gyo','じゃ':'ja','じゅ':'ju','じょ':'jo','びゃ':'bya','びゅ':'byu','びょ':'byo','ぴゃ':'pya','ぴゅ':'pyu','ぴょ':'pyo','ふぁ':'fa','ふぃ':'fi','ふぇ':'fe','ふぉ':'fo'
};
function romanize(str){
 if(str==='—')return '—';
 const kana=[...str].map(c=>/^[ァ-ヶ]$/.test(c)?String.fromCharCode(c.charCodeAt(0)-96):c).join('');
 let result='';
 for(let i=0;i<kana.length;i++){
  const ch=kana[i],pair=ch+(kana[i+1]||'');
  if(ch==='っ'){
   const next=kanaMap[kana.slice(i+1,i+3)]||kanaMap[kana[i+1]]||'';
   result+=next.startsWith('ch')?'t':next[0]||'';
  }else if(ch==='ー'){
   result+=result.at(-1)||'';
  }else if(kanaMap[pair]){result+=kanaMap[pair];i++;}
  else result+=kanaMap[ch]||ch;
 }
 return result;
}

// Multi-level library: vocabularies follow the JPF Irodori Kanji Words list.
for(const key of ['s1','s2'])for(const word of COURSE_WORDS[key])word.romaji=romanize(word.kana);
const LEVEL_LABELS={nyuumon:'NYUUMON A1',s1:'SHOKYUU 1 A2',s2:'SHOKYUU 2 A2'};
function buildKanjiDeck(vocab){
 const seen=new Map();
 for(const entry of vocab)for(const ch of entry.kata)if(/\p{Script=Han}/u.test(ch)&&!seen.has(ch))seen.set(ch,entry);
 return [...seen].map(([char,first])=>{
  const candidates=vocab.filter(item=>item.kata.includes(char));
  const example=candidates.find(item=>item.kata===char)||candidates.sort((a,b)=>[...a.kata].length-[...b.kata].length)[0]||first;
  return {char,example,bab:first.bab,on:(KANJI_META[char]||{}).on||'—',kun:(KANJI_META[char]||{}).kun||'—'};
 });
}
const LEVELS={nyuumon:{words:STARTER_VOCAB,kanji:STARTER_KANJI,start:3,end:18},s1:{words:COURSE_WORDS.s1,kanji:buildKanjiDeck(COURSE_WORDS.s1),start:1,end:18},s2:{words:COURSE_WORDS.s2,kanji:buildKanjiDeck(COURSE_WORDS.s2),start:1,end:18}};
let activeLevel='nyuumon',VOCAB=STARTER_VOCAB,KANJI=STARTER_KANJI;
let levelSelected=false;
function applyLevel(key){
 if(!LEVELS[key])return;
 activeLevel=key;const l=LEVELS[key];VOCAB=l.words;KANJI=l.kanji;mode='kosakata';view='kartu';chapter='all';term='';index=0;flipped=false;
 $('#level-picker').hidden=true;$('#level-workspace').hidden=false;$('#study-nav').hidden=false;
	 $('#hero-level-name').textContent='IRODORI · '+LEVEL_LABELS[key];$('#hero-chapters').textContent=`BAB ${l.start}–${l.end}`;
	 if(typeof window.setKotobaLevel==='function')window.setKotobaLevel(key);
	 if(typeof window.setMaterialsLevel==='function')window.setMaterialsLevel(key);
 $('#stat-vocab').textContent=VOCAB.length;$('#stat-kanji').textContent=KANJI.length;$('#stat-chapters').textContent=l.end-l.start+1;
 $('#tab-vocab-desc').textContent=`${VOCAB.length} kartu · sesuai bab`;
 $('#tab-kanji-desc').textContent=`${KANJI.length} kanji · on, kun & bushu`;
 $('.topbar .brand small').textContent=LEVEL_LABELS[key];
 $('#chapter-filter').innerHTML='<option value="all">Semua bab</option>'+Array.from({length:l.end-l.start+1},(_,i)=>`<option value="${l.start+i}">Bab ${l.start+i}</option>`).join('');
 $('#study-search').value='';
 $$('.study-tab').forEach(el=>{const active=el.dataset.mode===mode;el.classList.toggle('is-active',active);el.setAttribute('aria-selected',String(active));});
 $$('.view-button').forEach(el=>{const active=el.dataset.view===view;el.classList.toggle('is-active',active);el.setAttribute('aria-pressed',String(active));});
 refresh();setupQuiz();levelSelected=true;location.hash='belajar';window.scrollTo({top:0,behavior:'instant'});
}
function goHome(){levelSelected=false;$('#study-nav').hidden=true;$('#level-workspace').hidden=true;$('#level-picker').hidden=false;$('.topbar .brand small').textContent='NIHON-GO NOTEBOOK';location.hash='beranda';window.scrollTo({top:0,behavior:'instant'});}

// Online, load on / kun readings for additional shokyuu kanji;
// cache locally, retain starter readings, and keep offline interface usable.
const lookupPending=new Set();
try{const saved=JSON.parse(localStorage.getItem('irodori-readings-v5')||'{}');for(const [ch,meta]of Object.entries(saved))if(!KANJI_META[ch])KANJI_META[ch]=meta;}catch{}
function loadReadings(chars){
 const missing=[...new Set([...chars].filter(ch=>/\p{Script=Han}/u.test(ch)&&!KANJI_META[ch]&&!lookupPending.has(ch)))].slice(0,12);
 for(const ch of missing){
  lookupPending.add(ch);
  fetch('https://kanjiapi.dev/v1/kanji/'+encodeURIComponent(ch)).then(response=>{if(!response.ok)throw Error('Kanji info unavailable');return response.json();}).then(result=>{
   if(!result||!Array.isArray(result.on_readings))return;
   const meta={on:result.on_readings.join('・')||'—',kun:result.kun_readings.join('・')||'—'};
   KANJI_META[ch]=meta;
   try{const cached=JSON.parse(localStorage.getItem('irodori-readings-v5')||'{}');cached[ch]=meta;localStorage.setItem('irodori-readings-v5',JSON.stringify(cached));}catch{}
   for(const level of ['s1','s2'])for(const item of LEVELS[level].kanji)if(item.char===ch){item.on=meta.on;item.kun=meta.kun;}
   const current=items()[index];if(!current||!levelSelected)return;
   if(view==='kartu'){
     const front=mode==='kosakata'?current.kata:current.char;
     const example=mode==='kosakata'?current:current.example;
     if([...front,...example.kata].includes(ch)){
       ids.kanjiReadings.innerHTML=renderKanjiReadings(front);
       ids.back.innerHTML=withFurigana(example.kata,example.kana);
     }
   }
  }).catch(()=>{}).finally(()=>lookupPending.delete(ch));
 }
}

const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
let mode='kosakata', view='kartu', chapter='all', term='', index=0, flipped=false;
let known=new Set();
try{known=new Set(JSON.parse(localStorage.getItem('irodori-known-v1')||'[]'));}catch{}
const ids={card:$('#flip-card'),front:$('#card-phrase'),back:$('#back-phrase'),reading:$('#back-reading'),romaji:$('#back-romaji'),meaning:$('#back-meaning'),extra:$('#back-extra'),kanjiReadings:$('#back-kanji-list'),chapter:$('#card-chapter'),position:$('#card-position'),count:$('#table-count'),body:$('#table-body'),head:$('#table-head'),empty:$('#empty-state'),progress:$('#progress-summary'),table:$('#table-view'),cardView:$('#card-view')};
const cardId=item=>{const base=mode==='kosakata'?`w:${item.bab}:${item.kata}`:`k:${item.char}`;return activeLevel==='nyuumon'?base:`${activeLevel}:${base}:${mode==='kosakata'?item.kana:''}`;};
const normalize=s=>String(s).toLowerCase().replace(/\s+/g,'').normalize('NFKC');
function items(){
 const arr=mode==='kosakata'?VOCAB:KANJI;
 return arr.filter(e=>{
  if(chapter!=='all'&&e.bab!==Number(chapter))return false;
  if(!term.trim())return true;
  const t=normalize(term);
  const hay=mode==='kosakata'?[e.kata,e.kana,e.romaji,e.arti,...[...e.kata].flatMap(ch=>KANJI_META[ch]?[KANJI_META[ch].on,KANJI_META[ch].kun]:[]),`bab${e.bab}`]:[e.char,(KANJI_META[e.char]||{}).on||e.on,(KANJI_META[e.char]||{}).kun||e.kun,romanize(e.on),romanize(e.kun),e.example.kata,e.example.kana,e.example.arti,`bab${e.bab}`];
  return hay.some(v=>normalize(v).includes(t));
 });
}
function setMode(next){
 if(mode===next)return;
 mode=next;chapter='all';term='';index=0;flipped=false;
 $('#chapter-filter').value='all';$('#study-search').value='';
 $$('.study-tab').forEach(el=>{const active=el.dataset.mode===mode;el.classList.toggle('is-active',active);el.setAttribute('aria-selected',String(active));});
 $('#study-panel').setAttribute('aria-labelledby',mode==='kosakata'?'tab-kosakata':'tab-kanji');
 refresh();
}
function setView(next){view=next;$$('.view-button').forEach(el=>{const active=el.dataset.view===view;el.classList.toggle('is-active',active);el.setAttribute('aria-pressed',String(active));});refresh();}
function refresh(){
 const arr=items();
 ids.progress.textContent=`${[...known].filter(k=>VOCAB.concat(KANJI).length && k.startsWith(activeLevel==='nyuumon'?(mode==='kosakata'?'w:':'k:'):(activeLevel+':'+(mode==='kosakata'?'w:':'k:')))).length} dari ${mode==='kosakata'?VOCAB.length:KANJI.length} dikuasai`;
 ids.cardView.hidden=view!=='kartu'||!arr.length;
 ids.table.hidden=view!=='tabel'||!arr.length;
 ids.empty.hidden=arr.length>0;
 if(!arr.length)return;
 if(index>=arr.length)index=0;
 if(view==='kartu')renderCard(arr);else renderTable(arr);
}
// Bacaan dibagi menurut karakter kanji, sehingga posisi furigana tepat.
// Data eksplisit mencegah pemotongan hiragana yang keliru (contoh: しゅう).
const FURIGANA_PER_KANJI = {
 '名前': [['名','な'],['前','まえ']],
 'お金': [['お','お'],['金','かね']],
 '半分': [['半','はん'],['分','ぶん']],
 '旅行': [['旅','りょ'],['行','こう']],
 '日本': [['日','に'],['本','ほん']],
 '曜日': [['曜','よう'],['日','び']],
 '今週': [['今','こん'],['週','しゅう']],
 '今度': [['今','こん'],['度','ど']],
 '会社': [['会','かい'],['社','しゃ']],
 '入口': [['入','いり'],['口','ぐち']],
 '出口': [['出','で'],['口','ぐち']],
 '映画': [['映','えい'],['画','が']],
 '日本語': [['日','に'],['本','ほん'],['語','ご']],
 '勉強します': [['勉','べん'],['強','きょう'],['します','します']],
 '温泉': [['温','おん'],['泉','せん']],
 '予定': [['予','よ'],['定','てい']],
 '来週': [['来','らい'],['週','しゅう']],
 '旅行します': [['旅','りょ'],['行','こう'],['します','します']]
};

function hira(input){return [...String(input)].map(c=>/^[ァ-ヶ]$/.test(c)?String.fromCharCode(c.charCodeAt(0)-96):c).join('');}
function alignFurigana(word,reading){
 const chars=[...word],max=1800;let budget=max;
 if(!chars.some(ch=>/\p{Script=Han}/u.test(ch)))return null;
 // Separate the reading of each character only when dictionary readings
 // unambiguously account for the complete word. Jukujikun remain combined.
 function dfs(i,pos,out){
  if(--budget<=0)return null;
  if(i===chars.length)return pos===reading.length?out:null;
  const ch=chars[i];
  if(!/\p{Script=Han}/u.test(ch)){
    if(reading.slice(pos,pos+ch.length)!==hira(ch))return null;
    return dfs(i+1,pos+ch.length,[...out,[ch,null]]);
  }
  const meta=KANJI_META[ch];if(!meta)return null;
  const options=[...new Set((meta.on+'・'+meta.kun).split('・').map(s=>hira(s).split('.')[0].replace(/-/g,'')).filter(x=>x&&x!=='—'))];
  // First attempt exact kun / on, then rendaku voicing or sokuon where safe.
  const candidates=new Set(options);
  for(const o of options){if(o.length>=2){
   const voiced={'か':'が','き':'ぎ','く':'ぐ','け':'げ','こ':'ご','さ':'ざ','し':'じ','す':'ず','せ':'ぜ','そ':'ぞ','た':'だ','ち':'ぢ','つ':'づ','て':'で','と':'ど','は':'ば','ひ':'び','ふ':'ぶ','へ':'べ','ほ':'ぼ'};
   if(voiced[o[0]])candidates.add(voiced[o[0]]+o.slice(1));
   if(o.endsWith('く')||o.endsWith('ち')||o.endsWith('つ'))candidates.add(o.slice(0,-1)+'っ');
   if(o.endsWith('き'))candidates.add(o.slice(0,-1)+'っ');
  }}
  for(const read of [...candidates].sort((a,b)=>b.length-a.length))if(reading.startsWith(read,pos)){
    const result=dfs(i+1,pos+read.length,[...out,[ch,read]]);if(result)return result;
  }
  return null;
 }
 return dfs(0,0,[]);
}

function withFurigana(word, reading){
 const segments=FURIGANA_PER_KANJI[word];
 if(segments && segments.map(([base])=>base).join('')===word &&
    segments.map(([,kana])=>kana).join('')===reading){
  return segments.map(([base,kana])=>kana && /\p{Script=Han}/u.test(base)
   ? `<ruby>${escapeHTML(base)}<rt>${escapeHTML(kana)}</rt></ruby>`
   : escapeHTML(base)).join('');
 }
 const aligned=alignFurigana(String(word),String(reading));
 if(aligned)return aligned.map(([base,kana])=>kana?`<ruby>${escapeHTML(base)}<rt>${escapeHTML(kana)}</rt></ruby>`:escapeHTML(base)).join('');
 // Bacaan jukujikun seperti 今日（きょう）tidak bisa dibagi akurat
 // berdasarkan tiap kanji. Tampilkan furigana untuk keseluruhan kata.
 const match=String(word).match(/^([\p{Script=Han}]+)(.*)$/u);
 if(!match)return escapeHTML(word);
 const [,kanji,kanaTail]=match;
 if(!String(reading).endsWith(kanaTail))return `<ruby>${escapeHTML(word)}<rt>${escapeHTML(reading)}</rt></ruby>`;
 const readingForKanji=String(reading).slice(0,String(reading).length-kanaTail.length);
 if(!readingForKanji)return escapeHTML(word);
 return `<ruby>${escapeHTML(kanji)}<rt>${escapeHTML(readingForKanji)}</rt></ruby>${escapeHTML(kanaTail)}`;
}
function renderKanjiReadings(chars){
 return [...new Set([...chars].filter(ch=>/\p{Script=Han}/u.test(ch)))].map(ch=>{
  const meta=KANJI_META[ch]||{on:'…',kun:'…'};
  const radical=RADICAL_DETAILS[ch]||{bushu:'—',bushuArti:'belum tersedia'};
  return `<span class="reading-row"><span class="reading-char" lang="ja">${escapeHTML(ch)}</span><span class="reading-pair"><span><b>音 · Onyomi</b><span lang="ja">${escapeHTML(meta.on)}</span></span><span><b>訓 · Kunyomi</b><span lang="ja">${escapeHTML(meta.kun)}</span></span><span><b>部首 · Bushu</b><span lang="ja">${escapeHTML(radical.bushu)}</span><em>${escapeHTML(radical.bushuArti)}</em></span></span></span>`;
 }).join('');
}
function renderCard(arr){
 const item=arr[index];
 flipped=false;
 ids.card.classList.remove('is-flipped');
 ids.card.setAttribute('aria-label','Balik kartu untuk melihat jawaban');
 $('#deck-kind').textContent=mode==='kosakata'?'KOSAKATA · '+LEVEL_LABELS[activeLevel]:'KANJI · BACAAN LAIN';
 ids.position.textContent=`Kartu ${index+1} dari ${arr.length}`;
 ids.chapter.textContent=`BAB ${item.bab}`;
 const frontText=mode==='kosakata'?item.kata:item.char;
 const example=mode==='kosakata'?item:item.example;
 ids.front.textContent=frontText;
 ids.front.classList.toggle('is-long',[...frontText].length>3);
 ids.back.classList.toggle('is-kanji',mode==='kanji');
 ids.back.classList.toggle('is-long',[...frontText].length>3);
 ids.back.innerHTML=withFurigana(example.kata,example.kana);
 ids.reading.textContent=example.kana;
 ids.romaji.textContent=example.romaji;
 ids.meaning.textContent=example.arti;
 ids.extra.innerHTML=mode==='kanji'?`<span class="example-label">Contoh bacaan untuk kanji ${escapeHTML(item.char)}</span>`:'';
 ids.kanjiReadings.innerHTML=renderKanjiReadings(frontText);
 ids.kanjiReadings.hidden=!ids.kanjiReadings.innerHTML;
 if(activeLevel!=='nyuumon')loadReadings(frontText+example.kata);
 const mastered=known.has(cardId(item));
 $('#known-btn').classList.toggle('is-known',mastered);
 $('#known-btn').setAttribute('aria-pressed',String(mastered));
 $('#known-btn').textContent=mastered?'✓ Sudah hafal':'✓ Tandai hafal';
 $('#prev-btn').disabled=arr.length<2;
 $('#next-btn').disabled=arr.length<2;
 $('#shuffle-btn').disabled=arr.length<2;
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function bushuSummary(chars){return [...new Set([...chars].filter(ch=>/\p{Script=Han}/u.test(ch)))].map(ch=>{const r=RADICAL_DETAILS[ch];return `${escapeHTML(ch)}：${escapeHTML(r?r.bushu:'—')} <small>${escapeHTML(r?r.bushuArti:'')}</small>`;}).join('<br>');}
function renderTable(arr){
 $('#table-title').textContent=mode==='kosakata'?'Daftar kosakata '+LEVEL_LABELS[activeLevel]:`Daftar bacaan ${KANJI.length} kanji`;
 $('#table-subtitle').textContent=mode==='kosakata'?'Kanji, furigana, romaji, arti kata, dan bushu':'Onyomi, kunyomi, bushu, dan contoh kosakata';
 ids.count.textContent=`${arr.length} entri`;
 ids.head.innerHTML=mode==='kosakata'?'<tr><th>Bab</th><th>Kanji / kata</th><th>Hiragana</th><th>Romaji</th><th>Arti</th><th>Bushu (radikal)</th></tr>':'<tr><th>Bab</th><th>Kanji</th><th>Onyomi</th><th>Kunyomi</th><th>Bushu (radikal)</th><th>Contoh kata</th></tr>';
 ids.body.innerHTML=arr.map(e=>mode==='kosakata'
  ?`<tr><td><span class="tiny-bab">${e.bab}</span></td><td class="jp-cell" lang="ja">${withFurigana(e.kata,e.kana)}</td><td lang="ja">${escapeHTML(e.kana)}</td><td class="jp-sub">${escapeHTML(e.romaji)}</td><td>${escapeHTML(e.arti)}</td><td class="radical-cell">${bushuSummary(e.kata)}</td></tr>`
  :`<tr><td><span class="tiny-bab">${e.bab}</span></td><td class="jp-cell" lang="ja">${escapeHTML(e.char)}</td><td lang="ja">${escapeHTML((KANJI_META[e.char]||{}).on||e.on)}</td><td lang="ja">${escapeHTML((KANJI_META[e.char]||{}).kun||e.kun)}</td><td class="radical-cell">${bushuSummary(e.char)}</td><td><span class="example-ruby" lang="ja">${withFurigana(e.example.kata,e.example.kana)}</span><br><small>${escapeHTML(e.example.arti)}</small></td></tr>`
 ).join('');
 if(activeLevel!=='nyuumon')loadReadings(arr.slice(0,12).map(e=>mode==='kosakata'?e.kata:e.char).join(''));
}
function move(step){const arr=items();if(arr.length<2)return;index=(index+step+arr.length)%arr.length;renderCard(arr);}
function flip(){if(view!=='kartu'||!items().length)return;flipped=!flipped;ids.card.classList.toggle('is-flipped',flipped);ids.card.setAttribute('aria-label',flipped?'Balik kartu untuk melihat pertanyaan':'Balik kartu untuk melihat jawaban');}
function shuffle(){const arr=items();if(arr.length<2)return;let newIndex=index;while(newIndex===index)newIndex=Math.floor(Math.random()*arr.length);index=newIndex;renderCard(arr);}
function markKnown(){const arr=items();if(!arr.length)return;const key=cardId(arr[index]);if(known.has(key))known.delete(key);else known.add(key);try{localStorage.setItem('irodori-known-v1',JSON.stringify([...known]));}catch{}refresh();}



// V7: chapter-specific and random chapter-range quiz.
const QUIZ_KEYS=['A','B','C','D'];
let quizSession=[],quizIndex=0,quizCorrect=0,quizAnswered=false,quizMode='chapter';
function randomized(values){const out=[...values];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
function quizChapters(){return [...new Set((QUIZ_BANK[activeLevel]||[]).map(q=>q.bab))].sort((a,b)=>a-b);}
function quizType(){return document.getElementById(quizMode==='chapter'?'quiz-type':'quiz-type-range').value;}
function quizPool(){
 const type=quizType(),list=QUIZ_BANK[activeLevel]||[];
 if(quizMode==='chapter'){
  const ch=Number(document.getElementById('quiz-chapter').value);
  return list.filter(q=>q.bab===ch&&(type==='mixed'||q.type===type));
 }
 const from=Number(document.getElementById('quiz-range-from').value),to=Number(document.getElementById('quiz-range-to').value);
 if(from>to)return [];
 return list.filter(q=>q.bab>=from&&q.bab<=to&&(type==='mixed'||q.type===type));
}
function quizScopeKey(){
 return quizMode==='chapter'?'b'+document.getElementById('quiz-chapter').value:'r'+document.getElementById('quiz-range-from').value+'-'+document.getElementById('quiz-range-to').value;
}
function quizKey(){return 'irodori-quiz-best-v7-'+activeLevel+'-'+quizScopeKey()+'-'+quizType();}
function quizBest(){try{return JSON.parse(localStorage.getItem(quizKey())||'null');}catch{return null;}}
function renderChapterChoices(){
 const chapters=quizChapters(),active=Number(document.getElementById('quiz-chapter').value),target=document.getElementById('quiz-chapter-buttons');
 const counts={};for(const q of QUIZ_BANK[activeLevel]||[])counts[q.bab]=(counts[q.bab]||0)+1;
 target.innerHTML=chapters.map(n=>'<button type="button" class="quiz-chapter-choice'+(n===active?' is-active':'')+'" data-bab="'+n+'" aria-pressed="'+(n===active?'true':'false')+'"><span>Bab '+n+'</span><small>'+counts[n]+' soal</small></button>').join('');
}
function setupQuiz(){
 const chapters=quizChapters(),options=chapters.map(n=>'<option value="'+n+'">Bab '+n+'</option>').join('');
 for(const id of ['quiz-chapter','quiz-range-from','quiz-range-to'])document.getElementById(id).innerHTML=options;
 document.getElementById('quiz-chapter').value=String(chapters[0]);
 document.getElementById('quiz-range-from').value=String(chapters[0]);
 document.getElementById('quiz-range-to').value=String(chapters[chapters.length-1]);
 document.getElementById('quiz-type').value='mixed';document.getElementById('quiz-type-range').value='mixed';
 document.getElementById('quiz-limit').value='20';
 document.getElementById('quiz-level-label').textContent=LEVEL_LABELS[activeLevel];
 changeQuizMode('chapter');
}
function changeQuizMode(mode){
 quizMode=mode;
 for(const m of ['chapter','range']){
  const button=document.getElementById('quiz-mode-'+m),active=m===mode;
  button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',String(active));
 }
 document.getElementById('quiz-single-settings').hidden=mode!=='chapter';
 document.getElementById('quiz-chapter-buttons').hidden=mode!=='chapter';
 document.getElementById('quiz-range-settings').hidden=mode!=='range';
 document.getElementById('quiz-type-range-wrapper').hidden=mode!=='range';
 quizReady();
}
function quizReady(){
 document.getElementById('quiz-setup').hidden=false;document.getElementById('quiz-play').hidden=true;document.getElementById('quiz-finish').hidden=true;
 const valid=quizMode==='chapter'||Number(document.getElementById('quiz-range-from').value)<=Number(document.getElementById('quiz-range-to').value);
 const pool=valid?quizPool():[];
 document.getElementById('quiz-validation').hidden=valid;
 document.getElementById('quiz-validation').textContent=valid?'':'Bab awal tidak boleh lebih besar dari bab akhir.';
 document.getElementById('quiz-pool-count').textContent=pool.length.toLocaleString('id-ID')+' variasi soal tersedia';
 document.getElementById('quiz-start').disabled=!pool.length;
 const best=valid?quizBest():null;
 document.getElementById('quiz-best').textContent=best?'Rekor setelan ini: '+best.score+'/'+best.total+' benar':'Pilih jumlah soal, lalu mulai. Soal dari bab yang dipilih saja.';
 renderChapterChoices();
}
function quizOptions(q){
 const key=q.answer;
 const candidates=[...new Set((QUIZ_BANK[activeLevel]||[]).filter(other=>other.type===q.type&&other.answer!==key).map(other=>other.answer))];
 const near=randomized(candidates.filter(other=>Math.abs([...other].length-[...key].length)<=4));
 const rest=randomized(candidates.filter(other=>Math.abs([...other].length-[...key].length)>4));
 return randomized([key,...[...near,...rest].slice(0,3)]);
}
function variedSession(pool,size){
 // Defer repeated target/reading combinations until other vocabulary has been seen.
 const byWord=new Map();
 for(const q of randomized(pool)){
  const key=q.word+'|'+q.reading;
  if(!byWord.has(key))byWord.set(key,[]);
  byWord.get(key).push(q);
 }
 let result=[];while(result.length<size&&byWord.size){
  for(const key of randomized([...byWord.keys()])){
   const stack=byWord.get(key);result.push(stack.pop());if(!stack.length)byWord.delete(key);
   if(result.length===size)break;
  }
 }
 return result.map(q=>({...q,options:quizOptions(q)}));
}
function startQuiz(){
 const pool=quizPool();if(!pool.length)return;
 const max=document.getElementById('quiz-limit').value;
 const size=max==='all'?pool.length:Math.min(pool.length,Number(max));
 quizSession=variedSession(pool,size);quizIndex=0;quizCorrect=0;quizAnswered=false;
 document.getElementById('quiz-setup').hidden=true;document.getElementById('quiz-finish').hidden=true;document.getElementById('quiz-play').hidden=false;renderQuiz();
}

// V8: Furigana on *context* kanji only. Every contextual surface in the
// question bank has an explicitly reviewed reading; highlighted target is
// rendered separately without furigana until the user answers.
function quizContextHTML(text){
 return String(text).split(/([\p{Script=Han}々]+[\p{Script=Hiragana}]*)/gu).map(fragment=>
  Object.prototype.hasOwnProperty.call(QUIZ_CONTEXT_RUBY,fragment)
   ? QUIZ_CONTEXT_RUBY[fragment] : escapeHTML(fragment)).join('');
}
function quizSentenceHTML(q,showAnswer){
 const parts=q.sentence.split('【'+q.word+'】');
 if(parts.length!==2)return escapeHTML(q.sentence);
 return quizContextHTML(parts[0])+'<span class="quiz-highlight">'+
  (showAnswer?withFurigana(q.word,q.reading):escapeHTML(q.word))+
  '</span>'+quizContextHTML(parts[1]);
}

function renderQuiz(){
 const q=quizSession[quizIndex];if(!q)return;quizAnswered=false;
 document.getElementById('quiz-counter').textContent='Soal '+(quizIndex+1)+' dari '+quizSession.length;
 document.getElementById('quiz-score').textContent='Benar '+quizCorrect;
 document.getElementById('quiz-progress-fill').style.width=(quizIndex/quizSession.length*100)+'%';
 document.getElementById('quiz-feedback').hidden=true;document.getElementById('quiz-next').hidden=true;
 document.getElementById('quiz-next').textContent=quizIndex===quizSession.length-1?'Lihat hasil →':'Soal berikutnya →';
 document.getElementById('quiz-prompt').innerHTML=q.type==='reading'?'Bagaimana <strong>bacaan hiragana</strong> dari kata yang ditandai? <span class="quiz-type-label">BACAAN</span>':'Apa <strong>arti bahasa Indonesia</strong> dari kata yang ditandai? <span class="quiz-type-label">ARTI</span>';
 document.getElementById('quiz-sentence').innerHTML=quizSentenceHTML(q,false);
 document.getElementById('quiz-options').innerHTML=q.options.map((option,i)=>'<button class="quiz-option" type="button" data-option="'+escapeHTML(option)+'"><span class="quiz-letter">'+QUIZ_KEYS[i]+'</span><span>'+escapeHTML(option)+'</span></button>').join('');
}
function chooseQuiz(option){
 if(quizAnswered)return;quizAnswered=true;
 const q=quizSession[quizIndex],correct=option===q.answer;if(correct)quizCorrect++;
 document.getElementById('quiz-score').textContent='Benar '+quizCorrect;
 document.querySelectorAll('.quiz-option').forEach(button=>{
  button.disabled=true;const ans=button.dataset.option;
  if(ans===q.answer)button.classList.add('is-correct');
  else if(ans===option)button.classList.add('is-wrong');
 });
 document.getElementById('quiz-sentence').innerHTML=quizSentenceHTML(q,true);
 const box=document.getElementById('quiz-feedback');box.hidden=false;box.classList.toggle('is-wrong',!correct);
 box.innerHTML='<strong>'+(correct?'✓ Tepat!':'Belum tepat. Jawaban yang benar:')+'</strong>'+
 '<p class="quiz-keyword" lang="ja">'+escapeHTML(q.word)+'（'+escapeHTML(q.reading)+'）</p>'+
 '<p>Arti kata: <b>'+escapeHTML(q.meaning)+'</b></p>'+
 '<p>Arti kalimat: '+escapeHTML(q.translation)+'</p>';
 document.getElementById('quiz-next').hidden=false;
}
function advanceQuiz(){if(!quizAnswered)return;quizIndex++;if(quizIndex>=quizSession.length)endQuiz();else renderQuiz();}
function endQuiz(){
 document.getElementById('quiz-play').hidden=true;document.getElementById('quiz-finish').hidden=false;
 const total=quizSession.length,pct=Math.round(100*quizCorrect/total),old=quizBest();
 if(!old||quizCorrect/total>old.score/old.total||quizCorrect/total===old.score/old.total&&quizCorrect>old.score){try{localStorage.setItem(quizKey(),JSON.stringify({score:quizCorrect,total}));}catch{}}
 document.getElementById('quiz-final-score').textContent=quizCorrect+' / '+total;
 document.getElementById('quiz-final-text').textContent=pct===100?'Sempurna! Semua soal benar.':pct>=80?'Bagus! Hampir semua soal dikuasai.':pct>=50?'Lumayan! Ulangi latihan untuk memperkuat ingatan.':'Terus berlatih. Kamu bisa mengulang sebanyak yang kamu mau.';
 const best=quizBest();document.getElementById('quiz-final-best').textContent='Akurasi '+pct+'% · Rekor setelan ini '+(best?.score||0)+'/'+(best?.total||total);
}
function stopQuiz(){quizReady();}
document.getElementById('quiz-mode-chapter').addEventListener('click',()=>changeQuizMode('chapter'));
document.getElementById('quiz-mode-range').addEventListener('click',()=>changeQuizMode('range'));
document.getElementById('quiz-chapter').addEventListener('change',quizReady);
document.getElementById('quiz-type').addEventListener('change',quizReady);
document.getElementById('quiz-type-range').addEventListener('change',quizReady);
document.getElementById('quiz-range-from').addEventListener('change',quizReady);
document.getElementById('quiz-range-to').addEventListener('change',quizReady);
document.getElementById('quiz-limit').addEventListener('change',quizReady);
document.getElementById('quiz-chapter-buttons').addEventListener('click',event=>{const b=event.target.closest('[data-bab]');if(b){document.getElementById('quiz-chapter').value=b.dataset.bab;quizReady();}});
document.getElementById('quiz-start').addEventListener('click',startQuiz);
document.getElementById('quiz-options').addEventListener('click',event=>{const b=event.target.closest('button.quiz-option');if(b)chooseQuiz(b.dataset.option);});
document.getElementById('quiz-next').addEventListener('click',advanceQuiz);
document.getElementById('quiz-stop').addEventListener('click',stopQuiz);
document.getElementById('quiz-retry').addEventListener('click',startQuiz);
document.getElementById('quiz-back').addEventListener('click',quizReady);

$$('.study-tab').forEach(el=>el.addEventListener('click',()=>setMode(el.dataset.mode)));
$$('.view-button').forEach(el=>el.addEventListener('click',()=>setView(el.dataset.view)));
$('#chapter-filter').addEventListener('change',e=>{chapter=e.target.value;index=0;refresh();});
$('#study-search').addEventListener('input',e=>{term=e.target.value;index=0;refresh();});
ids.card.addEventListener('click',flip);
$('#prev-btn').addEventListener('click',()=>move(-1));
$('#next-btn').addEventListener('click',()=>move(1));
$('#shuffle-btn').addEventListener('click',shuffle);
$('#known-btn').addEventListener('click',markKnown);
$('#reset-filter').addEventListener('click',()=>{chapter='all';term='';index=0;$('#chapter-filter').value='all';$('#study-search').value='';refresh();});
document.addEventListener('keydown',e=>{
 if(!levelSelected||document.getElementById('belajar').classList.contains('is-panel-hidden')||['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName)||e.ctrlKey||e.metaKey||e.altKey||view!=='kartu')return;
 if(e.key==='ArrowLeft'){e.preventDefault();move(-1);}else if(e.key==='ArrowRight'){e.preventDefault();move(1);}else if(e.key===' '&&document.activeElement===document.body){e.preventDefault();flip();}
});
$$('.level-card').forEach(button=>button.addEventListener('click',()=>applyLevel(button.dataset.level)));
$('#switch-level').addEventListener('click',goHome);
$('#brand-home').addEventListener('click',event=>{if(levelSelected){event.preventDefault();goHome();}});
// Always open on level selection, regardless of the previous level.
window.scrollTo(0,0);
