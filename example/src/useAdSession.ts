import { useCallback, useState } from 'react';
import { Keyboard } from 'react-native';
import type { WortiseRevenueData } from '@wortise/react-native-sdk';

const MAX_EVENTS = 30;

export type AdStatus =
  | 'Idle'
  | 'Loading…'
  | 'Loaded'
  | 'Dismissed'
  | 'Failed to load'
  | 'Failed to show'
  | 'Invalid ad unit ID';

export type AdSession = ReturnType<typeof useAdSession>;

export function useAdSession(initialAdUnitId: string) {
  const [adUnitId, setAdUnitId] = useState(initialAdUnitId);
  const [events, setEvents] = useState<string[]>([]);
  const [status, setStatus] = useState<AdStatus>('Idle');

  const clearEvents = useCallback(() => setEvents([]), []);

  const logEvent = useCallback((message: string) => {
    const time = new Date().toTimeString().slice(0, 8);

    setEvents(current => [`${time}  ${message}`, ...current].slice(0, MAX_EVENTS));
  }, []);

  const logRevenue = useCallback(
    ({ revenue, source }: WortiseRevenueData) =>
      logEvent(
        `Revenue — value: ${revenue.value} ${revenue.currency ?? 'n/a'}, ` +
          `precision: ${revenue.precision ?? 'n/a'}, source: ${source ?? 'n/a'}`,
      ),
    [logEvent],
  );

  const start = (value: string, load: (adUnitId: string) => void) => {
    const trimmed = value.trim();

    if (!trimmed) {
      setStatus('Invalid ad unit ID');
      return;
    }

    Keyboard.dismiss();
    setStatus('Loading…');
    load(trimmed);
  };

  return {
    adUnitId,
    clearEvents,
    events,
    logEvent,
    logRevenue,
    setAdUnitId,
    setStatus,
    start,
    status,
  };
}
