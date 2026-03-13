import { Suspense, useEffect, useRef, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { ControlButton } from './components/ControlButton';
import { LoadingComponent } from './components/LoadingComponent';
import { OuterContent } from './components/OuterContent';
import { SuspenseResource } from './utils/app-types';
import { logEvent } from './utils/log-event';
import { createControllableSuspenseResource } from './utils/suspense-tools';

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
              <LoadingComponent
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
  visualizer: {
    minHeight: 260,
  },
});
