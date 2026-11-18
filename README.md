# Currency Converter

A simple, ad-free currency converter app for Android that displays live exchange rates.

## Features

- **Live Exchange Rates** - Fetches current rates from Frankfurter API (ECB data)
- **Offline Caching** - Rates cached locally for 24 hours, works without internet
- **Interactive Conversion** - Tap any rate to edit and recalculate all currencies
- **Dark/Light Mode** - Toggle between themes (dark mode default)
- **Calculator Shortcut** - A calculator button behind every currency value copies the value and opens the calculator app that is installed on the device
- **Clipboard Handover** - The amount of the tapped row goes to the clipboard, so you can paste it into the calculator app with a long press
- **Clean UI** - Material design with smooth animations
- **No Ads, No Tracking** - Completely privacy-focused

## Supported Currencies

- EUR (Euro) - Base currency
- USD (US Dollar)
- GBP (British Pound)
- CHF (Swiss Franc)
- CAD (Canadian Dollar)
- JPY (Japanese Yen)
- AUD (Australian Dollar)
- SEK (Swedish Krona)
- NOK (Norwegian Krone)
- CNY (Chinese Yuan)
- HKD (Hong Kong Dollar)
- BTC (Bitcoin)
- USDC (USDC)
- USDP (USDP Stablecoin)

## Screenshot

![App Screenshot](screenshot.png)

## How It Works

1. **On App Start**: Fetches latest EUR-based exchange rates from Frankfurter API (ECB provider)
2. **Caching**: Rates stored locally with timestamp (valid for 24 hours)
3. **Editing**: Tap any currency value to edit - all other rates recalculate automatically based on the new EUR implied value
4. **Refresh**: Tap the reload button (right of "Updated:" timestamp) to fetch fresh rates
5. **Theme**: Toggle between dark and light mode via the sun/moon button in the header
6. **Calculator**: Tap the calculator button behind any currency value. The app copies the value to the clipboard and then opens the calculator app installed on the device. Long press the calculator display and choose **Paste** to use the value. A second calculator button sits right of "Updated:", in the header; it only opens the calculator, because the timestamp has no amount.

## Calculator Value Handover

Android has **no standard API** to pass a value to the calculator app. The plugin
uses the system clipboard instead:

1. The amount of the tapped row is written to the clipboard as plain text with a
   dot as decimal separator (`1234.56`), so every app can read it.
2. The calculator app is opened directly afterwards. The copy step never blocks
   the open step; when the copy fails, the calculator still opens.
3. A short message above the button reports the result, for example
   `Copied 1234.56 - paste it in the calculator`.
4. The user long presses the calculator display and chooses **Paste**.

The header button right of "Updated:" has no amount, so it only opens the
calculator without touching the clipboard.

## Data Source

Rates are provided by [Frankfurter](https://github.com/fawazahmed0/currency-api) using European Central Bank reference data (fiat currencies) and CoinGecko (crypto currencies). Updates once daily (weekdays ~16:00 CET) for fiat, real-time for crypto.

## Build

```bash
# Install dependencies
npm install

# Build web assets
npm run build

# Sync with Capacitor (Android)
npx cap sync android

# Build debug APK
cd android && ./gradlew assembleDebug

# Output: android/app/build/outputs/apk/debug/currency.apk
# The APK is always named "currency.apk" (see android/app/build.gradle)

# Install on a connected device
adb install -r android/app/build/outputs/apk/debug/currency.apk
```

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Native wrapper**: Capacitor 6
- **Styling**: CSS variables (dark/light themes)
- **API**: Frankfurter (free, no API key required)
- **Persistence**: localStorage (24h cache)

## Project Structure

```
├── src/
│   ├── App.tsx              # Main app component & state
│   ├── index.css            # Global styles & theme variables
│   ├── components/
│   │   ├── CurrencyRow.tsx  # Single currency display row
│   │   ├── TimestampHeader.tsx  # Updated timestamp + reload + calculator
│   │   ├── CalculatorButton.tsx # Copies the row value, then opens the installed calculator
│   │   ├── ReloadButton.tsx # Refresh button with spinner
│   │   └── SplashScreen.tsx # Startup animation
│   ├── services/
│   │   ├── appLauncher.ts   # Clipboard copy + native calculator launcher bridge
│   │   └── exchangeRate.ts  # API fetching + caching logic
│   └── utils/
│       └── calculations.ts  # Rate conversion math
├── android/
│   └── app/src/main/java/com/exchangerates/app/
│       ├── MainActivity.java        # Registers the AppLauncher plugin
│       └── AppLauncherPlugin.java   # Opens the installed calculator app,
│                                    # copies a value when supported
├── public/
│   ├── images/
│   │   └── logo.png         # App icon (gold coin)
│   └── coin.svg             # Fallback favicon
└── docs/
    └── implementation_plan.md
```

## License

MIT - No attribution required. This app uses Frankfurter which is MIT licensed.

## Privacy

No data is collected or transmitted beyond the exchange rate API requests. All rate data is cached locally on the device.

## About

Made with joy and Qwen 3.6 Plus Thinking for planing and kilo with Stepfun 3.5 Flash free for coding and 0 euro.
This is a "Zero Code" project fully generated by AI. You can hire me.