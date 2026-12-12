import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useIPSBogota } from '../../hooks/useIPS';
import { useTheme, themeLabels } from '../../context/ThemeContext';
import type { NivelAtencion } from '../../types/ips';

const NIVELES: { label: string; value: NivelAtencion | undefined }[] = [
  { label: 'Todos', value: undefined },
  { label: '1er nivel', value: 'Primer nivel' },
  { label: '2do nivel', value: 'Segundo nivel' },
  { label: '3er nivel', value: 'Tercer nivel' },
];

function getLevelColor(nivel?: string): string {
  if (!nivel) return '#94A3B8';
  if (nivel.includes('Primer')) return '#10B981';
  if (nivel.includes('Segundo')) return '#F59E0B';
  if (nivel.includes('Tercer')) return '#EF4444';
  return '#94A3B8';
}

export default function BuscarScreen() {
  const router = useRouter();
  const { theme, themeName, cycleTheme } = useTheme();
  const [texto, setTexto] = useState('');
  const [nivel, setNivel] = useState<NivelAtencion | undefined>(undefined);
  const { data: ips, isLoading, isError } = useIPSBogota({ texto, nivel });

  return (
    <SafeAreaView style={[layout.flex1, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={layout.header}>
        <View style={layout.flex1}>
          <Text style={[layout.title, { color: theme.headerText }]}>SaludCerca</Text>
          <Text style={[layout.subtitle, { color: theme.headerSubtext }]}>Bogotá D.C.</Text>
        </View>
        <TouchableOpacity
          style={[layout.toggleBtn, { backgroundColor: theme.toggleBg }]}
          onPress={cycleTheme}
          activeOpacity={0.7}
        >
          <Text style={[layout.toggleText, { color: theme.toggleText }]}>
            {themeLabels[themeName]}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Buscador */}
      <View style={layout.searchContainer}>
        <View style={[
          layout.searchBox,
          {
            backgroundColor: theme.inputBg,
            borderColor: theme.inputBorder,
            shadowColor: theme.shadowColor,
            shadowOpacity: theme.shadowOpacity,
          },
        ]}>
          <Text style={[layout.searchIcon, { color: theme.inputPlaceholder }]}>🔍</Text>
          <TextInput
            style={[layout.searchInput, { color: theme.inputText }]}
            placeholder="Buscar IPS, clínica u hospital..."
            placeholderTextColor={theme.inputPlaceholder}
            value={texto}
            onChangeText={setTexto}
            returnKeyType="search"
          />
          {texto.length > 0 && (
            <TouchableOpacity onPress={() => setTexto('')}>
              <Text style={{ fontSize: 14, color: theme.textMuted, padding: 4 }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filtros de nivel */}
      <View style={layout.filtersRow}>
        {NIVELES.map((n) => (
          <TouchableOpacity
            key={n.label}
            style={[
              layout.filterChip,
              { backgroundColor: nivel === n.value ? theme.chipActiveBg : theme.chipBg },
            ]}
            onPress={() => setNivel(n.value)}
          >
            <Text style={[
              layout.filterChipText,
              { color: nivel === n.value ? theme.chipActiveText : theme.chipText },
            ]}>
              {n.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Área de contenido */}
      <View style={[
        layout.flex1,
        {
          backgroundColor: theme.listBg,
          borderTopLeftRadius: theme.hasRoundedList ? 24 : 0,
          borderTopRightRadius: theme.hasRoundedList ? 24 : 0,
          overflow: 'hidden',
        },
      ]}>
        {isLoading ? (
          <View style={layout.centered}>
            <ActivityIndicator size="large" color={theme.accent} />
            <Text style={[layout.messageText, { color: theme.textMuted }]}>Buscando IPS...</Text>
          </View>
        ) : isError ? (
          <View style={layout.centered}>
            <Text style={layout.bigEmoji}>⚠️</Text>
            <Text style={[layout.messageText, { color: theme.textSecondary }]}>
              No se pudo conectar con los datos abiertos.
            </Text>
          </View>
        ) : (
          <FlatList
            data={ips}
            keyExtractor={(item) => item.codigo_habilitacion}
            contentContainerStyle={[
              layout.listContent,
              { paddingTop: theme.hasRoundedList ? 20 : 12 },
            ]}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  layout.card,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                    shadowColor: theme.shadowColor,
                    shadowOpacity: theme.shadowOpacity,
                  },
                ]}
                onPress={() => router.push(`/ips/${item.codigo_habilitacion}`)}
                activeOpacity={0.7}
              >
                {/* Franja de nivel para el tema Bold */}
                {theme.cardAccentBorder && (
                  <View style={[
                    layout.accentStrip,
                    { backgroundColor: getLevelColor(item.nivel) },
                  ]} />
                )}

                <View style={[layout.cardBadge, { backgroundColor: theme.accentMuted }]}>
                  <Text style={[layout.cardBadgeText, { color: theme.accent }]}>
                    {item.nivel?.split(' ')[0] ?? 'N/A'}
                  </Text>
                </View>

                <View style={layout.cardContent}>
                  <Text style={[layout.cardName, { color: theme.text }]} numberOfLines={2}>
                    {item.nombre_ips}
                  </Text>
                  <Text style={[layout.cardAddress, { color: theme.textSecondary }]} numberOfLines={1}>
                    📍 {item.direccion}
                  </Text>
                  {item.telefono ? (
                    <Text style={[layout.cardPhone, { color: theme.textMuted }]}>
                      📞 {item.telefono}
                    </Text>
                  ) : null}
                </View>

                <Text style={[layout.cardArrow, { color: theme.accent }]}>›</Text>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <View style={layout.centered}>
                <Text style={layout.bigEmoji}>🏥</Text>
                <Text style={[layout.messageText, { color: theme.textSecondary }]}>
                  No se encontraron IPS con estos filtros.
                </Text>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const layout = StyleSheet.create({
  flex1: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 1,
  },
  toggleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 4,
  },
  toggleText: {
    fontSize: 12,
    fontWeight: '600',
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 4,
  },
  searchIcon: {
    fontSize: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 0,
  },
  filtersRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 9999,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '500',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 3,
  },
  accentStrip: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
  },
  cardBadge: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  cardContent: {
    flex: 1,
    gap: 2,
  },
  cardName: {
    fontSize: 15,
    fontWeight: '600',
  },
  cardAddress: {
    fontSize: 13,
  },
  cardPhone: {
    fontSize: 12,
  },
  cardArrow: {
    fontSize: 24,
    fontWeight: '700',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingTop: 60,
  },
  bigEmoji: {
    fontSize: 44,
  },
  messageText: {
    fontSize: 15,
    textAlign: 'center',
    paddingHorizontal: 32,
    lineHeight: 22,
  },
});
