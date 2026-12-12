import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useIPSBogota } from '../../hooks/useIPS';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import type { NivelAtencion } from '../../types/ips';

const NIVELES: { label: string; value: NivelAtencion | undefined }[] = [
  { label: 'Todos', value: undefined },
  { label: '1er nivel', value: 'Primer nivel' },
  { label: '2do nivel', value: 'Segundo nivel' },
  { label: '3er nivel', value: 'Tercer nivel' },
];

export default function BuscarScreen() {
  const router = useRouter();
  const [texto, setTexto] = useState('');
  const [nivel, setNivel] = useState<NivelAtencion | undefined>(undefined);

  const { data: ips, isLoading, isError } = useIPSBogota({ texto, nivel });

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>SaludCerca</Text>
        <Text style={styles.subtitle}>Bogotá D.C.</Text>
      </View>

      {/* Buscador */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar IPS, clínica u hospital..."
            placeholderTextColor={Colors.neutral[400]}
            value={texto}
            onChangeText={setTexto}
            returnKeyType="search"
          />
          {texto.length > 0 && (
            <TouchableOpacity onPress={() => setTexto('')}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filtros de nivel */}
      <View style={styles.filtersRow}>
        {NIVELES.map((n) => (
          <TouchableOpacity
            key={n.label}
            style={[styles.filterChip, nivel === n.value && styles.filterChipActive]}
            onPress={() => setNivel(n.value)}
          >
            <Text style={[styles.filterChipText, nivel === n.value && styles.filterChipTextActive]}>
              {n.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Lista */}
      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Buscando IPS...</Text>
        </View>
      ) : isError ? (
        <View style={styles.centered}>
          <Text style={styles.errorEmoji}>⚠️</Text>
          <Text style={styles.errorText}>No se pudo conectar con los datos abiertos.</Text>
        </View>
      ) : (
        <FlatList
          data={ips}
          keyExtractor={(item) => item.codigo_habilitacion}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => router.push(`/ips/${item.codigo_habilitacion}`)}
              activeOpacity={0.7}
            >
              <View style={styles.cardBadge}>
                <Text style={styles.cardBadgeText}>{item.nivel?.split(' ')[0] ?? 'N/A'}</Text>
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardName} numberOfLines={2}>{item.nombre_ips}</Text>
                <Text style={styles.cardAddress} numberOfLines={1}>📍 {item.direccion}</Text>
                {item.telefono ? (
                  <Text style={styles.cardPhone}>📞 {item.telefono}</Text>
                ) : null}
              </View>
              <Text style={styles.cardArrow}>›</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.centered}>
              <Text style={styles.emptyEmoji}>🏥</Text>
              <Text style={styles.emptyText}>No se encontraron IPS con estos filtros.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral[50],
  },
  header: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  title: {
    fontSize: Typography.fontSizes['2xl'],
    fontWeight: Typography.fontWeights.bold,
    color: Colors.primary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.neutral[400],
    fontWeight: Typography.fontWeights.medium,
  },
  searchContainer: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    gap: Spacing.sm,
    ...Shadows.md,
  },
  searchIcon: {
    fontSize: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: Typography.fontSizes.base,
    color: Colors.neutral[800],
  },
  clearIcon: {
    fontSize: 14,
    color: Colors.neutral[400],
    padding: 4,
  },
  filtersRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.neutral[200],
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
  },
  filterChipText: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.medium,
    color: Colors.neutral[600],
  },
  filterChipTextActive: {
    color: Colors.white,
  },
  listContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xl,
    gap: Spacing.sm,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  cardBadge: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBadgeText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.primaryDark,
    textAlign: 'center',
  },
  cardContent: {
    flex: 1,
    gap: 2,
  },
  cardName: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.neutral[800],
  },
  cardAddress: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.neutral[500],
  },
  cardPhone: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.neutral[400],
  },
  cardArrow: {
    fontSize: 24,
    color: Colors.neutral[300],
    fontWeight: Typography.fontWeights.bold,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingTop: Spacing['2xl'],
  },
  loadingText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.neutral[400],
  },
  errorEmoji: {
    fontSize: 40,
  },
  errorText: {
    fontSize: Typography.fontSizes.base,
    color: Colors.neutral[500],
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyEmoji: {
    fontSize: 40,
  },
  emptyText: {
    fontSize: Typography.fontSizes.base,
    color: Colors.neutral[500],
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
  },
});
