import { useState, useEffect, useCallback, useRef } from 'react';
import { CurrencyRow } from './components/CurrencyRow';
import { TimestampHeader } from './components/TimestampHeader';
import { SplashScreen } from './components/SplashScreen';
import { CURRENCIES, calculateConversion, formatRate, generateConversionHint } from './utils/calculations';
import { fetchExchangeRates, getCachedRates, isCacheValid, cacheRates, formatDate, formatTime, type RateData } from './services/exchangeRate';
import { openDeviceCalculator, openBrowserCalculator, isNativePlatform, toCalculatorValue } from './services/appLauncher';
import './index.css';

const BASE_CURRENCY = 'EUR';

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [rates, setRates] = useState<Record<string, number>>({});
  const [baseRates, setBaseRates] = useState<Record<string, number>>({});
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [date, setDate] = useState<string>('');
  const [time, setTime] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(true);

  const isLoadingRef = useRef(isLoading);
  useEffect(() => {
    isLoadingRef.current = isLoading;
  }, [isLoading]);

  useEffect(() => {
    document.body.className = isDarkMode ? 'dark-mode' : 'light-mode';
  }, [isDarkMode]);

  const loadRates = useCallback(async (forceRefresh = false) => {
    if (isLoadingRef.current) return;

    setIsLoading(true);
    setError(null);

    try {
      let rateData: RateData;

      if (!forceRefresh && isCacheValid()) {
        const cached = getCachedRates();
        if (cached) {
          rateData = cached;
        } else {
          rateData = await fetchExchangeRates();
        }
      } else {
        rateData = await fetchExchangeRates();
      }

      cacheRates(rateData.rates, rateData.date, rateData.source);

      setRates(rateData.rates);
      setBaseRates(rateData.rates);
      setDate(formatDate(rateData.date));
      setTime(formatTime(rateData.date));
      setError(null);
    } catch (err) {
      const cached = getCachedRates();
      if (cached) {
        setRates(cached.rates);
        setBaseRates(cached.rates);
        setDate(formatDate(cached.date));
        setTime(formatTime(cached.date));
        setError('Could not fetch latest rates. Showing cached data.');
      } else {
        setError('No internet connection and no cached data available.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!showSplash) {
      loadRates();
    }
  }, [showSplash, loadRates]);

  const handleEditStart = (code: string) => {
    setEditingCode(code);
  };

  const handleEditEnd = () => {
    setEditingCode(null);
  };

  const handleEdit = (code: string, value: number) => {
    if (isNaN(value) || value <= 0) {
      loadRates(true);
      return;
    }

    const newRates = calculateConversion(rates, code, value);
    setRates(newRates);
    setEditingCode(null);
  };

  const handleReload = () => {
    loadRates(true);
  };

  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  /**
   * Opens the calculator that is installed on the device.
   * When a value is given it is copied to the clipboard first, so the user can
   * paste it into the calculator app.
   */
  const handleOpenCalculator = useCallback((amount?: number) => {
    if (isNativePlatform()) {
      void openDeviceCalculator(amount);
      return;
    }

    openBrowserCalculator(amount);
  }, []);

  /** Calculator button behind a currency value. */
  const handleOpenCalculatorFor = useCallback((code: string, amount: number) => {
    console.info(`Copying ${code} ${toCalculatorValue(amount)} and opening the calculator`);
    handleOpenCalculator(amount);
  }, [handleOpenCalculator]);

  const hintMap = generateConversionHint(baseRates, BASE_CURRENCY);

  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  return (
    <div className="app-container">
      <header className="header">
        <img src="/images/logo.png" alt="Currency Converter Logo" className="logo" />
        <h1 className="app-title">Currency Converter</h1>
        <button
          onClick={toggleTheme}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-primary)',
            cursor: 'pointer',
            padding: '8px',
            fontSize: '20px',
            borderRadius: '50%'
          }}
          aria-label="Toggle theme"
        >
          {isDarkMode ? '☀️' : '🌙'}
        </button>
      </header>

      {error && <div className="error-message">{error}</div>}

      <TimestampHeader
        date={date}
        time={time}
        onReload={handleReload}
        isLoading={isLoading}
        onOpenCalculator={handleOpenCalculator}
      />

      <div className="currency-list">
        {CURRENCIES.map(currency => (
          <CurrencyRow
            key={currency.code}
            currency={currency}
            rate={rates[currency.code] || currency.rate}
            isEditing={editingCode === currency.code}
            onEdit={handleEdit}
            onEditStart={handleEditStart}
            onEditEnd={handleEditEnd}
            onOpenCalculator={handleOpenCalculatorFor}
            hintText={hintMap[currency.code] || `1 ${BASE_CURRENCY} = ${formatRate(baseRates[currency.code] || currency.rate)} ${currency.code}`}
          />
        ))}
      </div>
    </div>
  );
}

export default App;