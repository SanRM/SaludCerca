import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Linking,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useIPSDetalle } from '../../hooks/useIPS';
import { useTheme } from '../../context/ThemeContext';

function abrirEnMapa(direccion: string) {
  const query = encodeURIComponent(`${direccion}, Bogotá, Colombia`);
  const url = Platform.OS === 'ios'
    ? `maps:?q=${query}`
    : `geo:0,0?q=${query}`;
  Linking.openURL(url).catch(() => {
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
  });
}

export default function IPSDetalleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { theme } = useTheme();
  const { data: ips, isLoading } = useIPSDetalle(id);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Navbar */}
      <View style={styles.navbar}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={[styles.backArrow, { color: theme.accent }]}>‹</Text>
          <Text style={[styles.backText, { color: theme.accent }]}>Volver</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={theme.accent} />
        </View>
      ) : !ips ? (
        <View style={styles.centered}>
          <Text style={[styles.notFoundText, { color: theme.textMuted }]}>
            No se encontró información de esta IPS.
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Hero */}
          <View style={styles.hero}>
            <View style={[styles.heroIcon, { backgroundColor: theme.accentMuted }]}>
              <Text style={styles.heroEmoji}>
                {ips.naturaleza === 'Pública' ? '🏛️' : '🏥'}
              </Text>
            </View>
            <Text style={[styles.heroName, { color: theme.text }]}>
              {ips.nombresede}
            </Text>
            <View style={styles.badgeRow}>
              <View style={[styles.badge, { backgroundColor: theme.accentMuted }]}>
                <Text style={[styles.badgeText, { color: theme.accent }]}>
                  {ips.naturaleza}
                </Text>
              </View>
              <View style={[styles.badge, { backgroundColor: theme.accentMuted }]}>
                <Text style={[styles.badgeText, { color: theme.accent }]}>
                  {ips.municipio}
                </Text>
              </View>
            </View>
          </View>

          {/* Acciones rápidas */}
          <View style={styles.actionsRow}>
            {ips.telefono && (
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: theme.accentMuted }]}
                onPress={() => Linking.openURL(`tel:${ips.telefono}`)}
                activeOpacity={0.7}
              >
                <Text style={styles.actionEmoji}>📞</Text>
                <Text style={[styles.actionLabel, { color: theme.accent }]}>Llamar</Text>
              </TouchableOpacity>
            )}
            {ips.email && (
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: theme.accentMuted }]}
                onPress={() => Linking.openURL(`mailto:${ips.email}`)}
                activeOpacity={0.7}
              >
                <Text style={styles.actionEmoji}>✉️</Text>
                <Text style={[styles.actionLabel, { color: theme.accent }]}>Correo</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: theme.accentMuted }]}
              onPress={() => abrirEnMapa(ips.direccion)}
              activeOpacity={0.7}
            >
              <Text style={styles.actionEmoji}>🗺️</Text>
              <Text style={[styles.actionLabel, { color: theme.accent }]}>Mapa</Text>
            </TouchableOpacity>
          </View>

          {/* Contacto */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>Contacto</Text>
            <View style={[styles.infoCard, { backgroundColor: theme.surface, borderColor: theme.border, shadowColor: theme.shadowColor, shadowOpacity: theme.shadowOpacity }]}>
              <InfoRow icon="📍" label="Dirección" value={ips.direccion} theme={theme} />
              {ips.telefono && (
                <InfoRow
                  icon="📞"
                  label="Teléfono"
                  value={ips.telefono}
                  theme={theme}
                  onPress={() => Linking.openURL(`tel:${ips.telefono}`)}
                />
              )}
              {ips.email && (
                <InfoRow
                  icon="✉️"
                  label="Correo"
                  value={ips.email}
                  theme={theme}
                  onPress={() => Linking.openURL(`mailto:${ips.email}`)}
                />
              )}
            </View>
          </View>

          {/* Institución */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>Institución</Text>
            <View style={[styles.infoCard, { backgroundColor: theme.surface, borderColor: theme.border, shadowColor: theme.shadowColor, shadowOpacity: theme.shadowOpacity }]}>
              {ips.nombreprestador !== ips.nombresede && (
                <InfoRow icon="🏷️" label="Razón social" value={ips.nombreprestador} theme={theme} />
              )}
              <InfoRow icon="🪪" label="NIT" value={ips.nit} theme={theme} />
              <InfoRow icon="🏛️" label="Naturaleza" value={ips.naturaleza} theme={theme} />
              <InfoRow icon="📋" label="Código habilitación" value={ips.codigohabilitacionsede} theme={theme} />
            </View>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function InfoRow({
  icon,
  label,
  value,
  theme,
  onPress,
}: {
  icon: string;
  label: string;
  value: string;
  theme: ReturnType<typeof useTheme>['theme'];
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.infoRow, { borderBottomColor: theme.border }]}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.6 : 1}
    >
      <Text style={styles.infoIcon}>{icon}</Text>
      <View style={styles.infoContent}>
        <Text style={[styles.infoLabel, { color: theme.textMuted }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: onPress ? theme.accent : theme.text }]}>
          {value}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  navbar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    alignSelf: 'flex-start',
  },
  backArrow: {
    fontSize: 28,
    lineHeight: 32,
  },
  backText: {
    fontSize: 16,
    fontWeight: '500',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFoundText: {
    fontSize: 15,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  scroll: {
    paddingBottom: 48,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 24,
    gap: 10,
  },
  heroIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEmoji: {
    fontSize: 40,
  },
  heroName: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 28,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 9999,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 24,
    justifyContent: 'center',
  },
  actionBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 6,
    maxWidth: 100,
  },
  actionEmoji: {
    fontSize: 24,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 20,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  infoCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  infoIcon: {
    fontSize: 18,
    marginTop: 1,
  },
  infoContent: {
    flex: 1,
    gap: 2,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  infoValue: {
    fontSize: 15,
    lineHeight: 20,
  },
});
