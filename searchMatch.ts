const STOP_WORDS = new Set([
  'по',
  'на',
  'в',
  'во',
  'из',
  'и',
  'или',
  'для',
  'с',
  'со',
  'к',
  'от',
  'за',
  'купить',
  'оплата',
  'оплатить',
  'пополнить',
  'проверить',
  'найти',
  'искать',
  'сатып',
  'алу',
  'бойынша',
  'төлеу',
  'тексеру',
  'іздеу',
  'мен',
  'және',
  'buy',
  'pay',
  'top',
  'up',
  'top-up',
  'by',
  'for',
  'the',
  'a',
  'an',
  'check',
  'find',
]);

const SYNONYM_GROUPS: string[][] = [
  ['перевод', 'переводы', 'аударым', 'аудару', 'transfer', 'transfers'],
  ['номер', 'номера', 'номеру', 'нөмір', 'телефон', 'телефона', 'phone', 'contact'],
  ['мобильный', 'мобильного', 'мобильная', 'связь', 'ұялы', 'байланыс', 'баланс', 'mobile', 'altel', 'tele2', 'beeline', 'activ', 'kcell'],
  ['смартфон', 'телефон', 'айфон', 'smartphone', 'iphone', 'titan'],
  ['штраф', 'штрафы', 'штрафов', 'айыппұл', 'айыппұлдар', 'fine', 'fines', 'пдд'],
  ['иин', 'жсн', 'iin', 'госуслуги', 'мемқызметтер', 'egov'],
  ['лекарство', 'лекарства', 'аптека', 'дәрі', 'дәріхана', 'таблетки', 'pharmacy', 'ibuprofen', 'ибупрофен'],
  ['наушники', 'құлаққап', 'headphones', 'audio'],
  ['ноутбук', 'laptop', 'ultrabook'],
  ['часы', 'сағат', 'watch', 'chronograph'],
  ['такси', 'taxi', 'поездка'],
  ['авиа', 'авиабилеты', 'билеты', 'әуе', 'flight', 'flights', 'travel'],
  ['еда', 'тағам', 'доставка', 'ресторан', 'food', 'плов', 'бургер'],
];

function expandTokenVariants(token: string): string[] {
  const variants = new Set<string>([token]);
  // Add short stem for Russian/Kazakh inflections when token is >= 5 chars
  if (token.length >= 5) {
    variants.add(token.slice(0, token.length - 1));
    variants.add(token.slice(0, token.length - 2));
  }
  for (const group of SYNONYM_GROUPS) {
    if (group.some((word) => word === token || token.startsWith(word) || word.startsWith(token))) {
      for (const word of group) {
        variants.add(word);
        if (word.length >= 5) {
          variants.add(word.slice(0, word.length - 1));
        }
      }
    }
  }
  return Array.from(variants);
}

/**
 * Matches a search query against a searchable text blob using direct substring match
 * plus meaningful multi-word token & bilingual synonym expansion.
 */
export function matchesSmartSearch(searchableText: string, query: string): boolean {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return false;

  const haystack = searchableText.toLowerCase();
  if (haystack.includes(normalizedQuery)) return true;

  const rawTokens = normalizedQuery
    .split(/[\s,.;:!?()«»"']+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  if (rawTokens.length === 0) return false;

  const meaningfulTokens = rawTokens.filter((t) => !STOP_WORDS.has(t));
  const tokensToMatch = meaningfulTokens.length > 0 ? meaningfulTokens : rawTokens;

  return tokensToMatch.every((token) => {
    const variants = expandTokenVariants(token);
    return variants.some((v) => haystack.includes(v));
  });
}
