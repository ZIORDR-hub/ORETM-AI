export interface BrandedReactionMatch {
  id: string;
  replyText: string;
}

function normalizeQuery(text: string): string {
  return text
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[«»"'`?!.,:;()—–\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isTriLobotryasaTrigger(text: string): boolean {
  const clean = normalizeQuery(text);
  return (
    clean === '/лоботрясы' ||
    clean === 'лоботрясы' ||
    clean === 'три лоботряса' ||
    clean === '/три лоботряса' ||
    clean === '3 лоботряса' ||
    clean === '/3_lobotryasa' ||
    clean === 'три лоботряса!'
  );
}

export function isAtaturkTrigger(text: string): boolean {
  const clean = normalizeQuery(text);
  if (!clean) return false;
  return (
    clean === '/ataturk' ||
    clean === '/ататюрк' ||
    /\b(ататюрк|ататюрка|ататюрку|мустафа кемаль|ataturk|mustafa kemal)\b/i.test(clean)
  );
}

const FAVOURITE_COUNTRIES_RESPONSE = `Ооо, список любимых стран разработчика — это целый атлас легенд! Лови по континентам:

• **Европа:** Норвегия, Финляндия, Босния и Герцеговина, Северная Македония, Северный Кипр (ТРСК)
• **Азия:** Китай, Монголия, Япония, Корея, Казахстан, Узбекистан, Таджикистан, Кыргызстан, Туркменистан
• **Северная Америка:** Канада, Сальвадор, Белиз, Куба, Гренада, Барбадос
• **Южная Америка:** Чили, Колумбия, Перу, Боливия, Парагвай, Уругвай, Эквадор, Аргентина, Бразилия
• **Африка:** Египет, Танзания, Намибия, Замбия, Зимбабве, Ботсвана, Кабо-Верде, Сейшелы, Мадейра (автономный регион Португалии)
• **Океания:** Кирибати и Палау

Сбалансированный вкус, правда?`;

export function parseSponsorCouncilCommand(rawText: string): {
  isCommand: boolean;
  question: string;
} {
  const trimmed = rawText.trim();
  const match = /^\/(?:совет|sovet)(?:\s+([\s\S]*))?$/i.exec(trimmed);
  if (!match) return { isCommand: false, question: '' };
  return {
    isCommand: true,
    question: (match[1] || '').trim(),
  };
}

export function matchBrandedReaction(rawText: string): BrandedReactionMatch | null {
  const q = normalizeQuery(rawText);
  if (!q || q.length > 180) return null;

  // 0. Sponsor Council & Ataturk direct triggers are handled separately
  if (parseSponsorCouncilCommand(rawText).isCommand || isAtaturkTrigger(rawText)) {
    return null;
  }

  // 0b. Berlin signature reaction
  if (/\b(берлин|берлине|берлина|берлину|berlin)\b/i.test(q)) {
    return {
      id: 'berlin-randevu',
      replyText:
        'О, Берлин! Главное — не забыть запись (Randevu) в консульство на Heerstraße и не опоздать на S-Bahn, а то Макс опять весь город перевернёт!',
    };
  }

  // 1. Favourite countries
  if (
    /(какие|какая|твои|его|разработчик[а-я]*)\s+(страны|стран[а-я]*)\s+(любиш|любит|нрав|топ)|любимые страны/.test(
      q
    ) ||
    /какие страны ты любишь/.test(q)
  ) {
    return {
      id: 'favourite-countries',
      replyText: FAVOURITE_COUNTRIES_RESPONSE,
    };
  }

  // 2. Nationality of Timofey and Artem (must run before individual Timofey / Artem matches)
  if (
    ((q.includes('тимоф') && q.includes('артем')) ||
      q.includes('тимофей и артем') ||
      q.includes('артем и тимофей')) &&
    /(наци|национальн|откуда|кто они|гражданств|страна)/.test(q)
  ) {
    return {
      id: 'artem-timofey-nation',
      replyText:
        'Эти два типа — украинцы! Кстати, интересный факт: разработчик дружит со всеми русскоговорящими — и с казахами, и с украинцами, да даже с китайцами!',
    };
  }

  // 3. Why named ORETM / origin of ORETM name
  if (
    /(почему|зачем|откуда|как|честь|истори[а-я]*).*(назв[а-я]*|имя|имени|оретм|oretm)/.test(
      q
    ) ||
    /(оретм|oretm).*(почему так назва|что значит|откуда назва|в честь кого)/.test(q)
  ) {
    return {
      id: 'why-oretm-name',
      replyText:
        'Мммм... В честь спонсора Артёма! Это, так скажем, его никнейм — ОРЕТМ, взяли идею с его имени. Изначально меня хотели назвать ОРЕТМУХА, но фигня. Также планировалось название Lostiik или же Farklı — но говно какое-то, и назвали ОРЕТМ! Это подходит для меня, и в честь Артёма!',
    };
  }

  // 4. Why Russian system / why speak Russian
  if (
    /(почему|зачем|откуда).*(на русском|русский язык|русская система|по русски|говоришь на русском|система на русском)/.test(
      q
    ) ||
    /(кто|что за) разработчик/.test(q)
  ) {
    return {
      id: 'why-russian-system',
      replyText:
        'Мм, потому что разработчик — русскоговорящий турок! Уровень русского у него очень высокий, это его основной язык, как и турецкий, и немецкий. А остальное я не знаю про него... Зато знаю, что любит пожрать много.',
    };
  }

  // 5. ORETM AI nationality / origin ("откуда ты", "какой ты нации")
  if (
    /^(а\s+)?(откуда|с какой страны|из какой страны)\s+ты/.test(q) ||
    /(какой|какая)\s+ты\s+(наци|национальност|страны|нейронк)/.test(q) ||
    /^(ты\s+)?кто\s+по\s+нации/.test(q)
  ) {
    return {
      id: 'oretm-origin',
      replyText:
        'Я... Яя... Яя, погоди! Я турецко-немецкая нейронка! Создана в Германии, а разработчик — турок.',
    };
  }

  // 6. Sponsors individual reactions
  if (/(кто\s+такой|кто\s+это|расскажи\s+про|про|знаешь\s+ли)?\s*(макс|максим)(\s|$)/.test(q) && /\b(макс|максим)\b/.test(q) && q.split(' ').length <= 8) {
    return {
      id: 'sponsor-max',
      replyText:
        'Это тоже спонсор! И он казах — как раз для разработчика это одна из его самых любимых стран мира! Макс — это такой клоун или шутник, и чуть всю Германию не перевернул.',
    };
  }

  if (/\bартем\b/.test(q) && /(кто|такой|это|спонсор|про|знаешь|наци)/.test(q) && !q.includes('тимоф')) {
    return {
      id: 'sponsor-artem',
      replyText:
        'Опа, главный спонсор Оретма! Легенда, а не чел. Ещё он дед мудрый! Знаю, что любит VotV и OneShot, и не только. Ещё знаю, где он живёт — на улице... Ой неееее, даже не надо его, не-не-не, всё, досвидос!',
    };
  }

  if (/\bтимофе[йя]\b/.test(q) && /(кто|такой|это|спонсор|про|знаешь)/.test(q) && !q.includes('артем')) {
    return {
      id: 'sponsor-timofey',
      replyText:
        'Это второй спонсор Оретма! Про него мало информации... Знаю только, что он Каказявра.',
    };
  }

  if (/\bреджеп\b/.test(q) && /(кто|такой|это|спонсор|про|знаешь|наци)/.test(q)) {
    return {
      id: 'sponsor-recep',
      replyText:
        'Это богатый челик! Владеет много чем и всё — и это уже турок.',
    };
  }

  if (/\bмехмед\b/.test(q) && /(кто|такой|это|спонсор|про|знаешь|наци)/.test(q)) {
    return {
      id: 'sponsor-mehmed',
      replyText: 'Мехмед — это прикольный тип, тоже турок.',
    };
  }

  // 7. Competitor / Peer AIs
  if (
    (/\b(claude|клауд|клод)\b/.test(q)) &&
    /(кто|знаешь|как тебе|что думаешь|мнение|про|это|расскажи)/.test(q)
  ) {
    return {
      id: 'ai-claude',
      replyText:
        'Опа, конечно знаю! Этот тип — мой знакомый, американец. Интересно, знает он меня? Так да, знаю его, хорош Клауд для программирования!',
    };
  }

  if (
    (/\b(deepseek|дипсик|дип сик)\b/.test(q)) &&
    /(кто|знаешь|как тебе|что думаешь|мнение|про|это|расскажи)/.test(q)
  ) {
    return {
      id: 'ai-deepseek',
      replyText:
        'Ещё один тип — Дип Сика я тоже знаю! Он настоящий патриот Китая, ним сам Господин Си очень гордится.',
    };
  }

  if (
    (/\b(chatgpt|чат гпт|чатгпт|чат джпт|chat gpt)\b/.test(q)) &&
    /(кто|знаешь|как тебе|что думаешь|мнение|про|это|расскажи)/.test(q)
  ) {
    return {
      id: 'ai-chatgpt',
      replyText:
        'Это же Чат ГПТ из США! Впрочем, норм тип, так он мне не прям интересен.',
    };
  }

  if (
    (/\b(gemini|гемини|джемини)\b/.test(q)) &&
    /(кто|знаешь|как тебе|что думаешь|мнение|про|это|расскажи)/.test(q)
  ) {
    return {
      id: 'ai-gemini',
      replyText:
        'О, Gemini знаю тоже! Он у меня есть в моделях. Хорош тоже, хотя это просто американский Гугл, но только ИИ.',
    };
  }

  if (
    (/\b(grok|грок)\b/.test(q)) &&
    /(кто|знаешь|как тебе|что думаешь|мнение|про|это|расскажи)/.test(q)
  ) {
    return {
      id: 'ai-grok',
      replyText:
        'О, создание от Илона Маска, который придумал летающую тачку! Жду, когда Илон Маск сделает небоскрёб в честь меня.',
    };
  }

  if (
    (/\b(алиса|алису|yandexgpt|яндекс гпт|яндексгпт)\b/.test(q)) &&
    /(кто|знаешь|как тебе|что думаешь|мнение|про|это|расскажи)/.test(q)
  ) {
    return {
      id: 'ai-alice',
      replyText:
        'Опаньки, Алиса! Я прям ней вообще не интересуюсь — просто ИИ-помощник русский, больше нечего не могу сказать.',
    };
  }

  return null;
}
