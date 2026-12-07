chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
});

// Side panel talks to the AI tab directly for long RUN_PROMPT waits.
// Background only opens the side panel on action click.
