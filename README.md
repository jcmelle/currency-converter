# Live Rates currency converter

A responsive currency converter that fetches reference exchange rates from the public Frankfurter API. No API key is needed.

Live demo: https://currency-converter-gules-two.vercel.app

## Run it

Start a local static server from this folder:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`. The converter fetches a rate when the page loads or when you submit a new currency pair.

## Demonstrate the states

Use the visible **Reviewer state demo** buttons below the converter. Choose **Loading**, **Error**, or **No rate**, then choose **Live** to fetch a real rate again.

- **Loading:** shown while the app is waiting for a rate; the preview button holds the state on screen.
- **Error:** demonstrates a failed request. Choose **Try again** to make a fresh request.
- **No rate:** demonstrates a successful request where the source has no rate for the selected pair.

## Accessibility and responsive layout

The amount and currency controls have labels, the swap control has an accessible name, and updates are announced in a polite live region. All controls can be reached by keyboard and show a visible focus outline. At narrow widths, the fields stack and text wraps without horizontal scrolling.

## Data source

Rates come from [Frankfurter](https://frankfurter.dev/), which provides reference rates from central banks and other sources. Rates are reference values and may not match a card provider or money transfer service's offered rate.
