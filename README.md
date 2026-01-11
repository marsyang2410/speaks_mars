# 🎯 Speaks Mars

A browser extension for language learners that provides instant word definitions and pronunciations using the Merriam-Webster Dictionary API.

![Speaks Mars Icon](icons/icon-128.png)

## ✨ Features

- 🔍 **Instant Lookup**: Select any word and press `Shift+P` to get definitions
- 🔊 **Smart Pronunciation**: Speaker icon next to word - plays audio or shows error if unavailable
- 📚 **Search History**: Automatically saves your lookups for review
- 🎯 **Smart Positioning**: Popup adapts to screen edges for optimal visibility
- 🎨 **Beautiful UI**: Modern, gradient-based design with smooth animations
- 📖 **English Definitions**: Powered by Merriam-Webster Dictionary API

## 🚀 Installation

### Firefox

1. **Get a Merriam-Webster API Key**
   - Visit [Merriam-Webster Developer Center](https://dictionaryapi.com/)
   - Register for a free account
   - Get your API key for the "Collegiate Dictionary"

2. **Install the Extension**
   - Download or clone this repository
   - Open Firefox and navigate to `about:debugging`
   - Click "This Firefox" in the sidebar
   - Click "Load Temporary Add-on"
   - Navigate to the extension folder and select `manifest.json`

3. **Configure the Extension**
   - The settings page will open automatically on first install
   - Enter your Merriam-Webster API key
   - Select your primary language
   - Click "Save"

### Chrome/Chromium (Coming Soon)

Support for Chrome, Edge, and other Chromium-based browsers is planned for future releases.

## 📖 How to Use

1. **Select a Word**: Highlight any single word on any webpage
2. **Press Hotkey**: Press `Shift + P` on your keyboard
3. **View Definition**: A popup will appear with:
   - Word and phonetic spelling
   - Part of speech
   - Multiple definitions
   - Pronunciation button
4. **Listen**: Click the pronunciation button to hear the word

## 🛠️ Development

### Project Structure

```
speaks_mars/
├── manifest.json          # Extension manifest
├── background.js          # Background service worker
├── content.js            # Content script for text selection
├── content.css           # Popup styling
├── settings.html         # Settings page
├── settings.js           # Settings page logic
├── settings.css          # Settings page styling
├── icons/                # Extension icons
│   ├── icon-48.png
│   ├── icon-96.png
│   └── icon-128.png
└── README.md
```

### Technologies Used

- **WebExtensions API**: Cross-browser extension framework
- **Merriam-Webster API**: Dictionary and pronunciation data
- **Vanilla JavaScript**: No dependencies for maximum performance
- **Modern CSS**: Gradients, animations, and glassmorphism effects

### API Integration

The extension uses the Merriam-Webster Collegiate Dictionary API:
- **Endpoint**: `https://www.dictionaryapi.com/api/v3/references/collegiate/json/`
- **Audio**: Pronunciation files from Merriam-Webster's media server
- **Rate Limits**: Free tier allows 1000 requests per day

## 🎨 Design Philosophy

Speaks Mars follows modern web design principles:
- **Vibrant Colors**: Purple-blue gradient (#667eea to #764ba2)
- **Smooth Animations**: Slide-in effects and hover states
- **Glassmorphism**: Backdrop blur for a premium feel
- **Accessibility**: High contrast and keyboard navigation

## 🔒 Privacy

- All data is stored locally in your browser
- No data is sent to external servers except Merriam-Webster API
- Search history stays on your device
- API key is stored securely in browser storage

## 🐛 Troubleshooting

**Popup doesn't appear**
- Make sure you've entered a valid API key in settings
- Check that you're selecting only a single word
- Verify the extension is enabled in `about:debugging`

**No pronunciation audio**
- Some words may not have audio available
- Check your internet connection
- Verify browser audio permissions

**API errors**
- Confirm your API key is correct
- Check you haven't exceeded the daily rate limit (1000 requests)
- Ensure the word is in the Merriam-Webster dictionary

## 🗺️ Roadmap

- [ ] Chrome/Edge support (Manifest V3)
- [ ] Offline mode with cached definitions
- [ ] Custom hotkey configuration
- [ ] Export search history
- [ ] Dark mode toggle
- [ ] Multiple dictionary sources
- [ ] Flashcard generation from history

## 📄 License

MIT License - feel free to use and modify for your own projects!

## 🙏 Acknowledgments

- Dictionary data provided by [Merriam-Webster](https://www.merriam-webster.com/)
- Icon design inspired by language learning and space exploration themes

## 👨‍💻 Author

**Mars Yang**

Made with ❤️ for language learners worldwide

---

**Version**: 1.0.0  
**Last Updated**: January 2026
