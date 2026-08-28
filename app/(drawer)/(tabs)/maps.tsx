// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  ABA "MAPA" — mostra um pin pra cada observação registrada               ║
// ║  Arquivo: app/(drawer)/(tabs)/maps.tsx                                   ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// O QUE ESTA TELA FAZ:
//   1. pede o GPS pra centralizar o mapa onde o usuário está
//      (se falhar, usa São Paulo como fallback — o app não pode travar)
//   2. busca as observações pelo container
//   3. desenha um <Marker> pra cada uma

import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import * as Location from 'expo-location';
import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

// react-native-maps: no Android usa o Google Maps, no iOS usa o Apple Maps.
// MapView = o mapa. Marker = o "pin" cravado numa coordenada.
import MapView, { Marker } from 'react-native-maps';

import { Observation } from '@/src/domain/entities/Observation';
import { container } from '@/src/factory/container';
import { colors } from '@/styles/colors';

// ┌─ TYPE ALIAS ───────────────────────────────────────────────────────────┐
// Cria um "apelido" de tipo pra não repetir esse objeto em 3 lugares.
// A "Region" é o que o mapa entende por "área visível".
//
// ⚠️ AQUI OS NOMES SÃO "latitude"/"longitude" — é o formato que a BIBLIOTECA
//    react-native-maps exige. Não confunda com o "lat"/"long" do nosso
//    Value Object. Você vai ver a tradução acontecendo lá embaixo.
// └────────────────────────────────────────────────────────────────────────┘
type Region = {
  latitude: number;
  longitude: number;
  latitudeDelta: number;    // "quantos graus de latitude cabem na tela"
  longitudeDelta: number;   // quanto MENOR o delta, mais PERTO o zoom
};

// Plano B: se o GPS negar ou falhar, o mapa abre em São Paulo em vez de
// ficar travado carregando pra sempre. Sempre tenha um fallback.
const FALLBACK_REGION: Region = {
  latitude: -23.5505,
  longitude: -46.6333,
  latitudeDelta: 0.1,
  longitudeDelta: 0.1,
};

export default function MapsScreen() {

  const [observations, setObservations] = useState<Observation[]>([]);
  const [region, setRegion] = useState<Region | null>(null);   // null = ainda não sabe onde centralizar
  const [loading, setLoading] = useState(true);

  // ══════════════════════════════════════════════════════════════════════
  //  CARREGAR: primeiro a posição, depois as observações
  // ══════════════════════════════════════════════════════════════════════
  const load = useCallback(async () => {
    setLoading(true);

    // ── PARTE 1: onde centralizar o mapa? ───────────────────────────
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status === 'granted') {
        const pos = await Location.getCurrentPositionAsync({});
        setRegion({
          // 🔴 TRADUÇÃO: a lib de GPS usa "latitude", e o mapa TAMBÉM.
          //    Aqui os dois batem, então é cópia direta.
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          latitudeDelta: 0.05,     // zoom mais fechado que o fallback
          longitudeDelta: 0.05,
        });
      } else {
        setRegion(FALLBACK_REGION);   // negou a permissão -> São Paulo
      }
    } catch {
      setRegion(FALLBACK_REGION);     // deu erro no GPS -> São Paulo
    }

    // ── PARTE 2: buscar as observações ──────────────────────────────
    // ⭐ De novo: só o container.
    const data = await container.listObservations.execute();
    setObservations([...data]);       // spread pra forçar o re-render

    // ── PARTE 3: se não pegou o GPS mas tem observação, centraliza na 1ª ──
    if (data.length > 0 && !region) {
      // "prev ?? {...}" = se já existe um valor, mantém; senão usa o novo.
      // Usar a forma de função (prev => ...) garante ler o valor MAIS ATUAL
      // do estado, evitando o problema de "closure velha".
      setRegion((prev) =>
        prev ?? {
          // 🔴 AQUI ESTÁ A TRADUÇÃO IMPORTANTE:
          //    do NOSSO domínio (lat/long) pro formato do MAPA (latitude/longitude)
          latitude: data[0].coordinates.lat,
          longitude: data[0].coordinates.long,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }
      );
    }

    setLoading(false);
  }, []);

  // Recarrega toda vez que a aba ganha foco — igual à tela de Lista.
  // Assim, uma foto registrada agora aparece como pin ao voltar pra cá.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  // ══════════════════════════════════════════════════════════════════════
  //  ESTADO 1 — carregando
  // ══════════════════════════════════════════════════════════════════════
  // ⚠️ Só renderiza o mapa DEPOIS de ter uma região. Renderizar <MapView>
  //    com initialRegion={null} dá erro.
  if (loading || !region) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.gray[900]} />
        <Text style={styles.hint}>Carregando mapa...</Text>
      </View>
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  //  ESTADO 2 — o mapa
  // ══════════════════════════════════════════════════════════════════════
  return (
    <View style={styles.container}>

      <MapView
        // ⚠️ O MapView PRECISA de width e height explícitos.
        //    Sem isso a tela fica BRANCA — erro clássico.
        style={styles.map}

        // "initialRegion" (e não "region") = define só a posição INICIAL.
        // Depois o usuário arrasta livremente e o app não força a volta.
        // Se usasse "region", o mapa seria controlado e voltaria sozinho.
        initialRegion={region}

        showsUserLocation        // desenha a bolinha azul do "você está aqui"
        showsMyLocationButton    // botão de recentralizar (só Android)
      >

        {/* ── OS PINS ────────────────────────────────────────────────────
            .map() percorre o array e devolve UM <Marker> pra cada item.
            É o equivalente do renderItem da FlatList, feito na mão. */}
        {observations.map((obs) => (
          <Marker
            // ⚠️ key OBRIGATÓRIA em qualquer lista feita com .map()
            key={obs.id}

            // 🔴 A TRADUÇÃO DE NOVO:
            //    o nosso domínio guarda .lat/.long
            //    o <Marker> exige latitude/longitude
            coordinate={{
              latitude: obs.coordinates.lat,
              longitude: obs.coordinates.long,
            }}

            // title e description aparecem no balãozinho ao tocar no pin
            title={`Observação ${obs.id.slice(0, 6)}`}
            description={`${obs.coordinates.lat.toFixed(4)}, ${obs.coordinates.long.toFixed(4)}`}
          >
            {/* Um filho dentro do <Marker> SUBSTITUI o pin vermelho padrão
                por este componente customizado. */}
            <View style={styles.marker}>
              <Ionicons name="location" size={20} color="white" />
            </View>
          </Marker>
        ))}
      </MapView>

      {/* Aviso flutuante quando ainda não há nada pra mostrar.
          Fica POR CIMA do mapa graças ao position: 'absolute' no estilo. */}
      {observations.length === 0 && (
        <View style={styles.emptyBanner}>
          <Text style={styles.emptyText}>Nenhuma observação para exibir</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray[100],
  },
  map: {
    width: '100%',       // ⚠️ ESSENCIAL
    height: '100%',      // ⚠️ ESSENCIAL — sem isso o mapa não aparece
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: colors.gray[100],
  },
  hint: {
    fontSize: 12,
    color: colors.gray[500],
  },
  marker: {                        // o pin customizado
    backgroundColor: colors.gray[900],
    padding: 6,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'white',          // contorno branco pra destacar do mapa
  },
  emptyBanner: {
    position: 'absolute',          // ← flutua POR CIMA do mapa
    bottom: 16,                    //   ancorado a 16 do rodapé
    left: 16,
    right: 16,                     //   left+right juntos = largura total menos as margens
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 3,
  },
  emptyText: {
    fontSize: 12,
    color: colors.gray[600],
  },
});

// ─────────────────────────────────────────────────────────────────────────
// RESUMO DA CONFUSÃO DE NOMES (a pegadinha nº 1 deste projeto)
//
//   NOSSO DOMÍNIO (Coordinates.ts)  ->  lat        /  long
//   expo-location (pos.coords)      ->  latitude   /  longitude
//   react-native-maps (Marker)      ->  latitude   /  longitude
//
//   Ou seja: o único lugar que usa "lat/long" é o NOSSO código.
//   Toda vez que você conversa com uma biblioteca, TRADUZ.
// ─────────────────────────────────────────────────────────────────────────
