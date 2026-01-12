# Crypto Exchange Home Page

A React-based home page for a crypto exchange featuring three interactive market meters:
1. CMC Crypto Fear and Greed Index
2. Altcoin Season Meter
3. Average Crypto RSI

## Features

- **Fear & Greed Index**: Circular gauge showing market sentiment (0-100)
- **Altcoin Season**: Horizontal slider showing Bitcoin vs Altcoin dominance
- **Crypto RSI**: Average RSI indicator showing oversold/overbought conditions
- Real-time data updates every 5 minutes
- Responsive design for mobile and desktop
- Beautiful dark theme with smooth animations

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure API Keys

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and add your CoinMarketCap API key:

```
VITE_CMC_API_KEY=your_coinmarketcap_api_key_here
```

To get a free CoinMarketCap API key:
1. Visit https://coinmarketcap.com/api/
2. Sign up for a free Basic plan
3. Copy your API key to the `.env` file

### 3. Run Development Server

```bash
npm run dev
```

The app will be available at http://localhost:3000

### 4. Build for Production

```bash
npm run build
```

The production build will be in the `dist` folder.

## API Sources

### Fear & Greed Index
- **API**: CoinMarketCap API
- **Endpoint**: `GET https://pro-api.coinmarketcap.com/v3/fear-and-greed/historical`
- **Documentation**: https://coinmarketcap.com/api/documentation/v1/
- **Update Frequency**: Real-time

### Altcoin Season Index
- **API**: CoinGlass API
- **Endpoint**: `GET https://open-api-v4.coinglass.com/api/index/altcoin-season`
- **Documentation**: https://docs.coinglass.com/
- **Update Frequency**: 5 minutes

### Average Crypto RSI
- **API**: Multiple options (TAAPI.IO, CoinGlass, Polygon.io)
- **Current**: Using mock data (can be replaced with real API)
- **Recommended**: TAAPI.IO (https://taapi.io/) for production use

## Project Structure

```
Home_Page/
├── src/
│   ├── components/
│   │   ├── FearGreedIndex.jsx      # Fear & Greed circular gauge
│   │   ├── FearGreedIndex.css
│   │   ├── AltcoinSeasonMeter.jsx  # Altcoin season slider
│   │   ├── AltcoinSeasonMeter.css
│   │   ├── CryptoRSIMeter.jsx      # RSI meter
│   │   └── CryptoRSIMeter.css
│   ├── utils/
│   │   └── api.js                   # API integration functions
│   ├── App.jsx                      # Main app component
│   ├── App.css
│   ├── main.jsx                     # Entry point
│   └── index.css                    # Global styles
├── index.html
├── vite.config.js
├── package.json
└── README.md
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
- `CryptoRSIMeter.css` - RSI meter styles
- `App.css` - Overall layout and container styles

### Adding Real RSI Data

To use real RSI data instead of mock data, sign up for TAAPI.IO and update `src/utils/api.js`:

```javascript
export const getAverageCryptoRSI = async () => {
  const response = await axios.get('https://api.taapi.io/rsi', {
    params: {
      secret: YOUR_TAAPI_API_KEY,
      exchange: 'binance',
      symbol: 'BTC/USDT',
      interval: '1d'
    }
  });
  return response.data;
};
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
