import React, { useState, useEffect } from 'react';
import { getKuCoinTrendingCoins } from '../utils/api';
import './KuCoinTrending.css';

const KuCoinTrending = () => {
  const [coins, setCoins] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const result = await getKuCoinTrendingCoins();
      setCoins(result);
      setLoading(false);
    };

    fetchData();
    // Refresh every 2 minutes (more frequent for trending)
    const interval = setInterval(fetchData, 2 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const formatPrice = (price) => {
    if (price >= 1000) return `$${price.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
    if (price >= 1) return `$${price.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
    if (price >= 0.01) return `$${price.toFixed(4)}`;
    return `$${price.toFixed(6)}`;
  };

  const formatVolume = (volume) => {
    if (volume >= 1e9) return `$${(volume / 1e9).toFixed(2)}B`;
    if (volume >= 1e6) return `$${(volume / 1e6).toFixed(2)}M`;
    if (volume >= 1e3) return `$${(volume / 1e3).toFixed(2)}K`;
    return `$${volume.toFixed(2)}`;
  };

  if (loading) {
    return (
      <div className="meter-card trending-card">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="meter-card trending-card">
      <div className="meter-header">
        <h2 className="meter-title">
          🔥 KuCoin Hot Picks
        </h2>
        <span className="update-badge">Live</span>
      </div>

      <div className="trending-content">
        <div className="trending-list">
          {coins.map((coin, index) => (
            <div key={coin.symbol} className="trending-item">
              <div className="coin-rank">#{index + 1}</div>

              <div className="coin-info">
                <div className="coin-symbol">{coin.symbol}</div>
                <div className="coin-price">{formatPrice(coin.price)}</div>
              </div>

              <div className="coin-stats">
                <div className="coin-change positive">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M6 2L10 8H2L6 2Z" fill="currentColor" />
                  </svg>
                  +{coin.change_24h.toFixed(2)}%
                </div>
                <div className="coin-volume">{formatVolume(coin.volume_24h)}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="trending-footer">
          <span className="footer-text">Top gainers on KuCoin • Updated every 2 min</span>
        </div>
      </div>
    </div>
  );
};

export default KuCoinTrending;
