import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  SafeAreaView, ActivityIndicator, Image,
  TouchableOpacity, Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lookupBarcode } from '../services/openFoodFacts';
import { analyzeIngredients, flagRiskyIngredients } from '../services/anthropic';
import ImpactCard from '../components/ImpactCard';
import IngredientBadge from '../components/IngredientBadge';

const RISK_COLORS = { high: '#e63946', medium: '#f4a261', low: '#52B788' };
const RISK_LABELS = { high: '🔴 High Risk', medium: '🟡 Medium Risk', low: '🟢 Low Impact' };

export default function ResultScreen({ route, navigation }) {
  const [phase, setPhase] = useState('loading'); // loading | analyzing | done | error
  const [product, setProduct] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    run();
  }, []);

  const run = async () => {
    try {
      const apiKey = await AsyncStorage.getItem('anthropic_api_key');
  
      if (route.params.imageBase64) {
        // Vision mode - analyze label photo directly
        setPhase('analyzing');
        const { analyzeImageIngredients } = require('../services/anthropic');
        const result = await analyzeImageIngredients(route.params.imageBase64, apiKey);
  
        // Build a fake product object from the AI response
        const productData = {
          name: result.productName || 'Scanned Product',
          brand: 'Label Scan',
          ingredients: result.ingredientsText || '',
          imageUrl: null,
          ecoScore: null,
        };
  
        setProduct(productData);
        setAnalysis(result);
        await saveToHistory(productData, result, 'label-scan-' + Date.now());
        setPhase('done');
        return;
      }
  
      // Barcode mode
      const { barcode } = route.params;
      setPhase('loading');
      const productData = await lookupBarcode(barcode);
  
      if (!productData.found) {
        setErrorMsg('Product not found in Open Food Facts database. Try scanning the label instead.');
        setPhase('error');
        return;
      }
  
      setProduct(productData);
      setPhase('analyzing');
      const result = await analyzeIngredients(
        productData.ingredients,
        productData.name,
        apiKey
      );
      setAnalysis(result);
      await saveToHistory(productData, result, barcode);
      setPhase('done');
  
    } catch (err) {
      setErrorMsg(err.message);
      setPhase('error');
    }
  };

  const saveToHistory = async (productData, result, barcode) => {
    try {
      const raw = await AsyncStorage.getItem('scan_history');
      const history = raw ? JSON.parse(raw) : [];
      const entry = {
        id: Date.now().toString(),
        barcode,
        name: productData.name,
        brand: productData.brand,
        imageUrl: productData.imageUrl,
        riskLevel: result.riskLevel,
        riskScore: result.riskScore,
        summary: result.summary,
        scannedAt: new Date().toISOString(),
      };
      const updated = [entry, ...history].slice(0, 50); // keep last 50
      await AsyncStorage.setItem('scan_history', JSON.stringify(updated));
    } catch (e) {
      // non-critical, don't crash
    }
  };

  if (phase === 'loading') {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#52B788" />
        <Text style={styles.loadingText}>Looking up product...</Text>
        <Text style={styles.loadingSubtext}>Searching database...</Text>
      </View>
    );
  }

  if (phase === 'analyzing') {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#52B788" />
        <Text style={styles.loadingText}>Analyzing biodiversity impact...</Text>
        <Text style={styles.loadingSubtext}>Claude AI is reviewing the ingredients</Text>
      </View>
    );
  }

  if (phase === 'error') {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorText}>{errorMsg}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => navigation.goBack()}>
          <Text style={styles.retryText}>← Scan Again</Text>
        </TouchableOpacity>
        {errorMsg.includes('API key') && (
          <TouchableOpacity
            style={[styles.retryButton, { backgroundColor: '#40916C', marginTop: 8 }]}
            onPress={() => navigation.navigate('Settings')}
          >
            <Text style={styles.retryText}>Go to Settings</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  const riskColor = RISK_COLORS[analysis?.riskLevel] || '#666';
  const flagged = flagRiskyIngredients(product?.ingredients || '');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Product Header */}
        <View style={styles.productHeader}>
          {product?.imageUrl ? (
            <Image source={{ uri: product.imageUrl }} style={styles.productImage} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.imagePlaceholderText}>📦</Text>
            </View>
          )}
          <View style={styles.productInfo}>
            <Text style={styles.productName} numberOfLines={2}>{product?.name}</Text>
            <Text style={styles.productBrand}>{product?.brand}</Text>
            {product?.ecoScore && (
              <Text style={styles.ecoScore}>Eco-Score: {product.ecoScore.toUpperCase()}</Text>
            )}
          </View>
        </View>

        {/* Risk Banner */}
        <View style={[styles.riskBanner, { backgroundColor: riskColor + '22', borderColor: riskColor }]}>
          <Text style={[styles.riskLabel, { color: riskColor }]}>
            {RISK_LABELS[analysis?.riskLevel]}
          </Text>
          <View style={styles.scoreRow}>
            {[1,2,3,4,5,6,7,8,9,10].map(n => (
              <View
                key={n}
                style={[
                  styles.scoreDot,
                  { backgroundColor: n <= analysis?.riskScore ? riskColor : '#2D6A4F' }
                ]}
              />
            ))}
          </View>
          <Text style={styles.riskSummary}>{analysis?.summary}</Text>
        </View>

        {/* Flagged Ingredients */}
        {flagged.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⚠️ Flagged Ingredients</Text>
            <View style={styles.badgeRow}>
              {flagged.map(ingredient => (
                <IngredientBadge key={ingredient} ingredient={ingredient} />
              ))}
            </View>
          </View>
        )}

        {/* Impact Cards */}
        {analysis?.impacts?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🌍 Ecosystem Impacts</Text>
            {analysis.impacts.map((impact, i) => (
              <ImpactCard key={i} impact={impact} />
            ))}
          </View>
        )}

        {/* Positives */}
        {analysis?.positives && (
          <View style={[styles.section, styles.positiveSection]}>
            <Text style={styles.sectionTitle}>✅ Positives</Text>
            <Text style={styles.positiveText}>{analysis.positives}</Text>
          </View>
        )}

        {/* Alternatives */}
        {analysis?.alternatives?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💡 Better Alternatives</Text>
            {analysis.alternatives.map((alt, i) => (
              <View key={i} style={styles.alternativeRow}>
                <Text style={styles.alternativeBullet}>→</Text>
                <Text style={styles.alternativeText}>{alt}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Scan Again */}
        <TouchableOpacity
          style={styles.scanAgainButton}
          onPress={() => navigation.navigate('Scanner')}
        >
          <Text style={styles.scanAgainText}>📷 Scan Another Product</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1B4332' },
  scroll: { padding: 16, gap: 16, paddingBottom: 40 },
  centered: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    backgroundColor: '#1B4332', padding: 32, gap: 16,
  },
  loadingText: { color: '#fff', fontSize: 18, fontWeight: '600', textAlign: 'center' },
  loadingSubtext: { color: '#95D5B2', fontSize: 14, textAlign: 'center' },
  errorIcon: { fontSize: 48 },
  errorText: { color: '#fff', fontSize: 15, textAlign: 'center', lineHeight: 22 },
  retryButton: {
    backgroundColor: '#2D6A4F', paddingVertical: 12,
    paddingHorizontal: 24, borderRadius: 10,
  },
  retryText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  productHeader: {
    flexDirection: 'row', backgroundColor: '#2D6A4F',
    borderRadius: 16, padding: 16, gap: 16, alignItems: 'center',
  },
  productImage: { width: 80, height: 80, borderRadius: 10, backgroundColor: '#1B4332' },
  imagePlaceholder: {
    width: 80, height: 80, borderRadius: 10,
    backgroundColor: '#1B4332', justifyContent: 'center', alignItems: 'center',
  },
  imagePlaceholderText: { fontSize: 32 },
  productInfo: { flex: 1, gap: 4 },
  productName: { color: '#fff', fontSize: 16, fontWeight: 'bold', lineHeight: 22 },
  productBrand: { color: '#95D5B2', fontSize: 13 },
  ecoScore: { color: '#52B788', fontSize: 12, fontWeight: '600' },
  riskBanner: {
    borderRadius: 16, borderWidth: 1.5,
    padding: 16, gap: 10,
  },
  riskLabel: { fontSize: 20, fontWeight: 'bold' },
  scoreRow: { flexDirection: 'row', gap: 6 },
  scoreDot: { width: 20, height: 8, borderRadius: 4 },
  riskSummary: { color: '#fff', fontSize: 14, lineHeight: 21 },
  section: { backgroundColor: '#2D6A4F', borderRadius: 16, padding: 16, gap: 12 },
  sectionTitle: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  positiveSection: { borderWidth: 1, borderColor: '#52B788' },
  positiveText: { color: '#95D5B2', fontSize: 14, lineHeight: 21 },
  alternativeRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  alternativeBullet: { color: '#52B788', fontSize: 16, fontWeight: 'bold' },
  alternativeText: { flex: 1, color: '#95D5B2', fontSize: 14, lineHeight: 21 },
  scanAgainButton: {
    backgroundColor: '#40916C', borderRadius: 14,
    paddingVertical: 16, alignItems: 'center',
  },
  scanAgainText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});