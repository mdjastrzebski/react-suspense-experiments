import { Pressable, StyleSheet, Text } from 'react-native';

type Props = {
  label: string;
loading: boolean;
  onPress: () => void;
  tone: 'outer' | 'inner';
};

export function ControlButton({ label, loading, onPress, tone }: Props) {
  const title = loading ? 'Loading...' : `Suspend ${label}`;

  return (
    <Pressable
      disabled={loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        tone === 'outer' ? styles.outerButton : styles.innerButton,
        loading && styles.buttonDisabled,
        pressed && styles.buttonPressed,
      ]}
    >
      <Text style={styles.buttonTitle}>{title}</Text>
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
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },
});
