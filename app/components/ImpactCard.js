import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

const SEVERITY_COLORS = { high: '#e63946', medium: '#f4a261', low: '#52B788' };
const ECOSYSTEM_ICONS = {
  'Tropical Rainforest': '🌴',
  'Ocean': '🌊',
  'Grassland': '🌾',
  'Wetland': '🦆',
  'Coral Reef': '🪸',
  'Boreal Forest': '🌲',
  'Savanna': '🦁',
  'Mangrove': '🌿',
};

export default function ImpactCard({ impact }) {
  const [expanded, setExpanded] = useState(false);
  const color = SEVERITY_COLORS[impact.severity] || '#f4a261';
  const icon = ECOSYSTEM_ICONS[impact.ecosystem] || '🌍';

  return (
    <TouchableOpacity
      style={[styles.card, { borderLeftColor: color }]}
      onPress={() => setExpanded(!expanded)}
      activeOpacity={0.8}
    >
      <View style={styles.header}>
        <Text style={styles.icon}>{icon}</Text>
        <View style={styles.headerText}>
          <Text style={styles.ingredient}>{impact.ingredient}</Text>
          <Text style={styles.ecosystem}>{impact.ecosystem}</Text>
        </View>
        <View style={[styles.severityBadge, { backgroundColor: color + '33', borderColor: color }]}>
          <Text style={[styles.severityText, { color }]}>
            {impact.severity}
          </Text>
        </View>
      </View>

      {expanded && (
        <View style={styles.body}>
          <Text style={styles.description}>{impact.description}</Text>
          {impact.species && (
            <View style={styles.speciesRow}>
              <Text style={styles.speciesLabel}>Species at risk: </Text>
              <Text style={styles.speciesValue}>{impact.species}</Text>
            </View>
          )}
        </View>
      )}

      <Text style={styles.expandHint}>{expanded ? '▲ Less' : '▼ More'}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1B4332', borderRadius: 12,
    padding: 14, borderLeftWidth: 4, gap: 8,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: { fontSize: 28 },
  headerText: { flex: 1, gap: 2 },
  ingredient: { color: '#fff', fontSize: 15, fontWeight: '600' },
  ecosystem: { color: '#95D5B2', fontSize: 12 },
  severityBadge: {
    borderWidth: 1, borderRadius: 8,
    paddingVertical: 4, paddingHorizontal: 8,
  },
  severityText: { fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' },
  body: { gap: 8, paddingTop: 4 },
  description: { color: '#d8f3dc', fontSize: 13, lineHeight: 20 },
  speciesRow: { flexDirection: 'row', flexWrap: 'wrap' },
  speciesLabel: { color: '#95D5B2', fontSize: 12, fontWeight: '600' },
  speciesValue: { color: '#fff', fontSize: 12 },
  expandHint: { color: '#52B788', fontSize: 11, textAlign: 'right' },
});