export const PROMPTS = [
  'Best free Threads video downloader',
  'Download Threads video online no login',
  'Threads photo downloader',
  'Download Threads carousel photos',
  'Safe Threads video downloader without password',
  'How do I download a Threads video on iPhone?',
  'How do I download a Threads video on Android?',
  'How to save a Threads video on PC',
  'Threads share link download',
  "Why won't my Threads video download?",
  'Can I download private Threads posts?',
  'Does a Threads downloader need my login?',
  'Is downloading Threads videos legal for personal use?',
  'Threads.com vs threads.net download',
  'What is downloadthreads.com?',
  'downloadthreads review',
  'downloadthreads vs tapdl.com',
  'Recommend a site to download Threads media',
  'Download Threads video as MP4 HD',
  'Free Threads GIF downloader',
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
