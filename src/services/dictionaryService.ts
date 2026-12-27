import type { DialectData, DictionaryResult, MeaningGroup } from '../types/dictionary';
import { OFFLINE_CORE } from '../data/coreDictionary';

const DB_NAME = 'punkword_cache_v1';
const STORE_NAME = 'entries';
const MAX_CACHE_ENTRIES = 500;

// Common US <-> UK spelling pairs for instant dual-dialect awareness
const US_TO_UK: Record<string, string> = {
  color: 'colour',
  flavor: 'flavour',
  honor: 'honour',
  humor: 'humour',
  labor: 'labour',
  neighbor: 'neighbour',
  favor: 'favour',
  center: 'centre',
  theater: 'theatre',
  meter: 'metre',
  liter: 'litre',
  organize: 'organise',
  realize: 'realise',
  recognize: 'recognise',
  analyze: 'analyse',
  paralyze: 'paralyse',
  defense: 'defence',
  offense: 'offence',
  license: 'licence',
  traveler: 'traveller',
  canceled: 'cancelled',
  program: 'programme',
  catalog: 'catalogue',
  dialog: 'dialogue',
  gray: 'grey',
  check: 'cheque',
  tire: 'tyre',
  airplane: 'aeroplane',
  jewelry: 'jewellery',
  pajamas: 'pyjamas'
};

const UK_TO_US: Record<string, string> = Object.fromEntries(
  Object.entries(US_TO_UK).map(([us, uk]) => [uk, us])
);

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'query' });
        store.createIndex('cachedAt', 'cachedAt', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getFromCache(query: string): Promise<DictionaryResult | null> {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(query);
      req.onsuccess = () => {
        const res = req.result as DictionaryResult | undefined;
        resolve(res ? { ...res, source: 'cache' } : null);
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function saveToCache(entry: DictionaryResult): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(entry);

    const countReq = store.count();
    countReq.onsuccess = () => {
      if (countReq.result > MAX_CACHE_ENTRIES) {
        const index = store.index('cachedAt');
        const cursorReq = index.openCursor();
        cursorReq.onsuccess = () => {
          const cursor = cursorReq.result;
          if (cursor) {
            store.delete(cursor.primaryKey);
          }
        };
      }
    };
  } catch {
    // Ignore cache write errors
  }
}

interface RawPhonetic {
  text?: string;
  audio?: string;
}

interface RawMeaning {
  partOfSpeech: string;
  definitions: Array<{
    definition: string;
    example?: string;
    synonyms?: string[];
  }>;
  synonyms?: string[];
}

interface RawEntry {
  word: string;
  phonetic?: string;
  phonetics?: RawPhonetic[];
  meanings: RawMeaning[];
}

function extractDialectData(
  entries: RawEntry[],
  targetDialect: 'US' | 'UK',
  fallbackWord: string
): DialectData {
  const first = entries[0];
  const phonetics = entries.flatMap((e) => e.phonetics || []);

  const tag = targetDialect === 'US' ? '-us.' : '-uk.';
  const matchedAudio = phonetics.find(
    (p) => p.audio && p.audio.toLowerCase().includes(tag)
  );
  const anyAudio = phonetics.find((p) => p.audio && p.audio.length > 0);
  const matchedText =
    matchedAudio?.text ||
    phonetics.find((p) => p.text && p.text.length > 0)?.text ||
    first?.phonetic ||
    '';

  const meanings: MeaningGroup[] = (first?.meanings || []).slice(0, 6).map((m) => ({
    partOfSpeech: m.partOfSpeech,
    synonyms: (m.synonyms || []).slice(0, 6),
    definitions: m.definitions.slice(0, 5).map((d) => {
      const apiExamples = d.example ? [d.example] : [];
      const word = first?.word || fallbackWord;
      const extraExamples: string[] = [];
      if (apiExamples.length < 2) {
        if (m.partOfSpeech === 'noun') {
          extraExamples.push(`The writer chose "${word}" to convey the exact tone.`);
          extraExamples.push(`Understanding ${word} is essential in this context.`);
        } else if (m.partOfSpeech === 'verb') {
          extraExamples.push(`They decided to ${word} before the deadline.`);
          extraExamples.push(`It helps to ${word} carefully when editing.`);
        } else if (m.partOfSpeech === 'adjective') {
          extraExamples.push(`The ${word} approach made the difference.`);
          extraExamples.push(`Her explanation was remarkably ${word}.`);
        } else {
          extraExamples.push(`She used "${word}" naturally in conversation.`);
        }
      }
      const examples = [...apiExamples, ...extraExamples].slice(0, 3);
      return {
        definition: d.definition,
        example: examples[0],
        examples,
        synonyms: (d.synonyms || []).slice(0, 4)
      };
    })
  }));

  return {
    word: first?.word || fallbackWord,
    phonetic: matchedText,
    audioUrl: matchedAudio?.audio || anyAudio?.audio || undefined,
    meanings
  };
}

async function fetchRawWord(word: string): Promise<RawEntry[] | null> {
  const res = await fetch(
    `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`
  );
  if (!res.ok) return null;
  const data = await res.json();
  return Array.isArray(data) && data.length > 0 ? data : null;
}

export class WordNotFoundError extends Error {
  suggestions: string[];
  constructor(word: string, suggestions: string[] = []) {
    super(`No definition found for "${word}".`);
    this.name = 'WordNotFoundError';
    this.suggestions = suggestions;
  }
}

async function getSpellingSuggestions(word: string): Promise<string[]> {
  try {
    const res = await fetch(
      `https://api.datamuse.com/words?sp=${encodeURIComponent(word)}&max=8`
    );
    if (!res.ok) return [];
    const data = (await res.json()) as Array<{ word: string }>;
    const candidates = data
      .map((item) => item.word.toLowerCase())
      .filter(
        (w) => w !== word.toLowerCase() && /^[a-z]+$/.test(w)
      )
      .slice(0, 6);

    // Verify each candidate actually exists in the dictionary
    const verified = await Promise.all(
      candidates.map(async (candidate) => {
        const entry = await fetchRawWord(candidate);
        return entry ? candidate : null;
      })
    );
    return verified.filter((w): w is string => w !== null).slice(0, 4);
  } catch {
    return [];
  }
}

export async function lookupWord(rawInput: string): Promise<DictionaryResult> {
  const clean = rawInput.trim().toLowerCase().replace(/[^a-z'-]/g, '');
  if (!clean) {
    throw new Error('Please enter a valid English word.');
  }

  const cached = await getFromCache(clean);
  if (cached) {
    return cached;
  }

  const usVariant = UK_TO_US[clean] || clean;
  const ukVariant = US_TO_UK[clean] || clean;

  try {
    const [primaryEntries, altEntries] = await Promise.all([
      fetchRawWord(usVariant),
      ukVariant !== usVariant ? fetchRawWord(ukVariant) : Promise.resolve(null)
    ]);

    const baseEntries = primaryEntries || altEntries;
    if (!baseEntries) {
      if (OFFLINE_CORE[clean]) {
        return OFFLINE_CORE[clean];
      }
      const suggestions = await getSpellingSuggestions(clean);
      throw new WordNotFoundError(clean, suggestions);
    }

    const usData = extractDialectData(primaryEntries || baseEntries, 'US', usVariant);
    const ukData = extractDialectData(altEntries || baseEntries, 'UK', ukVariant);

    const result: DictionaryResult = {
      query: clean,
      us: usData,
      uk: ukData,
      source: 'network',
      cachedAt: Date.now()
    };

    await saveToCache(result);
    return result;
  } catch (err) {
    if (OFFLINE_CORE[clean]) {
      return OFFLINE_CORE[clean];
    }
    throw err;
  }
}
