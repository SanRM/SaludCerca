import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

function TabIcon({ focused, icon, label }: { focused: boolean; icon: string; label: string }) {
  const { theme } = useTheme();
  return (
    <View style={s.wrap}>
      <Text style={[s.emoji, { opacity: focused ? 1 : 0.4 }]}>{icon}</Text>
      <Text style={[s.label, { color: focused ? theme.tabBarAccent : '#94A3B8' }]}>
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
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: theme.tabBar,
          borderTopColor: theme.tabBarBorder,
          borderTopWidth: 1,
          height: 68,
          paddingTop: 6,
          paddingBottom: 10,
        },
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

const s = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 4,
  },
  emoji: {
    fontSize: 22,
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
  },
});
