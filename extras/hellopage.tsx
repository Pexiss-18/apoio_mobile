// Copie para: app/(drawer)/hellopage.tsx
// Depois registre em app/(drawer)/_layout.tsx (veja snippets-de-layout.md)
//
// Exemplo mínimo de uma tela extra no menu lateral (Drawer).

import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/styles/colors';

export default function Hello() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Hello World!</Text>
      <Text style={styles.hint}>Tela extra dentro do Drawer</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.gray[100],
  },
  text: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.gray[900],
  },
  hint: {
    fontSize: 14,
    color: colors.gray[500],
  },
});
