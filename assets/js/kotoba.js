(()=>{'use strict';
let DB=KOTOBA_DATA;
const $=(id)=>document.getElementById(id);
const esc=(s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=(a)=>{let x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;};
const norm=(s)=>String(s??'').trim().toLocaleLowerCase('id');
// Untuk halaman Kotoba, tampilkan furigana di SEMUA komponen, termasuk muka kartu.
// Pakai alignment kanji yang telah ada jika cocok; bila tidak, pisahkan pada
// batas hiragana/katakana yang diketahui. Jangan menebak pembagian jukujikun.
const hasKanji=(s)=>/\p{Script=Han}/u.test(String(s));
const toHira=(s)=>typeof hira==='function'?hira(String(s)):String(s);
const K_UNUSUAL_RUBY={
 '３人':'３<ruby>人<rt>にん</rt></ruby>',
 '１時':'１<ruby>時<rt>じ</rt></ruby>',
 '１５分':'１５<ruby>分<rt>ふん</rt></ruby>',
 '３０分＝半':'３０<ruby>分<rt>ぷん</rt></ruby>＝<ruby>半<rt>はん</rt></ruby>',
 'バスのリン場':'バスのリン<ruby>場<rt>ば</rt></ruby>',
 '100円ショップ':'100<ruby>円<rt>えん</rt></ruby>ショップ',
 '1階':'1<ruby>階<rt>かい</rt></ruby>',
 '１個':'１<ruby>個<rt>こ</rt></ruby>'
};
// Bacaan PDF untuk tiga verba ini hanya menuliskan akarnya.
const K_REGULAR_KANA={
 '確認する':'かくにんする',
 '案内する':'あんないする',
 '洗濯します':'せんたくします'
};
function kFurigana(word,reading){
 word=String(word??'');reading=String(reading??'');
 if(K_UNUSUAL_RUBY[word])return K_UNUSUAL_RUBY[word];
 if(K_REGULAR_KANA[word])reading=K_REGULAR_KANA[word];
 if(!hasKanji(word)||!reading||hasKanji(reading))return esc(word);
 const direct=typeof withFurigana==='function'?withFurigana(word,reading):`<ruby>${esc(word)}<rt>${esc(reading)}</rt></ruby>`;
 // Sudah berhasil dipecah per karakter oleh kamus Kanji V8.
 const exactWhole=`<ruby>${esc(word)}<rt>${esc(reading)}</rt></ruby>`;
 if(direct!==exactWhole && direct.includes('<ruby>'))return direct;
 // Pecah hanya di batas kana literal agar pembacaan tidak bergeser.
 const parts=word.match(/[\p{Script=Han}]+|[^\p{Script=Han}]+/gu)||[];
 if(parts.length===1)return direct;
 const readingHira=toHira(reading);
 let pos=0;const out=[];
 for(let i=0;i<parts.length;i++){
  const part=parts[i];
  if(!hasKanji(part)){
   const match=toHira(part);
   if(readingHira.slice(pos,pos+match.length)!==match)return direct;
   pos+=match.length;out.push(esc(part));continue;
  }
  const next=parts[i+1];
  let end=readingHira.length;
  if(next&&!hasKanji(next)){
   const nextHira=toHira(next);
   end=readingHira.indexOf(nextHira,pos+1);
   if(end<pos||end===pos)return direct;
  }
  const segmentReading=readingHira.slice(pos,end);
  if(!segmentReading)return direct;
  const grouped=typeof withFurigana==='function'?withFurigana(part,segmentReading):`<ruby>${esc(part)}<rt>${esc(segmentReading)}</rt></ruby>`;
  out.push(grouped);pos=end;
 }
 return pos===readingHira.length?out.join(''):direct;
}
const fmt=(r,ruby=true)=>ruby?kFurigana(r.jp,r.reading):esc(r.jp);
const K_CANONICAL_READING={
 '確認する':'かくにんする', '情報':'じょうほう', '台所':'だいどころ',
 '案内する':'あんないする', '営業時間':'えいぎょうじかん',
 '家電量販店':'かでんりょうはんてん', 'ケーキ屋':'ケーキや'
};
const JP_LOOKUP=new Map();
for(const entry of DB){if(!entry.reading)continue;
 if(!JP_LOOKUP.has(entry.jp))JP_LOOKUP.set(entry.jp,new Set());
 JP_LOOKUP.get(entry.jp).add(entry.reading);
}
function kFuriganaWord(word,context){
 word=String(word??'');if(!hasKanji(word))return esc(word);
 if(context&&context.jp===word)return fmt(context);
 const choices=JP_LOOKUP.get(word);
 if(choices&&choices.size===1)return kFurigana(word,[...choices][0]);
 if(choices&&choices.size>1&&K_CANONICAL_READING[word])return kFurigana(word,K_CANONICAL_READING[word]);
 // Kalau satu tulisan punya beberapa bacaan, jangan asal pilih bacaan pertama.
 return esc(word);
}
// Untuk tabel konjugasi, pertahankan bacaan tiap karakter dari kotoba asal.
// Kata kerja tidak beraturan 来る membutuhkan bacaan sesuai bentuknya.
function kFormRuby(r,form){
 form=String(form??'');if(!hasKanji(form))return esc(form);
 // Dua entri dalam PDF mempunyai ejaan permukaan berbeda dari bentuk dasar.
 if(form.startsWith('洗濯'))return `<ruby>洗濯<rt>せんたく</rt></ruby>${esc(form.slice(2))}`;
 if(form.startsWith('持って来')){
  const tail=form.slice(4),reading=tail.startsWith('る')?'く':tail.startsWith('ない')?'こ':'き';
  return `<ruby>持<rt>も</rt></ruby>って<ruby>来<rt>${reading}</rt></ruby>${esc(tail)}`;
 }
 const known=JP_LOOKUP.get(form);
 if(known&&known.size===1)return kFurigana(form,[...known][0]);
 const originals=[...fmt(r).matchAll(/<ruby>([^<]+)<rt>([^<]+)<\/rt><\/ruby>/g)]
   .map(m=>({base:m[1],reading:m[2]}));
 const readings=new Map(originals.map(o=>[o.base,o.reading]));
 // Kesamaan suku kata pada sebuah gabungan dapat dipakai ulang hanya sebagai satu unit.
 let output='';const parts=form.match(/[\p{Script=Han}]+|[^\p{Script=Han}]+/gu)||[];
 for(let i=0;i<parts.length;i++){
  let base=parts[i];if(!hasKanji(base)){output+=esc(base);continue;}
  const knownReading=readings.get(base);
  if(knownReading){
   let reading=knownReading;
   if(base==='来'){
    const tail=parts[i+1]||'';
    reading=tail.startsWith('る')?'く':tail.startsWith('ない')?'こ':'き';
   }
   output+=`<ruby>${esc(base)}<rt>${esc(reading)}</rt></ruby>`;continue;
  }
  // Jika setiap karakter memiliki bacaan dari kata asal, tampilkan satu per satu.
  if([...base].every(ch=>readings.has(ch))){
   output+=[...base].map(ch=>`<ruby>${esc(ch)}<rt>${esc(readings.get(ch))}</rt></ruby>`).join('');continue;
  }
  // Jika bentuk konjugasi punya gabungan kanji baru yang tidak sama dengan
  // sumber PDF, jangan mengarang bacaannya.
  output+=esc(base);
 }
 return output;
}

let currentSource='nyuumon';
const knownStorageKey=(source)=>source==='nyuumon'?'irodori_kotoba_known_v9':'irodori_kotoba_known_s1_v1';
const loadKnown=(source)=>{try{return new Set(JSON.parse(localStorage.getItem(knownStorageKey(source))||'[]'));}catch{return new Set();}};
let known=loadKnown(currentSource);
const save=()=>{try{localStorage.setItem(knownStorageKey(currentSource),JSON.stringify([...known]));}catch{}};
const memoryId=(r)=>(currentSource==='nyuumon'?'':'s1|')+r.chapter+'|'+r.jp+'|'+r.meaning;
const romanTag=(r)=>{if(!r.reading||typeof romanize!=='function')return '';const rom=romanize(r.reading);return /[\u3040-\u30ff]/.test(rom)?'':`<div class="k-note">${esc(rom)}</div>`;};
const option=(v,text)=>`<option value="${v}">${text}</option>`;
const chapters=()=>[...new Set(DB.map(r=>r.chapter))].sort((a,b)=>a-b);
const chapterLabel=(c)=>{
 const info=currentSource==='s1'?KOTOBA_SHOKYUU1_CHAPTERS.find(item=>item.chapter===c):null;
 return info?.titleId?`Bab ${c} — ${esc(info.titleId)}`:`Bab ${c}`;
};
function fillChapterOptions(){
 const list=chapters();
 for(const id of ['k-card-chapter','k-table-chapter'])$(id).innerHTML=option('all','Semua bab (1–18)')+list.map(c=>option(c,chapterLabel(c))).join('');
 for(const id of ['k-quiz-chapter','k-from','k-to'])$(id).innerHTML=list.map(c=>option(c,chapterLabel(c))).join('');
 $('k-card-chapter').value='all';$('k-table-chapter').value='all';
 $('k-quiz-chapter').value=String(list[0]||1);$('k-from').value=String(list[0]||1);$('k-to').value=String(list.at(-1)||18);
}
fillChapterOptions();
const updateKnown=()=>{$('k-known-summary').textContent=known.size+' kosakata dikuasai';};updateKnown();
let tab='card',cardPos=0,face=false,cardList=[];
const getFiltered=(chapter,query)=>DB.filter(r=>(chapter==='all'||r.chapter===Number(chapter))&&(!query||[r.jp,r.reading,r.meaning].some(t=>norm(t).includes(norm(query)))));
function updateChapterContext(){
 const target=$('k-chapter-context');
 const selected=$('k-card-chapter').value;
 if(selected==='all'){target.textContent=`Semua bab · ${DB.length} entri tersedia.`;return;}
 const chapter=Number(selected),count=DB.filter(item=>item.chapter===chapter).length;
 const info=currentSource==='s1'?KOTOBA_SHOKYUU1_CHAPTERS.find(item=>item.chapter===chapter):null;
 if(info){
  const title=info.titleJa?`<span lang="ja">${esc(info.titleJa)}</span>`:'judul tidak tercantum di PDF';
  target.innerHTML=`<strong>Bab ${chapter}</strong>${info.titleId?` · ${esc(info.titleId)}`:''} <span>· ${count} entri</span><br>${title}`;
 }else target.innerHTML=`<strong>Bab ${chapter}</strong> · ${count} entri`;
}
function changeTab(next){tab=next;[['card','k-study-area'],['quiz','k-quiz-area'],['table','k-table-area']].forEach(([name,id])=>$(id).hidden=name!==next);[['card','k-mode-card'],['quiz','k-mode-quiz'],['table','k-mode-table']].forEach(([name,id])=>{$(id).classList.toggle('active',name===next);$(id).setAttribute('aria-pressed',String(name===next));});if(next==='card')renderCard();else if(next==='table')renderTable();else updatePool();}
function newCards(){cardList=getFiltered($('k-card-chapter').value,$('k-search').value);cardPos=0;face=false;renderCard();updateChapterContext();}
function renderCard(){
 const n=cardList.length;
 $('k-card-count').textContent=n+' entri';$('k-card-index').textContent=n?`Kartu ${cardPos+1} / ${n}`:'Tidak ada kartu';
 $('k-prev').disabled=!n;$('k-next').disabled=!n;$('k-shuffle').disabled=n<2;$('k-mark').disabled=!n;
 if(!n){$('k-card').innerHTML='<div class="k-meaning">Tidak ditemukan. Ubah bab atau kata kunci.</div>';return;}
 const r=cardList[cardPos];const has=known.has(memoryId(r));$('k-mark').textContent=has?'✓ Sudah hafal':'✓ Tandai hafal';$('k-mark').classList.toggle('memorized',has);
 if(!face){$('k-card').innerHTML=`<span class="k-tag">BAB ${r.chapter} · TEBAK ARTI</span><div class="k-card-jp" lang="ja">${fmt(r)}</div><div class="k-card-sub">Ketuk untuk melihat jawaban ↗</div>`;return;}
 const forms=r.forms?`<div class="k-forms">${Object.entries(r.forms).map(([kind,value])=>`<div class="k-form-item"><b>${esc(kind)}</b><span lang="ja">${kFormRuby(r,value)}</span></div>`).join('')}</div>`:'<p class="k-note">Kosakata ini tidak memiliki tabel konjugasi yang perlu ditampilkan.</p>';
 $('k-card').innerHTML=`<span class="k-tag">BAB ${r.chapter} · JAWABAN</span><div class="k-card-jp" lang="ja">${fmt(r)}</div>${r.reading?`<div class="k-hira" lang="ja">${esc(r.reading)}</div>${romanTag(r)}`:''}<div class="k-meaning">${r.meaning?esc(r.meaning):'Arti tidak tercantum di PDF sumber.'}</div>${r.forms?`<p class="k-note">${esc(r.type)} · bentuk kata yang relevan:</p>`:''}${forms}${r.reading_supplemented?'<p class="k-note">Bacaan dilengkapi karena kolom bacaan pada PDF kosong / tidak berupa kana.</p>':''}<div class="k-card-sub">Ketuk untuk menutup jawaban ↶</div>`;
}
function nextCard(offset){if(!cardList.length)return;cardPos=(cardPos+offset+cardList.length)%cardList.length;face=false;renderCard();}
function renderTable(){let list=getFiltered($('k-table-chapter').value,$('k-table-search').value);$('k-table-count').textContent=list.length+' dari '+DB.length+' entri';$('k-table-rows').innerHTML=list.map(r=>`<tr><td>${r.chapter}</td><td lang="ja">${fmt(r)}${r.reading?`<div class="k-note">${esc(r.reading)}</div>`:''}</td><td>${r.meaning?esc(r.meaning):'<span class="k-source-missing">Arti tidak tercantum di PDF sumber.</span>'}</td></tr>`).join('')||'<tr><td colspan="3">Tidak ada kosakata yang cocok.</td></tr>';}
$('k-mode-card').onclick=()=>changeTab('card');$('k-mode-quiz').onclick=()=>changeTab('quiz');$('k-mode-table').onclick=()=>changeTab('table');
$('k-card-chapter').onchange=newCards;$('k-search').oninput=newCards;$('k-card').onclick=()=>{face=!face;renderCard();};$('k-prev').onclick=()=>nextCard(-1);$('k-next').onclick=()=>nextCard(1);
$('k-shuffle').onclick=()=>{cardList=shuffle(cardList);cardPos=0;face=false;renderCard();};
$('k-mark').onclick=()=>{if(!cardList.length)return;const key=memoryId(cardList[cardPos]);if(known.has(key))known.delete(key);else known.add(key);save();updateKnown();renderCard();};
$('k-table-chapter').onchange=renderTable;$('k-table-search').oninput=renderTable;
let chapterMode='single',session=[],index=0,correct=0,answered=false,matchedPairs=[],picked=[null,null],pairMistakes=0,matchDir='jp-id';
function updateMode(){const one=chapterMode==='single';$('k-single').classList.toggle('active',one);$('k-range').classList.toggle('active',!one);$('k-chapter-wrap').hidden=!one;$('k-from-wrap').hidden=one;$('k-to-wrap').hidden=one;updatePool();}
$('k-single').onclick=()=>{chapterMode='single';updateMode();};$('k-range').onclick=()=>{chapterMode='range';updateMode();};
function getQuizPool(){let ch=Number($('k-quiz-chapter').value),from=Number($('k-from').value),to=Number($('k-to').value);if(from>to)[from,to]=[to,from];let a=DB.filter(r=>r.meaning&&!r.missingMeaning&&(chapterMode==='single'?r.chapter===ch:r.chapter>=from&&r.chapter<=to));const seen=new Set();return a.filter(r=>{const key=r.jp+'|'+norm(r.meaning);if(seen.has(key))return false;seen.add(key);return true;});}
function updatePool(){const pool=getQuizPool();const pair=$('k-quiz-kind').value==='match';$('k-pairs-wrap').hidden=!pair;$('k-amount-wrap').hidden=pair;$('k-pool-label').textContent=`${pool.length} kosakata unik tersedia untuk ${chapterMode==='single'?'bab ini':'rentang yang dipilih'}.`;}
function setKotobaLevel(level){
 const available=level==='nyuumon'||level==='s1';
 $('kotoba').hidden=false;$('k-nav').hidden=false;$('k-hero-jump').hidden=!available;
 $('k-content').hidden=!available;$('k-unavailable').hidden=available;$('k-known-summary').parentElement.hidden=!available;
 if(!available){$('kicker-kotoba').textContent='KOTOBA · SHOKYUU 2 A2';$('kotoba-heading').textContent='Kotoba · Shokyuu 2';$('kotoba-description').textContent='Belum ada daftar kotoba untuk level ini di situs.';return;}
 currentSource=level;DB=level==='s1'?KOTOBA_SHOKYUU1_DATA:KOTOBA_DATA;known=loadKnown(currentSource);
 $('kicker-kotoba').textContent=level==='s1'?'00 / KOTOBA · SHOKYUU 1 A2':'00 / KOTOBA · NYUUMON A1';
 $('kotoba-heading').textContent='Kotoba Bab 1–18';
 $('kotoba-description').textContent=level==='s1'?`${DB.length} entri dari PDF Irodori 1, dikelompokkan menurut bab. Judul bab yang tidak tercantum di sumber dibiarkan kosong.`:'Flashcard kosakata per bab, pencarian, dan latihan terjemahan dua arah.';
 fillChapterOptions();$('k-search').value='';$('k-table-search').value='';
 chapterMode='single';$('k-settings').hidden=false;$('k-play').hidden=true;$('k-result').hidden=true;
 updateKnown();updateMode();changeTab('card');newCards();renderTable();updatePool();
}
window.setKotobaLevel=setKotobaLevel;
for(const id of ['k-quiz-chapter','k-from','k-to','k-quiz-kind','k-direction','k-amount','k-pairs'])$(id).addEventListener('change',updatePool);
function optionSet(r,all,language){const key=language==='jp-id'?'meaning':'jp';let candidates=shuffle(all.filter(o=>memoryId(o)!==memoryId(r)&&norm(o[key])!==norm(r[key])));let opts=[r[key]],existing=new Set([norm(r[key])]);for(const x of candidates){const word=norm(x[key]);if(!existing.has(word)){opts.push(x[key]);existing.add(word);}if(opts.length===4)break;}return shuffle(opts);}
function start(){const all=getQuizPool();if(all.length<4){alert('Kosakata yang tersedia belum cukup untuk latihan.');return;}const isMatch=$('k-quiz-kind').value==='match';
 if(isMatch){let seenJ=new Set(),seenM=new Set();let uniques=shuffle(all).filter(r=>{let j=norm(r.jp),m=norm(r.meaning);if(seenJ.has(j)||seenM.has(m))return false;seenJ.add(j);seenM.add(m);return true;});const limit=Number($('k-pairs').value);session=uniques.slice(0,limit);matchedPairs=[];picked=[null,null];pairMistakes=0;const d=$('k-direction').value;matchDir=d==='mixed'?(Math.random()<.5?'jp-id':'id-jp'):d;
 }else{const amount=$('k-amount').value;session=shuffle(all).slice(0,amount==='all'?all.length:Number(amount));session=session.map(r=>{const d=$('k-direction').value,lang=d==='mixed'?(Math.random()<.5?'jp-id':'id-jp'):d;return {...r,direction:lang,options:optionSet(r,all,lang)};});index=0;correct=0;answered=false;}
 $('k-settings').hidden=true;$('k-result').hidden=true;$('k-play').hidden=false;renderQuestion();}
function renderQuestion(){if($('k-quiz-kind').value==='match'){renderMatching();return;}const r=session[index];if(!r){finish();return;}answered=false;const isJP=r.direction==='jp-id';$('k-progress').textContent=`Soal ${index+1} / ${session.length} · Benar ${correct}`;
 $('k-question').innerHTML=`<div class="k-question">${isJP?'Apa arti bahasa Indonesia dari kata berikut?':'Apa padanan bahasa Jepang untuk arti berikut?'}</div><div class="k-question-word" ${isJP?'lang="ja"':''}>${isJP?fmt(r):esc(r.meaning)}</div>`;
 $('k-options').innerHTML=`<div class="k-options">${r.options.map((o,i)=>`<button type="button" data-i="${i}">${String.fromCharCode(65+i)}. ${isJP?esc(o):kFuriganaWord(o,r)}</button>`).join('')}</div>`;
 $('k-options').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>answer(i));$('k-nextq').hidden=true;$('k-feedback').hidden=true;}
function answer(i){if(answered)return;answered=true;const r=session[index];const key=r.direction==='jp-id'?'meaning':'jp';const val=r.options[i];const ok=val===r[key];if(ok)correct++;
 $('k-options').querySelectorAll('button').forEach((b,n)=>{b.disabled=true;if(r.options[n]===r[key])b.classList.add('correct');else if(n===i)b.classList.add('wrong');});
 $('k-feedback').hidden=false;$('k-feedback').classList.toggle('error',!ok);$('k-feedback').innerHTML=`<strong>${ok?'✓ Benar!':'Belum tepat.'}</strong><div>Jawaban: <span lang="ja">${fmt(r)}</span> — ${esc(r.meaning)}${r.reading?' · '+esc(r.reading):''}</div>`;
 $('k-progress').textContent=`Soal ${index+1} / ${session.length} · Benar ${correct}`;$('k-nextq').hidden=false;$('k-nextq').textContent=index===session.length-1?'Lihat hasil →':'Soal berikutnya →';}
function renderMatching(){
 $('k-progress').textContent=`${matchedPairs.length} / ${session.length} pasangan cocok · ${pairMistakes} kesalahan`;
 $('k-question').innerHTML=`<div class="k-question">Pilih satu kata dari kolom kiri, lalu pasang dengan jawaban di kolom kanan.</div>`;
 const left=shuffle(session.map((r,i)=>({i,value:matchDir==='jp-id'?r.jp:r.meaning}))),right=shuffle(session.map((r,i)=>({i,value:matchDir==='jp-id'?r.meaning:r.jp})));
 const col=(items,side)=>`<div class="k-pair-col">${items.map(x=>`<button class="k-pair-option${matchedPairs.includes(x.i)?' matched':''}" type="button" data-side="${side}" data-idx="${x.i}" ${matchedPairs.includes(x.i)?'disabled':''}>${(matchDir==='jp-id' ? side===0 : side===1)?kFuriganaWord(x.value,session[x.i]):esc(x.value)}</button>`).join('')}</div>`;
 $('k-options').innerHTML='<div class="k-pair-grid">'+col(left,0)+col(right,1)+'</div>';
 $('k-options').querySelectorAll('.k-pair-option:not(:disabled)').forEach(b=>b.onclick=()=>pickPair(b));$('k-feedback').hidden=true;$('k-nextq').hidden=true;}
function pickPair(b){const side=Number(b.dataset.side),idx=Number(b.dataset.idx);if(matchedPairs.includes(idx))return;picked[side]=idx;
 $('k-options').querySelectorAll('.k-pair-option').forEach(el=>el.classList.toggle('picked',Number(el.dataset.idx)===picked[Number(el.dataset.side)]));
 if(picked[0]===null||picked[1]===null)return;
 const ok=picked[0]===picked[1];if(ok){matchedPairs.push(idx);$('k-progress').textContent=`${matchedPairs.length} / ${session.length} pasangan cocok · ${pairMistakes} kesalahan`;for(const el of $('k-options').querySelectorAll('.k-pair-option'))if(Number(el.dataset.idx)===idx){el.disabled=true;el.classList.add('matched');el.classList.remove('picked');}
  $('k-feedback').hidden=false;$('k-feedback').classList.remove('error');$('k-feedback').textContent='✓ Pasangan benar.';
 }else{pairMistakes++;$('k-feedback').hidden=false;$('k-feedback').classList.add('error');$('k-feedback').textContent='Belum cocok. Coba pasangan lain.';}
 picked=[null,null];$('k-options').querySelectorAll('.k-pair-option').forEach(el=>el.classList.remove('picked'));
 if(matchedPairs.length===session.length){$('k-nextq').hidden=false;$('k-nextq').textContent='Lihat hasil →';}
}
function finish(){$('k-play').hidden=true;$('k-result').hidden=false;const match=$('k-quiz-kind').value==='match';$('k-result-score').textContent=match?`${matchedPairs.length} pasang`:`${correct} / ${session.length}`;$('k-result-description').textContent=match?`Selesai dengan ${pairMistakes} percobaan yang belum cocok. Ulangi untuk melatih ingatan.`:`Akurasi ${Math.round(correct/session.length*100)}%. Ulangi untuk menguasai seluruh kosakata.`;}
$('k-start').onclick=start;$('k-exit').onclick=()=>{$('k-play').hidden=true;$('k-settings').hidden=false;$('k-result').hidden=true;};$('k-nextq').onclick=()=>{if($('k-quiz-kind').value==='match'){finish();return;}index++;if(index>=session.length)finish();else renderQuestion();};$('k-again').onclick=()=>{$('k-result').hidden=true;$('k-settings').hidden=false;updatePool();};
cardList=[...DB];renderCard();updatePool();
})();
