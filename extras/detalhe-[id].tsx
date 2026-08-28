// Exemplo de ROTA DINÂMICA — [id].tsx
// Copie para: app/detalhe/[id].tsx    (crie a pasta "detalhe")
//
// Como chegar aqui de outra tela:
//   router.push('/detalhe/' + item.id);
// ou
//   router.push({ pathname: '/detalhe/[id]', params: { id: item.id } });

import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Observation } from '@/src/domain/entities/Observation';
import { container } from '@/src/factory/container';
import { colors } from '@/styles/colors';

export default function Detalhe() {
  // ⚠️ o parâmetro chega SEMPRE como string
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [obs, setObs] = useState<Observation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function carregar() {
      const todas = await container.listObservations.execute();
      setObs(todas.find((o) => o.id === id) ?? null);
      setLoading(false);
    }
    carregar();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.gray[900]} />
      </View>
    );
  }

  if (!obs) {
    return (
      <View style={styles.center}>
        <Text style={styles.info}>Observação não encontrada</Text>
        <Pressable style={styles.botao} onPress={() => router.back()}>
          <Text style={styles.botaoTexto}>Voltar</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* título DINÂMICO do header, vindo dos dados */}
      <Stack.Screen options={{ title: `Obs. ${obs.id.slice(0, 6)}` }} />

      <Image source={{ uri: obs.photo }} style={styles.foto} resizeMode="cover" />

      <View style={styles.info}>
        <View style={styles.linha}>
          <Ionicons name="location" size={16} color={colors.gray[500]} />
          <Text style={styles.texto}>
            {obs.coordinates.lat.toFixed(5)}, {obs.coordinates.long.toFixed(5)}
          </Text>
        </View>
        <Text style={styles.texto}>ID completo: {obs.id}</Text>
      </View>

      <Pressable style={styles.botao} onPress={() => router.back()}>
        <Text style={styles.botaoTexto}>Voltar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.gray[100] },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  foto: { width: '100%', height: 320, backgroundColor: colors.gray[200] },
  info: { padding: 16, gap: 8 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  texto: { fontSize: 14, color: colors.gray[600] },
  botao: {
    margin: 16,
    backgroundColor: colors.gray[900],
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  botaoTexto: { color: colors.gray[100], fontWeight: '700' },
});
