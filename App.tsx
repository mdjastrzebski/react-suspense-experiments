import * as React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { ControlButton } from './components/ControlButton';
import { LoadingComponent } from './components/LoadingComponent';
import { OuterContent } from './components/OuterContent';
import { PromiseData } from './utils/app-types';
import { logEvent } from './utils/log-event';

let promiseId = 0;

function createManualPromise(): { promise: Promise<PromiseData>; resolve: () => void } {
  let resolve: () => void = () => {};

  const id = promiseId++;
  const promise = new Promise<PromiseData>((_resolve) => {
    resolve = () => _resolve({ id });
  });

  return { promise, resolve };
}

export default function App() {
  const [outerPromise, setOuterPromise] = React.useState<Promise<PromiseData> | null>(null);
  const [innerPromise, setInnerPromise] = React.useState<Promise<PromiseData> | null>(null);
  const [isOuterSuspended, setIsOuterSuspended] = React.useState(false);
  const [isInnerSuspended, setIsInnerSuspended] = React.useState(false);

  const [shouldUseTransition, setShouldUseTransition] = React.useState(false);

  const outerResolveRef = React.useRef<() => void | null>(null);
  const innerResolveRef = React.useRef<() => void | null>(null);

  React.useEffect(() => {
    handleOuterPress();
    handleInnerPress();
  }, []);
    
  const handleOuterPress = () => {
    if (isOuterSuspended) {
      setIsOuterSuspended(false);
      setTimeout(() => {
        outerResolveRef.current?.();
      }, 0);
    } else {
      const { promise, resolve } = createManualPromise();
      outerResolveRef.current = resolve;
      setIsOuterSuspended(true);
      
      if (shouldUseTransition) {
        React.startTransition(() => {
          setOuterPromise(promise);
        });
      } else {
        setOuterPromise(promise);
      }
    }
  }

  const handleInnerPress = () => {
    if (isInnerSuspended) {
      setIsInnerSuspended(false);
      setTimeout(() => {
        innerResolveRef.current?.();
      }, 0);
    } else {
      const { promise, resolve } = createManualPromise();
      innerResolveRef.current = resolve;
      setIsInnerSuspended(true);
      
      if (shouldUseTransition) {
        React.startTransition(() => {
          setInnerPromise(promise);
        });
      } else {
        setInnerPromise(promise);
      }
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.screen}>
        <Text style={styles.eyebrow}>React Suspense Lab</Text>

        <View style={styles.controls}>
          <ControlButton
            label="Outer"
            loading={isOuterSuspended}
            onPress={handleOuterPress}
            tone="outer"
          />
          <ControlButton
            label="Inner"
            loading={isInnerSuspended}
            onPress={handleInnerPress}
            tone="inner"
          />
        </View>

        <View style={styles.transitionToggle}>
          <View style={styles.transitionCopy}>
            <Text style={styles.transitionLabel}>Use Transitions</Text>
          </View>
          <Switch
            value={shouldUseTransition}
            onValueChange={setShouldUseTransition}
            trackColor={{ false: '#cbd5e1', true: '#1f7a6b' }}
            thumbColor="#ffffff"
          />
        </View>

        <View style={styles.visualizer}>
          <React.Suspense
            fallback={
              <LoadingComponent
                label="OuterFallback"
                boundary="Outer"
              />
            }
          >
            {outerPromise ? <OuterContent
              outerPromise={outerPromise}
              innerPromise={innerPromise}
            /> : <Text>Not Loaded Yet</Text>}
          </React.Suspense>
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
  transitionToggle: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderColor: '#d1d5db',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  transitionCopy: {
    flex: 1,
    paddingRight: 16,
  },
  transitionLabel: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '700',
  },
  transitionHint: {
    color: '#475569',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  visualizer: {
    minHeight: 260,
  },
});
