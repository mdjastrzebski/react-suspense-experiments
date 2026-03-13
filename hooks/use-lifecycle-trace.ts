import { useEffect, useLayoutEffect, useRef } from 'react';

import { logEvent } from '../utils/log-event';

export function useLifecycleTrace(name: string, details?: string) {
  const hasCommittedRef = useRef(false);
  const suffix = details ? ` | ${details}` : '';

  const renderPhase = hasCommittedRef.current ? 'update' : 'mount';
  logEvent(`${name}: render (${renderPhase})${suffix}`);

  useLayoutEffect(() => {
    const effectPhase = hasCommittedRef.current ? 'update' : 'mount';
    logEvent(`${name}: layout effect (${effectPhase})${suffix}`);

    return () => {
      logEvent(`${name}: layout effect cleanup${suffix}`);
    };
  });

  useEffect(() => {
    const effectPhase = hasCommittedRef.current ? 'update' : 'mount';
    logEvent(`${name}: effect (${effectPhase})${suffix}`);
    hasCommittedRef.current = true;

    return () => {
      logEvent(`${name}: effect cleanup${suffix}`);
    };
  });
}
