import type { FC } from 'react';
import { CalculatorButton } from './CalculatorButton';

interface TimestampHeaderProps {
  date: string;
  time: string;
  onReload: () => void;
  isLoading: boolean;
  /** Opens the calculator app that is installed on the device. */
  onOpenCalculator?: () => void;
}

export const TimestampHeader: FC<TimestampHeaderProps> = ({
  date,
  time,
  onReload,
  isLoading,
  onOpenCalculator
}) => {
  return (
    <div className="timestamp-container" style={{ justifyContent: 'space-between' }}>
      <span>Updated: {date} {time}</span>
      <div className="timestamp-actions">
        <CalculatorButton onOpen={onOpenCalculator} />
        <button
          onClick={onReload}
          disabled={isLoading}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--accent)',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            padding: '8px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            opacity: isLoading ? 0.6 : 1,
            transition: 'transform 0.2s ease'
          }}
          aria-label="Refresh exchange rates"
        >
          {isLoading ? (
          <svg
            className="spinner"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ width: '18px', height: '18px' }}
          >
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="31.4 31.4" />
          </svg>
        ) : (
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M23 4V10H17"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M1 20V14H7"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M3.51 9.00001C4.017 6.72 5.882 5 8 5H8.01C9.24 5 10.49 5.58 11.26 6.54L12.94 9.00001C14.34 7.89 16.34 7.34 18 7.34C21 7.34 23 9.34 23 12.34C23 15.34 21 17.34 18 17.34C16.56 17.34 15.21 16.92 14.26 16.08L12.59 17.44C13.23 18.32 13.9 19 14.66 19C15.76 19 16.77 18.42 17.38 17.5L20 16.63C18.1 14.18 18.1 10.54 20 8.09001L17.38 7.22001C16.77 6.30001 15.76 5.72001 14.66 5.72001C13.56 5.72001 12.81 6.30001 12.26 7.16002L11.26 5.79002C10.954 5.17002 10.49 4.75002 10 4.75002C7.88 4.75002 5.988 6.48 4 8.46002"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
};