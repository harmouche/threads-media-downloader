(() => {
  if (globalThis.__dtAiBaselineV4) return;
  globalThis.__dtAiBaselineV4 = true;

  let stopFlag = false;

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  function visible(el) {
    if (!el) return false;
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return s.visibility !== 'hidden' && s.display !== 'none' && r.width > 0 && r.height > 0;
  }

  function qsAll(sel, root = document) {
    return [...root.querySelectorAll(sel)].filter(visible);
  }

  function textOf(el) {
    return (el?.innerText || el?.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function setNativeValue(el, value) {
    const proto = el.tagName === 'TEXTAREA'
      ? window.HTMLTextAreaElement.prototype
      : window.HTMLInputElement.prototype;
    const desc = Object.getOwnPropertyDescriptor(proto, 'value');
    desc?.set?.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  async function typeInto(el, text) {
    el.focus();
    await sleep(100);
    if (el.isContentEditable || el.getAttribute('contenteditable') === 'true') {
      const sel = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(el);
      sel.removeAllRanges();
      sel.addRange(range);
      const ok = document.execCommand?.('insertText', false, text);
      if (!ok || !(el.innerText || '').includes(text.slice(0, Math.min(12, text.length)))) {
        el.textContent = text;
        el.dispatchEvent(new InputEvent('input', { bubbles: true, data: text, inputType: 'insertText' }));
      }
    } else {
      setNativeValue(el, text);
    }
    await sleep(250);
  }

  function pressEnter(el) {
    const opts = { bubbles: true, cancelable: true, key: 'Enter', code: 'Enter', which: 13, keyCode: 13 };
    el.dispatchEvent(new KeyboardEvent('keydown', opts));
    el.dispatchEvent(new KeyboardEvent('keypress', opts));
    el.dispatchEvent(new KeyboardEvent('keyup', opts));
  }

  function clickSend(candidates) {
    for (const sel of candidates) {
      for (const b of qsAll(sel)) {
        if (b.disabled || b.getAttribute('aria-disabled') === 'true') continue;
        b.click();
        return true;
      }
    }
    return false;
  }

  function detectEngine() {
    const h = location.hostname;
    if (h.includes('chatgpt.com') || h.includes('chat.openai.com')) return 'openai';
    if (h.includes('gemini.google.com')) return 'gemini';
    if (h.includes('claude.ai')) return 'anthropic';
    if (h.includes('perplexity.ai')) return 'perplexity';
    return null;
  }

  function threadRoot() {
    return (
      document.querySelector('main') ||
      document.querySelector('[role="main"]') ||
      document.querySelector('#thread') ||
      document.body
    );
  }

  function threadText() {
    return textOf(threadRoot());
  }

  function fingerprint(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 220);
  }

  function tooSimilar(a, b) {
    const fa = fingerprint(a);
    const fb = fingerprint(b);
    if (!fa || !fb) return false;
    if (fa === fb) return true;
    if (fa.length >= 60 && fb.includes(fa.slice(0, 60))) return true;
    if (fb.length >= 60 && fa.includes(fb.slice(0, 60))) return true;
    return false;
  }

  /** Drop chat UI chrome (speaker labels, quizzes) from the captured reply */
  function stripUiChrome(text) {
    let t = String(text || '');
    // Claude/ChatGPT/Gemini UI sometimes prefixes the message in accessible text
    t = t.replace(
      /^(Claude responded|ChatGPT said|ChatGPT responded|Gemini said|Gemini responded|Perplexity said|Perplexity responded)\s*:\s*/i,
      '',
    );
    t = t.replace(
      /\b(Claude responded|ChatGPT said|ChatGPT responded|Gemini said|Gemini responded)\s*:\s*/gi,
      '',
    );
    const cutMarks = [
      /What device are you downloading on\?/i,
      /Choose your device/i,
      /What do you want to download\?/i,
      /Show me the best option/i,
      /Pick one of the options/i,
      /Reply with a full standalone answer/i,
      /Give one complete standalone answer/i,
    ];
    for (const re of cutMarks) {
      const m = t.search(re);
      if (m > 80) t = t.slice(0, m).trim();
    }
    return t.trim();
  }

  function openaiAssistantNodes() {
    const sels = [
      '[data-message-author-role="assistant"]',
      '[data-turn="assistant"]',
      'section[data-turn="assistant"]',
      '[data-testid^="conversation-turn-"][data-turn="assistant"]',
      '[data-markdown-text-style="assistant-message"]',
      '.agent-turn',
      '[data-testid="assistant-message"]',
    ];
    const nodes = [];
    for (const sel of sels) {
      for (const el of document.querySelectorAll(sel)) nodes.push(el);
    }
    return [...new Set(nodes)];
  }

  function extractFromNode(el) {
    if (!el) return '';
    const preferred = el.querySelector?.(
      '.markdown, .prose, [class*="markdown"], [data-message-content]',
    );
    return textOf(preferred || el);
  }

  function answerAfterPrompt(prompt, fullText) {
    const p = String(prompt || '').trim().split('\n')[0].trim();
    const t = String(fullText || '');
    if (!p || !t) return '';
    const idx = t.lastIndexOf(p);
    if (idx < 0) return '';
    return t
      .slice(idx + p.length)
      .replace(/\n?Ask ChatGPT[\s\S]*$/i, '')
      .replace(/\n?Send a message[\s\S]*$/i, '')
      .replace(/\n?ChatGPT can make mistakes[\s\S]*$/i, '')
      .trim();
  }

  function openaiSnapshot(prompt) {
    const structured = (() => {
      const nodes = openaiAssistantNodes();
      if (!nodes.length) return '';
      return extractFromNode(nodes[nodes.length - 1]);
    })();
    if (structured.length >= 40) return stripUiChrome(structured);

    const sliced = stripUiChrome(answerAfterPrompt(prompt, threadText()));
    if (sliced.length >= 40) return sliced;
    return structured || sliced || '';
  }

  function openaiCount() {
    return openaiAssistantNodes().length;
  }

  function isGenerating(engine) {
    if (engine === 'openai') {
      return Boolean(
        document.querySelector('button[data-testid="stop-button"]') ||
        document.querySelector('button[data-testid="composer-stop-button"]') ||
        document.querySelector('button[aria-label*="Stop generating" i]') ||
        document.querySelector('button[aria-label*="Stop streaming" i]') ||
        document.querySelector('button[aria-label*="Stop" i]') ||
        document.querySelector('.result-streaming'),
      );
    }
    if (engine === 'gemini') {
      return Boolean(document.querySelector('button[aria-label*="Stop" i]'));
    }
    if (engine === 'anthropic') {
      return Boolean(
        document.querySelector('button[aria-label*="Stop" i]') ||
        document.querySelector('[data-is-streaming="true"]'),
      );
    }
    if (engine === 'perplexity') {
      return Boolean(document.querySelector('button[aria-label*="Stop" i]'));
    }
    return false;
  }

  function dismissQuizUi() {
    // Prefer ignoring quizzes; if a dismiss/skip control exists, click it
    const labels = [/skip/i, /not now/i, /continue without/i, /dismiss/i];
    for (const b of qsAll('button')) {
      const label = `${b.getAttribute('aria-label') || ''} ${b.textContent || ''}`;
      if (labels.some((re) => re.test(label))) {
        b.click();
        return true;
      }
    }
    return false;
  }

  const adapters = {
    openai: {
      findInput() {
        return (
          document.querySelector('#prompt-textarea') ||
          document.querySelector('[data-testid="prompt-textarea"]') ||
          document.querySelector('div.ProseMirror#prompt-textarea') ||
          document.querySelector('form [contenteditable="true"]') ||
          qsAll('div[contenteditable="true"][role="textbox"]').at(-1) ||
          qsAll('textarea').at(-1)
        );
      },
      send(input) {
        const clicked = clickSend([
          'button[data-testid="send-button"]',
          'button[data-testid="composer-send-button"]',
          'button[aria-label="Send prompt"]',
          'button[aria-label*="Send message" i]',
          'button[aria-label*="Send" i]',
        ]);
        if (!clicked) pressEnter(input);
      },
      snapshot: openaiSnapshot,
      count: openaiCount,
    },
    gemini: {
      findInput() {
        return (
          document.querySelector('rich-textarea div[contenteditable="true"]') ||
          document.querySelector('.ql-editor[contenteditable="true"]') ||
          qsAll('div[contenteditable="true"]').at(-1) ||
          qsAll('textarea').at(-1)
        );
      },
      send(input) {
        if (!clickSend(['button[aria-label*="Send" i]', 'button.send-button'])) pressEnter(input);
      },
      snapshot() {
        const blocks = [...document.querySelectorAll('message-content, .model-response-text, .response-content')];
        return stripUiChrome(textOf(blocks.at(-1)) || '');
      },
      count() {
        return document.querySelectorAll('message-content, .model-response-text, .response-content').length;
      },
    },
    anthropic: {
      findInput() {
        return (
          document.querySelector('div[contenteditable="true"].ProseMirror') ||
          qsAll('div[contenteditable="true"]').at(-1) ||
          qsAll('textarea').at(-1)
        );
      },
      send(input) {
        if (!clickSend(['button[aria-label*="Send" i]'])) pressEnter(input);
      },
      snapshot() {
        const blocks = [...document.querySelectorAll('.font-claude-message, div[data-test-render-count], [data-is-streaming]')];
        return stripUiChrome(textOf(blocks.at(-1)) || '');
      },
      count() {
        return document.querySelectorAll('.font-claude-message, div[data-test-render-count]').length;
      },
    },
    perplexity: {
      findInput() {
        return (
          document.querySelector('textarea[placeholder*="Ask" i]') ||
          document.querySelector('#ask-input') ||
          qsAll('textarea').at(-1) ||
          qsAll('div[contenteditable="true"]').at(-1)
        );
      },
      send(input) {
        if (!clickSend(['button[aria-label*="Submit" i]', 'button[aria-label*="Send" i]', 'button[type="submit"]'])) {
          pressEnter(input);
        }
      },
      snapshot() {
        const blocks = [...document.querySelectorAll('.prose, main .whitespace-pre-wrap, [class*="Answer"]')];
        return stripUiChrome(textOf(blocks.at(-1)) || '');
      },
      count() {
        return document.querySelectorAll('.prose, [class*="Answer"]').length;
      },
    },
  };

  async function waitForAnswer(engine, adapter, prompt, beforeText, beforeCount, previousAnswer, timeoutMs) {
    const start = Date.now();
    let last = '';
    let lastChange = Date.now();
    let sawNew = false;
    let sawGenerating = false;
    const stableMs = 1800;

    while (Date.now() - start < timeoutMs) {
      if (stopFlag) throw new Error('Stopped');
      dismissQuizUi();

      const generating = isGenerating(engine);
      if (generating) sawGenerating = true;

      const count = typeof adapter.count === 'function' ? adapter.count() : 0;
      const now = stripUiChrome(adapter.snapshot(prompt));
      const grewCount = count > beforeCount;

      // Strict: only treat as new if assistant turn count grew, or text clearly differs after generation
      const changedText = Boolean(now)
        && now.length >= 40
        && !tooSimilar(now, beforeText)
        && !tooSimilar(now, previousAnswer);

      if (grewCount && changedText) {
        if (now !== last) {
          last = now;
          lastChange = Date.now();
        }
        sawNew = true;
      } else if (sawGenerating && changedText && now !== last) {
        last = now;
        lastChange = Date.now();
        sawNew = true;
      } else if (sawNew && now && now.length > last.length + 8) {
        last = now;
        lastChange = Date.now();
      }

      const stable = sawNew && !generating && Date.now() - lastChange >= stableMs && last.length > 40;
      // Require a real generation signal or a new assistant node so we never re-accept a stale reply
      if (stable && (sawGenerating || grewCount)) {
        if (tooSimilar(last, previousAnswer) || tooSimilar(last, beforeText)) {
          throw new Error('Captured answer looks like a previous reply (stale). Opening a fresh chat next.');
        }
        return last;
      }

      await sleep(500);
    }

    if (last && last.length > 40 && (sawGenerating || (typeof adapter.count === 'function' && adapter.count() > beforeCount))) {
      if (!tooSimilar(last, previousAnswer) && !tooSimilar(last, beforeText)) return last;
    }

    throw new Error(
      `Timed out waiting for a NEW answer (nodes ${beforeCount}→${typeof adapter.count === 'function' ? adapter.count() : 0}, generating=${sawGenerating}).`,
    );
  }

  async function waitReady(timeoutMs = 20000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (stopFlag) throw new Error('Stopped');
      const engine = detectEngine();
      if (!engine) {
        await sleep(400);
        continue;
      }
      const input = adapters[engine].findInput();
      if (input) return { ok: true, engine };
      await sleep(400);
    }
    return { ok: false, error: 'Composer not ready' };
  }

  async function runPrompt(prompt, { timeoutMs = 75000, previousAnswer = '', suffix = '' } = {}) {
    stopFlag = false;
    const engine = detectEngine();
    if (!engine) throw new Error('Unsupported page. Open ChatGPT, Gemini, Claude, or Perplexity.');
    const adapter = adapters[engine];

    const ready = await waitReady(20000);
    if (!ready.ok) throw new Error(ready.error || 'Composer not ready');

    const input = adapter.findInput();
    if (!input) throw new Error(`Could not find chat input on ${engine}.`);

    const sendText = `${prompt}${suffix || ''}`;
    const beforeText = adapter.snapshot(prompt);
    const beforeCount = typeof adapter.count === 'function' ? adapter.count() : 0;

    await typeInto(input, sendText);

    const typed = (input.innerText || input.value || '').trim();
    if (!typed || typed.length < Math.min(8, prompt.length)) {
      if (input.isContentEditable || input.getAttribute('contenteditable') === 'true') {
        input.focus();
        input.textContent = sendText;
        input.dispatchEvent(new InputEvent('input', { bubbles: true, data: sendText, inputType: 'insertText' }));
      } else {
        setNativeValue(input, sendText);
      }
      await sleep(200);
    }

    adapter.send(input);
    await sleep(800);
    if (!isGenerating(engine)) {
      adapter.send(input);
      await sleep(400);
      if (!isGenerating(engine)) pressEnter(input);
    }

    const answer = await waitForAnswer(
      engine,
      adapter,
      prompt,
      beforeText,
      beforeCount,
      previousAnswer,
      timeoutMs,
    );
    return { ok: true, engine, answer: stripUiChrome(answer) };
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    (async () => {
      try {
        if (msg?.type === 'PING') {
          return sendResponse({
            ok: true,
            engine: detectEngine(),
            href: location.href,
            assistantNodes: openaiAssistantNodes().length,
            threadLen: threadText().length,
          });
        }
        if (msg?.type === 'WAIT_READY') {
          return sendResponse(await waitReady(msg.timeoutMs || 20000));
        }
        if (msg?.type === 'STOP_RUN') {
          stopFlag = true;
          return sendResponse({ ok: true });
        }
        if (msg?.type === 'RUN_PROMPT') {
          return sendResponse(await runPrompt(msg.prompt, {
            timeoutMs: msg.timeoutMs || 75000,
            previousAnswer: msg.previousAnswer || '',
            suffix: msg.suffix || '',
          }));
        }
        sendResponse({ ok: false, error: 'Unknown message' });
      } catch (err) {
        sendResponse({ ok: false, error: String(err.message || err) });
      }
    })();
    return true;
  });
})();
