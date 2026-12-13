# downloadthreads AI Baseline (Chrome extension)

One-click free-session runner for Phase 0 AI citation prompts.

1. Open ChatGPT / Gemini / Claude / Perplexity and log in
2. Open this extension side panel
3. Click **Start**
4. Leave the AI tab visible

For each prompt in aeo/prompts.md the extension:

- opens a **fresh chat**
- sends the prompt (with an anti follow-up / no multiple-choice instruction)
- waits for a **new** answer
- rejects duplicates of the previous answer
- downloads JSON when finished

No API keys. Drop the JSON in `aeo/inbox/` and run `bash scripts/aeo/run.sh`.

The engine is detected from the tab URL (`chatgpt.com` → openai, `claude.ai` → anthropic, etc.). Each download is one engine only. UI labels like “Claude responded:” are stripped from answer text.

## Install / reload

1. Chrome → `chrome://extensions`
2. Developer mode on
3. **Load unpacked** → `extensions/ai-baseline`
4. Click **Reload** after updates, then refresh the AI tab
