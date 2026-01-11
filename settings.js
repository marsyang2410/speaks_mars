// Speaks Mars - Settings Page Script

document.addEventListener('DOMContentLoaded', async () => {
    await loadSettings();
    await loadHistory();
    checkFirstRun();
    setupEventListeners();
});

/**
 * Check if this is the first run
 */
async function checkFirstRun() {
    const settings = await browser.storage.local.get('firstRun');

    if (settings.firstRun) {
        document.getElementById('welcomeSection').style.display = 'block';
        // Clear first run flag
        await browser.storage.local.set({ firstRun: false });
    }
}

/**
 * Load saved settings
 */
async function loadSettings() {
    const settings = await browser.storage.local.get(['apiKey']);

    if (settings.apiKey) {
        document.getElementById('apiKey').value = settings.apiKey;
    }
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Save API Key
    document.getElementById('saveApiKey').addEventListener('click', async () => {
        const apiKey = document.getElementById('apiKey').value.trim();
        const statusEl = document.getElementById('apiKeyStatus');

        if (!apiKey) {
            showStatus(statusEl, 'Please enter an API key', 'error');
            return;
        }

        await browser.storage.local.set({ apiKey });
        showStatus(statusEl, 'API key saved successfully!', 'success');
    });

    // Clear History
    document.getElementById('clearHistory').addEventListener('click', async () => {
        if (confirm('Are you sure you want to clear all search history?')) {
            await browser.storage.local.set({ searchHistory: [] });
            await loadHistory();
            showStatus(document.getElementById('historyList'), 'History cleared', 'success');
        }
    });
}

/**
 * Load and display search history
 */
async function loadHistory() {
    const data = await browser.storage.local.get('searchHistory');
    const history = data.searchHistory || [];
    const historyList = document.getElementById('historyList');

    if (history.length === 0) {
        historyList.innerHTML = '<p class="empty-state">No search history yet. Start looking up words!</p>';
        return;
    }

    historyList.innerHTML = history.map(entry => {
        const date = new Date(entry.timestamp);
        const formattedDate = formatDate(date);

        return `
      <div class="history-item">
        <div class="history-word">
          <strong>${escapeHtml(entry.word)}</strong>
          ${entry.data.phonetic ? `<span class="history-phonetic">/${escapeHtml(entry.data.phonetic)}/</span>` : ''}
        </div>
        <div class="history-meta">
          ${entry.data.partOfSpeech ? `<span class="history-pos">${escapeHtml(entry.data.partOfSpeech)}</span>` : ''}
          <span class="history-date">${formattedDate}</span>
        </div>
        ${entry.data.definitions && entry.data.definitions.length > 0 ? `
          <div class="history-definition">${escapeHtml(entry.data.definitions[0])}</div>
        ` : ''}
      </div>
    `;
    }).join('');
}

/**
 * Show status message
 */
function showStatus(element, message, type) {
    element.textContent = message;
    element.className = `status-message ${type}`;
    element.style.display = 'block';

    setTimeout(() => {
        element.style.display = 'none';
    }, 3000);
}

/**
 * Format date for display
 */
function formatDate(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

    return date.toLocaleDateString();
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
