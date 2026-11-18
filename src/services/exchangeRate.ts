export interface ExchangeRates {
  [currency: string]: number;
}

export interface RateData {
  rates: ExchangeRates;
  date: string;
  source: 'frankfurter' | 'ecb';
}

const CACHE_KEY_RATES = 'rates_EUR';
const CACHE_KEY_TIMESTAMP = 'rates_timestamp';
const CACHE_KEY_SOURCE = 'rates_source';

const FRANKFURTER_API = 'https://api.frankfurter.dev/v2';
const COINGECKO_API = 'https://api.coingecko.com/api/v3/simple/price';
const TARGET_CURRENCIES = ['USD', 'GBP', 'CHF', 'CAD', 'JPY', 'AUD', 'SEK', 'NOK', 'CNY', 'HKD'];
const CRYPTO_IDS: Record<string, string> = {
  BTC: 'bitcoin',
  USDC: 'usd-coin',
  USDP: 'paxos-standard'
};

async function fetchCryptoRates(): Promise<ExchangeRates> {
  const ids = Object.values(CRYPTO_IDS).join(',');
  const response = await fetch(`${COINGECKO_API}?ids=${ids}&vs_currencies=eur`, {
    headers: { 'Accept': 'application/json' },
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error(`CoinGecko API error: ${response.status}`);
  }

  const data = await response.json();
  const rates: ExchangeRates = {};

  Object.entries(CRYPTO_IDS).forEach(([code, id]) => {
    const priceInEur = data?.[id]?.eur;
    if (typeof priceInEur === 'number' && priceInEur > 0) {
      rates[code] = 1 / priceInEur;
    }
  });

  return rates;
}

export async function fetchExchangeRates(): Promise<RateData> {
  const baseCurrency = 'EUR';
  const url = `${FRANKFURTER_API}/rates?base=${baseCurrency}&providers=ECB`;

  try {
    const response = await fetch(url, {
      headers: { 'Accept': 'application/json' },
      cache: 'no-store'
    });

    if (!response.ok) {
      throw new Error(`Frankfurter API error: ${response.status}`);
    }

    const data = await response.json();

    if (!Array.isArray(data) || data.length === 0) {
      throw new Error('Invalid response format: expected array');
    }

    const rates: ExchangeRates = { EUR: 1.0000 };
    let latestDate = '';

    data.forEach((item: { quote: string; rate: number; date: string }) => {
      if (TARGET_CURRENCIES.includes(item.quote)) {
        rates[item.quote] = item.rate;
        if (!latestDate || item.date > latestDate) {
          latestDate = item.date;
        }
      }
    });

    const missingCurrencies = TARGET_CURRENCIES.filter(c => !(c in rates));
    if (missingCurrencies.length > 0) {
      throw new Error(`Missing currencies in response: ${missingCurrencies.join(', ')}`);
    }

    try {
      const cryptoRates = await fetchCryptoRates();
      Object.assign(rates, cryptoRates);
    } catch (error) {
      console.error('Crypto rates fetch failed:', error);
    }

    return {
      rates,
      date: latestDate,
      source: 'frankfurter'
    };
  } catch (error) {
    console.error('Frankfurter API failed:', error);
    throw new Error('Failed to fetch exchange rates. Please check your internet connection.');
  }
}

export function isCacheValid(): boolean {
  try {
    const timestampStr = localStorage.getItem(CACHE_KEY_TIMESTAMP);
    if (!timestampStr) return false;

    const timestamp = new Date(timestampStr);
    const now = new Date();
    const hoursDiff = (now.getTime() - timestamp.getTime()) / (1000 * 60 * 60);

    return hoursDiff < 24;
  } catch {
    return false;
  }
}

export function getCachedRates(): RateData | null {
  try {
    const ratesStr = localStorage.getItem(CACHE_KEY_RATES);
    const timestampStr = localStorage.getItem(CACHE_KEY_TIMESTAMP);
    const source = localStorage.getItem(CACHE_KEY_SOURCE);

    if (!ratesStr || !timestampStr) return null;

    return {
      rates: JSON.parse(ratesStr),
      date: timestampStr,
      source: (source as RateData['source']) || 'unknown'
    };
  } catch {
    return null;
  }
}

export function cacheRates(rates: ExchangeRates, date: string, source: RateData['source']): void {
  try {
    localStorage.setItem(CACHE_KEY_RATES, JSON.stringify(rates));
    localStorage.setItem(CACHE_KEY_TIMESTAMP, date);
    localStorage.setItem(CACHE_KEY_SOURCE, source);
  } catch (error) {
    console.error('Failed to cache rates:', error);
  }
}

export function formatDate(timestamp: string | Date): string {
  const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
  return date.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

export function formatTime(timestamp: string | Date): string {
  const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
  return date.toLocaleTimeString('de-DE', {
    hour: '2-digit',
    minute: '2-digit'
  });
}