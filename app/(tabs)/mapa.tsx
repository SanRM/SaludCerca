import { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import MapView, { Marker, Callout } from 'react-native-maps';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { useIPSMapa } from '../../hooks/useIPS';
import { geocodificarDireccion, type GeoCoord } from '../../services/geocoding';

const BOGOTA_REGION = {
  latitude: 4.6578,
  longitude: -74.0931,
  latitudeDelta: 0.1,
  longitudeDelta: 0.1,
};

export default function MapaScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const mapRef = useRef<MapView>(null);

  const [userLocation, setUserLocation] = useState<GeoCoord | null>(null);
  const [locationStatus, setLocationStatus] = useState<'pending' | 'granted' | 'denied'>('pending');
  const [coords, setCoords] = useState<Record<string, GeoCoord>>({});
  const [geocodedCount, setGeocodedCount] = useState(0);
  const [geocodingDone, setGeocodingDone] = useState(false);

  const { data: ipsList = [], isLoading } = useIPSMapa();

  // Pedir permiso de ubicación y centrar mapa en el usuario
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        setLocationStatus('granted');
        try {
          const loc = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          const coord = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
          setUserLocation(coord);
          mapRef.current?.animateToRegion(
            { ...coord, latitudeDelta: 0.05, longitudeDelta: 0.05 },
            800,
          );
        } catch {}
      } else {
        setLocationStatus('denied');
      }
    })();
  }, []);

  // Geocodificar las IPS una a una con pausa entre cada solicitud
  useEffect(() => {
    if (!ipsList.length) return;
    let cancelled = false;

    const run = async () => {
      const toGeocode = ipsList.slice(0, 15);
      for (let i = 0; i < toGeocode.length; i++) {
        if (cancelled) break;
        const ips = toGeocode[i];
        if (coords[ips.codigohabilitacionsede]) continue;

        const coord = await geocodificarDireccion(ips.direccion);
        if (coord && !cancelled) {
          setCoords((prev) => ({ ...prev, [ips.codigohabilitacionsede]: coord }));
        }
        setGeocodedCount(i + 1);
        await new Promise((r) => setTimeout(r, 1200)); // respetar rate-limit de Nominatim
      }
      if (!cancelled) setGeocodingDone(true);
    };

    run();
    return () => { cancelled = true; };
  }, [ipsList]);

  const centrarEnUsuario = () => {
    if (userLocation) {
      mapRef.current?.animateToRegion(
        { ...userLocation, latitudeDelta: 0.04, longitudeDelta: 0.04 },
        600,
      );
    }
  };

  const markersVisible = Object.keys(coords).length;
  const statusText = isLoading
    ? 'Cargando IPS...'
    : geocodingDone
    ? `${markersVisible} centros en el mapa`
    : `Ubicando centros... ${geocodedCount}/${Math.min(ipsList.length, 15)}`;

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFillObject}
        initialRegion={BOGOTA_REGION}
        showsUserLocation={locationStatus === 'granted'}
        showsMyLocationButton={false}
      >
        {ipsList.map((ips) => {
          const coord = coords[ips.codigohabilitacionsede];
          if (!coord) return null;
          return (
            <Marker
              key={ips.codigohabilitacionsede}
              coordinate={coord}
              pinColor={ips.naturaleza === 'Pública' ? '#10B981' : '#6E3FEB'}
            >
              <Callout
                tooltip={false}
                onPress={() => router.push(`/ips/${ips.codigohabilitacionsede}`)}
              >
                <View style={styles.callout}>
                  <Text style={styles.calloutName} numberOfLines={2}>
                    {ips.nombresede}
                  </Text>
                  <Text style={styles.calloutAddress} numberOfLines={1}>
                    {ips.direccion}
                  </Text>
                  <Text style={styles.calloutNaturaleza}>
                    {ips.naturaleza === 'Pública' ? '🏛️ Pública' : '🏥 Privada'}
                  </Text>
                  <Text style={styles.calloutAction}>Ver detalle →</Text>
                </View>
              </Callout>
            </Marker>
          );
        })}
      </MapView>

      {/* Barra superior con estado */}
      <SafeAreaView style={styles.topOverlay} pointerEvents="box-none">
        <View style={[styles.statusCard, { backgroundColor: theme.surface, shadowColor: theme.shadowColor }]}>
          <View style={styles.statusRow}>
            <View style={styles.flex1}>
              <Text style={[styles.statusTitle, { color: theme.text }]}>Mapa de IPS · Bogotá</Text>
              <Text style={[styles.statusSubtitle, { color: theme.textMuted }]}>{statusText}</Text>
            </View>
            {!geocodingDone && !isLoading && (
              <ActivityIndicator size="small" color={theme.accent} />
            )}
          </View>

          {/* Leyenda */}
          {markersVisible > 0 && (
            <View style={styles.legend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#10B981' }]} />
                <Text style={[styles.legendText, { color: theme.textSecondary }]}>Pública</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#6E3FEB' }]} />
                <Text style={[styles.legendText, { color: theme.textSecondary }]}>Privada</Text>
              </View>
            </View>
          )}
        </View>
      </SafeAreaView>

      {/* Botón de mi ubicación */}
      {locationStatus === 'granted' && (
        <TouchableOpacity
          style={[styles.myLocationBtn, { backgroundColor: theme.surface, shadowColor: theme.shadowColor }]}
          onPress={centrarEnUsuario}
          activeOpacity={0.8}
        >
          <Text style={{ fontSize: 20 }}>📍</Text>
        </TouchableOpacity>
      )}

      {/* Banner si se deniega la ubicación */}
      {locationStatus === 'denied' && (
        <View style={[styles.deniedBanner, { backgroundColor: theme.accentMuted }]}>
          <Text style={[styles.deniedText, { color: theme.accent }]}>
            Activa la ubicación para ver IPS cercanas a ti
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex1: { flex: 1 },
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  statusCard: {
    borderRadius: 16,
    padding: 14,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 6,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statusTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  statusSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  legend: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
  },
  myLocationBtn: {
    position: 'absolute',
    bottom: 110,
    right: 16,
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  callout: {
    width: 220,
    padding: 10,
  },
  calloutName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
  },
  calloutAddress: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 3,
  },
  calloutNaturaleza: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 3,
  },
  calloutAction: {
    fontSize: 12,
    color: '#6E3FEB',
    fontWeight: '700',
    marginTop: 6,
  },
  deniedBanner: {
    position: 'absolute',
    bottom: 110,
    left: 16,
    right: 16,
    borderRadius: 12,
    padding: 12,
  },
  deniedText: {
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '500',
  },
});
