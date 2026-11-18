export interface CurrencyRate {
  code: string;
  flag: string;
  name: string;
  rate: number;
}

export const CURRENCIES: CurrencyRate[] = [
  { code: 'EUR', flag: '🇪🇺', name: 'Euro', rate: 1.0000 },
  { code: 'USD', flag: '🇺🇸', name: 'US Dollar', rate: 1.0845 },
  { code: 'GBP', flag: '🇬🇧', name: 'British Pound', rate: 0.8532 },
  { code: 'CHF', flag: '🇨🇭', name: 'Swiss Franc', rate: 0.9618 },
  { code: 'CAD', flag: '🇨🇦', name: 'Canadian Dollar', rate: 1.4721 },
  { code: 'JPY', flag: '🇯🇵', name: 'Japanese Yen', rate: 162.34 },
  { code: 'AUD', flag: '🇦🇺', name: 'Australian Dollar', rate: 1.6289 },
  { code: 'SEK', flag: '🇸🇪', name: 'Swedish Krona', rate: 11.1005 },
  { code: 'NOK', flag: '🇳🇴', name: 'Norwegian Krone', rate: 10.8035 },
  { code: 'CNY', flag: '🇨🇳', name: 'Chinese Yuan', rate: 7.7994 },
  { code: 'HKD', flag: '🇭🇰', name: 'Hong Kong Dollar', rate: 8.6221 },
  { code: 'BTC', flag: '🪙', name: 'Bitcoin', rate: 0.00001461 },
  { code: 'USDC', flag: '💵', name: 'USDC', rate: 1.1615 },
  { code: 'USDP', flag: '💰', name: 'USDP Stablecoin', rate: 1.1502 }
];

export function formatRate(rate: number, forDisplay: boolean = true): string {
  if (forDisplay) {
    return rate.toFixed(2);
  }
  // For calculations/internal use, keep full precision
  if (rate >= 100) {
    return rate.toFixed(2);
  } else if (rate >= 1) {
    return rate.toFixed(5);
  } else {
    return rate.toFixed(4);
  }
}

export function formatHint(rate: number): string {
  return rate.toFixed(2);
}

export function calculateConversion(baseRates: Record<string, number>, editedCode: string, newAmount: number): Record<string, number> {
  const baseRateForEdited = baseRates[editedCode];

  if (baseRateForEdited === undefined || baseRateForEdited === 0) {
    return { ...baseRates };
  }

  const impliedEUR = newAmount / baseRateForEdited;

  const newRates: Record<string, number> = {};

  Object.keys(baseRates).forEach(currency => {
    if (currency === editedCode) {
      newRates[currency] = newAmount;
    } else {
      newRates[currency] = impliedEUR * baseRates[currency];
    }
  });

  return newRates;
}

export function generateConversionHint(baseRates: Record<string, number>, baseCurrency: string = 'EUR'): Record<string, string> {
  const hints: Record<string, string> = {};

  Object.keys(baseRates).forEach(currency => {
    if (currency !== baseCurrency) {
      const rate = baseRates[currency];
      hints[currency] = `1 ${baseCurrency} = ${formatHint(rate)} ${currency}`;
    }
  });

  return hints;
}