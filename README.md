# Laundry today

A small daily page that says whether to dry the washing outside or inside.

- Pulls the hourly forecast from [Open-Meteo](https://open-meteo.com/) (free, no key), Manchester by default.
- You enter the indoor temperature and humidity; it remembers them in your browser.
- Works out the moisture deficit (g/m³ of water the air can still take), boosts it for wind and sun, finds the best dry daylight stretch and compares it with your "good enough" line.
- Log "came in dry" / "came in damp" to get a suggested line that fits your garden.

One file (`index.html`), no build step. Add it to your phone's home screen for a one-tap check.
