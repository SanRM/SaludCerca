import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

function TabIcon({ focused, icon, label }: { focused: boolean; icon: string; label: string }) {
  const { theme } = useTheme();
  return (
    <View style={[
      styles.iconContainer,
      focused && { backgroundColor: theme.accentMuted, borderRadius: 10 },
    ]}>
      <Text style={[styles.iconEmoji, { opacity: focused ? 1 : 0.35 }]}>{icon}</Text>
      <Text style={[styles.iconLabel, { color: focused ? theme.tabBarAccent : '#94A3B8' }]}>
        {label}
      </Text>
    </View>
  );
}

export default function TabsLayout() {
  const { theme } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.tabBar,
          borderTopColor: theme.tabBarBorder,
          borderTopWidth: 1,
          height: 72,
          paddingBottom: 8,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon="🔍" label="Buscar" />
          ),
        }}
      />
      <Tabs.Screen
        name="mapa"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon="🗺️" label="Mapa" />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 5,
    gap: 2,
  },
  iconEmoji: {
    fontSize: 20,
  },
  iconLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
});
