// Versão ENXUTA do mapa: só a posição do usuário, sem marcadores.
// Bom pra quando o professor pedir "mostre o mapa com a localização atual".
// Copie para app/(drawer)/(tabs)/<nome>.tsx e registre no _layout.tsx da pasta.

import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';
import MapView from 'react-native-maps';

export default function MapsSimples() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);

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

  // enquanto o GPS não responde, mostra o spinner
  if (!location) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        showsUserLocation
        showsMyLocationButton
        initialRegion={{
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.01,    // zoom: quanto MENOR, mais perto
          longitudeDelta: 0.01,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  // ⚠️ o MapView PRECISA de largura e altura, senão fica em branco
  map: { width: '100%', height: '100%' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
});
