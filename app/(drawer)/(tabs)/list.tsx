// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  ABA "LISTA" — mostra as observações salvas em cards                     ║
// ║  Arquivo: app/(drawer)/(tabs)/list.tsx                                   ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// ESTA TELA TEM 3 ESTADOS:
//   1. loading                    -> "Carregando..."
//   2. lista vazia                -> ícone + "Nenhuma observação registrada"
//   3. tem dados                  -> a FlatList com os cards
//
// O CONCEITO-CHAVE DESTE ARQUIVO: useFocusEffect.
// É ele que faz a foto nova aparecer aqui sem você recarregar o app.

import { Ionicons } from '@expo/vector-icons';

// ⚠️ Neste projeto o useFocusEffect vem de '@react-navigation/native'.
//    (no App-Mobile-master ele é importado de 'expo-router' — os dois
//     funcionam, é o mesmo hook re-exportado)
import { useFocusEffect } from '@react-navigation/native';

import { useCallback, useState } from 'react';
import { FlatList, Image, StyleSheet, Text, View } from 'react-native';

// Importa a ENTIDADE só pra usar como TIPO do estado. Isso é permitido:
// a tela pode CONHECER o formato do dado, ela só não pode CRIAR entidades.
import { Observation } from '@/src/domain/entities/Observation';
import { container } from '@/src/factory/container';
import { colors } from '@/styles/colors';

export default function List() {

  // ── ESTADO ──────────────────────────────────────────────────────────
  // <Observation[]> = o array é tipado. O TypeScript agora sabe que cada
  // item tem .id, .photo e .coordinates — e te dá autocomplete.
  const [observations, setObservations] = useState<Observation[]>([]);

  // Começa em true: já entra na tela mostrando "Carregando..."
  const [loading, setLoading] = useState(true);

  // ══════════════════════════════════════════════════════════════════════
  //  CARREGAR OS DADOS
  // ══════════════════════════════════════════════════════════════════════
  //
  // useCallback MEMORIZA a função. Sem ele, uma função NOVA seria criada a
  // cada renderização, o useFocusEffect veria "a dependência mudou" e
  // dispararia de novo — criando um LOOP INFINITO de recarregamentos.
  //
  // O [] no fim = "esta função não depende de nada, nunca precisa ser
  // recriada".
  const load = useCallback(async () => {
    setLoading(true);

    // ⭐ A tela fala com o container, e só. Nada de repositório aqui.
    const data = await container.listObservations.execute();

    // ⚠️ O SPREAD [...data] É IMPORTANTE:
    //    o React compara REFERÊNCIAS pra decidir se re-renderiza.
    //    Passar o mesmo array de novo não dispararia atualização nenhuma.
    //    O [...] cria um array novo, então o React percebe a mudança.
    setObservations([...data]);

    setLoading(false);
  }, []);

  // ══════════════════════════════════════════════════════════════════════
  //  ⭐ useFocusEffect — O HOOK QUE FAZ ESTA TELA FUNCIONAR
  // ══════════════════════════════════════════════════════════════════════
  //
  //   useEffect(..., [])   -> roda UMA VEZ, quando a tela é montada
  //   useFocusEffect(...)  -> roda TODA VEZ que a tela GANHA FOCO
  //
  // POR QUE isso importa aqui:
  //   Numa navegação por abas, as telas NÃO são destruídas quando você troca
  //   de aba — elas ficam vivas em segundo plano. Com useEffect, você
  //   carregaria a lista uma vez e ela ficaria congelada pra sempre:
  //   você salvaria uma foto na aba Registrar, voltaria pra cá e não veria
  //   nada de novo.
  //
  //   Com useFocusEffect, toda vez que você toca na aba "Lista" o load()
  //   roda de novo e busca os dados atualizados.
  //
  // ⚠️ O useCallback aqui dentro é OBRIGATÓRIO — o useFocusEffect exige uma
  //    função memorizada, senão entra em loop.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  // ══════════════════════════════════════════════════════════════════════
  //  COMO DESENHAR UM ITEM DA LISTA
  // ══════════════════════════════════════════════════════════════════════
  //
  // Esta função é chamada pela FlatList UMA VEZ PRA CADA item do array.
  // A FlatList entrega um objeto { item, index } — aqui desestruturamos
  // só o "item" com { item }: { item: Observation }.
  const renderItem = ({ item }: { item: Observation }) => (
    <View style={styles.card}>

      {/* A foto salva. item.photo é o caminho tipo "file:///..." */}
      <Image source={{ uri: item.photo }} style={styles.image} />

      <View style={styles.info}>
        <Text style={styles.id} numberOfLines={1}>
          {/* slice(0, 8) = mostra só os 8 primeiros caracteres do UUID.
              O ID completo é gigante: "3f2b8c1a-9d4e-4f7a-b2c3-1e5d6a7b8c9d" */}
          ID: {item.id.slice(0, 8)}...
        </Text>

        <View style={styles.coordsRow}>
          <Ionicons name="location" size={14} color={colors.gray[500]} />
          <Text style={styles.coords}>
            {/* ⚠️ AQUI É "lat" E "long" (o nosso Value Object).
                Se você escrever item.coordinates.latitude o TypeScript
                acusa: Property 'latitude' does not exist. */}
            {item.coordinates.lat.toFixed(5)}, {item.coordinates.long.toFixed(5)}
          </Text>
        </View>
      </View>
    </View>
  );

  // ══════════════════════════════════════════════════════════════════════
  //  ESTADO 1 — carregando
  // ══════════════════════════════════════════════════════════════════════
  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.empty}>Carregando...</Text>
      </View>
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  //  ESTADO 2 — lista vazia (empty state)
  // ══════════════════════════════════════════════════════════════════════
  // Boa prática de UX: nunca deixe uma tela em branco. Explique o que houve
  // e diga o que o usuário deve fazer.
  if (observations.length === 0) {
    return (
      <View style={styles.center}>
        <Ionicons name="images-outline" size={48} color={colors.gray[400]} />
        <Text style={styles.empty}>Nenhuma observação registrada</Text>
        <Text style={styles.hint}>Vá em Registrar e capture uma foto</Text>
      </View>
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  //  ESTADO 3 — a lista de verdade
  // ══════════════════════════════════════════════════════════════════════
  return (
    <View style={styles.container}>
      {/* FlatList vs ScrollView + map():
          A FlatList é "virtualizada" — ela só renderiza os itens VISÍVEIS
          na tela. Com 1000 fotos, um ScrollView travaria; a FlatList não. */}
      <FlatList
        data={observations}                       // 1. o array

        // 2. ⚠️ keyExtractor é OBRIGATÓRIO. O React usa essa chave pra saber
        //    qual item é qual quando a lista muda. Sem ele vem o warning:
        //    "Each child in a list should have a unique key prop"
        keyExtractor={(item) => item.id}

        renderItem={renderItem}                   // 3. como desenhar cada um

        // Estilo aplicado ao CONTEÚDO de dentro (não à lista em si).
        // ⚠️ Usar style={} em vez de contentContainerStyle={} aqui é um
        //    erro comum — o padding não funcionaria direito.
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray[100],
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 8,
    backgroundColor: colors.gray[100],
  },
  list: {
    padding: 16,
    gap: 12,                    // espaço ENTRE os cards
  },
  card: {
    flexDirection: 'row',       // foto à esquerda, textos à direita
    backgroundColor: 'white',
    borderRadius: 12,
    overflow: 'hidden',         // ⚠️ faz a foto respeitar o borderRadius
                                //    (sem isso os cantos da imagem vazam)
    elevation: 2,               // sombra Android
    shadowColor: colors.gray[900],  // sombra iOS
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  image: {
    width: 100,
    height: 100,                // ⚠️ <Image> SEMPRE precisa de dimensão
    backgroundColor: colors.gray[200],   // cinza enquanto a foto carrega
  },
  info: {
    flex: 1,                    // ocupa todo o espaço ao lado da foto
    padding: 12,
    justifyContent: 'center',
    gap: 6,
  },
  id: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.gray[900],
  },
  coordsRow: {
    flexDirection: 'row',       // ícone de pin + texto lado a lado
    alignItems: 'center',
    gap: 4,
  },
  coords: {
    fontSize: 12,
    color: colors.gray[600],
  },
  empty: {
    fontSize: 16,
    color: colors.gray[600],
    textAlign: 'center',
    marginTop: 12,
  },
  hint: {
    fontSize: 12,
    color: colors.gray[500],
  },
});

// ─────────────────────────────────────────────────────────────────────────
// SE O PROFESSOR PEDIR "toque no card pra abrir os detalhes":
//
//   1. importe:  import { useRouter } from 'expo-router';
//                import { Pressable } from 'react-native';
//   2. const router = useRouter();
//   3. troque a <View style={styles.card}> do renderItem por:
//
//        <Pressable style={styles.card} onPress={() => router.push('/detalhe/' + item.id)}>
//          ...
//        </Pressable>
//
//   4. crie app/detalhe/[id].tsx  -> o arquivo pronto está em
//      EXTRAS/detalhe-[id].tsx
// ─────────────────────────────────────────────────────────────────────────
