import React, { useState, useEffect } from 'react';
import { getAltcoinSeasonIndex } from '../utils/api';
import './AltcoinSeasonMeter.css';

const AltcoinSeasonMeter = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const result = await getAltcoinSeasonIndex();
      setData(result);
      setLoading(false);
    };

    fetchData();
    // Refresh every 5 minutes
    const interval = setInterval(fetchData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="meter-card">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  const value = data?.value || 0;
  const percentage = Math.min(Math.max(value, 0), 100);

  return (
    <div className="meter-card">
      <div className="meter-header">
        <h2 className="meter-title">Altcoin Season</h2>
        <span className="chevron">›</span>
      </div>

      <div className="altcoin-season-content">
        <div className="season-value">
          {value}
          <span className="season-max">/100</span>
        </div>

        <div className="season-slider">
          <div className="slider-labels">
            <span>Bitcoin</span>
            <span>Altcoin</span>
          </div>

          <div className="slider-track">
            {/* Bitcoin side (orange) */}
            <div
              className="slider-fill bitcoin-fill"
              style={{ width: `${percentage}%` }}
            />
            {/* Altcoin side (blue gradient) */}
            <div
              className="slider-fill altcoin-fill"
              style={{ width: `${100 - percentage}%` }}
            />

            {/* Slider indicator */}
            <div
              className="slider-indicator"
              style={{ left: `${percentage}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AltcoinSeasonMeter;
