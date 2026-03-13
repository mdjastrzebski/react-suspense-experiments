import * as React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { ControlButton } from './components/ControlButton';
import { LoadingComponent } from './components/LoadingComponent';
import { OuterContent } from './components/OuterContent';
import { PromiseData } from './utils/app-types';
import { logEvent } from './utils/log-event';

const AUTO_RESOLVE_DELAY_MS = 3000;

let promiseId = 0;

function createAutoResolvingPromise(onResolve?: () => void): Promise<PromiseData> {
  const promise = new Promise<PromiseData>((resolve) => {
    setTimeout(() => {
      resolve({ id: promiseId++ });
      if (onResolve) {
        onResolve();
      }
    }, AUTO_RESOLVE_DELAY_MS);
  });
  return promise;
}

export default function App() {
  const [shouldUseTransition, setShouldUseTransition] = React.useState(false);
  const [isOuterButtonDisabled, setIsOuterButtonDisabled] = React.useState(true);
  const [isInnerButtonDisabled, setIsInnerButtonDisabled] = React.useState(true);
  const [outerPromise, setOuterPromise] = React.useState<Promise<PromiseData>>(() => createAutoResolvingPromise(() => setIsOuterButtonDisabled(false)));
  const [innerPromise, setInnerPromise] = React.useState<Promise<PromiseData>>(() => createAutoResolvingPromise(() => setIsInnerButtonDisabled(false)));

  React.useEffect(() => {
    logEvent('outer boundary starts loading at cycle 1');
    logEvent('inner boundary starts loading at cycle 1');
  }, []);
  
  const suspendOuter = () => {
    const newPromise = createAutoResolvingPromise(() => {
      setIsOuterButtonDisabled(false);
    });

    setIsOuterButtonDisabled(true);
    if (shouldUseTransition) {
      React.startTransition(() => {
        setOuterPromise(newPromise);
      });
    } else {
      setOuterPromise(newPromise);
    } 

    logEvent('outer boundary starts loading');
  }

  const suspendInner = () => {
    const newPromise = createAutoResolvingPromise(() => {
      setIsInnerButtonDisabled(false);
    });
    
    setIsInnerButtonDisabled(true); 
    if (shouldUseTransition) {
      React.startTransition(() => {
        setInnerPromise(newPromise);
      });
    } else {
      setInnerPromise(newPromise);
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
            loading={isOuterButtonDisabled}
            onPress={suspendOuter}
            tone="outer"
          />
          <ControlButton
            label="Inner"
            loading={isInnerButtonDisabled}
            onPress={suspendInner}
            tone="inner"
          />
        </View>

        <View style={styles.transitionToggle}>
          <View style={styles.transitionCopy}>
            <Text style={styles.transitionLabel}>Use transition on suspend</Text>
            <Text style={styles.transitionHint}>
              Keep revealed content visible while the async load is pending.
            </Text>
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
            <OuterContent
              outerPromise={outerPromise}
              innerPromise={innerPromise}
            />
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
