// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  ABA "REGISTRAR" — câmera + GPS + salvar                                 ║
// ║  Arquivo: app/(drawer)/(tabs)/index.tsx                                  ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// É A TELA MAIS IMPORTANTE DO APP. É aqui que a UI encontra o núcleo (src/).
//
// ESTA TELA TEM 4 ESTADOS. Ela decide qual desenhar com "returns antecipados":
//
//   1. permission == null       -> "Carregando permissões..." (spinner)
//   2. !permission.granted      -> card pedindo permissão da câmera
//   3. photoUri == null         -> a CÂMERA ao vivo + botão de capturar
//   4. photoUri != null         -> o PREVIEW da foto + "Refazer" / "Salvar"
//
// O FLUXO COMPLETO:
//   toca no botão  ->  pede GPS  ->  pega posição  ->  bate a foto
//   ->  mostra preview  ->  toca em Salvar  ->  container.registerObservation

import { Ionicons } from '@expo/vector-icons';
import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';          // GPS
import * as MediaLibrary from 'expo-media-library'; // galeria de fotos
import { useRef, useState } from 'react';
import {
  ActivityIndicator,   // a "bolinha" de carregando
  Alert,               // popup nativo do sistema
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

// ⚠️ A ÚNICA PORTA DE ENTRADA PARA O NÚCLEO DO APP.
// A tela importa SÓ o container — nunca o repositório, nunca a entidade.
import { container } from '@/src/factory/container';
import { colors } from '@/styles/colors';

export default function RegisterScreen() {

  // ══════════════════════════════════════════════════════════════════════
  //  ESTADOS (useState) E REFERÊNCIAS (useRef)
  // ══════════════════════════════════════════════════════════════════════

  // Hook do expo-camera. Devolve [objeto de permissão, função pra pedir].
  // permission pode ser: null (ainda carregando) | { granted: true/false }
  const [permission, requestPermission] = useCameraPermissions();

  // useRef NÃO é estado! Mudar um ref NÃO re-renderiza a tela.
  // Serve pra "segurar" o componente <CameraView> e poder mandar comandos
  // imperativos nele (como "bata a foto agora").
  const cameraRef = useRef<CameraView>(null);

  // Qual câmera está ativa: 'back' (traseira) ou 'front' (selfie)
  const [facing, setFacing] = useState<CameraType>('back');

  // O caminho da foto tirada. null = ainda não tirou nenhuma.
  // ⚠️ É ESTE ESTADO que decide se a tela mostra a câmera ou o preview.
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  // Guarda com qual câmera a foto FOI tirada (não a que está ativa agora).
  // Serve só pra espelhar a selfie no preview (veja lá embaixo).
  const [capturedFacing, setCapturedFacing] = useState<CameraType>('back');

  // As coordenadas capturadas junto com a foto.
  // ⚠️ Note os nomes: { lat, long } — batendo com o nosso Value Object.
  const [coords, setCoords] = useState<{ lat: number; long: number } | null>(null);

  const [loading, setLoading] = useState(false);  // true enquanto tira a foto
  const [saving, setSaving] = useState(false);    // true enquanto salva

  // ══════════════════════════════════════════════════════════════════════
  //  FUNÇÃO SIMPLES: alternar entre câmera frontal e traseira
  // ══════════════════════════════════════════════════════════════════════
  const toggleFacing = () => {
    if (facing === 'back') {
      setFacing('front');
    } else {
      setFacing('back');
    }
    // (a forma curta seria: setFacing(f => f === 'back' ? 'front' : 'back'))
  };

  // ══════════════════════════════════════════════════════════════════════
  //  ESTADO 1 — ainda descobrindo se temos permissão
  // ══════════════════════════════════════════════════════════════════════
  // "return antecipado": se cair aqui, o resto da função NEM É EXECUTADO.
  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.gray[900]} />
        <Text style={styles.info}>Carregando permissões...</Text>
      </View>
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  //  ESTADO 2 — o usuário ainda não liberou a câmera
  // ══════════════════════════════════════════════════════════════════════
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <View style={styles.permissionCard}>
          <View style={styles.permissionIcon}>
            <Ionicons name="camera" size={32} color={colors.gray[100]} />
          </View>
          <Text style={styles.permissionTitle}>Permissão da câmera</Text>
          <Text style={styles.info}>Precisamos acessar a câmera para registrar observações</Text>

          {/* requestPermission dispara o popup nativo do sistema */}
          <Pressable style={styles.button} onPress={requestPermission}>
            <Text style={styles.buttonText}>Conceder permissão</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  //  AÇÃO: TIRAR A FOTO (pega o GPS junto)
  // ══════════════════════════════════════════════════════════════════════
  const handleTakePhoto = async () => {
    // try/catch/finally: se qualquer await der erro, cai no catch;
    // o finally roda SEMPRE (deu certo ou não) e desliga o loading.
    try {
      setLoading(true);   // liga o spinner no botão

      // ── PASSO 1: PERMISSÃO DE LOCALIZAÇÃO ──────────────────────────
      // ⚠️ Câmera e GPS têm permissões SEPARADAS. Liberar uma não libera a outra.
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão negada', 'Localização necessária para registrar.');
        return;   // sai da função — mas o finally lá embaixo ainda roda
      }

      // ── PASSO 2: PEGAR A POSIÇÃO ────────────────────────────────────
      // ⚠️ NO EMULADOR isto pode travar pra sempre se você não definir uma
      //    localização fake nos "Extended controls" (... -> Location -> Send).
      const position = await Location.getCurrentPositionAsync({});

      // 🔴 A TRADUÇÃO MAIS IMPORTANTE DO PROJETO:
      //    a biblioteca expo-location usa "latitude" / "longitude"
      //    o nosso domínio (Coordinates) usa "lat" / "long"
      //    É AQUI que a conversão acontece.
      const lat = position.coords.latitude;
      const long = position.coords.longitude;
      setCoords({ lat, long });

      // ── PASSO 3: BATER A FOTO ───────────────────────────────────────
      // O "?." (optional chaining) evita erro se cameraRef.current for null.
      // quality: 0.7 = comprime um pouco (arquivo menor, mais rápido).
      const photo = await cameraRef.current?.takePictureAsync({ quality: 0.7, mirror: false });

      if (!photo?.uri) {
        Alert.alert('Erro', 'Não foi possível capturar a foto.');
        return;
      }

      setCapturedFacing(facing);   // memoriza qual câmera foi usada
      setPhotoUri(photo.uri);      // ⚠️ ISTO troca a tela pro modo PREVIEW

    } catch (e: any) {
      // "e?.message ?? 'texto'" = se o erro tiver mensagem use ela,
      //                           senão use o texto padrão. (?? = nullish coalescing)
      Alert.alert('Erro', e?.message ?? 'Falha ao capturar');
    } finally {
      setLoading(false);   // desliga o spinner, aconteça o que acontecer
    }
  };

  // ══════════════════════════════════════════════════════════════════════
  //  AÇÃO: SALVAR A OBSERVAÇÃO  ⭐ (a ligação UI -> núcleo)
  // ══════════════════════════════════════════════════════════════════════
  const handleSave = async () => {
    // Guarda: sem foto ou sem coordenada não dá pra salvar.
    if (!photoUri || !coords) {
      Alert.alert('Atenção', 'Capture a foto primeiro.');
      return;
    }

    try {
      setSaving(true);

      // ── EXTRA (opcional): salvar a foto na galeria do celular ────────
      // Envolto em try/catch INTERNO de propósito: se o usuário negar a
      // permissão da galeria, o app NÃO deve falhar em registrar a
      // observação. Isso aqui é um "bônus", não é obrigatório.
      try {
        const perm = await MediaLibrary.requestPermissionsAsync(false, ['photo']).catch(() => null);
        if (perm?.granted) {
          await MediaLibrary.saveToLibraryAsync(photoUri).catch(() => {});
        }
      } catch {
        // silêncio proposital: falhar aqui não interrompe o fluxo principal
      }

      // ┌─ ⭐⭐ A LINHA MAIS IMPORTANTE DO APP INTEIRO ⭐⭐ ──────────────┐
      // A tela chama o CONTAINER, e nada mais.
      //
      // Ela NÃO sabe que existe: repositório, banco, Observation, Coordinates,
      // singleton, UUID. Ela só entrega 3 números/strings e confia.
      //
      // O que acontece por trás (veja src/use_cases/RegisterObservation.ts):
      //   1. new Coordinates(lat, long)  -> valida -90..90 e -180..180
      //   2. Crypto.randomUUID()         -> gera o ID
      //   3. new Observation(...)        -> valida a foto
      //   4. repository.save(...)        -> push no array
      //
      // Se QUALQUER validação falhar, um erro é lançado e cai no catch abaixo.
      // └───────────────────────────────────────────────────────────────┘
      await container.registerObservation.execute({
        lat: coords.lat,
        long: coords.long,
        photo: photoUri,
      });

      Alert.alert('Sucesso', 'Observação registrada!');

      // Limpa a tela pra próxima captura (volta ao ESTADO 3)
      setPhotoUri(null);
      setCapturedFacing('back');
      setCoords(null);

    } catch (e: any) {
      // Aqui chegam os erros do DOMÍNIO: "Foto inválida",
      // "Latitude deve estar entre -90 e 90", etc.
      Alert.alert('Erro ao salvar', e?.message ?? 'Verifique foto/coordenadas');
    } finally {
      setSaving(false);
    }
  };

  // ══════════════════════════════════════════════════════════════════════
  //  AÇÃO: DESCARTAR A FOTO E VOLTAR PRA CÂMERA
  // ══════════════════════════════════════════════════════════════════════
  const handleRetake = () => {
    setPhotoUri(null);            // ⚠️ isto sozinho já troca a tela de volta
    setCapturedFacing('back');
    setCoords(null);
  };

  // ══════════════════════════════════════════════════════════════════════
  //  ESTADO 4 — TEM FOTO: mostra o preview
  // ══════════════════════════════════════════════════════════════════════
  if (photoUri) {
    return (
      <View style={styles.container}>

        <View style={styles.previewContainer}>
          <Image
            // ⚠️ source={{ uri: ... }} com CHAVES DUPLAS: é um OBJETO.
            //    Pra imagem local do projeto seria: source={require('...')}
            source={{ uri: photoUri }}

            // Array de estilos: aplica o segundo POR CIMA do primeiro.
            // O "&&" é um if inline: se a foto foi de selfie, espelha ela
            // horizontalmente (scaleX: -1), pra ficar igual ao que você viu
            // na tela na hora de tirar.
            style={[styles.preview, capturedFacing === 'front' && { transform: [{ scaleX: -1 }] }]}

            resizeMode="cover"   // preenche o espaço, cortando o excesso
          />
        </View>

        {/* "coords && (...)" = SÓ renderiza se coords não for null.
            É o if mais usado do JSX. */}
        {coords && (
          <Text style={[styles.coords, { paddingTop: 8 }]}>
            {/* toFixed(5) = arredonda pra 5 casas decimais.
                Sem isso apareceria -23.550519999999998 */}
            Lat: {coords.lat.toFixed(5)} | Long: {coords.long.toFixed(5)}
          </Text>
        )}

        <View style={styles.actions}>
          <Pressable style={[styles.button, styles.secondary]} onPress={handleRetake}>
            <Text style={styles.secondaryText}>Refazer</Text>
          </Pressable>

          <Pressable style={styles.button} onPress={handleSave} disabled={saving}>
            {/* Operador ternário: condição ? seVerdadeiro : seFalso
                Enquanto salva, o texto vira uma bolinha de carregando. */}
            {saving ? (
              <ActivityIndicator color={colors.gray[100]} />
            ) : (
              <Text style={styles.buttonText}>Salvar observação</Text>
            )}
          </Pressable>
        </View>
      </View>
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  //  ESTADO 3 — SEM FOTO: mostra a câmera ao vivo
  //  (é o "return final" — só chega aqui quem passou por todos os ifs)
  // ══════════════════════════════════════════════════════════════════════
  return (
    <View style={styles.container}>

      {/* ⚠️ <CameraView> PRECISA de tamanho, senão a tela fica PRETA.
          O style={styles.camera} tem flex: 1.

          ref={cameraRef} = é isso que permite chamar takePictureAsync()
          facing={facing} = frontal ou traseira, controlado pelo estado */}
      <CameraView ref={cameraRef} style={styles.camera} facing={facing}>

        {/* Filhos de <CameraView> ficam SOBREPOSTOS à imagem da câmera.
            É assim que se faz um "overlay" (botões flutuando sobre o vídeo). */}
        <View style={styles.cameraOverlay}>
          <Pressable style={styles.flipButton} onPress={toggleFacing}>
            <Ionicons name="camera-reverse" size={22} color={colors.gray[100]} />
          </Pressable>
        </View>
      </CameraView>

      {/* ── RODAPÉ com o botão de captura ─────────────────────────────── */}
      <View style={styles.footer}>

        {coords && (
          <Text style={styles.coords}>
            Lat: {coords.lat.toFixed(5)} | Long: {coords.long.toFixed(5)}
          </Text>
        )}

        <View style={styles.captureRow}>
          {/* disabled={loading} = trava o botão enquanto processa,
              evitando o usuário tocar 5 vezes e tirar 5 fotos */}
          <Pressable style={styles.captureButton} onPress={handleTakePhoto} disabled={loading}>
            {loading ? (
              <ActivityIndicator color={colors.gray[100]} />
            ) : (
              <Ionicons name="camera" size={28} color={colors.gray[100]} />
            )}
          </Pressable>
        </View>

        <Text style={styles.hint}>Toque para capturar (foto + localização)</Text>
      </View>
    </View>
  );
}

// ══════════════════════════════════════════════════════════════════════════
//  ESTILOS
//  StyleSheet.create() valida os nomes das propriedades e otimiza o objeto.
//  Fica FORA do componente de propósito: assim é criado uma vez só, e não
//  a cada re-renderização da tela.
// ══════════════════════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  container: {
    flex: 1,                              // ocupa a tela toda
    backgroundColor: colors.gray[100],
  },
  center: {                               // usado nos estados de permissão
    flex: 1,
    alignItems: 'center',                 // centraliza na horizontal
    justifyContent: 'center',             // centraliza na vertical
    padding: 24,
    gap: 16,                              // espaço entre os filhos
    backgroundColor: colors.gray[100],
  },
  info: {
    fontSize: 16,
    color: colors.gray[600],
    textAlign: 'center',
  },
  camera: {
    flex: 1,                              // ⚠️ ESSENCIAL: sem altura a câmera some
  },
  previewContainer: {
    flex: 1,
    width: '100%',
    backgroundColor: 'black',             // barras pretas se a foto não preencher
    alignItems: 'center',
    justifyContent: 'center',
  },
  preview: {
    width: '100%',
    height: '100%',
  },
  footer: {
    padding: 16,
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.gray[100],
  },
  actions: {
    flexDirection: 'row',                 // "Refazer" e "Salvar" LADO A LADO
    gap: 12,
    padding: 16,
  },
  coords: {
    fontSize: 12,
    color: colors.gray[600],
    textAlign: 'center',
  },
  hint: {
    fontSize: 12,
    color: colors.gray[500],
  },
  button: {
    flex: 1,                              // os dois botões dividem a largura igual
    backgroundColor: colors.gray[900],
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondary: {                            // variação "fantasma" do botão
    backgroundColor: colors.gray[200],
    borderWidth: 1,
    borderColor: colors.gray[900],
  },
  buttonText: {
    color: colors.gray[100],
    fontWeight: '700',
  },
  secondaryText: {
    color: colors.gray[900],
    fontWeight: '700',
  },
  captureButton: {
    width: 72,
    height: 72,
    borderRadius: 36,                     // metade da largura = círculo
    backgroundColor: colors.gray[900],
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraOverlay: {                        // camada por cima do vídeo da câmera
    flex: 1,
    justifyContent: 'flex-start',         // encosta em cima
    alignItems: 'flex-end',               // encosta na direita
    padding: 16,
  },
  flipButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.6)',   // preto 60% transparente
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionCard: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    gap: 12,
    width: '100%',
    elevation: 4,                         // sombra no Android
    shadowColor: colors.gray[900],        // sombra no iOS
  },
  permissionIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.gray[900],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  permissionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.gray[900],
  },
});

// ─────────────────────────────────────────────────────────────────────────
// SE O PROFESSOR PEDIR PRA ADICIONAR UM CAMPO (ex: descrição):
//
//   1. useState novo:      const [description, setDescription] = useState('');
//   2. <TextInput> no JSX do preview, com value/onChangeText
//   3. manda no execute:   { lat, long, photo, description }
//   4. ⚠️ e ATUALIZE o domínio: Observation.ts + RegisterObservationDTO
//
//   O passo a passo completo está em GUIA/05-RECEITAS.md (receita 4).
// ─────────────────────────────────────────────────────────────────────────
