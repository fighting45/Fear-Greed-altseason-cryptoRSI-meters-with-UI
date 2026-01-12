<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;
use Exception;

/**
 * Bilal.php - Crypto Market Metrics Controller
 *
 * This controller handles crypto market data for:
 * 1. Bitcoin Dominance (BTC, ETH, Altcoins percentages)
 * 2. Altcoin Season Index
 *
 * All APIs used are 100% FREE with no authentication required
 */
class Bilal extends Controller
{
    // CoinGecko API Base URL (FREE API - No key required for basic usage)
    private const COINGECKO_BASE_URL = 'https://api.coingecko.com/api/v3';

    // Cache duration in seconds (5 minutes = 300 seconds)
    private const CACHE_DURATION = 300;

    /**
     * ================================================================
     * SECTION 1: BITCOIN DOMINANCE
     * ================================================================
     *
     * Returns market dominance percentages for BTC, ETH, and Altcoins
     * This data is used by frontend to create a pie chart
     *
     * API Used: CoinGecko Global Data (FREE)
     * Endpoint: GET https://api.coingecko.com/api/v3/global
     * Rate Limit: 30 calls/minute (free tier)
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function getBitcoinDominance()
    {
        try {
            // Cache the result for 5 minutes to avoid hitting rate limits
            $data = Cache::remember('bitcoin_dominance', self::CACHE_DURATION, function () {

                // Call CoinGecko Global API
                $response = Http::timeout(10)->get(self::COINGECKO_BASE_URL . '/global');

                // Check if request was successful
                if (!$response->successful()) {
                    throw new Exception('Failed to fetch data from CoinGecko API');
                }

                // Parse the response
                $apiData = $response->json();

                // Extract the data we need
                $marketCapPercentage = $apiData['data']['market_cap_percentage'] ?? [];
                $btcDominance = $marketCapPercentage['btc'] ?? 0;
                $ethDominance = $marketCapPercentage['eth'] ?? 0;

                // Calculate altcoins dominance (everything except BTC and ETH)
                $altcoinsDominance = 100 - $btcDominance - $ethDominance;

                // Get additional market stats
                $totalMarketCap = $apiData['data']['total_market_cap']['usd'] ?? 0;
                $totalVolume24h = $apiData['data']['total_volume']['usd'] ?? 0;
                $marketCapChange24h = $apiData['data']['market_cap_change_percentage_24h_usd'] ?? 0;

                return [
                    'btc_dominance' => round($btcDominance, 2),
                    'eth_dominance' => round($ethDominance, 2),
                    'altcoins_dominance' => round($altcoinsDominance, 2),
                    'total_market_cap' => $totalMarketCap,
                    'total_volume_24h' => $totalVolume24h,
                    'market_cap_change_24h' => round($marketCapChange24h, 2),
                ];
            });

            // Return success response
            return response()->json([
                'success' => true,
                'data' => $data,
                'timestamp' => now()->toIso8601String(),
            ], 200);

        } catch (Exception $e) {
            // Log the error
            \Log::error('Bitcoin Dominance API Error: ' . $e->getMessage());

            // Return fallback data in case of error
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch Bitcoin dominance data',
                'error' => $e->getMessage(),
                'data' => [
                    'btc_dominance' => 56.9,
                    'eth_dominance' => 11.8,
                    'altcoins_dominance' => 31.3,
                    'total_market_cap' => 3170000000000,
                    'total_volume_24h' => 95000000000,
                    'market_cap_change_24h' => 2.5,
                ],
                'timestamp' => now()->toIso8601String(),
            ], 500);
        }
    }

    /**
     * ================================================================
     * SECTION 2: ALTCOIN SEASON INDEX
     * ================================================================
     *
     * Returns the Altcoin Season Index (0-100 scale)
     *
     * Logic:
     * - If 75% of top 50 coins outperform Bitcoin in 90 days = Altcoin Season
     * - If less than 25% outperform = Bitcoin Season
     * - Calculate: (number of coins outperforming BTC / 50) * 100
     *
     * API Used: CoinGecko Markets API (FREE)
     * Endpoint: GET https://api.coingecko.com/api/v3/coins/markets
     * Rate Limit: 30 calls/minute (free tier)
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function getAltcoinSeason()
    {
        try {
            // Cache the result for 5 minutes
            $data = Cache::remember('altcoin_season', self::CACHE_DURATION, function () {

                // Fetch top 51 coins by market cap (we'll filter out stablecoins)
                $response = Http::timeout(15)->get(self::COINGECKO_BASE_URL . '/coins/markets', [
                    'vs_currency' => 'usd',
                    'order' => 'market_cap_desc',
                    'per_page' => 51,
                    'page' => 1,
                    'sparkline' => false,
                    'price_change_percentage' => '90d', // 90-day price change
                ]);

                // Check if request was successful
                if (!$response->successful()) {
                    throw new Exception('Failed to fetch market data from CoinGecko API');
                }

                $coins = $response->json();

                // List of stablecoins and wrapped tokens to exclude
                $excludedCoins = [
                    'tether', 'usd-coin', 'dai', 'binance-usd',
                    'true-usd', 'pax-dollar', 'wrapped-bitcoin',
                    'terrausd', 'frax', 'tusd'
                ];

                // Find Bitcoin data
                $bitcoin = collect($coins)->firstWhere('id', 'bitcoin');

                if (!$bitcoin) {
                    throw new Exception('Bitcoin data not found');
                }

                // Get Bitcoin's 90-day performance
                $btcChange = $bitcoin['price_change_percentage_90d_in_currency'] ?? 0;

                // Filter altcoins (exclude BTC, stablecoins, and get top 50)
                $altcoins = collect($coins)
                    ->filter(function ($coin) use ($excludedCoins) {
                        return !in_array($coin['id'], $excludedCoins)
                            && $coin['id'] !== 'bitcoin';
                    })
                    ->take(50);

                // Count how many altcoins outperformed Bitcoin
                $outperformers = $altcoins->filter(function ($coin) use ($btcChange) {
                    $coinChange = $coin['price_change_percentage_90d_in_currency'] ?? 0;
                    return $coinChange > $btcChange;
                })->count();

                // Calculate the index (0-100)
                $totalAltcoins = $altcoins->count();
                $index = $totalAltcoins > 0
                    ? round(($outperformers / $totalAltcoins) * 100)
                    : 50;

                // Determine season status
                $status = 'Mixed Season';
                if ($index >= 75) {
                    $status = 'Altcoin Season';
                } elseif ($index <= 25) {
                    $status = 'Bitcoin Season';
                }

                return [
                    'index' => $index,
                    'status' => $status,
                    'outperformers' => $outperformers,
                    'total_altcoins' => $totalAltcoins,
                    'btc_performance_90d' => round($btcChange, 2),
                ];
            });

            // Return success response
            return response()->json([
                'success' => true,
                'data' => $data,
                'timestamp' => now()->toIso8601String(),
            ], 200);

        } catch (Exception $e) {
            // Log the error
            \Log::error('Altcoin Season API Error: ' . $e->getMessage());

            // Return fallback data in case of error
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch Altcoin Season data',
                'error' => $e->getMessage(),
                'data' => [
                    'index' => 31,
                    'status' => 'Mixed Season',
                    'outperformers' => 15,
                    'total_altcoins' => 50,
                    'btc_performance_90d' => 5.2,
                ],
                'timestamp' => now()->toIso8601String(),
            ], 500);
        }
    }

    /**
     * ================================================================
     * SECTION 3: KUCOIN HOT PAIRS (TRENDING COINS)
     * ================================================================
     *
     * Returns top trending/hot coins from KuCoin exchange
     * Shows biggest gainers in the last 24 hours
     *
     * API Used: KuCoin Public API (FREE - No authentication required!)
     * Endpoint: GET https://api.kucoin.com/api/v1/market/allTickers
     * Rate Limit: 1800 calls/minute (very generous!)
     *
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function getKuCoinHotPairs(Request $request)
    {
        try {
            // Get limit from query parameter (default: 7)
            $limit = $request->input('limit', 7);
            $limit = min(max($limit, 1), 50); // Between 1 and 50

            // Get minimum volume filter (default: $100k)
            $minVolume = $request->input('min_volume', 100000);

            // Cache key based on parameters
            $cacheKey = "kucoin_hot_pairs_{$limit}_{$minVolume}";

            // Cache for 2 minutes (trending data changes frequently)
            $data = Cache::remember($cacheKey, 120, function () use ($limit, $minVolume) {

                // Call KuCoin API - No authentication required!
                $response = Http::timeout(10)->get('https://api.kucoin.com/api/v1/market/allTickers');

                // Check if request was successful
                if (!$response->successful()) {
                    throw new Exception('Failed to fetch data from KuCoin API');
                }

                // Parse the response
                $apiData = $response->json();

                // Check if we have valid data
                if (!isset($apiData['data']['ticker']) || !is_array($apiData['data']['ticker'])) {
                    throw new Exception('Invalid response format from KuCoin API');
                }

                $tickers = $apiData['data']['ticker'];

                // Filter and process USDT pairs only
                $filteredPairs = collect($tickers)
                    ->filter(function ($ticker) use ($minVolume) {
                        // Only USDT pairs
                        if (!str_ends_with($ticker['symbol'], '-USDT')) {
                            return false;
                        }

                        // Only positive gainers
                        $changeRate = (float) ($ticker['changeRate'] ?? 0);
                        if ($changeRate <= 0) {
                            return false;
                        }

                        // Minimum volume filter
                        $volume = (float) ($ticker['volValue'] ?? 0);
                        if ($volume < $minVolume) {
                            return false;
                        }

                        return true;
                    })
                    ->map(function ($ticker) {
                        // Extract symbol without -USDT suffix
                        $symbol = str_replace('-USDT', '', $ticker['symbol']);

                        return [
                            'symbol' => $symbol,
                            'pair' => $ticker['symbol'],
                            'price' => (float) $ticker['last'],
                            'change_24h' => round((float) $ticker['changeRate'] * 100, 2),
                            'volume_24h' => (float) ($ticker['volValue'] ?? 0),
                            'high_24h' => (float) $ticker['high'],
                            'low_24h' => (float) $ticker['low'],
                            'price_change_value' => (float) ($ticker['changePrice'] ?? 0),
                        ];
                    })
                    ->sortByDesc('change_24h') // Sort by highest gainers
                    ->values()
                    ->take($limit)
                    ->toArray();

                return $filteredPairs;
            });

            // Return success response
            return response()->json([
                'success' => true,
                'data' => $data,
                'count' => count($data),
                'timestamp' => now()->toIso8601String(),
            ], 200);

        } catch (Exception $e) {
            // Log the error
            \Log::error('KuCoin Hot Pairs API Error: ' . $e->getMessage());

            // Return fallback data in case of error
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch KuCoin hot pairs',
                'error' => $e->getMessage(),
                'data' => [
                    [
                        'symbol' => 'BTC',
                        'pair' => 'BTC-USDT',
                        'price' => 45000.00,
                        'change_24h' => 5.20,
                        'volume_24h' => 25000000000,
                        'high_24h' => 46000.00,
                        'low_24h' => 44000.00,
                        'price_change_value' => 2223.50,
                    ],
                    [
                        'symbol' => 'ETH',
                        'pair' => 'ETH-USDT',
                        'price' => 2400.00,
                        'change_24h' => 4.80,
                        'volume_24h' => 12000000000,
                        'high_24h' => 2450.00,
                        'low_24h' => 2350.00,
                        'price_change_value' => 109.71,
                    ],
                    [
                        'symbol' => 'SOL',
                        'pair' => 'SOL-USDT',
                        'price' => 98.00,
                        'change_24h' => 7.30,
                        'volume_24h' => 3500000000,
                        'high_24h' => 102.00,
                        'low_24h' => 95.00,
                        'price_change_value' => 6.67,
                    ],
                ],
                'count' => 3,
                'timestamp' => now()->toIso8601String(),
            ], 500);
        }
    }

    /**
     * ================================================================
     * SECTION 4: FEAR & GREED INDEX
     * ================================================================
     *
     * Returns the Crypto Fear & Greed Index (0-100 scale)
     *
     * API Used: Alternative.me (100% FREE - No authentication!)
     * Endpoint: GET https://api.alternative.me/fng/?limit=1
     * Rate Limit: Very generous (no official limit)
     *
     * Scale:
     * - 0-25: Extreme Fear
     * - 26-45: Fear
     * - 46-55: Neutral
     * - 56-75: Greed
     * - 76-100: Extreme Greed
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function getFearGreedIndex()
    {
        try {
            // Cache for 24 hours (index updates once per day)
            $data = Cache::remember('fear_greed_index', 86400, function () {

                // Call Alternative.me API - No authentication required!
                $response = Http::timeout(10)->get('https://api.alternative.me/fng/?limit=1');

                // Check if request was successful
                if (!$response->successful()) {
                    throw new Exception('Failed to fetch data from Alternative.me API');
                }

                // Parse the response
                $apiData = $response->json();

                // Check if we have valid data
                if (!isset($apiData['data']) || !is_array($apiData['data']) || empty($apiData['data'])) {
                    throw new Exception('Invalid response format from Alternative.me API');
                }

                $indexData = $apiData['data'][0];

                // Extract the data
                $value = (int) $indexData['value'];
                $classification = $indexData['value_classification'];
                $timestamp = $indexData['timestamp'];

                return [
                    'value' => $value,
                    'classification' => $classification,
                    'timestamp' => date('Y-m-d H:i:s', $timestamp),
                    'time_until_update' => $indexData['time_until_update'] ?? null,
                ];
            });

            // Return success response
            return response()->json([
                'success' => true,
                'data' => $data,
                'timestamp' => now()->toIso8601String(),
            ], 200);

        } catch (Exception $e) {
            // Log the error
            \Log::error('Fear & Greed Index API Error: ' . $e->getMessage());

            // Return fallback data in case of error
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch Fear & Greed Index',
                'error' => $e->getMessage(),
                'data' => [
                    'value' => 41,
                    'classification' => 'Neutral',
                    'timestamp' => now()->format('Y-m-d H:i:s'),
                    'time_until_update' => null,
                ],
                'timestamp' => now()->toIso8601String(),
            ], 500);
        }
    }

    /**
     * ================================================================
     * BONUS SECTION: COMBINED METRICS
     * ================================================================
     *
     * Returns ALL metrics in one call:
     * - Fear & Greed Index
     * - Bitcoin Dominance
     * - Altcoin Season
     * - KuCoin Hot Pairs
     *
     * Useful if frontend needs all metrics at once
     *
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function getAllMetrics(Request $request)
    {
        try {
            // Get all four metrics
            $fearGreed = $this->getFearGreedIndex()->getData();
            $dominance = $this->getBitcoinDominance()->getData();
            $altseason = $this->getAltcoinSeason()->getData();
            $hotPairs = $this->getKuCoinHotPairs($request)->getData();

            // Combine the data
            return response()->json([
                'success' => true,
                'data' => [
                    'fear_greed_index' => $fearGreed->data,
                    'bitcoin_dominance' => $dominance->data,
                    'altcoin_season' => $altseason->data,
                    'kucoin_hot_pairs' => $hotPairs->data,
                ],
                'timestamp' => now()->toIso8601String(),
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch combined metrics',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}

/**
 * ================================================================
 * ROUTES TO ADD IN routes/api.php
 * ================================================================
 *
 * Add these routes to your Laravel routes/api.php file:
 *
 * Route::get('/fear-greed-index', [Bilal::class, 'getFearGreedIndex']);
 * Route::get('/bitcoin-dominance', [Bilal::class, 'getBitcoinDominance']);
 * Route::get('/altcoin-season', [Bilal::class, 'getAltcoinSeason']);
 * Route::get('/kucoin-hot-pairs', [Bilal::class, 'getKuCoinHotPairs']);
 * Route::get('/all-metrics', [Bilal::class, 'getAllMetrics']);
 *
 * Then access via:
 * - GET /api/fear-greed-index
 * - GET /api/bitcoin-dominance
 * - GET /api/altcoin-season
 * - GET /api/kucoin-hot-pairs?limit=7&min_volume=100000
 * - GET /api/all-metrics
 *
 * ================================================================
 * EXAMPLE RESPONSES
 * ================================================================
 *
 * 1. Fear & Greed Index Response:
 * {
 *   "success": true,
 *   "data": {
 *     "value": 41,
 *     "classification": "Neutral",
 *     "timestamp": "2026-01-12 10:30:00",
 *     "time_until_update": "2026-01-13 00:00:00"
 *   },
 *   "timestamp": "2026-01-12T10:30:00+00:00"
 * }
 *
 * 2. Bitcoin Dominance Response:
 * {
 *   "success": true,
 *   "data": {
 *     "btc_dominance": 56.9,
 *     "eth_dominance": 11.8,
 *     "altcoins_dominance": 31.3,
 *     "total_market_cap": 3170000000000,
 *     "total_volume_24h": 95000000000,
 *     "market_cap_change_24h": 2.5
 *   },
 *   "timestamp": "2026-01-12T10:30:00+00:00"
 * }
 *
 * 3. Altcoin Season Response:
 * {
 *   "success": true,
 *   "data": {
 *     "index": 31,
 *     "status": "Mixed Season",
 *     "outperformers": 15,
 *     "total_altcoins": 50,
 *     "btc_performance_90d": 5.2
 *   },
 *   "timestamp": "2026-01-12T10:30:00+00:00"
 * }
 *
 * 4. KuCoin Hot Pairs Response:
 * {
 *   "success": true,
 *   "data": [
 *     {
 *       "symbol": "BTC",
 *       "pair": "BTC-USDT",
 *       "price": 45000.00,
 *       "change_24h": 5.20,
 *       "volume_24h": 25000000000,
 *       "high_24h": 46000.00,
 *       "low_24h": 44000.00,
 *       "price_change_value": 2223.50
 *     },
 *     // ... more hot pairs
 *   ],
 *   "count": 7,
 *   "timestamp": "2026-01-12T10:30:00+00:00"
 * }
 *
 * ================================================================
 * FRONTEND USAGE (JavaScript/React)
 * ================================================================
 *
 * // Fetch Fear & Greed Index
 * fetch('/api/fear-greed-index')
 *   .then(response => response.json())
 *   .then(data => {
 *     if (data.success) {
 *       const { value, classification } = data.data;
 *       console.log(`Fear & Greed: ${value} (${classification})`);
 *       // Display on gauge/meter
 *     }
 *   });
 *
 * // Fetch Bitcoin Dominance for Pie Chart
 * fetch('/api/bitcoin-dominance')
 *   .then(response => response.json())
 *   .then(data => {
 *     if (data.success) {
 *       const { btc_dominance, eth_dominance, altcoins_dominance } = data.data;
 *       // Create pie chart with these percentages
 *       createPieChart([
 *         { label: 'Bitcoin', value: btc_dominance, color: '#f7931a' },
 *         { label: 'Ethereum', value: eth_dominance, color: '#627eea' },
 *         { label: 'Altcoins', value: altcoins_dominance, color: '#8b5cf6' }
 *       ]);
 *     }
 *   });
 *
 * // Fetch Altcoin Season
 * fetch('/api/altcoin-season')
 *   .then(response => response.json())
 *   .then(data => {
 *     if (data.success) {
 *       const { index, status } = data.data;
 *       console.log(`Altcoin Season Index: ${index}/100 - ${status}`);
 *     }
 *   });
 *
 * // Fetch KuCoin Hot Pairs (Top Gainers)
 * fetch('/api/kucoin-hot-pairs?limit=7&min_volume=100000')
 *   .then(response => response.json())
 *   .then(data => {
 *     if (data.success) {
 *       data.data.forEach((coin, index) => {
 *         console.log(`#${index + 1} ${coin.symbol}: $${coin.price} (+${coin.change_24h}%)`);
 *       });
 *     }
 *   });
 *
 * // Fetch All Metrics at Once
 * fetch('/api/all-metrics?limit=5')
 *   .then(response => response.json())
 *   .then(data => {
 *     if (data.success) {
 *       const { fear_greed_index, bitcoin_dominance, altcoin_season, kucoin_hot_pairs } = data.data;
 *       // Use all four metrics together
 *     }
 *   });
 *
 * ================================================================
 * NOTES FOR PHP DEVELOPER
 * ================================================================
 *
 * 1. INSTALLATION:
 *    - Place this file in: app/Http/Controllers/Bilal.php
 *    - Add routes to routes/api.php (see examples above)
 *    - Make sure HTTP client is available: composer require guzzlehttp/guzzle
 *
 * 2. CACHING:
 *    - Fear & Greed: Cached for 24 hours (updates once daily)
 *    - Bitcoin Dominance & Altcoin Season: Cached for 5 minutes
 *    - KuCoin Hot Pairs: Cached for 2 minutes
 *    - Adjust cache duration as needed
 *    - Make sure cache is configured in .env
 *
 * 3. ERROR HANDLING:
 *    - All methods return fallback data if API fails
 *    - Errors are logged to Laravel log file
 *    - Check storage/logs/laravel.log for errors
 *
 * 4. RATE LIMITS:
 *    - Alternative.me API: Very generous (no official limit)
 *    - CoinGecko Free API: 30 calls/minute
 *    - KuCoin Public API: 1800 calls/minute (very generous!)
 *    - With caching, you're well within all limits
 *    - For higher traffic, consider upgrading cache duration
 *
 * 5. OPTIONAL IMPROVEMENTS:
 *    - Add API key support for CoinGecko (if you upgrade)
 *    - Add database caching instead of file cache
 *    - Add middleware for rate limiting
 *    - Add response caching headers
 *
 * 6. TESTING:
 *    - Test route: php artisan route:list | grep bitcoin
 *    - Test in browser: http://your-app.test/api/bitcoin-dominance
 *    - Clear cache: php artisan cache:clear
 *
 * 7. FREE APIs USED:
 *    - Alternative.me API (no key required) - Very generous limits
 *    - CoinGecko Global API (no key required) - 30 calls/min
 *    - CoinGecko Markets API (no key required) - 30 calls/min
 *    - KuCoin Public API (no authentication required!) - 1800 calls/min
 *    - All are 100% FREE with NO authentication!
 *
 * 8. FEAR & GREED INDEX SCALE:
 *    - 0-25: Extreme Fear (Good buying opportunity)
 *    - 26-45: Fear
 *    - 46-55: Neutral
 *    - 56-75: Greed
 *    - 76-100: Extreme Greed (Possible market top)
 *
 * 9. KUCOIN HOT PAIRS PARAMETERS:
 *    - limit: Number of top gainers to return (default: 7, max: 50)
 *    - min_volume: Minimum 24h volume filter in USD (default: 100000 = $100k)
 *    - Examples:
 *      * /api/kucoin-hot-pairs (returns top 7 with $100k+ volume)
 *      * /api/kucoin-hot-pairs?limit=10 (returns top 10)
 *      * /api/kucoin-hot-pairs?limit=5&min_volume=500000 (top 5 with $500k+ volume)
 */
