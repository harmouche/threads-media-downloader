import { PROMPTS, PROMPT_SUFFIX, ENGINES } from './lib/prompts.js';
import { scoreAnswer, rollup } from './lib/score.js';

const els = {
  tabStatus: document.getElementById('tabStatus'),
  startBtn: document.getElementById('startBtn'),
  stopBtn: document.getElementById('stopBtn'),
  status: document.getElementById('status'),
  progress: document.getElementById('progress'),
  log: document.getElementById('log'),
  downloadBtn: document.getElementById('downloadBtn'),
};

const state = {
  running: false,
  stopRequested: false,
  tabId: null,
  engineId: null,
  results: [],
  date: new Date().toISOString().slice(0, 10),
  lines: [],
  lastAnswer: '',
};

els.progress.max = PROMPTS.length;

function setStatus(text) {
  els.status.textContent = text;
}

function log(line) {
  state.lines.push(line);
  if (state.lines.length > 50) state.lines.shift();
  els.log.textContent = state.lines.join('\n');
  els.log.scrollTop = els.log.scrollHeight;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function engineFromUrl(url) {
  if (!url) return null;
  if (url.includes('chatgpt.com') || url.includes('chat.openai.com')) return 'openai';
  if (url.includes('gemini.google.com')) return 'gemini';
  if (url.includes('claude.ai')) return 'anthropic';
  if (url.includes('perplexity.ai')) return 'perplexity';
  return null;
}

function downloadJson() {
  // Export only the active engine so prior Claude/ChatGPT runs do not mix
  const engineId = state.engineId;
  const results = engineId
    ? state.results.filter((r) => r.engine === engineId)
    : state.results;
  const engines = engineId ? [engineId] : [...new Set(results.map((r) => r.engine))];
  const label = ENGINES[engineId]?.label || engineId || 'mixed';
  const payload = {
    date: state.date,
    source: 'chrome-extension-auto-free-sessions',
    engine: engineId,
    engine_label: label,
    engines,
    prompts: PROMPTS.length,
    results,
    rollup: rollup(results, engines),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `phase0-ai-baseline-${engineId || 'mixed'}-${payload.date}.json`;
  a.click();
  URL.revokeObjectURL(url);
  setStatus(`JSON downloaded for ${label}. Share that file to update phase0-baselines.md.`);
}

function looksLikeAiUrl(url) {
  if (!url) return false;
  return (
    url.includes('chatgpt.com') ||
    url.includes('chat.openai.com') ||
    url.includes('gemini.google.com') ||
    url.includes('claude.ai') ||
    url.includes('perplexity.ai')
  );
}

function waitTabComplete(tabId, ms = 25000) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      chrome.tabs.onUpdated.removeListener(listener);
      resolve();
    }, ms);
    const listener = (id, info) => {
      if (id === tabId && info.status === 'complete') {
        clearTimeout(timer);
        chrome.tabs.onUpdated.removeListener(listener);
        resolve();
      }
    };
    chrome.tabs.onUpdated.addListener(listener);
  });
}

async function ensureTabScript(tabId) {
  try {
    const ping = await chrome.tabs.sendMessage(tabId, { type: 'PING' });
    if (ping?.ok) return ping;
  } catch {
    // inject below
  }
  await chrome.scripting.executeScript({
    target: { tabId },
    files: ['content/content.js'],
  });
  await sleep(500);
  return chrome.tabs.sendMessage(tabId, { type: 'PING' });
}

async function findAiTab() {
  const [active] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (active?.id && looksLikeAiUrl(active.url)) {
    const ping = await ensureTabScript(active.id).catch(() => null);
    if (ping?.ok && ping.engine) {
      return { tabId: active.id, engineId: ping.engine, assistantNodes: ping.assistantNodes };
    }
  }

  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) {
    if (!tab.id || !looksLikeAiUrl(tab.url)) continue;
    const ping = await ensureTabScript(tab.id).catch(() => null);
    if (ping?.ok && ping.engine) {
      await chrome.tabs.update(tab.id, { active: true });
      return { tabId: tab.id, engineId: ping.engine, assistantNodes: ping.assistantNodes };
    }
  }
  return null;
}

async function refreshTabStatus() {
  const found = await findAiTab().catch(() => null);
  if (!found) {
    els.tabStatus.textContent = 'No AI tab found. Open ChatGPT, Gemini, Claude, or Perplexity and stay logged in.';
    return null;
  }
  state.tabId = found.tabId;
  state.engineId = found.engineId;
  const label = ENGINES[found.engineId]?.label || found.engineId;
  els.tabStatus.textContent = `Ready · ${label} · tab ${found.tabId} · fresh chat per prompt`;
  return found;
}

async function openFreshChat() {
  const engine = ENGINES[state.engineId];
  if (!engine?.url) throw new Error('Unknown engine URL');
  const bust = `r=${Date.now()}`;
  const url = engine.url.includes('?') ? `${engine.url}&${bust}` : `${engine.url}?${bust}`;

  setStatus(`Opening fresh ${engine.label} chat…`);
  await chrome.tabs.update(state.tabId, { url, active: true });
  await waitTabComplete(state.tabId);
  await sleep(1200);

  // Confirm the tab URL still matches the locked engine (never open Claude while running ChatGPT)
  const tab = await chrome.tabs.get(state.tabId);
  const detected = engineFromUrl(tab.url) || null;
  if (detected && detected !== state.engineId) {
    throw new Error(`Tab is ${detected} but this run is locked to ${state.engineId}`);
  }

  for (let i = 0; i < 40; i += 1) {
    if (state.stopRequested) throw new Error('Stopped');
    const ping = await ensureTabScript(state.tabId).catch(() => null);
    if (ping?.engine && ping.engine !== state.engineId) {
      throw new Error(`Detected ${ping.engine} on page, expected ${state.engineId}`);
    }
    const ready = await chrome.tabs.sendMessage(state.tabId, { type: 'WAIT_READY', timeoutMs: 1500 }).catch(() => null);
    if (ready?.ok) {
      if (ready.engine && ready.engine !== state.engineId) {
        throw new Error(`Composer ready on ${ready.engine}, expected ${state.engineId}`);
      }
      return;
    }
    await sleep(400);
  }
  throw new Error('Fresh chat composer never became ready');
}

function fingerprint(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 220);
}

function isDuplicateAnswer(answer) {
  const prev = fingerprint(state.lastAnswer);
  const next = fingerprint(answer);
  if (!prev || !next) return false;
  if (prev === next) return true;
  if (prev.length >= 60 && next.includes(prev.slice(0, 60))) return true;
  return false;
}

async function sendPromptOnce(prompt) {
  return chrome.tabs.sendMessage(state.tabId, {
    type: 'RUN_PROMPT',
    prompt,
    suffix: PROMPT_SUFFIX,
    previousAnswer: state.lastAnswer,
    timeoutMs: 90000,
  });
}

async function runPrompt(index) {
  const prompt = PROMPTS[index];
  const n = index + 1;
  setStatus(`Prompt ${n}/${PROMPTS.length}: fresh chat + send…`);
  log(`[${state.engineId}] ${n}/${PROMPTS.length}: ${prompt.slice(0, 48)}…`);

  let res = null;
  let lastErr = '';

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    if (state.stopRequested) break;
    try {
      await openFreshChat();
      res = await sendPromptOnce(prompt);
      if (res?.ok && res.answer && !isDuplicateAnswer(res.answer)) break;
      lastErr = res?.error || (res?.ok ? 'Duplicate/stale answer' : 'failed');
      log(`  retry ${attempt}: ${lastErr}`);
      res = null;
    } catch (err) {
      lastErr = String(err.message || err);
      log(`  retry ${attempt}: ${lastErr}`);
      await ensureTabScript(state.tabId).catch(() => null);
    }
  }

  if (!res?.ok || !res.answer) {
    const row = {
      prompt_number: n,
      prompt,
      engine: state.engineId,
      date: state.date,
      brand_mentioned: false,
      url_cited: false,
      position: 'none',
      competitors: [],
      answer_excerpt: lastErr || 'failed',
      answer_full: '',
      error: lastErr || 'failed',
    };
    state.results.push(row);
    log(`  ERR: ${row.error}`);
    return;
  }

  if (isDuplicateAnswer(res.answer)) {
    const row = {
      prompt_number: n,
      prompt,
      engine: state.engineId,
      date: state.date,
      brand_mentioned: false,
      url_cited: false,
      position: 'none',
      competitors: [],
      answer_excerpt: 'Duplicate of previous answer rejected',
      answer_full: '',
      error: 'Duplicate of previous answer rejected',
    };
    state.results.push(row);
    log('  ERR: duplicate answer rejected');
    return;
  }

  state.lastAnswer = res.answer;
  const scored = scoreAnswer(res.answer);
  state.results.push({
    prompt_number: n,
    prompt,
    engine: state.engineId,
    date: state.date,
    ...scored,
  });
  const mark = scored.brand_mentioned ? 'BRAND' : 'ok';
  log(`  ${mark} · ${scored.position} · ${(scored.answer_excerpt || '').slice(0, 70)}`);
}

async function startRun() {
  if (state.running) return;

  const found = await refreshTabStatus();
  if (!found) {
    setStatus('Open an AI chat tab first, then click Start.');
    return;
  }

  // Lock engine from the live tab hostname for the whole run
  const tab = await chrome.tabs.get(found.tabId);
  const locked = engineFromUrl(tab.url) || found.engineId;
  if (!locked || !ENGINES[locked]) {
    setStatus('Could not detect AI engine from the tab URL.');
    return;
  }
  state.engineId = locked;
  state.tabId = found.tabId;

  state.running = true;
  state.stopRequested = false;
  state.lastAnswer = '';
  state.date = new Date().toISOString().slice(0, 10);
  // Keep only this engine in memory for the run/export (no Claude+ChatGPT mix)
  state.results = [];
  state.lines = [];
  els.progress.value = 0;
  els.startBtn.disabled = true;
  els.stopBtn.disabled = false;
  els.downloadBtn.disabled = true;
  log(`Starting ${ENGINES[state.engineId].label} (${state.engineId}) · ${PROMPTS.length} prompts · new chat each`);

  try {
    await chrome.tabs.update(state.tabId, { active: true }).catch(() => {});

    for (let i = 0; i < PROMPTS.length; i += 1) {
      if (state.stopRequested) {
        log('Stopped by user.');
        break;
      }
      await runPrompt(i);
      els.progress.value = i + 1;
      await chrome.storage.local.set({
        baselineAuto: {
          date: state.date,
          engineId: state.engineId,
          results: state.results,
          lines: state.lines,
        },
      });
      if (i < PROMPTS.length - 1 && !state.stopRequested) {
        setStatus(`Pause before prompt ${i + 2}…`);
        await sleep(2000);
      }
    }
  } catch (err) {
    log(`Fatal: ${String(err.message || err)}`);
    setStatus('Run failed. See log.');
  } finally {
    state.running = false;
    els.startBtn.disabled = false;
    els.stopBtn.disabled = true;
    const engineRows = state.results.filter((r) => r.engine === state.engineId);
    const has = state.results.length > 0;
    els.downloadBtn.disabled = !has;
    if (has && !state.stopRequested && engineRows.length >= PROMPTS.length) {
      downloadJson();
      setStatus('Done. JSON downloaded automatically.');
      log('Done. File downloaded.');
    } else if (has) {
      setStatus('Partial run. Download JSON when ready.');
      log('Partial results ready.');
    }
  }
}

els.startBtn.addEventListener('click', () => {
  startRun();
});

els.stopBtn.addEventListener('click', async () => {
  state.stopRequested = true;
  setStatus('Stopping after current prompt…');
  if (state.tabId) {
    await chrome.tabs.sendMessage(state.tabId, { type: 'STOP_RUN' }).catch(() => {});
  }
});

els.downloadBtn.addEventListener('click', downloadJson);

refreshTabStatus();
setInterval(() => {
  if (!state.running) refreshTabStatus();
}, 4000);

chrome.storage.local.get(['baselineAuto']).then((data) => {
  const saved = data.baselineAuto;
  if (!saved?.results?.length) return;
  state.results = saved.results;
  state.date = saved.date || state.date;
  state.lines = saved.lines || [];
  els.log.textContent = state.lines.join('\n') || 'Restored previous results.';
  els.downloadBtn.disabled = false;
  els.progress.value = saved.results.filter((r) => r.engine === saved.engineId).length;
});
