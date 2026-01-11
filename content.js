// Speaks Mars - Content Script
// Detects text selection and handles Shift+P hotkey

let currentPopup = null;

// Listen for keyboard events
document.addEventListener('keydown', async (event) => {
    // Check for Shift+P
    if (event.shiftKey && event.key === 'P') {
        event.preventDefault();

        // Get selected text
        const selectedText = window.getSelection().toString().trim();

        if (!selectedText) {
            return;
        }

        // Check if it's a single word (no spaces)
        const words = selectedText.split(/\s+/);
        if (words.length !== 1) {
            showError('Please select a single word only.');
            return;
        }

        const word = words[0].toLowerCase();

        // Remove existing popup if any
        removePopup();

        // Show loading popup
        showLoadingPopup(word);

        // Look up the word
        try {
            const response = await browser.runtime.sendMessage({
                action: 'lookupWord',
                word: word
            });

            if (response.success) {
                // Save to history
                browser.runtime.sendMessage({
                    action: 'saveToHistory',
                    word: word,
                    data: response.data
                });

                // Show definition popup
                showDefinitionPopup(response.data);
            } else {
                showError(response.error || 'Failed to look up word.');
            }
        } catch (error) {
            console.error('Error:', error);
            showError('An error occurred while looking up the word.');
        }
    }
});

/**
 * Show loading popup
 */
function showLoadingPopup(word) {
    const selection = window.getSelection();
    if (!selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    const popup = createPopupElement();
    popup.innerHTML = `
    <div class="speaks-mars-loading">
      <div class="speaks-mars-spinner"></div>
      <p>Looking up "${word}"...</p>
    </div>
  `;

    positionPopup(popup, rect);
    document.body.appendChild(popup);
    currentPopup = popup;
}

/**
 * Show definition popup
 */
function showDefinitionPopup(data) {
    removePopup();

    const selection = window.getSelection();
    if (!selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    const popup = createPopupElement();

    // Build definitions HTML
    const definitionsHtml = data.definitions.map((def, index) =>
        `<li>${def}</li>`
    ).join('');

    popup.innerHTML = `
    <div class="speaks-mars-header">
      <div class="speaks-mars-word-info">
        <div class="speaks-mars-word-line">
          <h3 class="speaks-mars-word">${escapeHtml(data.word)}</h3>
          ${data.audioUrl ? `
            <button class="speaks-mars-speaker-btn" data-audio="${escapeHtml(data.audioUrl)}" aria-label="Play pronunciation" title="Play pronunciation">
              🔊
            </button>
          ` : ''}
        </div>
        ${data.phonetic ? `<span class="speaks-mars-phonetic">/${escapeHtml(data.phonetic)}/</span>` : ''}
        ${data.partOfSpeech ? `<span class="speaks-mars-pos">${escapeHtml(data.partOfSpeech)}</span>` : ''}
      </div>
      <button class="speaks-mars-close" aria-label="Close">&times;</button>
    </div>
    <div class="speaks-mars-content">
      <ol class="speaks-mars-definitions">
        ${definitionsHtml}
      </ol>
    </div>
  `;

    // Add event listeners
    const closeBtn = popup.querySelector('.speaks-mars-close');
    closeBtn.addEventListener('click', removePopup);

    const speakerBtn = popup.querySelector('.speaks-mars-speaker-btn');
    if (speakerBtn) {
        speakerBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            e.preventDefault(); // Prevent any default behavior

            const audioUrl = speakerBtn.getAttribute('data-audio');

            // Disable button during playback
            speakerBtn.disabled = true;

            try {
                await playAudio(audioUrl);
                // Visual feedback on success
                speakerBtn.style.transform = 'scale(1.2)';
                setTimeout(() => {
                    speakerBtn.style.transform = 'scale(1)';
                    speakerBtn.disabled = false;
                }, 200);
            } catch (error) {
                // Turn gray and show error on failure
                speakerBtn.textContent = '🔇';
                speakerBtn.style.opacity = '0.5';
                speakerBtn.title = 'Pronunciation not found';
                speakerBtn.disabled = true;
                console.error('Audio playback failed:', error);
            }
        });
    }

    positionPopup(popup, rect);
    document.body.appendChild(popup);
    currentPopup = popup;

    // Close popup when clicking outside
    setTimeout(() => {
        document.addEventListener('click', handleOutsideClick);
    }, 100);
}

/**
 * Show error message
 */
function showError(message) {
    removePopup();

    const selection = window.getSelection();
    if (!selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    const popup = createPopupElement();
    popup.innerHTML = `
    <div class="speaks-mars-error">
      <p>${escapeHtml(message)}</p>
      <button class="speaks-mars-close-btn">Close</button>
    </div>
  `;

    const closeBtn = popup.querySelector('.speaks-mars-close-btn');
    closeBtn.addEventListener('click', removePopup);

    positionPopup(popup, rect);
    document.body.appendChild(popup);
    currentPopup = popup;
}

/**
 * Create popup element
 */
function createPopupElement() {
    const popup = document.createElement('div');
    popup.className = 'speaks-mars-popup';
    popup.id = 'speaks-mars-popup';
    return popup;
}

/**
 * Position popup near selected text
 */
function positionPopup(popup, rect) {
    const scrollX = window.scrollX || window.pageXOffset;
    const scrollY = window.scrollY || window.pageYOffset;

    // Temporarily add to DOM to get dimensions
    popup.style.visibility = 'hidden';
    popup.style.position = 'absolute';
    document.body.appendChild(popup);

    const popupRect = popup.getBoundingClientRect();
    const popupWidth = popupRect.width;
    const popupHeight = popupRect.height;

    // Remove from DOM
    popup.remove();
    popup.style.visibility = 'visible';

    // Calculate initial position (below selection)
    let top = rect.bottom + scrollY + 10;
    let left = rect.left + scrollX;

    // Check if popup would overflow right edge
    if (left + popupWidth > window.innerWidth + scrollX) {
        left = window.innerWidth + scrollX - popupWidth - 10;
    }

    // Check if popup would overflow left edge
    if (left < scrollX) {
        left = scrollX + 10;
    }

    // Check if popup would overflow bottom edge
    if (top + popupHeight > window.innerHeight + scrollY) {
        // Position above selection instead
        top = rect.top + scrollY - popupHeight - 10;
    }

    // Check if popup would overflow top edge
    if (top < scrollY) {
        top = scrollY + 10;
    }

    popup.style.position = 'absolute';
    popup.style.top = `${top}px`;
    popup.style.left = `${left}px`;
    popup.style.zIndex = '2147483647';
}

/**
 * Remove current popup
 */
function removePopup() {
    if (currentPopup) {
        currentPopup.remove();
        currentPopup = null;
        document.removeEventListener('click', handleOutsideClick);
    }
}

/**
 * Handle clicks outside popup
 */
function handleOutsideClick(event) {
    if (currentPopup && !currentPopup.contains(event.target)) {
        removePopup();
    }
}

/**
 * Play audio pronunciation
 */
function playAudio(url) {
    return new Promise((resolve, reject) => {
        const audio = new Audio(url);

        audio.addEventListener('ended', () => resolve());
        audio.addEventListener('error', (e) => reject(new Error('Audio failed to load')));

        audio.play()
            .then(() => {
                // Audio started playing successfully
            })
            .catch(error => {
                console.error('Error playing audio:', error);
                reject(error);
            });
    });
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
