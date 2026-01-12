# Quick Start Guide

## 🚀 Get Started in 2 Minutes

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Run the App
```bash
npm run dev
```

### Step 3: Open Your Browser
Visit: http://localhost:3000

**That's it!** 🎉 All three meters should be working with live data.

---

## What You'll See

### 1. Fear & Greed Index
- Live data from Alternative.me
- Updates daily
- No API key needed ✅

### 2. Altcoin Season Meter
- Calculated from CoinGecko data
- Shows Bitcoin vs Altcoin dominance
- Updates every 5 minutes

### 3. Average Crypto RSI
- Calculated from top 5 crypto prices
- Shows market overbought/oversold status
- Updates every 5 minutes

---

## Troubleshooting

### Issue: "Cannot GET /"
**Solution**: Make sure you're running `npm run dev` and visiting http://localhost:3000

### Issue: Meters show "Loading..." forever
**Check**:
1. Open browser console (F12)
2. Look for any error messages
3. Check your internet connection

**Common Cause**: Rate limiting from CoinGecko

**Fix**:
- Wait 1 minute and refresh
- Or add a free CoinGecko API key (see README.md)

### Issue: CORS errors in console
**Solution**: This is normal in development. The APIs should still work. If not:
```bash
# Stop the server (Ctrl+C)
# Restart it
npm run dev
```

---

## Verify APIs are Working

Open browser console (F12) and check for:

✅ **Success**: You should see logs like:
```
Fear & Greed data loaded: {value: 41, classification: "Neutral"}
Altcoin Season: {value: 31}
RSI calculated: {value: 50.16, status: "Neutral"}
```

❌ **Error**: You might see:
```
Error fetching data... (using fallback)
```
This is OK! Fallback data will still display the meters.

---

## Next Steps

1. **Customize Colors**: Edit the CSS files in `src/components/`
2. **Change Update Frequency**: Edit interval in component files (default: 5 min)
3. **Add More Meters**: Use the same pattern with other free APIs
4. **Deploy**: Run `npm run build` and deploy the `dist` folder

---

## Free APIs Used

| API | Status | Key Required |
|-----|--------|--------------|
| Alternative.me | ✅ Working | No |
| CoinGecko | ✅ Working | Optional |

---

## Support

- Check [README.md](README.md) for full documentation
- Check [FREE_APIS_GUIDE.md](FREE_APIS_GUIDE.md) for API details
- Check [API_REFERENCE.md](API_REFERENCE.md) for alternatives

---

## Example Output in Console

When everything is working, you should see:

```javascript
// Fear & Greed Index
{
  value: 41,
  value_classification: "Neutral",
  timestamp: "2026-01-12T10:00:00.000Z"
}

// Altcoin Season
{
  value: 31  // 0-100 scale
}

// Average RSI
{
  value: 50.16,
  status: "Neutral"
}
```

---

## Performance Notes

**First Load**: May take 5-10 seconds
- Fetching Fear & Greed: ~1 second
- Calculating Altcoin Season: ~2 seconds
- Calculating RSI: ~3-5 seconds (5 coins × 200ms delay)

**Subsequent Loads**: Instant (data cached for 5 minutes)

---

Enjoy your free crypto dashboard! 🚀📈
