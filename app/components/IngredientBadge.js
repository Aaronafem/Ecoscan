import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const INGREDIENT_INFO = {
  'palm oil': { icon: '🌴', color: '#e63946' },
  'palm kernel': { icon: '🌴', color: '#e63946' },
  'soy': { icon: '🌱', color: '#f4a261' },
  'soybean': { icon: '🌱', color: '#f4a261' },
  'beef': { icon: '🐄', color: '#e63946' },
  'cocoa': { icon: '🍫', color: '#f4a261' },
  'chocolate': { icon: '🍫', color: '#f4a261' },
  'coffee': { icon: '☕', color: '#f4a261' },
  'shrimp': { icon: '🦐', color: '#e63946' },
  'prawn': { icon: '🦐', color: '#e63946' },
  'sugarcane': { icon: '🎋', color: '#f4a261' },
  'sugar cane': { icon: '🎋', color: '#f4a261' },
  'wood pulp': { icon: '🌲', color: '#f4a261' },
  'rubber': { icon: '🌿', color: '#f4a261' },
  'leather': { icon: '🐄', color: '#e63946' },
};

export default function IngredientBadge({ ingredient }) {
  const info = INGREDIENT_INFO[ingredient.toLowerCase()] || { icon: '⚠️', color: '#f4a261' };

  return (
    <View style={[styles.badge, { backgroundColor: info.color + '22', borderColor: info.color }]}>
      <Text style={styles.icon}>{info.icon}</Text>
      <Text style={[styles.label, { color: info.color }]}>{ingredient}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderRadius: 20,
    paddingVertical: 5, paddingHorizontal: 10, gap: 5,
  },
  icon: { fontSize: 13 },
  label: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
});