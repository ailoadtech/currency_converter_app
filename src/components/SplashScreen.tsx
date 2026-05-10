import { useEffect } from 'react';
import type { FC } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: FC<SplashScreenProps> = ({ onComplete }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="splash-screen">
      <img src="/images/logo.png" alt="Currency Converter" className="splash-logo" />
      <div className="splash-title">Currency Converter</div>
      <div className="splash-subtitle">Live exchange rates</div>
    </div>
  );
};