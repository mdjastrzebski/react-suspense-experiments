import { BoundaryKey, BoundaryStatus, SuspenseResource } from './app-types';
import { logEvent } from './log-event';

type Deferred = {
  promise: Promise<void>;
  resolve: () => void;
};

export function createDeferred(): Deferred {
  let resolve: () => void = () => {};
  const promise = new Promise<void>((res) => {
    resolve = res;
  });

  return { promise, resolve };
}

export function createControllableSuspenseResource(
  label: BoundaryKey,
  notify: () => void,
): SuspenseResource {
  let status: BoundaryStatus = 'suspended';
  let cycle = 1;
  let pending = createDeferred();

  return {
    getStatus: () => status,
    read: () => {
      if (status === 'suspended') {
        throw pending.promise;
      }

      return { cycle };
    },
    resolve: () => {
      if (status === 'resolved') {
        return;
      }

      status = 'resolved';
      pending.resolve();
      logEvent(`${label} boundary resolved for cycle ${cycle}`);
      notify();
    },
    suspend: () => {
      if (status === 'suspended') {
        return;
      }

      cycle += 1;
      status = 'suspended';
      pending = createDeferred();
      logEvent(`${label} boundary suspended for cycle ${cycle}`);
      notify();
    },
  };
}
