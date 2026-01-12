import React from 'react';
import FearGreedIndex from './components/FearGreedIndex';
import AltcoinSeasonMeter from './components/AltcoinSeasonMeter';
import CryptoRSIMeter from './components/CryptoRSIMeter';
import './App.css';

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>Crypto Market Dashboard</h1>
      </header>

      <main className="meters-container">
        <FearGreedIndex />
        <AltcoinSeasonMeter />
        <CryptoRSIMeter />
      </main>
    </div>
  );
}

export default App;
