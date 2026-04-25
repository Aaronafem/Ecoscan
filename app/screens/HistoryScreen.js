import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  SafeAreaView, TouchableOpacity, Image
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

const RISK_COLORS = { high: '#e63946', medium: '#f4a261', low: '#52B788' };

export default function HistoryScreen({ navigation }) {
  const [history, setHistory] = useState([]);

  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem('scan_history').then(raw => {
        setHistory(raw ? JSON.parse(raw) : []);
      });
    }, [])
  );

  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  if (history.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyText}>No scans yet</Text>
          <Text style={styles.emptySubtext}>Products you scan will appear here</Text>
          <TouchableOpacity
            style={styles.scanButton}
            onPress={() => navigation.navigate('Scanner')}
          >
            <Text style={styles.scanButtonText}>📷 Scan Something</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Summary stats
  const highCount = history.filter(h => h.riskLevel === 'high').length;
  const medCount = history.filter(h => h.riskLevel === 'medium').length;
  const lowCount = history.filter(h => h.riskLevel === 'low').length;
  const avgScore = (history.reduce((s, h) => s + (h.riskScore || 0), 0) / history.length).toFixed(1);

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={history}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{history.length}</Text>
              <Text style={styles.statLabel}>Scans</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statNum, { color: '#e63946' }]}>{highCount}</Text>
              <Text style={styles.statLabel}>High Risk</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statNum, { color: '#f4a261' }]}>{medCount}</Text>
              <Text style={styles.statLabel}>Medium</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statNum, { color: '#52B788' }]}>{lowCount}</Text>
              <Text style={styles.statLabel}>Low Risk</Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.historyItem}>
            {item.imageUrl ? (
              <Image source={{ uri: item.imageUrl }} style={styles.thumbnail} />
            ) : (
              <View style={styles.thumbnailPlaceholder}>
                <Text>📦</Text>
              </View>
            )}
            <View style={styles.itemInfo}>
              <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
              <Text style={styles.itemBrand} numberOfLines={1}>{item.brand}</Text>
              <Text style={styles.itemDate}>{formatDate(item.scannedAt)}</Text>
            </View>
            <View style={[styles.riskBadge, { backgroundColor: RISK_COLORS[item.riskLevel] + '33', borderColor: RISK_COLORS[item.riskLevel] }]}>
              <Text style={[styles.riskBadgeText, { color: RISK_COLORS[item.riskLevel] }]}>
                {item.riskScore}/10
              </Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1B4332' },
  list: { padding: 16, gap: 10 },
  empty: {
    flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, padding: 32,
  },
  emptyIcon: { fontSize: 56 },
  emptyText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  emptySubtext: { color: '#95D5B2', fontSize: 14 },
  scanButton: {
    backgroundColor: '#40916C', paddingVertical: 12,
    paddingHorizontal: 24, borderRadius: 12, marginTop: 8,
  },
  scanButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  statsRow: {
    flexDirection: 'row', backgroundColor: '#2D6A4F',
    borderRadius: 16, padding: 16, gap: 8, marginBottom: 8,
  },
  statBox: { flex: 1, alignItems: 'center', gap: 4 },
  statNum: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  statLabel: { color: '#95D5B2', fontSize: 11 },
  historyItem: {
    flexDirection: 'row', backgroundColor: '#2D6A4F',
    borderRadius: 14, padding: 12, gap: 12, alignItems: 'center',
  },
  thumbnail: { width: 52, height: 52, borderRadius: 8, backgroundColor: '#1B4332' },
  thumbnailPlaceholder: {
    width: 52, height: 52, borderRadius: 8,
    backgroundColor: '#1B4332', justifyContent: 'center', alignItems: 'center',
  },
  itemInfo: { flex: 1, gap: 3 },
  itemName: { color: '#fff', fontSize: 14, fontWeight: '600' },
  itemBrand: { color: '#95D5B2', fontSize: 12 },
  itemDate: { color: '#52B788', fontSize: 11 },
  riskBadge: {
    borderWidth: 1, borderRadius: 10,
    paddingVertical: 6, paddingHorizontal: 10, alignItems: 'center',
  },
  riskBadgeText: { fontWeight: 'bold', fontSize: 13 },
});