export type BoundaryKey = 'outer' | 'inner';
export type BoundaryStatus = 'suspended' | 'resolved';

export type SuspenseResource = {
  getStatus: () => BoundaryStatus;
  read: () => { cycle: number };
  resolve: () => void;
  suspend: () => void;
};
