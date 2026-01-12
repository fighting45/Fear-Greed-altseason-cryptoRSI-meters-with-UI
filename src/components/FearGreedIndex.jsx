import React, { useState, useEffect } from 'react';
import { getFearGreedIndex } from '../utils/api';
import './FearGreedIndex.css';

const FearGreedIndex = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const result = await getFearGreedIndex();
      setData(result);
      setLoading(false);
    };

    fetchData();
    // Refresh every 5 minutes
    const interval = setInterval(fetchData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const getClassification = (value) => {
    if (value <= 25) return 'Extreme Fear';
    if (value <= 45) return 'Fear';
    if (value <= 55) return 'Neutral';
    if (value <= 75) return 'Greed';
    return 'Extreme Greed';
  };

  const getRotation = (value) => {
    // Map 0-100 to -90 to 90 degrees
    return (value / 100) * 180 - 90;
  };

  if (loading) {
    return (
      <div className="meter-card">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  const value = data?.value || 0;
  const classification = data?.value_classification || getClassification(value);
  const rotation = getRotation(value);

  return (
    <div className="meter-card">
      <h2 className="meter-title">CMC Crypto Fear and Greed Index</h2>

      <div className="fear-greed-gauge">
        <svg className="gauge-svg" viewBox="0 0 200 120">
          {/* Background arc */}
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f23645" />
              <stop offset="25%" stopColor="#f5a623" />
              <stop offset="50%" stopColor="#f5d623" />
              <stop offset="75%" stopColor="#8ac249" />
              <stop offset="100%" stopColor="#16c784" />
            </linearGradient>
          </defs>

          {/* Colored arc */}
          <path
            d="M 30 100 A 70 70 0 0 1 170 100"
            fill="none"
            stroke="url(#gaugeGradient)"
            strokeWidth="12"
            strokeLinecap="round"
          />

          {/* Needle */}
          <g transform={`rotate(${rotation} 100 100)`}>
            <circle cx="100" cy="100" r="8" fill="#ffffff" />
            <line
              x1="100"
              y1="100"
              x2="100"
              y2="40"
              stroke="#ffffff"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        </svg>

        <div className="gauge-value">
          <div className="value-number">{value}</div>
          <div className="value-label">{classification}</div>
        </div>
      </div>
    </div>
  );
};

export default FearGreedIndex;
