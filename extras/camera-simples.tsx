// Versão ENXUTA da tela de câmera — mais fácil de entender e de explicar.
// Já convertida pra convenção deste projeto (lat / long, src/factory).
// Copie para app/(drawer)/(tabs)/<nome>.tsx e registre no _layout.tsx da pasta.

import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Button,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { container } from '@/src/factory/container';

export default function CameraSimples() {
  // ── ESTADOS ────────────────────────────────────────────────────────────
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [facing, setFacing] = useState<CameraType>('back');       // frontal ou traseira
  const [permission, requestPermission] = useCameraPermissions(); // permissão da câmera
  const [uri, setUri] = useState<string | null>(null);            // caminho da foto tirada
  const cameraRef = useRef<CameraView>(null);                     // controla a <CameraView>

  // ── GPS: roda UMA VEZ quando a tela abre ───────────────────────────────
  useEffect(() => {
    async function getCurrentLocation() {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão negada', 'Precisamos da sua localização.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      setLocation(pos);
    }
    getCurrentLocation();
  }, []);

  // ── GUARDAS DE PERMISSÃO ───────────────────────────────────────────────
  if (!permission) return <View />;                    // ainda carregando

  if (!permission.granted) {                           // usuário negou
    return (
      <View style={styles.center}>
        <Text>Precisamos de acesso à câmera</Text>
        <Button title="Conceder permissão" onPress={requestPermission} />
      </View>
    );
  }

  // ── AÇÕES ──────────────────────────────────────────────────────────────
  async function tirarFoto() {
    const foto = await cameraRef.current?.takePictureAsync({ quality: 0.7 });
    if (foto?.uri) setUri(foto.uri);
  }

  function virarCamera() {
    setFacing((atual) => (atual === 'back' ? 'front' : 'back'));
  }

  async function salvarFoto() {
    if (!uri || !location) {
      Alert.alert('Atenção', 'Tire a foto e aguarde a localização.');
      return;
    }
    try {
      // ⚠️ AQUI é onde a tela fala com o núcleo: só o container, nada mais.
      await container.registerObservation.execute({
        lat: location.coords.latitude,      // <- a lib do GPS usa "latitude"
        long: location.coords.longitude,    //    o nosso domínio usa "long"
        photo: uri,
      });
      Alert.alert('Sucesso', 'Observação registrada!');
      setUri(null);
    } catch (e: any) {
      Alert.alert('Erro', e?.message ?? 'Falha ao salvar');
    }
  }

  // ── TELA 1: preview da foto tirada ─────────────────────────────────────
  if (uri) {
    return (
      <View style={styles.container}>
        <Image source={{ uri }} style={{ flex: 1 }} />
        <View style={styles.barra}>
          <TouchableOpacity style={styles.botao} onPress={() => setUri(null)}>
            <Text style={styles.texto}>Refazer</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.botao} onPress={salvarFoto}>
            <Text style={styles.texto}>Salvar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ── TELA 2: câmera ao vivo ─────────────────────────────────────────────
  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={{ flex: 1 }} facing={facing} />
      {location && (
        <Text style={styles.coords}>
          Lat: {location.coords.latitude.toFixed(5)} | Long: {location.coords.longitude.toFixed(5)}
        </Text>
      )}
      <View style={styles.barra}>
        <TouchableOpacity style={styles.botao} onPress={virarCamera}>
          <Text style={styles.texto}>Virar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.botao} onPress={tirarFoto}>
          <Text style={styles.texto}>Capturar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  barra: { flexDirection: 'row', justifyContent: 'space-around', padding: 16, gap: 12 },
  botao: {
    flex: 1,
    backgroundColor: '#18181B',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  texto: { color: '#F4F4F5', fontWeight: '700', fontSize: 16 },
  coords: { textAlign: 'center', paddingTop: 8, fontSize: 12, color: '#71717A' },
});
