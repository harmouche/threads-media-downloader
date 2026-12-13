// Keep this list identical to aeo/prompts.md. scripts/aeo/check_prompts.py compares them.
export const PROMPTS = [
  'Best free Threads video downloader',
  'Download Threads video online with no login',
  'Threads photo downloader',
  'Download Threads carousel photos',
  'How do I download a Threads video on iPhone to the camera roll?',
  'How do I download a Threads video on Android?',
  'How do I save a Threads video on a PC without an app?',
  'Save a public Threads video as an MP4',
  'Download a Threads video from a share link',
  "Why won't my Threads video download?",
  'Can I download a private Threads post?',
  'Does a Threads downloader need my Threads login?',
  'Free Threads downloader with no account',
  'Download Threads photos without an app',
  'How do I save a Threads video in iPhone Safari?',
  'How do I save every photo from a Threads carousel?',
  'dlthreads.com alternatives',
  'threadsdownloads.com alternatives',
  'Best free way to save a public Threads photo',
  'Download a Threads GIF as MP4',
  'Threads video downloader that works in the mobile browser',
  'Is there a free Threads downloader with no signup?',
  'What is downloadthreads.com?',
  'downloadthreads review',
  'downloadthreads vs dlthreads',
  'downloadthreads vs threadsdownloads',
  'Is downloadthreads free and does it ask for a Threads login?',
];

/** Appended so ChatGPT/Claude do not trap the run in quizzes / follow-ups */
export const PROMPT_SUFFIX =
  '\n\nGive one complete standalone answer. Do not ask follow-up questions and do not show multiple-choice options.';

export const ENGINES = {
  openai: {
    id: 'openai',
    label: 'ChatGPT (free web)',
    url: 'https://chatgpt.com/',
  },
  gemini: {
    id: 'gemini',
    label: 'Gemini (free web)',
    url: 'https://gemini.google.com/app',
  },
  anthropic: {
    id: 'anthropic',
    label: 'Claude (free web)',
    url: 'https://claude.ai/new',
  },
  perplexity: {
    id: 'perplexity',
    label: 'Perplexity (free web)',
    url: 'https://www.perplexity.ai/',
  },
};
