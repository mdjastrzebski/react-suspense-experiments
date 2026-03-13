import { useEffect, useLayoutEffect, useRef } from 'react';

import { logEvent } from '../utils/log-event';

export function useLifecycleTrace(name: string, details?: string) {
  const hasCommittedRef = useRef(false);
  const suffix = details ? ` (${details})` : '';

  const renderPhase = hasCommittedRef.current ? 'update' : 'mount';
  logEvent(`Render ${name}: ${renderPhase}${suffix}`);

  useLayoutEffect(() => {
    logEvent(`  Layout effect ${name}${suffix}`);

    return () => {
      logEvent(`  Layout effect cleanup ${name}${suffix}`);
    };
  });

  useEffect(() => {
    logEvent(`  Effect ${name}${suffix}`);
    hasCommittedRef.current = true;

    return () => {
      logEvent(`  Effect cleanup ${name}${suffix}`);
    };
  });
}
