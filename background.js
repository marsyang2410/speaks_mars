// Speaks Mars - Background Script
// Handles API calls to Merriam-Webster and manages search history

const API_BASE_URL = 'https://www.dictionaryapi.com/api/v3/references/collegiate/json/';

// Open settings page on first install
browser.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    browser.storage.local.set({ firstRun: true });
    browser.runtime.openOptionsPage();
  }
});

// Handle browser action click (toolbar icon)
browser.browserAction.onClicked.addListener(() => {
  browser.runtime.openOptionsPage();
});

// Listen for messages from content script
browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'lookupWord') {
    lookupWord(message.word)
      .then(data => sendResponse({ success: true, data }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true; // Keep channel open for async response
  }

  if (message.action === 'saveToHistory') {
    saveToHistory(message.word, message.data)
      .then(() => sendResponse({ success: true }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  }
});

/**
 * Look up a word in Merriam-Webster API
 * @param {string} word - The word to look up
 * @returns {Promise<Object>} - Definition data
 */
async function lookupWord(word) {
  // Get API key from storage
  const settings = await browser.storage.local.get(['apiKey']);

  if (!settings.apiKey) {
    throw new Error('API key not configured. Please set it in the extension settings.');
  }

  const url = `${API_BASE_URL}${encodeURIComponent(word)}?key=${settings.apiKey}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();

    // Check if the response is an array of suggestions (word not found)
    if (Array.isArray(data) && data.length > 0 && typeof data[0] === 'string') {
      throw new Error(`Word not found. Did you mean: ${data.slice(0, 5).join(', ')}?`);
    }

    // Check if we got valid definition data
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error('No definition found for this word.');
    }

    // Parse the first entry
    const entry = data[0];

    return {
      word: entry.meta?.id?.split(':')[0] || word,
      phonetic: entry.hwi?.prs?.[0]?.mw || '',
      audioUrl: getAudioUrl(entry.hwi?.prs?.[0]?.sound?.audio),
      partOfSpeech: entry.fl || '',
      definitions: parseDefinitions(entry.shortdef || []),
      fullData: entry // Store full data for reference
    };

  } catch (error) {
    console.error('Error looking up word:', error);
    throw error;
  }
}

/**
 * Get audio URL from Merriam-Webster
 * @param {string} audioCode - Audio file code from API
 * @returns {string|null} - Full audio URL or null
 */
function getAudioUrl(audioCode) {
  if (!audioCode) return null;

  // Determine subdirectory based on Merriam-Webster's naming convention
  let subdir;
  if (audioCode.startsWith('bix')) {
    subdir = 'bix';
  } else if (audioCode.startsWith('gg')) {
    subdir = 'gg';
  } else if (/^[0-9_]/.test(audioCode)) {
    subdir = 'number';
  } else {
    subdir = audioCode.charAt(0);
  }

  return `https://media.merriam-webster.com/audio/prons/en/us/mp3/${subdir}/${audioCode}.mp3`;
}

/**
 * Parse definitions from API response
 * @param {Array<string>} shortdef - Short definitions array
 * @returns {Array<string>} - Formatted definitions
 */
function parseDefinitions(shortdef) {
  return shortdef.slice(0, 3); // Limit to 3 definitions
}

/**
 * Save word lookup to history
 * @param {string} word - The word
 * @param {Object} data - Definition data
 */
async function saveToHistory(word, data) {
  const history = await browser.storage.local.get('searchHistory');
  const searchHistory = history.searchHistory || [];

  // Add new entry at the beginning
  searchHistory.unshift({
    word: word,
    timestamp: Date.now(),
    data: data
  });

  // Limit history to 100 entries
  const limitedHistory = searchHistory.slice(0, 100);

  await browser.storage.local.set({ searchHistory: limitedHistory });
}
