# Free APIs Used - Complete Guide

This project uses **100% FREE APIs** with no payment required!

## Summary of Free APIs

| Meter | API Provider | Cost | API Key Required |
|-------|-------------|------|------------------|
| Fear & Greed Index | Alternative.me | FREE | No ❌ |
| Altcoin Season | CoinGecko (calculated) | FREE | Optional (works with demo) |
| Bitcoin Dominance | CoinGecko (global data) | FREE | Optional (works with demo) |
| KuCoin Trending | KuCoin Public API | FREE | No ❌ |

---

## 1. Fear & Greed Index - Alternative.me

**Status**: ✅ 100% FREE - No API Key Needed!

### API Details
- **Endpoint**: `https://api.alternative.me/fng/?limit=1`
- **Authentication**: None required
- **Rate Limits**: Very generous (thousands of requests/day)
- **Update Frequency**: Daily
- **Data Format**: JSON or CSV

### Example Response
```json
{
  "name": "Fear and Greed Index",
  "data": [
    {
      "value": "41",
      "value_classification": "Neutral",
      "timestamp": "1705056000",
      "time_until_update": "1705142400"
    }
  ]
}
```

### Usage Terms
- Free for commercial and non-commercial use
- Must provide attribution when displaying the data
- No registration required

### Documentation
- Website: https://alternative.me/crypto/fear-and-greed-index/
- API Docs: https://alternative.me/crypto/api/

---

## 2. Altcoin Season Index - Calculated via CoinGecko

**Status**: ✅ 100% FREE - Optional API Key

### How It Works
We calculate the index manually using CoinGecko's free API:
1. Fetch top 50 coins by market cap (excluding stablecoins)
2. Compare each coin's 90-day performance vs Bitcoin
3. Count how many outperformed Bitcoin
4. Calculate index: (outperformers / 50) × 100

### CoinGecko API Details
- **Endpoint**: `https://api.coingecko.com/api/v3/coins/markets`
- **Authentication**: Optional (works in demo mode without key)
- **Free Plan**: 30 calls/minute
- **Cost**: FREE (Demo plan, no credit card required)

### Get Free API Key (Optional)
1. Visit: https://www.coingecko.com/en/api
2. Click "Get Your Free API Key"
3. No credit card required for demo plan
4. 30 calls/minute is enough for this app

### Parameters Used
```javascript
{
  vs_currency: 'usd',
  order: 'market_cap_desc',
  per_page: 51,
  page: 1,
  sparkline: false
}
```

### Formula
```
If 75% of top 50 altcoins outperform Bitcoin over 90 days = Altcoin Season
If less than 25% outperform = Bitcoin Season
Scale: 0-100
```

---

## 3. Bitcoin Dominance - CoinGecko Global Data

**Status**: ✅ 100% FREE - Optional API Key

### How It Works
Direct API call to CoinGecko's global endpoint:
1. Fetch global cryptocurrency market data
2. Extract BTC, ETH, and Altcoin market cap percentages
3. Get total market cap and 24h volume

### CoinGecko Endpoint Used
**Endpoint**: `/global`
**URL**: `https://api.coingecko.com/api/v3/global`

### Data Returned
```javascript
{
  btc_dominance: 56.9,        // Bitcoin market share %
  eth_dominance: 11.8,        // Ethereum market share %
  total_market_cap: 3.17T,    // Total crypto market cap
  total_volume_24h: 95B,      // 24h trading volume
  market_cap_change_24h: 2.5  // 24h market cap change %
}
```

### Interpretation
- **BTC Dominance > 60%**: Bitcoin is leading the market
- **BTC Dominance < 40%**: Altcoins are gaining strength
- Rising dominance often indicates capital flowing to BTC

---

## 4. KuCoin Trending Coins - KuCoin Public API

**Status**: ✅ 100% FREE - No API Key Required!

### How It Works
1. Fetch all trading pairs from KuCoin
2. Filter USDT pairs with volume > $100k
3. Sort by 24h change percentage
4. Return top 7 gainers

### KuCoin API Details
- **Endpoint**: `https://api.kucoin.com/api/v1/market/allTickers`
- **Authentication**: None required (public endpoint!)
- **Rate Limit**: 1800 calls/minute
- **Update Frequency**: Every 2 seconds on KuCoin side

### Data Returned
```javascript
[
  {
    symbol: 'BTC',
    price: 45000,
    change_24h: 5.2,      // Percentage gain
    volume_24h: 25B,      // Trading volume
    high_24h: 46000,      // 24h high
    low_24h: 44000        // 24h low
  },
  // ... top 7 gainers
]
```

### Why KuCoin?
- Completely free, no authentication
- Real-time data from a major exchange
- High rate limits (1800 calls/min)
- Reliable and fast API

---

## Setup Instructions

### Option 1: No API Key (Works Immediately)
```bash
npm install
npm run dev
```

That's it! The app will work using:
- Alternative.me (no key needed)
- CoinGecko demo mode (no key needed)

### Option 2: With CoinGecko API Key (Recommended)
Using an API key gives you:
- Higher rate limits (30 calls/min vs rate-limited demo)
- Better reliability
- Still 100% FREE

**Steps:**
1. Visit https://www.coingecko.com/en/api
2. Click "Get Your Free API Key"
3. Sign up (no credit card required)
4. Copy your API key
5. Create `.env` file:
```bash
cp .env.example .env
```
6. Add your key to `.env`:
```
VITE_COINGECKO_API_KEY=your_key_here
```

---

## Rate Limits & Best Practices

### Alternative.me
- **Limit**: Not publicly specified (very generous)
- **Caching**: Data updates daily, cache for 24 hours
- **Best Practice**: Fetch once per day

### CoinGecko Free Plan
- **Limit**: 30 calls/minute
- **Monthly**: 10,000 calls/month
- **Best Practice**:
  - Cache results for 5-10 minutes
  - Use delays between requests (200ms)
  - Limit to top 5 coins for RSI calculation

### Our Implementation
```javascript
// Auto-refresh every 5 minutes (in each component)
const interval = setInterval(fetchData, 5 * 60 * 1000);

// Built-in delays for RSI calculation
await new Promise(resolve => setTimeout(resolve, 200));
```

---

## Troubleshooting

### CORS Errors
If you get CORS errors in development:

**Solution 1**: The APIs we use support CORS, but if issues arise:
```javascript
// In vite.config.js, add proxy:
export default defineConfig({
  server: {
    proxy: {
      '/api/coingecko': {
        target: 'https://api.coingecko.com/api/v3',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/coingecko/, ''),
      },
    },
  },
});
```

**Solution 2**: Use a CORS proxy for development only:
```javascript
const PROXY = 'https://api.allorigins.win/raw?url=';
```

### Rate Limit Exceeded
If you hit rate limits:
1. Increase cache duration (5 min → 10 min)
2. Reduce number of coins for RSI (5 → 3)
3. Add delays between requests (200ms → 500ms)

### API Down
All functions have fallback mock data:
```javascript
catch (error) {
  return {
    value: 50,
    status: 'Neutral',
  };
}
```

---

## Cost Comparison

| Provider | Our Choice | Alternative | Monthly Cost |
|----------|-----------|-------------|--------------|
| Fear & Greed | Alternative.me (FREE) | CoinMarketCap | $0 vs $29 |
| Altcoin Season | CoinGecko calc (FREE) | CoinGlass API | $0 vs $50+ |
| Bitcoin Dominance | CoinGecko (FREE) | CryptoCompare | $0 vs $40 |
| Trending Coins | KuCoin API (FREE) | CoinGecko Paid | $0 vs $129 |
| **TOTAL** | **$0** | - | **$248+/month** |

---

## Alternative Free Options

### For Fear & Greed:
1. **Alternative.me** ✅ (Current choice)
2. CoinMarketCap (requires paid API)

### For Altcoin Season:
1. **CoinGecko calculation** ✅ (Current choice)
2. BlockchainCenter.net (no public API)
3. CoinGlass (requires paid API)

### For Bitcoin Dominance:
1. **CoinGecko /global** ✅ (Current choice)
2. CoinLore global stats (free, no key)
3. CryptoCompare (limited free tier)

### For Trending Coins:
1. **KuCoin Public API** ✅ (Current choice)
2. CoinGecko trending (free, 30/min limit)
3. Calculate from CoinMarketCap gainers (complex)

---

## Production Considerations

### For High-Traffic Production Use:
1. **Add server-side caching** (Redis recommended)
2. **Use a backend proxy** to hide API calls
3. **Consider upgrading CoinGecko** if you need:
   - More than 10k calls/month
   - Sub-minute updates
   - Commercial SLA

### Current Setup is Perfect For:
- Personal projects ✅
- Prototypes ✅
- Low-to-medium traffic sites ✅
- Educational purposes ✅
- Portfolio projects ✅

---

## Attribution Requirements

### Alternative.me
When displaying the Fear & Greed Index, include:
```html
Data provided by <a href="https://alternative.me">Alternative.me</a>
```

### CoinGecko
When displaying data, include:
```html
Data provided by <a href="https://www.coingecko.com">CoinGecko</a>
```

---

## Additional Resources

- [Alternative.me API Docs](https://alternative.me/crypto/api/)
- [CoinGecko API Docs](https://docs.coingecko.com/)
- [CoinGecko Free Plan](https://www.coingecko.com/en/api/pricing)
- [RSI Explained](https://www.investopedia.com/terms/r/rsi.asp)
- [Altcoin Season Methodology](https://www.blockchaincenter.net/en/altcoin-season-index/)

---

## Summary

✅ **All APIs are 100% FREE**
✅ **No credit card required**
✅ **No paid subscriptions needed**
✅ **Works immediately with `npm run dev`**
✅ **Optional API key for better reliability**

Enjoy your free crypto market dashboard! 🚀
