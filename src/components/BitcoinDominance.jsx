import React, { useState, useEffect } from 'react';
import { getBitcoinDominance } from '../utils/api';
import './BitcoinDominance.css';

const BitcoinDominance = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const result = await getBitcoinDominance();
      setData(result);
      setLoading(false);
    };

    fetchData();
    // Refresh every 5 minutes
    const interval = setInterval(fetchData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const formatMarketCap = (value) => {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    return `$${value.toFixed(2)}`;
  };

  if (loading) {
    return (
      <div className="meter-card">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  const btcDominance = data?.btc_dominance || 0;
  const ethDominance = data?.eth_dominance || 0;
  const altsDominance = 100 - btcDominance - ethDominance;

  return (
    <div className="meter-card">
      <div className="meter-header">
        <h2 className="meter-title">Bitcoin Dominance</h2>
        <span className="chevron">›</span>
      </div>

      <div className="dominance-content">
        {/* Pie Chart */}
        <div className="dominance-chart">
          <svg viewBox="0 0 200 200" className="pie-chart">
            <circle
              cx="100"
              cy="100"
              r="80"
              fill="none"
              stroke="#f7931a"
              strokeWidth="40"
              strokeDasharray={`${btcDominance * 5.026} 502.6`}
              transform="rotate(-90 100 100)"
            />
            <circle
              cx="100"
              cy="100"
              r="80"
              fill="none"
              stroke="#627eea"
              strokeWidth="40"
              strokeDasharray={`${ethDominance * 5.026} 502.6`}
              strokeDashoffset={`-${btcDominance * 5.026}`}
              transform="rotate(-90 100 100)"
            />
            <circle
              cx="100"
              cy="100"
              r="80"
              fill="none"
              stroke="#8b5cf6"
              strokeWidth="40"
              strokeDasharray={`${altsDominance * 5.026} 502.6`}
              strokeDashoffset={`-${(btcDominance + ethDominance) * 5.026}`}
              transform="rotate(-90 100 100)"
            />
            <text
              x="100"
              y="95"
              textAnchor="middle"
              className="pie-chart-value"
            >
              {btcDominance.toFixed(1)}%
            </text>
            <text
              x="100"
              y="115"
              textAnchor="middle"
              className="pie-chart-label"
            >
              BTC
            </text>
          </svg>
        </div>

        {/* Legend */}
        <div className="dominance-legend">
          <div className="legend-item">
            <div className="legend-color btc"></div>
            <div className="legend-info">
              <span className="legend-label">Bitcoin</span>
              <span className="legend-value">{btcDominance.toFixed(1)}%</span>
            </div>
          </div>
          <div className="legend-item">
            <div className="legend-color eth"></div>
            <div className="legend-info">
              <span className="legend-label">Ethereum</span>
              <span className="legend-value">{ethDominance.toFixed(1)}%</span>
            </div>
          </div>
          <div className="legend-item">
            <div className="legend-color alts"></div>
            <div className="legend-info">
              <span className="legend-label">Altcoins</span>
              <span className="legend-value">{altsDominance.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        {/* Market Stats */}
        <div className="market-stats">
          <div className="stat-item">
            <span className="stat-label">Total Market Cap</span>
            <span className="stat-value">{formatMarketCap(data?.total_market_cap)}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">24h Change</span>
            <span className={`stat-value ${data?.market_cap_change_24h >= 0 ? 'positive' : 'negative'}`}>
              {data?.market_cap_change_24h >= 0 ? '+' : ''}
              {data?.market_cap_change_24h?.toFixed(2)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BitcoinDominance;
