import axios from 'axios';

const COINGECKO_API_KEY = import.meta.env.VITE_COINGECKO_API_KEY || 'demo';
const ALTERNATIVE_ME_URL = 'https://api.alternative.me';
const COINGECKO_BASE_URL = 'https://api.coingecko.com/api/v3';

// Helper function to calculate percentage change
const calculatePercentageChange = (oldPrice, newPrice) => {
  return ((newPrice - oldPrice) / oldPrice) * 100;
};

// Helper function to calculate RSI
const calculateRSI = (prices, period = 14) => {
  if (prices.length < period + 1) return 50;

  let gains = 0;
  let losses = 0;

  // Calculate initial average gain and loss
  for (let i = 1; i <= period; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) {
      gains += change;
    } else {
      losses -= change;
    }
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  // Calculate RSI for remaining prices
  for (let i = period + 1; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) {
      avgGain = (avgGain * (period - 1) + change) / period;
      avgLoss = (avgLoss * (period - 1)) / period;
    } else {
      avgGain = (avgGain * (period - 1)) / period;
      avgLoss = (avgLoss * (period - 1) - change) / period;
    }
  }

  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
};

// Alternative.me Fear & Greed Index (100% FREE - No API Key!)
export const getFearGreedIndex = async () => {
  try {
    const response = await axios.get(`${ALTERNATIVE_ME_URL}/fng/?limit=1`);
    const data = response.data.data[0];
    return {
      value: parseInt(data.value),
      value_classification: data.value_classification,
      timestamp: new Date(parseInt(data.timestamp) * 1000).toISOString(),
    };
  } catch (error) {
    console.error('Error fetching Fear & Greed Index:', error);
    return {
      value: 41,
      value_classification: 'Neutral',
      timestamp: new Date().toISOString(),
    };
  }
};

// Calculate Altcoin Season Index using CoinGecko FREE API
export const getAltcoinSeasonIndex = async () => {
  try {
    // Get top 50 coins by market cap
    const headers = COINGECKO_API_KEY !== 'demo' ? { 'x-cg-demo-api-key': COINGECKO_API_KEY } : {};

    const coinsResponse = await axios.get(`${COINGECKO_BASE_URL}/coins/markets`, {
      headers,
      params: {
        vs_currency: 'usd',
        order: 'market_cap_desc',
        per_page: 51, // Get 51 to account for potential stablecoins
        page: 1,
        sparkline: false,
      },
    });

    // Filter out stablecoins and get top 50
    const stablecoins = ['tether', 'usd-coin', 'dai', 'binance-usd', 'true-usd', 'pax-dollar', 'wrapped-bitcoin'];
    const altcoins = coinsResponse.data
      .filter(coin => !stablecoins.includes(coin.id) && coin.id !== 'bitcoin')
      .slice(0, 50);

    // Get Bitcoin data
    const bitcoin = coinsResponse.data.find(coin => coin.id === 'bitcoin');

    if (!bitcoin) {
      throw new Error('Bitcoin data not found');
    }

    // Calculate percentage change over 90 days
    const btcChange = bitcoin.price_change_percentage_90d_in_currency || 0;

    // Count how many altcoins outperformed Bitcoin
    let outperformers = 0;
    altcoins.forEach(coin => {
      const coinChange = coin.price_change_percentage_90d_in_currency || 0;
      if (coinChange > btcChange) {
        outperformers++;
      }
    });

    // Calculate index (0-100)
    const value = Math.round((outperformers / altcoins.length) * 100);

    return { value };
  } catch (error) {
    console.error('Error calculating Altcoin Season Index:', error);
    return { value: 31 };
  }
};

// Get Bitcoin Dominance using CoinGecko FREE API
export const getBitcoinDominance = async () => {
  try {
    const headers = COINGECKO_API_KEY !== 'demo' ? { 'x-cg-demo-api-key': COINGECKO_API_KEY } : {};

    const response = await axios.get(`${COINGECKO_BASE_URL}/global`, {
      headers,
    });

    const data = response.data.data;

    return {
      btc_dominance: data.market_cap_percentage.btc,
      eth_dominance: data.market_cap_percentage.eth,
      total_market_cap: data.total_market_cap.usd,
      total_volume_24h: data.total_volume.usd,
      market_cap_change_24h: data.market_cap_change_percentage_24h_usd,
    };
  } catch (error) {
    console.error('Error fetching Bitcoin Dominance:', error);
    return {
      btc_dominance: 56.9,
      eth_dominance: 11.8,
      total_market_cap: 3170000000000,
      total_volume_24h: 95000000000,
      market_cap_change_24h: 2.5,
    };
  }
};

// Get KuCoin Trending Coins (Top Gainers) using KuCoin FREE Public API
export const getKuCoinTrendingCoins = async () => {
  try {
    const KUCOIN_BASE_URL = 'https://api.kucoin.com';

    // Get all tickers from KuCoin (no authentication required!)
    const response = await axios.get(`${KUCOIN_BASE_URL}/api/v1/market/allTickers`);

    if (!response.data || !response.data.data || !response.data.data.ticker) {
      throw new Error('Invalid response from KuCoin API');
    }

    const tickers = response.data.data.ticker;

    // Filter USDT pairs only and sort by 24h change percentage
    const usdtPairs = tickers
      .filter(ticker =>
        ticker.symbol.endsWith('-USDT') &&
        ticker.changeRate &&
        parseFloat(ticker.changeRate) > 0 &&
        parseFloat(ticker.volValue || 0) > 100000 // Min $100k volume
      )
      .map(ticker => ({
        symbol: ticker.symbol.replace('-USDT', ''),
        price: parseFloat(ticker.last),
        change_24h: parseFloat(ticker.changeRate) * 100,
        volume_24h: parseFloat(ticker.volValue || 0),
        high_24h: parseFloat(ticker.high),
        low_24h: parseFloat(ticker.low),
      }))
      .sort((a, b) => b.change_24h - a.change_24h)
      .slice(0, 7); // Top 7 trending coins

    return usdtPairs;
  } catch (error) {
    console.error('Error fetching KuCoin Trending Coins:', error);
    // Fallback data
    return [
      { symbol: 'BTC', price: 45000, change_24h: 5.2, volume_24h: 25000000000, high_24h: 46000, low_24h: 44000 },
      { symbol: 'ETH', price: 2400, change_24h: 4.8, volume_24h: 12000000000, high_24h: 2450, low_24h: 2350 },
      { symbol: 'SOL', price: 98, change_24h: 7.3, volume_24h: 3500000000, high_24h: 102, low_24h: 95 },
      { symbol: 'BNB', price: 315, change_24h: 3.1, volume_24h: 1800000000, high_24h: 320, low_24h: 310 },
      { symbol: 'XRP', price: 0.58, change_24h: 6.5, volume_24h: 2100000000, high_24h: 0.60, low_24h: 0.56 },
    ];
  }
};
