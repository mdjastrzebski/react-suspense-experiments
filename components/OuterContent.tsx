import { Suspense, use } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { useLifecycleTrace } from '../hooks/use-lifecycle-trace';
import { OUTER_CARD_HEIGHT } from '../utils/card-heights';
import { PromiseData } from '../utils/app-types';
import { InnerContent } from './InnerContent';
import { LoadingComponent } from './LoadingComponent';

type Props = {
  outerPromise: Promise<PromiseData>;
  innerPromise: Promise<PromiseData> | null;
};

export function OuterContent({ outerPromise, innerPromise }: Props) {
  const data = use(outerPromise);

  useLifecycleTrace('OuterContent', `promise ${data.id}`);

  return (
    <View style={[styles.card, styles.outerCard]}>
      <Text style={styles.cardTitle}>Outer</Text>
      <Text style={styles.cardState}>Loaded ({data.id})</Text>
      <TextInput
        defaultValue=""
        placeholder="Type here to observe native state"
        placeholderTextColor="#64748b"
        style={styles.input}
      />

      <View style={styles.innerBoundaryWrap}>
        <Suspense
          fallback={
            <LoadingComponent
              label="InnerFallback"
              boundary="Inner"
            />
          }
        >
          {innerPromise ? <InnerContent dataPromise={innerPromise} /> : null}
        </Suspense>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
