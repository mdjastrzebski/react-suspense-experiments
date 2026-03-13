import { Pressable, StyleSheet, Text } from 'react-native';
import { BoundaryStatus } from '../utils/app-types';

type Props = {
  label: string;
  status: BoundaryStatus;
  onPress: () => void;
  tone: 'outer' | 'inner';
};

export function ControlButton({ label, status, onPress, tone }: Props) {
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

const styles = StyleSheet.create({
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
});
