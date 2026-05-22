import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ENDPOINTS } from '../config/api';
import { UploadResponse, Invoice } from '../types';
import { mapUploadResponseToInvoice } from '../utils/helpers';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../theme';

interface ScannerScreenProps {
  onInvoiceScanned: (invoice: Invoice) => void;
}

type ScanState = 'idle' | 'uploading' | 'success' | 'error';

export default function ScannerScreen({ onInvoiceScanned }: ScannerScreenProps) {
  const [scanState, setScanState] = useState<ScanState>('idle');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [lastScanned, setLastScanned] = useState<Invoice | null>(null);

  const pickImage = async (useCamera: boolean) => {
    try {
      const permissionResult = useCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert(
          'Permiso requerido',
          `Se necesita acceso a ${useCamera ? 'la cámara' : 'la galería'} para continuar.`
        );
        return;
      }

      const result = useCamera
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            quality: 0.8,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            quality: 0.8,
          });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setSelectedImage(asset.uri);
        await uploadImage(asset.uri);
      }
    } catch (err: any) {
      console.error('Error picking image:', err);
      Alert.alert('Error', 'No se pudo seleccionar la imagen.');
    }
  };

  const uploadImage = async (uri: string) => {
    setScanState('uploading');
    setErrorMessage('');
    setLastScanned(null);

    try {
      const formData = new FormData();

      // Get the file name and type from the URI
      const uriParts = uri.split('/');
      const fileName = uriParts[uriParts.length - 1];
      const fileType = fileName.endsWith('.png') ? 'image/png' : 'image/jpeg';

      formData.append('image', {
        uri,
        name: fileName,
        type: fileType,
      } as any);

      const response = await fetch(ENDPOINTS.UPLOAD_INVOICE, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || `Error del servidor (${response.status})`);
      }

      const data: UploadResponse = await response.json();
      const invoice = mapUploadResponseToInvoice(data);
      setLastScanned(invoice);
      setScanState('success');
      onInvoiceScanned(invoice);
    } catch (err: any) {
      console.error('Upload error:', err);
      setScanState('error');
      setErrorMessage(
        err.message || 'No se pudo procesar la factura. Verifica la conexión con el backend.'
      );
    }
  };

  const reset = () => {
    setScanState('idle');
    setSelectedImage(null);
    setErrorMessage('');
    setLastScanned(null);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Escanear Factura</Text>
        <Text style={styles.subtitle}>
          Toma una foto o selecciona una imagen de tu galería
        </Text>
      </View>

      {scanState === 'idle' && (
        <View style={styles.actionsContainer}>
          {/* Camera button */}
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => pickImage(true)}
            activeOpacity={0.8}
          >
            <View style={[styles.actionIconBg, { backgroundColor: COLORS.accent }]}>
              <Text style={styles.actionEmoji}>📷</Text>
            </View>
            <Text style={styles.actionTitle}>Abrir Cámara</Text>
            <Text style={styles.actionDescription}>
              Toma una foto de la factura con tu cámara
            </Text>
          </TouchableOpacity>

          {/* Gallery button */}
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => pickImage(false)}
            activeOpacity={0.8}
          >
            <View style={[styles.actionIconBg, { backgroundColor: COLORS.accentLight }]}>
              <Text style={styles.actionEmoji}>🖼️</Text>
            </View>
            <Text style={styles.actionTitle}>Seleccionar de Galería</Text>
            <Text style={styles.actionDescription}>
              Elige una imagen existente desde tu galería
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {scanState === 'uploading' && (
        <View style={styles.statusContainer}>
          {selectedImage && (
            <Image source={{ uri: selectedImage }} style={styles.previewImage} />
          )}
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color={COLORS.accent} />
            <Text style={styles.loadingTitle}>Procesando factura...</Text>
            <Text style={styles.loadingSubtitle}>
              La IA está analizando tu factura. Esto puede tardar unos segundos.
            </Text>
            <View style={styles.stepsContainer}>
              <StepIndicator label="📤 Subiendo imagen" done />
              <StepIndicator label="🔍 Ejecutando OCR" active />
              <StepIndicator label="🤖 Analizando con IA" />
              <StepIndicator label="✅ Completado" />
            </View>
          </View>
        </View>
      )}

      {scanState === 'success' && lastScanned && (
        <View style={styles.statusContainer}>
          <View style={styles.successCard}>
            <Text style={styles.successEmoji}>✅</Text>
            <Text style={styles.successTitle}>¡Factura procesada!</Text>
            <View style={styles.resultDetails}>
              <ResultRow label="Empresa" value={lastScanned.company} />
              <ResultRow label="Monto" value={`Q${lastScanned.amount.toFixed(2)}`} highlight />
              <ResultRow label="Categoría" value={lastScanned.category} />
              <ResultRow label="Fecha" value={lastScanned.date} />
              {lastScanned.invoiceNumber && (
                <ResultRow label="No. Factura" value={lastScanned.invoiceNumber} />
              )}
            </View>
            <TouchableOpacity style={styles.resetButton} onPress={reset} activeOpacity={0.8}>
              <Text style={styles.resetButtonText}>Escanear otra factura</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {scanState === 'error' && (
        <View style={styles.statusContainer}>
          <View style={styles.errorCard}>
            <Text style={styles.errorEmoji}>❌</Text>
            <Text style={styles.errorTitle}>Error al procesar</Text>
            <Text style={styles.errorMessage}>{errorMessage}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={reset} activeOpacity={0.8}>
              <Text style={styles.retryButtonText}>Intentar de nuevo</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

function StepIndicator({
  label,
  done,
  active,
}: {
  label: string;
  done?: boolean;
  active?: boolean;
}) {
  return (
    <View style={stepStyles.container}>
      <View
        style={[
          stepStyles.dot,
          done && stepStyles.dotDone,
          active && stepStyles.dotActive,
        ]}
      />
      <Text
        style={[
          stepStyles.label,
          done && stepStyles.labelDone,
          active && stepStyles.labelActive,
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

function ResultRow({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <View style={resultStyles.row}>
      <Text style={resultStyles.label}>{label}</Text>
      <Text style={[resultStyles.value, highlight && resultStyles.valueHighlight]}>
        {value}
      </Text>
    </View>
  );
}

const stepStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.bgCardLight,
    marginRight: SPACING.sm,
  },
  dotDone: {
    backgroundColor: COLORS.success,
  },
  dotActive: {
    backgroundColor: COLORS.accent,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
  },
  labelDone: {
    color: COLORS.success,
  },
  labelActive: {
    color: COLORS.accent,
    fontWeight: '600',
  },
});

const resultStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  label: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  value: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  valueHighlight: {
    color: COLORS.accent,
    fontSize: FONT_SIZES.lg,
    fontWeight: '800',
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  actionsContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
  },
  actionButton: {
    backgroundColor: COLORS.bgCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOWS.medium,
  },
  actionIconBg: {
    width: 56,
    height: 56,
    borderRadius: BORDER_RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  actionEmoji: {
    fontSize: 28,
  },
  actionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  actionDescription: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  statusContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
  },
  previewImage: {
    width: '100%',
    height: 180,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
    resizeMode: 'cover',
  },
  loadingCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  loadingTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  loadingSubtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  stepsContainer: {
    alignSelf: 'flex-start',
    marginTop: SPACING.lg,
  },
  successCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  successEmoji: {
    fontSize: 48,
    marginBottom: SPACING.sm,
  },
  successTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.success,
    marginBottom: SPACING.md,
  },
  resultDetails: {
    width: '100%',
    marginBottom: SPACING.lg,
  },
  resetButton: {
    backgroundColor: COLORS.accent,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: BORDER_RADIUS.full,
  },
  resetButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
  },
  errorCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.error,
    ...SHADOWS.medium,
  },
  errorEmoji: {
    fontSize: 48,
    marginBottom: SPACING.sm,
  },
  errorTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.error,
    marginBottom: SPACING.sm,
  },
  errorMessage: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  retryButton: {
    backgroundColor: COLORS.error,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: BORDER_RADIUS.full,
  },
  retryButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
  },
});
