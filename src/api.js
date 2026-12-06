import { useCallback, useEffect, useState } from 'react';
import { useStore } from './store';

// Mock "server". There is no real back end - this only adds a short delay so the
// loading state is visible, and it fails on purpose when the phone is offline or when
// the "server error" testing switch is on (Profile & Settings > Testing tools).
export function useLoad(deps = []) {
  const { online, demo } = useStore();
  const [status, setStatus] = useState('loading'); // loading | ok | offline | error
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setStatus('loading');
    const t = setTimeout(() => {
      if (!online) setStatus('offline');
      else if (demo.server) setStatus('error');
      else setStatus('ok');
    }, 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt, online, demo.server, ...deps]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);
  return { status, retry };
}
