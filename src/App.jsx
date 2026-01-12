import React from 'react';
import FearGreedIndex from './components/FearGreedIndex';
import AltcoinSeasonMeter from './components/AltcoinSeasonMeter';
import BitcoinDominance from './components/BitcoinDominance';
import KuCoinTrending from './components/KuCoinTrending';
import './App.css';

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>Crypto Market Dashboard</h1>
        <p className="app-subtitle">Real-time market metrics powered by free APIs</p>
      </header>

      <main className="meters-container">
        <FearGreedIndex />
        <AltcoinSeasonMeter />
        <BitcoinDominance />
        <KuCoinTrending />
      </main>

      <footer className="app-footer">
        <p>
          Data from{' '}
          <a href="https://alternative.me" target="_blank" rel="noopener noreferrer">Alternative.me</a>
          {' • '}
          <a href="https://www.coingecko.com" target="_blank" rel="noopener noreferrer">CoinGecko</a>
          {' • '}
          <a href="https://www.kucoin.com" target="_blank" rel="noopener noreferrer">KuCoin</a>
        </p>
      </footer>
    </div>
  );
}

export default App;
