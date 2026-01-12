# API Reference Guide

This document provides detailed information about the APIs used for each meter.

## 1. Fear & Greed Index

### CoinMarketCap API

**Endpoint**: `GET https://pro-api.coinmarketcap.com/v3/fear-and-greed/historical`

**Authentication**: API Key in header `X-CMC_PRO_API_KEY`

**Request Parameters**:
- `limit` (optional): Number of records to return (default: 50)
- `start` (optional): Starting point of data retrieval

**Response Example**:
```json
{
  "data": [
    {
      "value": 41,
      "value_classification": "Neutral",
      "timestamp": "2026-01-12T00:00:00.000Z",
      "time_until_update": "2026-01-13T00:00:00.000Z"
    }
  ]
}
```

**How it works**:
The index analyzes 5 factors:
1. Price momentum of top 10 crypto coins (excluding stablecoins)
2. Volatility using Volmex Implied Volatility Indices
3. Derivatives market data via put-call ratio
4. Social trends
5. Market composition

**Scale**:
- 0-25: Extreme Fear
- 26-45: Fear
- 46-55: Neutral
- 56-75: Greed
- 76-100: Extreme Greed

**Rate Limits**:
- Basic Plan: 10,000 calls/month, 30 calls/minute

**Get API Key**: https://coinmarketcap.com/api/

---

## 2. Altcoin Season Index

### CoinGlass API

**Endpoint**: `GET https://open-api-v4.coinglass.com/api/index/altcoin-season`

**Authentication**: None required (public endpoint)

**Response Example**:
```json
{
  "code": "0",
  "msg": "success",
  "data": {
    "value": 31,
    "timestamp": 1705056000
  }
}
```

**How it works**:
- Compares performance of top 50 coins vs Bitcoin over 90 days
- If 75% of top 50 coins outperform BTC = Altcoin Season
- Excludes stablecoins (USDT, DAI, etc.) and asset-backed tokens (WBTC, stETH)

**Scale**:
- 0-25: Bitcoin Season
- 26-75: Mixed/Transitioning
- 76-100: Altcoin Season

**Update Frequency**: 5 minutes

**Documentation**: https://docs.coinglass.com/reference/altcoin-season-index

### Alternative: CoinMarketCap

**Endpoint**: `GET https://pro-api.coinmarketcap.com/v1/global-metrics/quotes/latest`

Can be used to calculate altcoin season manually using market metrics.

---

## 3. Average Crypto RSI

### Option 1: TAAPI.IO (Recommended for Production)

**Endpoint**: `GET https://api.taapi.io/rsi`

**Authentication**: API Key in query parameter `secret`

**Request Parameters**:
- `secret`: Your API key
- `exchange`: Exchange name (e.g., "binance")
- `symbol`: Trading pair (e.g., "BTC/USDT")
- `interval`: Timeframe (1m, 5m, 15m, 30m, 1h, 2h, 4h, 12h, 1d, 1w)

**Response Example**:
```json
{
  "value": 50.16
}
```

**Supported Intervals**: 1m, 5m, 15m, 30m, 1h, 2h, 4h, 12h, 1d, 1w

**Get API Key**: https://taapi.io/

### Option 2: CoinGlass RSI Heatmap

**Endpoint**: `GET https://open-api-v4.coinglass.com/api/index/rsi-heatmap`

**Authentication**: None required

**Note**: Returns RSI for multiple coins, you'll need to calculate average

### Option 3: Polygon.io

**Endpoint**: `GET https://api.polygon.io/v1/indicators/rsi/{cryptoSymbol}`

**Authentication**: API Key in query parameter `apiKey`

**Get API Key**: https://polygon.io/

### Option 4: Calculate Manually via CoinMarketCap

Fetch price data and calculate RSI using the formula:
```
RSI = 100 - (100 / (1 + RS))
where RS = Average Gain / Average Loss over 14 periods
```

---

## Implementation Tips

### Handling API Errors

Always implement fallback data:
```javascript
try {
  const response = await axios.get(API_ENDPOINT);
  return response.data;
} catch (error) {
  console.error('API Error:', error);
  // Return mock data or cached data
  return fallbackData;
}
```

### Rate Limiting

Implement caching to avoid hitting rate limits:
```javascript
// Cache data for 5 minutes
const CACHE_DURATION = 5 * 60 * 1000;
let cache = { data: null, timestamp: 0 };

if (Date.now() - cache.timestamp < CACHE_DURATION) {
  return cache.data;
}
```

### CORS Issues

If you encounter CORS errors, consider:
1. Using a backend proxy
2. Implementing serverless functions (Vercel, Netlify)
3. Using official API SDKs

### Production Considerations

1. **Security**: Never expose API keys in frontend code
2. **Backend Proxy**: Create API routes in your backend to proxy requests
3. **Caching**: Implement server-side caching to reduce API calls
4. **Error Handling**: Show user-friendly error messages
5. **Loading States**: Always show loading indicators during data fetching
6. **Refresh Strategy**: Balance between fresh data and API rate limits

---

## Cost Comparison

| API Provider | Free Tier | Paid Plans | Best For |
|-------------|-----------|------------|----------|
| CoinMarketCap | 10k calls/month | From $29/mo | Fear & Greed Index |
| CoinGlass | Public endpoints free | Enterprise available | Altcoin Season, RSI |
| TAAPI.IO | 30 req/day | From $9/mo | Technical indicators |
| Polygon.io | 5 calls/min | From $29/mo | Professional trading |

---

## Update Frequencies

- **Fear & Greed Index**: Updated daily by CoinMarketCap
- **Altcoin Season**: Updated every 5 minutes
- **RSI**: Real-time (depends on exchange data feed)

---

## Additional Resources

- [CoinMarketCap API Docs](https://coinmarketcap.com/api/documentation/v1/)
- [CoinGlass API Docs](https://docs.coinglass.com/)
- [TAAPI.IO Docs](https://taapi.io/documentation/)
- [Polygon.io Docs](https://polygon.io/docs/crypto)
- [RSI Explanation](https://www.investopedia.com/terms/r/rsi.asp)
- [Fear & Greed Index Explanation](https://coinmarketcap.com/academy/article/what-is-the-crypto-fear-and-greed-index)
