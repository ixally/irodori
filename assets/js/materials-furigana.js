(() => {
  'use strict';

  const hasKanji = value => /[\p{Script=Han}々〆〤〇]/u.test(String(value || ''));
  const hasKana = value => /[\p{Script=Hiragana}\p{Script=Katakana}ー]/u.test(String(value || ''));

  const fallbackReadings = {
    'ウーロン茶1つ': 'うーろんちゃひとつ',
    '枝豆2つ': 'えだまめふたつ',
    '引き出しの中／机の下': 'ひきだしのなか／つくえのした',
    '音楽、スポーツ': 'おんがく、すぽーつ',
    '東口・南口': 'ひがしぐち・みなみぐち',
    '改札口': 'かいさつぐち',
    '北口・西口': 'きたぐち・にしぐち',
    '待合室': 'まちあいしつ',
    '通行止／工事中': 'つうこうどめ／こうじちゅう',
    '酒・たばこ・銀行ATM': 'さけ・たばこ・ぎんこう',
    'アニメを見る': 'あにめをみる',
    '市の体育館で': 'しのたいいくかんで',
    'みんなでご飯を食べます': 'みんなでごはんをたべます',
    '夫と娘の家族です': 'おっととむすめのかぞくです',
    '中国語を勉強しています': 'ちゅうごくごをべんきょうしています',
    '日本語、英語、フィリピン語、スペイン語ができます': 'にほんご、えいご、ふぃりぴんご、すぺいんごができます',
    '曜日・時間': 'ようび・じかん',
    '電気がつかない': 'でんきがつかない',
    '変な音がする': 'へんなおとがする',
    '動かない': 'うごかない',
    '音がする': 'おとがする',
    '10月16日（木）14:00～15:00': 'じゅうがつじゅうろくにち（もく）',
    '毎日、朝早く起きて、夜は早く寝るようにしています': 'まいにち、あさはやくおきて、よるははやくねるようにしています',
    '38度以上の発熱、全身のだるさ、関節痛、せき、のどの痛み': 'さんじゅうはちどいじょうのはつねつ、ぜんしんのだるさ、かんせつつう、せき、のどのいたみ',
    '体、頭': 'からだ、あたま',
    '岩、手': 'いわ、て',
    '14番D席': 'じゅうよんばんせき',
    '4月9日（木）午後2時30分～4時30分': 'しがつここのか（もく）ごごにじさんじゅっぷんよじさんじゅっぷん',
    '断水のときは、水を使うときに注意します。': 'だんすいのときは、みずをつかうときにちゅういします。',
    '水道工事のためです。': 'すいどうこうじのためです。',
    'さくら小学校校庭': 'さくらしょうがっこうこうてい',
    'いいえ、参加は自由です。': 'いいえ、さんかはじゆうです。',
    '8月7日（土）午後12時、さくら公園': 'はちがつなのか（ど）ごごじゅうにじ、さくらこうえん',
    '誰でも参加できます。': 'だれでもさんかできます。',
    'メールで申し込みます。': 'めーるでもうしこみます。',
    '6月9日（日）に延期します。': 'ろくがつここのか（にち）にえんきします。',
    '飲み物、ジュースなど': 'のみもの、じゅーすなど',
    '市民広場・交流プラザ': 'しみんひろば・こうりゅうぷらざ',
    '家電・スマホ・カメラ': 'かでん・すまほ・かめら',
    '9,500円（税別）': 'きゅうせんごひゃくえん（ぜいべつ）',
    '日本に来て1年になり、今は大阪の会社で働いています。仕事は忙しいですが、みんな親切です。': 'にほんにきていちねんになり、いまはおおさかのかいしゃではたらいています。しごとはいそがしいですが、みんなしんせつです。',
    '授業は大変でしたが、先生のおかげで感謝しています。': 'じゅぎょうはたいへんでしたが、せんせいのおかげでかんしゃしています。',
    'いつか海の近くに住みたいです。': 'いつかうみのちかくにすみたいです。',
    '将来の夢や希望は何ですか。': 'しょうらいのゆめやきぼうはなんですか。',
    '家族のために、大きな家を建てたいと思います。': 'かぞくのために、おおきないえをたてたいとおもいます。',
    '人の役に立つ仕事がしたいと考えています。': 'ひとのやくにたつしごとがしたいとかんがえています。',
    '留学するために、特に外国語の勉強をがんばっています。': 'りゅうがくするために、とくにがいこくごのべんきょうをがんばっています。',
    '卒業したあとも、日本語の勉強は続けたほうがいいですよ。': 'そつぎょうしたあとも、にほんごのべんきょうはつづけたほうがいいですよ。',
    '生ビール3つ': 'なまびーるみっつ'
  };

  const numericReadings = {
    '10月': 'じゅうがつ', '12時': 'じゅうにじ', '14時': 'じゅうよじ', '14番': 'じゅうよんばん',
    '16日': 'じゅうろくにち', '16時': 'じゅうろくじ', '16歳': 'じゅうろくさい', '1つ': 'ひとつ',
    '1年': 'いちねん', '1年間': 'いちねんかん', '25歳': 'にじゅうごさい', '2つ': 'ふたつ', '2時': 'にじ',
    '30分': 'さんじゅっぷん', '38度': 'さんじゅうはちど', '3つ': 'みっつ', '3歳': 'さんさい',
    '4時': 'よじ', '4月': 'しがつ', '630円': 'ろっぴゃくさんじゅうえん', '6月': 'ろくがつ',
    '7日': 'なのか', '8月': 'はちがつ', '9,500円': 'きゅうせんごひゃくえん', '9日': 'ここのか'
  };
  const numericAliases = {
    '10月': '10がつ', '12時': '12じ', '14時': '14じ', '14番': '14ばん', '16日': '16にち',
    '16時': '16じ', '16歳': '16さい', '1つ': '1つ', '1年': '1ねん', '1年間': '1ねんかん', '25歳': '25さい',
    '2つ': '2つ', '2時': '2じ', '30分': '30ぷん', '38度': '38ど', '3つ': '3つ', '3歳': '3さい',
    '4時': '4じ', '4月': '4がつ', '630円': '630えん', '6月': '6がつ', '7日': '7にち',
    '8月': '8がつ', '9,500円': '9500えん', '9日': '9にち'
  };
  const numericKeys = Object.keys(numericReadings).sort((a, b) => b.length - a.length);
  const separatorCharacters = '、・／/（）()';

  function toHiragana(value) {
    return [...String(value || '').normalize('NFKC')].map(character =>
      character >= 'ァ' && character <= 'ヶ'
        ? String.fromCharCode(character.charCodeAt(0) - 0x60)
        : character
    ).join('');
  }

  function normalizeReading(value) {
    return toHiragana(value)
      .replace(/[\s。．！？!?「」『』…〜～:：·,，.\\]/gu, '')
      .replace(/[A-Za-z]/gu, '');
  }

  function tokenType(character) {
    if (hasKanji(character)) return 'kanji';
    if (hasKana(character)) return 'kana';
    if (/[0-9０-９]/u.test(character)) return 'digit';
    if (separatorCharacters.includes(character)) return 'separator';
    return 'plain';
  }

  function tokenizeExpected(expected) {
    const tokens = [];
    for (let offset = 0; offset < expected.length;) {
      const remaining = expected.slice(offset);
      const explicit = remaining.match(/^([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]+)（([ぁ-ゖー]+)）/u);
      if (explicit && hasKanji(explicit[1])) {
        tokens.push({ type: 'ruby', raw: explicit[1], reading: explicit[2] });
        offset += explicit[0].length;
        continue;
      }
      const numbered = numericKeys.find(key => remaining.startsWith(key));
      if (numbered) {
        tokens.push({ type: 'ruby', raw: numbered, reading: numericReadings[numbered], numeric: true });
        offset += numbered.length;
        continue;
      }
      const character = [...remaining][0];
      const type = tokenType(character);
      let raw = character;
      offset += character.length;
      while (offset < expected.length) {
        const next = [...expected.slice(offset)][0];
        if (tokenType(next) !== type) break;
        raw += next;
        offset += next.length;
      }
      tokens.push({ type, raw });
    }
    return tokens;
  }

  function readingCandidates(item, expected) {
    const candidates = [item?.answer, ...(Array.isArray(item?.accepted) ? item.accepted : []), fallbackReadings[expected]];
    return candidates.filter(candidate => {
      if (typeof candidate !== 'string' || !hasKana(candidate) || hasKanji(candidate)) return false;
      if (/[A-Za-z]{2,}/u.test(candidate)) return false;
      return /^[\p{Script=Hiragana}\p{Script=Katakana}ー0-9０-９A-Za-z\s、。，．・！？!?「」『』（）()…〜～:：·,./／\\-]+$/u.test(candidate);
    });
  }

  function locateNextAnchor(tokens, start, cursor, reading) {
    for (let index = start; index < tokens.length; index += 1) {
      const token = tokens[index];
      if (!['kana', 'ruby', 'digit', 'separator'].includes(token.type)) continue;
      const options = token.type === 'ruby' && token.numeric
        ? [numericAliases[token.raw], token.reading]
        : [token.type === 'ruby' ? token.reading : token.raw];
      for (const option of options) {
        if (!option) continue;
        const anchor = normalizeReading(option);
        if (!anchor) continue;
        const position = reading.indexOf(anchor, cursor + 1);
        if (position >= 0) return position;
      }
    }
    return -1;
  }

  function alignReadings(tokens, candidate) {
    const reading = normalizeReading(candidate);
    let cursor = 0;
    const kanjiReadings = new Map();
    if (!reading) return null;

    for (let index = 0; index < tokens.length; index += 1) {
      const token = tokens[index];
      if (token.type === 'kana' || token.type === 'ruby') {
        const options = token.type === 'ruby' && token.numeric
          ? [numericAliases[token.raw], token.reading]
          : [token.type === 'ruby' ? token.reading : token.raw];
        let match = null;
        for (const option of options) {
          if (!option) continue;
          const anchor = normalizeReading(option);
          const position = reading.indexOf(anchor, cursor);
          if (position >= 0) {
            match = { position, length: anchor.length };
            break;
          }
        }
        if (!match) return null;
        if (token.type === 'ruby') kanjiReadings.set(index, token.reading);
        cursor = match.position + match.length;
      } else if (token.type === 'digit' || token.type === 'separator') {
        const anchor = normalizeReading(token.raw);
        const position = anchor ? reading.indexOf(anchor, cursor) : -1;
        if (position >= 0) cursor = position + anchor.length;
      } else if (token.type === 'kanji') {
        const nextAnchor = locateNextAnchor(tokens, index + 1, cursor, reading);
        const pronunciation = nextAnchor >= 0 ? reading.slice(cursor, nextAnchor) : reading.slice(cursor);
        if (!pronunciation) return null;
        kanjiReadings.set(index, pronunciation);
        cursor = nextAnchor >= 0 ? nextAnchor : reading.length;
      }
    }
    return cursor === reading.length ? kanjiReadings : null;
  }

  function appendRuby(fragment, surface, reading) {
    const ruby = document.createElement('ruby');
    ruby.setAttribute('lang', 'ja');
    ruby.append(document.createTextNode(surface));
    const rt = document.createElement('rt');
    rt.setAttribute('lang', 'ja');
    rt.textContent = reading;
    ruby.append(rt);
    fragment.append(ruby);
  }

  function createExpectedFragment(expectedValue, item) {
    const expected = String(expectedValue ?? '');
    const fragment = document.createDocumentFragment();
    if (!hasKanji(expected)) {
      fragment.append(document.createTextNode(expected));
      return fragment;
    }

    const tokens = tokenizeExpected(expected);
    let aligned = null;
    for (const candidate of readingCandidates(item, expected)) {
      aligned = alignReadings(tokens, candidate);
      if (aligned) break;
    }
    if (!aligned) {
      fragment.append(document.createTextNode(expected));
      return fragment;
    }

    tokens.forEach((token, index) => {
      if (token.type === 'ruby') appendRuby(fragment, token.raw, token.reading);
      else if (token.type === 'kanji') appendRuby(fragment, token.raw, aligned.get(index));
      else fragment.append(document.createTextNode(token.raw));
    });
    return fragment;
  }

  window.IRODORI_CREATE_FURIGANA_FRAGMENT = createExpectedFragment;
})();
