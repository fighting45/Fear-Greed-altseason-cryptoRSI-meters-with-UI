import React, { useState, useEffect } from 'react';
import { getAverageCryptoRSI } from '../utils/api';
import './CryptoRSIMeter.css';

const CryptoRSIMeter = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const result = await getAverageCryptoRSI();
      setData(result);
      setLoading(false);
    };

    fetchData();
    // Refresh every 5 minutes
    const interval = setInterval(fetchData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const getStatus = (rsi) => {
    if (rsi < 30) return 'Oversold';
    if (rsi > 70) return 'Overbought';
    return 'Neutral';
  };

  if (loading) {
    return (
      <div className="meter-card">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  const value = data?.value || 50;
  const status = data?.status || getStatus(value);
  const percentage = Math.min(Math.max(value, 0), 100);

  return (
    <div className="meter-card">
      <div className="meter-header">
        <h2 className="meter-title">Average Crypto RSI</h2>
        <span className="chevron">›</span>
      </div>

      <div className="rsi-content">
        <div className="rsi-value">{value.toFixed(2)}</div>

        <div className="rsi-slider">
          <div className="slider-labels">
            <span>Oversold</span>
            <span>Overbought</span>
          </div>

          <div className="rsi-track">
            {/* Gradient background representing oversold to overbought */}
            <div className="rsi-gradient" />

            {/* Current position indicator */}
            <div
              className="rsi-indicator"
              style={{ left: `${percentage}%` }}
            />
          </div>

          <div className="rsi-zones">
            <div className="zone oversold-zone">
              <span>0-30</span>
            </div>
            <div className="zone neutral-zone">
              <span>30-70</span>
            </div>
            <div className="zone overbought-zone">
              <span>70-100</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CryptoRSIMeter;
