# Crypto Exchange Home Page

A React-based home page for a crypto exchange featuring three interactive market meters:
1. CMC Crypto Fear and Greed Index
2. Altcoin Season Meter
3. Average Crypto RSI

## Features

- **Fear & Greed Index**: Circular gauge showing market sentiment (0-100)
- **Altcoin Season**: Horizontal slider showing Bitcoin vs Altcoin dominance
- **Bitcoin Dominance**: Pie chart showing BTC, ETH, and Altcoin market share with global market stats
- **KuCoin Hot Picks**: Live trending coins with top gainers from KuCoin exchange
- Real-time data updates (2-5 minutes depending on metric)
- Responsive design for mobile and desktop
- Beautiful dark theme with smooth animations
- 100% FREE APIs - No payment required!

## Setup Instructions

### Quick Start (Works Immediately - No API Key Needed!)

```bash
# 1. Install dependencies
npm install

# 2. Run development server
npm run dev
```

The app will be available at http://localhost:3000

**That's it!** The app works out of the box using 100% FREE APIs.

### Optional: Add CoinGecko API Key for Better Reliability

While the app works without any API keys, adding a free CoinGecko key improves reliability:

```bash
# 1. Copy the example environment file
cp .env.example .env

# 2. Get free CoinGecko API key (no credit card required)
# Visit: https://www.coingecko.com/en/api

# 3. Add your key to .env
VITE_COINGECKO_API_KEY=your_key_here
```

### Build for Production

```bash
npm run build
```

The production build will be in the `dist` folder.

## API Sources (100% FREE!)

### Fear & Greed Index
- **API**: Alternative.me (FREE, no API key required!)
- **Endpoint**: `GET https://api.alternative.me/fng/?limit=1`
- **Documentation**: https://alternative.me/crypto/api/
- **Update Frequency**: Daily
- **Cost**: FREE ✅

### Altcoin Season Index
- **API**: Calculated using CoinGecko FREE API
- **Method**: Compare top 50 coins vs Bitcoin over 90 days
- **Documentation**: https://docs.coingecko.com/
- **Update Frequency**: Real-time (cached for 5 min)
- **Cost**: FREE ✅

### Bitcoin Dominance
- **API**: CoinGecko Global Data (FREE)
- **Endpoint**: `GET https://api.coingecko.com/api/v3/global`
- **Documentation**: https://docs.coingecko.com/
- **Update Frequency**: Real-time (cached for 5 min)
- **Cost**: FREE ✅

### KuCoin Trending Coins
- **API**: KuCoin Public API (FREE, no authentication!)
- **Endpoint**: `GET https://api.kucoin.com/api/v1/market/allTickers`
- **Documentation**: https://docs.kucoin.com/
- **Update Frequency**: Real-time (cached for 2 min)
- **Cost**: FREE ✅

**See [FREE_APIS_GUIDE.md](FREE_APIS_GUIDE.md) for detailed information about all APIs used.**

## Project Structure

```
Home_Page/
├── src/
│   ├── components/
│   │   ├── FearGreedIndex.jsx      # Fear & Greed circular gauge
│   │   ├── FearGreedIndex.css
│   │   ├── AltcoinSeasonMeter.jsx  # Altcoin season slider
│   │   ├── AltcoinSeasonMeter.css
│   │   ├── BitcoinDominance.jsx    # Bitcoin dominance pie chart
│   │   ├── BitcoinDominance.css
│   │   ├── KuCoinTrending.jsx      # KuCoin trending coins list
│   │   └── KuCoinTrending.css
│   ├── utils/
│   │   └── api.js                   # API integration functions
│   ├── App.jsx                      # Main app component
│   ├── App.css
│   ├── main.jsx                     # Entry point
│   └── index.css                    # Global styles
├── index.html
├── vite.config.js
├── package.json
├── README.md
├── FREE_APIS_GUIDE.md
└── QUICK_START.md
```

## Customization

### Changing Update Frequency

Edit the interval in each component (default is 5 minutes):

```javascript
const interval = setInterval(fetchData, 5 * 60 * 1000); // Change 5 to desired minutes
```

### Styling

Each component has its own CSS file for easy customization:
- `FearGreedIndex.css` - Fear & Greed gauge styles
- `AltcoinSeasonMeter.css` - Altcoin season slider styles
- `BitcoinDominance.css` - Bitcoin dominance pie chart styles
- `KuCoinTrending.css` - KuCoin trending list styles
- `App.css` - Overall layout and container styles

### Using Different Rate Limit Settings

If you're hitting CoinGecko rate limits, adjust these values in `src/utils/api.js`:

```javascript
// Reduce number of coins for RSI calculation (line 141)
for (const coin of coinsResponse.data.slice(0, 3)) { // Changed from 5 to 3

// Increase delay between requests (line 157)
await new Promise(resolve => setTimeout(resolve, 500)); // Changed from 200ms to 500ms

// Increase cache time in components (in each component file)
const interval = setInterval(fetchData, 10 * 60 * 1000); // Changed from 5 to 10 minutes
```

## Integration Notes

This project is designed as a standalone home page that can be integrated into your main crypto exchange application. To integrate:

1. Copy the `src/components` folder to your main project
2. Import and use the components in your existing pages
3. Update the API utility to match your backend architecture
4. Adjust styles to match your design system

## Technologies Used

- React 18
- Vite
- Axios for API requests
- SVG for graphics
- CSS3 for animations

## License

MIT
