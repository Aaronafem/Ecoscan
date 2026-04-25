import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useFocusEffect } from '@react-navigation/native';

export default function ScannerScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [torch, setTorch] = useState(false);
  const [mode, setMode] = useState('barcode');
  const [capturing, setCapturing] = useState(false);
  const [zoom, setZoom] = useState(0);
  const [lensMode, setLensMode] = useState('wide');
  const cameraRef = useRef(null);

  useEffect(() => {
    if (permission && !permission.granted) {
      requestPermission();
    }
  }, [permission]);

  useFocusEffect(
    useCallback(() => {
      setCapturing(false);
      setScanned(false);
    }, [])
  );

  const handleBarCodeScanned = ({ type, data }) => {
    if (scanned || mode !== 'barcode') return;
    setScanned(true);
    navigation.navigate('Result', { barcode: data });
  };

  const handleCaptureLabel = async () => {
    if (!cameraRef.current || capturing) return;
    try {
      setCapturing(true);
      const photo = await cameraRef.current.takePictureAsync({
        base64: true,
        quality: 0.7,
      });
      navigation.navigate('Result', { imageBase64: photo.base64 });
    } catch (err) {
      Alert.alert('Error', 'Could not capture photo. Please try again.');
      setCapturing(false);
    }
  };

  if (!permission) {
    return (
      <View style={styles.centered}>
        <Text style={styles.message}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.message}>Camera access is required to scan products.</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFillObject}
        facing="back"
        autofocus="on"
        zoom={zoom}
        enableTorch={torch}
        onBarcodeScanned={mode === 'barcode' && !scanned ? handleBarCodeScanned : undefined}
        barcodeScannerSettings={{
          barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'qr'],
        }}
      />

      {/* Mode Toggle */}
      <View style={styles.modeToggle}>
        <TouchableOpacity
          style={[styles.modeButton, mode === 'barcode' && styles.modeButtonActive]}
          onPress={() => { setMode('barcode'); setScanned(false); }}
        >
          <Text style={styles.modeButtonText}>📦 Barcode</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeButton, mode === 'photo' && styles.modeButtonActive]}
          onPress={() => setMode('photo')}
        >
          <Text style={styles.modeButtonText}>🏷️ Scan Label</Text>
        </TouchableOpacity>
      </View>

      {/* Overlay */}
      <View style={styles.overlay}>
        <View style={styles.topOverlay} />
        <View style={styles.middleRow}>
          <View style={styles.sideOverlay} />
          <View style={styles.scanWindow}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
          <View style={styles.sideOverlay} />
        </View>
        <ScrollView
          style={styles.bottomOverlay}
          contentContainerStyle={styles.bottomOverlayContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.hint}>
            {mode === 'barcode'
              ? scanned ? 'Loading product...' : 'Point camera at a barcode'
              : 'Point camera at the ingredients label'}
          </Text>

          {/* Lens Switcher */}
          <View style={styles.lensRow}>
            <TouchableOpacity
              style={[styles.lensButton, lensMode === 'close' && styles.lensButtonActive]}
              onPress={() => { setLensMode('close'); setZoom(0.05); }}
            >
              <Text style={styles.lensButtonText}>0.5x</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.lensButton, lensMode === 'wide' && styles.lensButtonActive]}
              onPress={() => { setLensMode('wide'); setZoom(0); }}
            >
              <Text style={styles.lensButtonText}>1x</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.lensButton, lensMode === 'mid' && styles.lensButtonActive]}
              onPress={() => { setLensMode('mid'); setZoom(0.25); }}
            >
              <Text style={styles.lensButtonText}>1.5x</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.lensButton, lensMode === 'far' && styles.lensButtonActive]}
              onPress={() => { setLensMode('far'); setZoom(0.5); }}
            >
              <Text style={styles.lensButtonText}>2x</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.controls}>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => setTorch(!torch)}
            >
              <Text style={styles.controlText}>{torch ? '🔦 Off' : '🔦 On'}</Text>
            </TouchableOpacity>

            {mode === 'barcode' && scanned && (
              <TouchableOpacity
                style={styles.controlButton}
                onPress={() => setScanned(false)}
              >
                <Text style={styles.controlText}>🔄 Rescan</Text>
              </TouchableOpacity>
            )}
          </View>

          {mode === 'photo' && (
            <TouchableOpacity
              style={styles.captureButton}
              onPress={handleCaptureLabel}
              disabled={capturing}
            >
              <Text style={styles.captureButtonText}>
                {capturing ? 'Analyzing...' : '📸 Capture Label'}
              </Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const SCAN_WINDOW = 260;
const OVERLAY_COLOR = 'rgba(0,0,0,0.6)';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  centered: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    backgroundColor: '#1B4332', padding: 24,
  },
  message: { color: '#fff', fontSize: 16, textAlign: 'center', marginBottom: 20 },
  button: {
    backgroundColor: '#40916C', paddingVertical: 12,
    paddingHorizontal: 24, borderRadius: 10,
  },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  modeToggle: {
    position: 'absolute', top: 60, alignSelf: 'center',
    flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 20, padding: 4, zIndex: 10,
  },
  modeButton: {
    paddingVertical: 8, paddingHorizontal: 18, borderRadius: 16,
  },
  modeButtonActive: { backgroundColor: '#40916C' },
  modeButtonText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  overlay: { flex: 1 },
  topOverlay: { flex: 1, backgroundColor: OVERLAY_COLOR },
  middleRow: { flexDirection: 'row', height: SCAN_WINDOW },
  sideOverlay: { flex: 1, backgroundColor: OVERLAY_COLOR },
  scanWindow: { width: SCAN_WINDOW, height: SCAN_WINDOW },
  corner: {
    position: 'absolute', width: 24, height: 24,
    borderColor: '#52B788', borderWidth: 3,
  },
  topLeft: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0 },
  topRight: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0 },
  bottomLeft: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0 },
  bottomRight: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0 },
  bottomOverlay: {
    flex: 1, backgroundColor: OVERLAY_COLOR,
  },
  bottomOverlayContent: {
    alignItems: 'center', paddingTop: 32,
    gap: 16, paddingBottom: 40,
  },
  hint: { color: '#fff', fontSize: 15, opacity: 0.85 },
  lensRow: {
    flexDirection: 'row', gap: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20, padding: 4,
  },
  lensButton: {
    paddingVertical: 6, paddingHorizontal: 14,
    borderRadius: 16,
  },
  lensButtonActive: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  lensButtonText: {
    color: '#fff', fontSize: 13, fontWeight: '600',
  },
  controls: {
    flexDirection: 'row', gap: 16,
    flexWrap: 'wrap', justifyContent: 'center',
  },
  controlButton: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 10, paddingHorizontal: 20, borderRadius: 20,
  },
  controlText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  captureButton: {
    backgroundColor: '#40916C', paddingVertical: 16,
    paddingHorizontal: 40, borderRadius: 30,
    marginTop: 8,
  },
  captureButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});