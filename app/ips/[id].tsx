import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useIPSDetalle } from '../../hooks/useIPS';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';

export default function IPSDetalleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: ips, isLoading } = useIPSDetalle(id);

  return (
    <SafeAreaView style={styles.container}>
      {/* Navbar */}
      <View style={styles.navbar}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backArrow}>‹</Text>
          <Text style={styles.backText}>Volver</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : !ips ? (
        <View style={styles.centered}>
          <Text style={styles.notFoundText}>No se encontró la información de esta IPS.</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Hero */}
          <View style={styles.hero}>
            <View style={styles.heroIcon}>
              <Text style={styles.heroIconEmoji}>🏥</Text>
            </View>
            <Text style={styles.heroName}>{ips.nombre_ips}</Text>
            <View style={styles.heroBadgeRow}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{ips.nivel}</Text>
              </View>
              <View style={[styles.badge, styles.badgeSecondary]}>
                <Text style={styles.badgeText}>{ips.naturaleza}</Text>
              </View>
            </View>
          </View>

          {/* Info cards */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Información de contacto</Text>

            <View style={styles.infoCard}>
              <InfoRow icon="📍" label="Dirección" value={ips.direccion} />
              {ips.telefono && (
                <InfoRow
                  icon="📞"
                  label="Teléfono"
                  value={ips.telefono}
                  onPress={() => Linking.openURL(`tel:${ips.telefono}`)}
                />
              )}
              {ips.email && (
                <InfoRow
                  icon="✉️"
                  label="Correo"
                  value={ips.email}
                  onPress={() => Linking.openURL(`mailto:${ips.email}`)}
                />
              )}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Datos de la institución</Text>
            <View style={styles.infoCard}>
              <InfoRow icon="🏷️" label="NIT" value={ips.nit} />
              <InfoRow icon="📋" label="Código habilitación" value={ips.codigo_habilitacion} />
              <InfoRow icon="🏛️" label="Carácter" value={ips.caracter} />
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
  onPress,
}: {
  icon: string;
  label: string;
  value: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.infoRow}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.6 : 1}
    >
      <Text style={styles.infoRowIcon}>{icon}</Text>
      <View style={styles.infoRowContent}>
        <Text style={styles.infoRowLabel}>{label}</Text>
        <Text style={[styles.infoRowValue, onPress && styles.infoRowLink]}>{value}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral[50],
  },
  navbar: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  backArrow: {
    fontSize: 28,
    color: Colors.primary,
    lineHeight: 32,
  },
  backText: {
    fontSize: Typography.fontSizes.base,
    color: Colors.primary,
    fontWeight: Typography.fontWeights.medium,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFoundText: {
    fontSize: Typography.fontSizes.base,
    color: Colors.neutral[400],
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
  },
  scroll: {
    paddingBottom: Spacing['2xl'],
  },
  hero: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  heroIcon: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.md,
  },
  heroIconEmoji: {
    fontSize: 40,
  },
  heroName: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.neutral[800],
    textAlign: 'center',
    lineHeight: 28,
  },
  heroBadgeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  badge: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  badgeSecondary: {
    backgroundColor: Colors.secondaryLight,
  },
  badgeText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.primaryDark,
  },
  section: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  sectionTitle: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.neutral[400],
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[100],
    gap: Spacing.sm,
  },
  infoRowIcon: {
    fontSize: 18,
    marginTop: 1,
  },
  infoRowContent: {
    flex: 1,
    gap: 2,
  },
  infoRowLabel: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.medium,
    color: Colors.neutral[400],
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  infoRowValue: {
    fontSize: Typography.fontSizes.base,
    color: Colors.neutral[700],
  },
  infoRowLink: {
    color: Colors.primary,
  },
});
