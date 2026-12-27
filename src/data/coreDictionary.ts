import type { DictionaryResult } from '../types/dictionary';

const now = 0;

export const OFFLINE_CORE: Record<string, DictionaryResult> = {
  serendipity: {
    query: 'serendipity',
    source: 'cache',
    cachedAt: now,
    us: {
      word: 'serendipity',
      phonetic: '/ˌsɛr.ənˈdɪp.ɪ.ti/',
      meanings: [
        {
          partOfSpeech: 'noun',
          synonyms: ['chance', 'fortune', 'luck', 'providence'],
          definitions: [
            {
              definition:
                'The occurrence and development of events by chance in a happy or beneficial way.',
              examples: [
                'Meeting her future co-founder on a delayed train was pure serendipity.',
                'Many scientific breakthroughs happen through serendipity.'
              ],
              synonyms: ['happy accident', 'good fortune']
            }
          ]
        }
      ]
    },
    uk: {
      word: 'serendipity',
      phonetic: '/ˌsɛr.ənˈdɪp.ɪ.ti/',
      meanings: [
        {
          partOfSpeech: 'noun',
          synonyms: ['chance', 'fortune', 'luck', 'providence'],
          definitions: [
            {
              definition:
                'The occurrence and development of events by chance in a happy or beneficial way.',
              examples: [
                'Meeting her future co-founder on a delayed train was pure serendipity.',
                'Many scientific breakthroughs happen through serendipity.'
              ],
              synonyms: ['happy accident', 'good fortune']
            }
          ]
        }
      ]
    }
  },
  ephemeral: {
    query: 'ephemeral',
    source: 'cache',
    cachedAt: now,
    us: {
      word: 'ephemeral',
      phonetic: '/ɪˈfɛm.ər.əl/',
      meanings: [
        {
          partOfSpeech: 'adjective',
          synonyms: ['transient', 'fleeting', 'short-lived', 'momentary'],
          definitions: [
            {
              definition: 'Lasting for a very short time.',
              examples: [
                'Fashions are ephemeral, changing with every season.',
                'The morning mist was ephemeral, vanishing as soon as the sun rose.'
              ],
              synonyms: ['transitory', 'brief']
            }
          ]
        }
      ]
    },
    uk: {
      word: 'ephemeral',
      phonetic: '/ɪˈfɛm.ə.rəl/',
      meanings: [
        {
          partOfSpeech: 'adjective',
          synonyms: ['transient', 'fleeting', 'short-lived', 'momentary'],
          definitions: [
            {
              definition: 'Lasting for a very short time.',
              examples: [
                'Fashions are ephemeral, changing with every season.',
                'The morning mist was ephemeral, vanishing as soon as the sun rose.'
              ],
              synonyms: ['transitory', 'brief']
            }
          ]
        }
      ]
    }
  },
  color: {
    query: 'color',
    source: 'cache',
    cachedAt: now,
    us: {
      word: 'color',
      phonetic: '/ˈkʌl.ɚ/',
      meanings: [
        {
          partOfSpeech: 'noun',
          synonyms: ['hue', 'shade', 'tint', 'tone'],
          definitions: [
            {
              definition:
                'The property possessed by an object of producing different sensations on the eye as a result of the way it reflects or emits light.',
              examples: [
                'The lights flickered and changed color.',
                'She chose a warm color palette for the living room.'
              ],
              synonyms: ['hue', 'pigment']
            }
          ]
        }
      ]
    },
    uk: {
      word: 'colour',
      phonetic: '/ˈkʌl.ə/',
      meanings: [
        {
          partOfSpeech: 'noun',
          synonyms: ['hue', 'shade', 'tint', 'tone'],
          definitions: [
            {
              definition:
                'The property possessed by an object of producing different sensations on the eye as a result of the way it reflects or emits light.',
              examples: [
                'The lights flickered and changed colour.',
                'She chose a warm colour palette for the living room.'
              ],
              synonyms: ['hue', 'pigment']
            }
          ]
        }
      ]
    }
  }
};

OFFLINE_CORE.colour = OFFLINE_CORE.color;
