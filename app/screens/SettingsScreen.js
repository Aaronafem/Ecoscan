import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, SafeAreaView, Alert, ScrollView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen() {
  const [apiKey, setApiKey] = useState('');
  const [saved, setSaved] = useState(false);
  const [masked, setMasked] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem('anthropic_api_key').then(key => {
      if (key) { setApiKey(key); setSaved(true); }
    });
  }, []);

  const handleSave = async () => {
    if (!apiKey.trim().startsWith('sk-ant-')) {
      Alert.alert('Invalid Key', 'Anthropic API keys start with "sk-ant-". Please check your key.');
      return;
    }
    await AsyncStorage.setItem('anthropic_api_key', apiKey.trim());
    setSaved(true);
    Alert.alert('Saved', 'Your API key has been saved.');
  };

  const handleClear = async () => {
    Alert.alert('Clear API Key', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear', style: 'destructive', onPress: async () => {
          await AsyncStorage.removeItem('anthropic_api_key');
          setApiKey(''); setSaved(false);
        }
      }
    ]);
  };

  const handleClearHistory = async () => {
    Alert.alert('Clear Scan History', 'This will delete all your past scans. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear', style: 'destructive', onPress: async () => {
          await AsyncStorage.removeItem('scan_history');
          Alert.alert('Done', 'Scan history cleared.');
        }
      }
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔑 Anthropic API Key</Text>
          <Text style={styles.sectionDesc}>
            EcoScan uses Claude AI to analyze biodiversity impact. You need your own
            Anthropic API key. Get one free at console.anthropic.com
          </Text>

          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={apiKey}
              onChangeText={(t) => { setApiKey(t); setSaved(false); }}
              placeholder="sk-ant-..."
              placeholderTextColor="#666"
              secureTextEntry={masked}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() => setMasked(!masked)}
            >
              <Text>{masked ? '👁️' : '🙈'}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>
                {saved ? '✓ Saved' : 'Save Key'}
              </Text>
            </TouchableOpacity>
            {saved && (
              <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
                <Text style={styles.clearButtonText}>Remove</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Scan History</Text>
          <TouchableOpacity style={styles.dangerButton} onPress={handleClearHistory}>
            <Text style={styles.dangerButtonText}>Clear All Scan History</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ℹ️ About</Text>
          <Text style={styles.aboutText}>EcoScan v1.0</Text>
          <Text style={styles.aboutText}>Product data from Open Food Facts (openfoodfacts.org)</Text>
          <Text style={styles.aboutText}>AI analysis powered by Anthropic Claude</Text>
          <Text style={styles.aboutText}>Built for UN SDG #15: Life on Land</Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1B4332' },
  scroll: { padding: 24, gap: 24 },
  section: {
    backgroundColor: '#2D6A4F', borderRadius: 16,
    padding: 20, gap: 12,
  },
  sectionTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  sectionDesc: { color: '#95D5B2', fontSize: 14, lineHeight: 20 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#1B4332', borderRadius: 10,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1, color: '#fff', fontSize: 14,
    paddingVertical: 12, fontFamily: 'monospace',
  },
  eyeButton: { padding: 8 },
  buttonRow: { flexDirection: 'row', gap: 12 },
  saveButton: {
    flex: 1, backgroundColor: '#40916C',
    paddingVertical: 12, borderRadius: 10, alignItems: 'center',
  },
  saveButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  clearButton: {
    backgroundColor: 'transparent', borderWidth: 1, borderColor: '#52B788',
    paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10, alignItems: 'center',
  },
  clearButtonText: { color: '#52B788', fontWeight: '600' },
  dangerButton: {
    borderWidth: 1, borderColor: '#e63946',
    paddingVertical: 12, borderRadius: 10, alignItems: 'center',
  },
  dangerButtonText: { color: '#e63946', fontWeight: '600' },
  aboutText: { color: '#95D5B2', fontSize: 13, lineHeight: 20 },
});