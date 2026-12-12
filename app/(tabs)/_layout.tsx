import { Tabs } from 'expo-router';
import { Colors } from '../../constants/theme';
import { View, Text, StyleSheet } from 'react-native';

type TabIconProps = {
  focused: boolean;
  icon: string;
  label: string;
};

function TabIcon({ focused, icon, label }: TabIconProps) {
  return (
    <View style={styles.iconContainer}>
      <Text style={[styles.iconEmoji, focused && styles.iconFocused]}>{icon}</Text>
      <Text style={[styles.iconLabel, focused && styles.labelFocused]}>{label}</Text>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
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
  tabBar: {
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.neutral[200],
    height: 72,
    paddingBottom: 8,
  },
  iconContainer: {
    alignItems: 'center',
    gap: 2,
  },
  iconEmoji: {
    fontSize: 22,
    opacity: 0.4,
  },
  iconFocused: {
    opacity: 1,
  },
  iconLabel: {
    fontSize: 10,
    fontWeight: '500',
    color: Colors.neutral[400],
  },
  labelFocused: {
    color: Colors.primary,
    fontWeight: '600',
  },
});
