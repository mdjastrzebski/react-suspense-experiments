import { StyleSheet, Text, TextInput, View } from 'react-native';

import { useLifecycleTrace } from '../hooks/use-lifecycle-trace';
import { INNER_CARD_HEIGHT } from '../utils/card-heights';
import { SuspenseResource } from '../utils/app-types';

type Props = {
  resource: SuspenseResource;
};

export function InnerContent({ resource }: Props) {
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

const styles = StyleSheet.create({
  card: {
    borderRadius: 28,
    padding: 20,
  },
  innerCard: {
    backgroundColor: '#dbeafe',
    borderColor: '#2f5f98',
    borderWidth: 1,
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
});
