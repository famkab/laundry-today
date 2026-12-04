# Laundry today

A small daily page that says whether to dry the washing outside or inside.

- Pulls the hourly forecast from [Open-Meteo](https://open-meteo.com/) (free, no key), Manchester by default.
- You enter the indoor temperature and humidity; it remembers them in your browser.
- Works out the moisture deficit (g/m³ of water the air can still take), boosts it for wind and sun, finds the best dry daylight stretch on each day and compares it with your "good enough" line.
- Shows the next 24 hours, day and night: when the washing goes out on the balcony and when it comes in to dry inside overnight.
- Works out what the dehumidifier can hold the room at from your room temperature, so there is nothing to set.
- Log "came in dry" / "came in damp" to get a suggested line that fits your garden.

One file (`index.html`), no build step. Add it to your phone's home screen for a one-tap check.

## Logging to a Google Sheet (optional)

1. Open your "Laundry log" sheet (tabs `Log` and `Summary`), then Extensions > Apps Script.
2. Paste in `apps-script.gs`, change `KEY` to a word only you know, and save.
3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Authorise when asked.
4. Copy the web app address (ends in `/exec`). On the website, open "Google Sheet link" under "How did it go?", paste the address and the key word, and press "Link and sync".

The key word stays in your browser and in your script, never in this repo.
