import React, {
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

type BoundaryKey = 'outer' | 'inner';
type BoundaryStatus = 'suspended' | 'resolved';

type Deferred = {
  promise: Promise<void>;
  resolve: () => void;
};

type SuspenseResource = {
  getStatus: () => BoundaryStatus;
  read: () => { cycle: number };
  resolve: () => void;
  suspend: () => void;
};

const INNER_CARD_HEIGHT = 210;
const OUTER_CARD_HEIGHT = 420;

function createDeferred(): Deferred {
  let resolve: () => void = () => {};
  const promise = new Promise<void>((res) => {
    resolve = res;
  });

  return { promise, resolve };
}

function logEvent(message: string) {
  console.log(`[suspense-lab] ${message}`);
}

function createControllableSuspenseResource(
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

function useLifecycleTrace(name: string, details?: string) {
  const renderPassRef = useRef(0);
  const hasCommittedRef = useRef(false);
  const suffix = details ? ` | ${details}` : '';

  renderPassRef.current += 1;
  const renderPhase = hasCommittedRef.current ? 'update' : 'mount';
  logEvent(`${name}: render (${renderPhase}, pass ${renderPassRef.current})${suffix}`);

  useLayoutEffect(() => {
    const effectPhase = hasCommittedRef.current ? 'update' : 'mount';
    logEvent(`${name}: layout effect (${effectPhase})${suffix}`);

    return () => {
      logEvent(`${name}: layout cleanup${suffix}`);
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

function ControlButton({
  label,
  status,
  onPress,
  tone,
}: {
  label: string;
  status: BoundaryStatus;
  onPress: () => void;
  tone: 'outer' | 'inner';
}) {
  const action = status === 'resolved' ? 'Suspend' : 'Resolve';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        tone === 'outer' ? styles.outerButton : styles.innerButton,
        pressed && styles.buttonPressed,
      ]}
    >
      <Text style={styles.buttonTitle}>
        {action} {label}
      </Text>
    </Pressable>
  );
}

function LoadingCard({
  label,
  boundary,
}: {
  label: 'OuterFallback' | 'InnerFallback';
  boundary: 'Outer' | 'Inner';
}) {
  useLifecycleTrace(label);

  return (
    <View
      style={[
        styles.card,
        styles.loadingCard,
        boundary === 'Outer' ? styles.outerLoadingCard : styles.innerLoadingCard,
      ]}
    >
      <Text style={styles.cardTitle}>{boundary} Fallback</Text>
      <Text style={styles.cardState}>Suspended</Text>
      <ActivityIndicator
        size="small"
        color="#d97706"
        style={styles.fallbackSpinner}
      />
    </View>
  );
}

function InnerContent({ resource }: { resource: SuspenseResource }) {
  const data = resource.read();

  useLifecycleTrace('InnerContent', `cycle ${data.cycle}`);

  return (
    <View style={[styles.card, styles.innerCard]}>
      <Text style={styles.cardTitle}>Inner</Text>
      <Text style={styles.cardState}>Loaded</Text>
      <TextInput
        defaultValue=""
        placeholder="Type here to observe native state"
        placeholderTextColor="#64748b"
        style={styles.input}
      />
    </View>
  );
}

function OuterContent({
  outerResource,
  innerResource,
}: {
  outerResource: SuspenseResource;
  innerResource: SuspenseResource;
}) {
  const data = outerResource.read();

  useLifecycleTrace('OuterContent', `cycle ${data.cycle}`);

  return (
    <View style={[styles.card, styles.outerCard]}>
      <Text style={styles.cardTitle}>Outer</Text>
      <Text style={styles.cardState}>Loaded</Text>
      <TextInput
        defaultValue=""
        placeholder="Type here to observe native state"
        placeholderTextColor="#64748b"
        style={styles.input}
      />

      <View style={styles.innerBoundaryWrap}>
        <Suspense
          fallback={
            <LoadingCard
              label="InnerFallback"
              boundary="Inner"
            />
          }
        >
          <InnerContent resource={innerResource} />
        </Suspense>
      </View>
    </View>
  );
}

export default function App() {
  const [, forceUpdate] = useState(0);
  const resourcesRef = useRef<{
    inner: SuspenseResource;
    outer: SuspenseResource;
  } | null>(null);

  if (!resourcesRef.current) {
    const notify = () => forceUpdate((value) => value + 1);
    resourcesRef.current = {
      outer: createControllableSuspenseResource('outer', notify),
      inner: createControllableSuspenseResource('inner', notify),
    };
  }

  const resources = resourcesRef.current;
  const outerStatus = resources.outer.getStatus();
  const innerStatus = resources.inner.getStatus();

  useEffect(() => {
    logEvent('outer boundary starts suspended at cycle 1');
    logEvent('inner boundary starts suspended at cycle 1');
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.screen}>
        <Text style={styles.eyebrow}>React Suspense Lab</Text>

        <View style={styles.controls}>
          <ControlButton
            label="Outer"
            status={outerStatus}
            onPress={() => {
              if (outerStatus === 'resolved') {
                resources.outer.suspend();
                return;
              }

              resources.outer.resolve();
            }}
            tone="outer"
          />
          <ControlButton
            label="Inner"
            status={innerStatus}
            onPress={() => {
              if (innerStatus === 'resolved') {
                resources.inner.suspend();
                return;
              }

              resources.inner.resolve();
            }}
            tone="inner"
          />
        </View>

        <View style={styles.visualizer}>
          <Suspense
            fallback={
              <LoadingCard
                label="OuterFallback"
                boundary="Outer"
              />
            }
          >
            <OuterContent
              outerResource={resources.outer}
              innerResource={resources.inner}
            />
          </Suspense>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5efe4',
  },
  screen: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 32,
    gap: 18,
  },
  eyebrow: {
    color: '#8c5a1a',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  controls: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    alignItems: 'center',
    borderRadius: 18,
    flex: 1,
    minHeight: 60,
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
  },
  outerButton: {
    backgroundColor: '#1f7a6b',
  },
  innerButton: {
    backgroundColor: '#2f5f98',
  },
  buttonPressed: {
    opacity: 0.88,
  },
  buttonTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },
  visualizer: {
    minHeight: 260,
  },
  card: {
    borderRadius: 28,
    padding: 20,
  },
  outerCard: {
    backgroundColor: '#d7f1eb',
    borderColor: '#1f7a6b',
    borderWidth: 1,
    minHeight: OUTER_CARD_HEIGHT,
  },
  innerCard: {
    backgroundColor: '#dbeafe',
    borderColor: '#2f5f98',
    borderWidth: 1,
    minHeight: INNER_CARD_HEIGHT,
  },
  loadingCard: {
    alignItems: 'center',
    backgroundColor: '#fff7ed',
    borderColor: '#f59e0b',
    borderWidth: 1,
    justifyContent: 'center',
  },
  outerLoadingCard: {
    minHeight: OUTER_CARD_HEIGHT,
  },
  innerLoadingCard: {
    minHeight: INNER_CARD_HEIGHT,
  },
  cardTitle: {
    color: '#0f172a',
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 36,
    textAlign: 'center',
  },
  cardState: {
    color: '#334155',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  fallbackSpinner: {
    marginTop: 16,
  },
  input: {
    backgroundColor: '#ffffff',
    borderColor: '#cbd5e1',
    borderRadius: 14,
    borderWidth: 1,
    color: '#0f172a',
    fontSize: 14,
    marginTop: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  innerBoundaryWrap: {
    marginTop: 18,
  },
});
