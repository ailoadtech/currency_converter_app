import { useState, type FC } from 'react';
import {
  openDeviceCalculator,
  openBrowserCalculator,
  isNativePlatform,
  toCalculatorValue
} from '../services/appLauncher';

interface CalculatorButtonProps {
  /**
   * Amount that is copied to the clipboard before the calculator opens.
   * Omit it to open the calculator without a value.
   */
  amount?: number;
  /** Currency code of the amount, used for the accessibility label. */
  currencyCode?: string;
  /** Notifies the app after the calculator was opened. */
  onOpen?: () => void;
}

/** How long the copy feedback stays visible, in milliseconds. */
const FEEDBACK_DURATION = 2500;

/**
 * Small round button shown behind a currency value.
 *
 * It copies the value to the clipboard and then opens the calculator app that
 * is installed on the device. The user pastes the value in the app himself.
 */
export const CalculatorButton: FC<CalculatorButtonProps> = ({
  amount,
  currencyCode,
  onOpen
}) => {
  const [isBusy, setIsBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const label = currencyCode
    ? `Copy the ${currencyCode} value and open the calculator`
    : 'Open the calculator app';

  const handleClick = async () => {
    if (isBusy) return;

    setIsBusy(true);
    setFeedback(null);

    try {
      if (isNativePlatform()) {
        const result = await openDeviceCalculator(amount);

        if (amount !== undefined && result.copied) {
          setFeedback(`Copied ${result.value} - paste it in the calculator`);
        } else if (amount !== undefined) {
          setFeedback('Copied failed - copy the value manually');
        }

        if (!result.opened) {
          window.alert('No calculator app was found on this device.');
        }
      } else {
        openBrowserCalculator(amount);
      }

      onOpen?.();
    } finally {
      setIsBusy(false);

      if (amount !== undefined) {
        window.setTimeout(() => setFeedback(null), FEEDBACK_DURATION);
      }
    }
  };

  const title = currencyCode
    ? `Copy the ${toCalculatorValue(amount ?? 0)} value and open the calculator`
    : 'Open calculator';

  return (
    <button
      type="button"
      className="calculator-btn"
      onClick={handleClick}
      disabled={isBusy}
      aria-label={label}
      title={title}
    >
      <span className="calculator-btn-icon">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="4" y="2" width="16" height="20" rx="2" stroke="currentColor" strokeWidth="2" />
          <path d="M8 6H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M8 11H8.01M12 11H12.01M16 11H16.01M8 15H8.01M12 15H12.01M16 15H16.01M8 19H8.01M12 19H12.01M16 19H16.01"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        {feedback && <span className="calculator-feedback">{feedback}</span>}
      </span>
    </button>
  );
};
