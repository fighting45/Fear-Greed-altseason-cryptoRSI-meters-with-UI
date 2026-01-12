import axios from 'axios';

const CMC_API_KEY = import.meta.env.VITE_CMC_API_KEY;
const CMC_BASE_URL = 'https://pro-api.coinmarketcap.com';
const COINGLASS_BASE_URL = 'https://open-api-v4.coinglass.com';

// CoinMarketCap Fear & Greed Index
export const getFearGreedIndex = async () => {
  try {
    // Since CMC API requires authentication, we'll use a proxy approach
    // or alternative free source
    const response = await axios.get(`${CMC_BASE_URL}/v3/fear-and-greed/historical`, {
      headers: {
        'X-CMC_PRO_API_KEY': CMC_API_KEY,
      },
      params: {
        limit: 1,
      },
    });
    return response.data.data[0];
  } catch (error) {
    console.error('Error fetching Fear & Greed Index:', error);
    // Fallback to mock data for demo purposes
    return {
      value: 41,
      value_classification: 'Neutral',
      timestamp: new Date().toISOString(),
    };
  }
};

// CoinGlass Altcoin Season Index
export const getAltcoinSeasonIndex = async () => {
  try {
    const response = await axios.get(`${COINGLASS_BASE_URL}/api/index/altcoin-season`);
    return response.data.data;
  } catch (error) {
    console.error('Error fetching Altcoin Season Index:', error);
    // Fallback to mock data
    return {
      value: 31,
    };
  }
};

// Calculate Average Crypto RSI from top coins
export const getAverageCryptoRSI = async () => {
  try {
    // Using CoinGlass RSI data or calculating from market data
    // For demo, we'll use mock data
    // In production, you would fetch real RSI data from TAAPI.IO or similar service
    const response = await axios.get(`${COINGLASS_BASE_URL}/api/index/rsi-average`);
    return response.data.data;
  } catch (error) {
    console.error('Error fetching Average Crypto RSI:', error);
    // Fallback to mock data
    return {
      value: 50.16,
      status: 'Neutral',
    };
  }
};
