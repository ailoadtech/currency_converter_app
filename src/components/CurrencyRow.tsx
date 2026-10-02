import type { FC } from 'react';
import { useRef } from 'react';
import { CurrencyRate } from '../utils/calculations';
import { CalculatorButton } from './CalculatorButton';

interface CurrencyRowProps {
  currency: CurrencyRate;
  rate: number;
  isEditing: boolean;
  onEdit: (code: string, value: number) => void;
  onEditStart: (code: string) => void;
  onEditEnd: () => void;
  hintText: string;
  /** Opens the device calculator with this row's value. */
  onOpenCalculator: (code: string, amount: number) => void;
}

export const CurrencyRow: FC<CurrencyRowProps> = ({
  currency,
  rate,
  isEditing,
  onEdit,
  onEditStart,
  onEditEnd,
  hintText,
  onOpenCalculator
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const input = inputRef.current;
      if (input) {
        const value = parseFloat(input.value);
        onEdit(currency.code, value);
      }
      onEditEnd();
    } else if (e.key === 'Escape') {
      onEditEnd();
    }
  };

  const handleBlur = () => {
    const input = inputRef.current;
    if (input) {
      const value = parseFloat(input.value);
      onEdit(currency.code, value);
    }
    onEditEnd();
  };

  return (
    <div className="currency-row" style={{ justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '4px', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div className="currency-flag">{currency.flag}</div>
          <div className="currency-code">{currency.code}</div>
        </div>
        <div className="currency-hint">{hintText}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {isEditing ? (
          <input
            ref={inputRef}
            type="number"
            className="currency-rate"
            autoFocus
            defaultValue={rate}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            step="any"
            min="0"
            style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: 'var(--accent)',
              background: 'transparent',
              border: 'none',
              borderBottom: '2px solid var(--accent)',
              width: '140px',
              padding: '4px 8px',
              borderRadius: '6px',
              textAlign: 'right'
            }}
          />
        ) : (
          <div
            className="currency-rate"
            onClick={() => onEditStart(currency.code)}
            tabIndex={0}
            role="button"
            aria-label={`Edit ${currency.code} rate`}
            style={{ textAlign: 'right' }}
          >
            {rate.toFixed(2)}
          </div>
        )}
        {!isEditing && (
          <CalculatorButton
            amount={rate}
            currencyCode={currency.code}
            onOpen={() => onOpenCalculator(currency.code, rate)}
          />
        )}
      </div>
    </div>
  );
};