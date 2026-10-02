import { registerPlugin, Capacitor } from '@capacitor/core';

interface CalculatorOpenResult {
  opened: boolean;
  /** Package or URL that was used, for debugging. */
  detail?: string;
  /** True when the amount was copied to the clipboard. */
  copied?: boolean;
  /** The amount that was copied. */
  value?: string;
}

interface AppLauncherPluginApi {
  openCalculator(options?: { value?: string }): Promise<CalculatorOpenResult>;
}

/** Name of the button in the UI. The concrete app is chosen on the device. */
export const CALCULATOR_APP_NAME = 'Calculator';

const AppLauncher = registerPlugin<AppLauncherPluginApi>('AppLauncher');

/** True when the app runs in the Android (or iOS) Capacitor shell. */
export function isNativePlatform(): boolean {
  return Capacitor.isNativePlatform();
}

/**
 * Turns a displayed amount into a plain calculator value.
 *
 * Many calculators use "," as the decimal separator, so the dot is replaced
 * and the thousands separators are removed.
 */
export function toCalculatorValue(amount: number): string {
  if (!Number.isFinite(amount)) {
    return '0';
  }

  return amount.toFixed(2).replace(/\./g, ',');
}

/**
 * Copies the amount to the system clipboard.
 *
 * The value is plain text with a dot as decimal separator, so every app can
 * read it. Returns false when the browser or the WebView denied the access.
 */
export async function copyToClipboard(value: string): Promise<boolean> {
  if (value === '') {
    return false;
  }

  try {
    const clipboard = navigator.clipboard;

    if (clipboard && typeof clipboard.writeText === 'function') {
      await clipboard.writeText(value);
      return true;
    }
  } catch (error) {
    console.error('Could not copy the value with the clipboard API:', error);
  }

  // Older WebViews have no asynchronous clipboard API.
  try {
    const input = document.createElement('textarea');

    input.value = value;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    input.setSelectionRange(0, input.value.length);
    const copied = document.execCommand('copy');
    document.body.removeChild(input);

    return copied;
  } catch (error) {
    console.error('Could not copy the value with the fallback:', error);
    return false;
  }
}

/**
 * Copies the value to the clipboard and then opens the calculator app.
 *
 * Android has no standard API to pre-fill the calculator, so the value is put
 * on the clipboard first. The user pastes it into the calculator afterwards.
 * The copy step never blocks the open step.
 */
export async function openDeviceCalculator(
  amount?: number
): Promise<CalculatorOpenResult> {
  const hasAmount =
    typeof amount === 'number' && Number.isFinite(amount);

  const value = hasAmount ? toCalculatorValue(amount) : undefined;

  if (!isNativePlatform()) {
    return { opened: false, copied: false, value };
  }

  const copied = value === undefined ? false : await copyToClipboard(value);

  try {
    const result = await AppLauncher.openCalculator(value ? { value } : {});

    return { ...result, copied, value: value ?? result.value };
  } catch (error) {
    console.error('Could not open the device calculator:', error);
    return { opened: false, copied, value };
  }
}

/**
 * Fallback for a normal browser (desktop development, `npm run dev`).
 * The device calculator only exists on the phone, so the web build shows a
 * small arithmetic prompt instead of opening an app.
 */
export function openBrowserCalculator(amount?: number): void {
  const initial =
    typeof amount === 'number' && Number.isFinite(amount)
      ? toCalculatorValue(amount)
      : '';

  const expression = window.prompt('Calculator', initial);

  if (expression === null || expression.trim() === '') {
    return;
  }

  if (!/^[0-9+\-*/().,%\s]+$/.test(expression)) {
    window.alert('Only numbers and + - * / ( ) are allowed.');
    return;
  }

  const normalised = expression.replace(/,/g, '.');

  try {
    const result = Function(`"use strict"; return (${normalised});`)();

    if (typeof result === 'number' && Number.isFinite(result)) {
      window.alert(`${expression} = ${result}`);
    } else {
      window.alert('That is not a valid calculation.');
    }
  } catch {
    window.alert('That is not a valid calculation.');
  }
}
