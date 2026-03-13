import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useLifecycleTrace } from '../hooks/use-lifecycle-trace';
import { INNER_CARD_HEIGHT, OUTER_CARD_HEIGHT } from '../utils/card-heights';

type Props = {
  label: 'OuterFallback' | 'InnerFallback';
  boundary: 'Outer' | 'Inner';
};

export function LoadingComponent({ label, boundary }: Props) {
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

const styles = StyleSheet.create({
  card: {
    borderRadius: 28,
    padding: 20,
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
});
