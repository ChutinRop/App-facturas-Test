import { StatusBar } from 'expo-status-bar';
import React, { useState, useEffect } from 'react';
import { StyleSheet, View, SafeAreaView, TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { Home, Camera, FileText, Calculator } from 'lucide-react-native';

import DashboardScreen from './src/screens/DashboardScreen';
import ScannerScreen from './src/screens/ScannerScreen';
import InvoicesScreen from './src/screens/InvoicesScreen';
import CalculatorScreen from './src/screens/CalculatorScreen';

import { Invoice } from './src/types';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from './src/theme';
import { ENDPOINTS } from './src/config/api';
import { mapRawInvoiceToInvoice } from './src/utils/helpers';

type ScreenType = 'inicio' | 'escanear' | 'facturas' | 'calculadora';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('inicio');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const response = await fetch(ENDPOINTS.GET_ALL_INVOICES);
      if (!response.ok) throw new Error('Error de red al obtener facturas');
      const data = await response.json();
      
      const mappedInvoices = data.map(mapRawInvoiceToInvoice);
      setInvoices(mappedInvoices);
    } catch (error) {
      console.error('Error fetching invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInvoiceScanned = (invoice: Invoice) => {
    setInvoices(prev => [invoice, ...prev]);
  };

  const renderScreen = () => {
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text style={styles.loadingText}>Cargando facturas...</Text>
        </View>
      );
    }

    switch (currentScreen) {
      case 'inicio':
        return <DashboardScreen invoices={invoices} />;
      case 'escanear':
        return <ScannerScreen onInvoiceScanned={handleInvoiceScanned} />;
      case 'facturas':
        return <InvoicesScreen invoices={invoices} />;
      case 'calculadora':
        return <CalculatorScreen invoices={invoices} />;
      default:
        return <DashboardScreen invoices={invoices} />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" backgroundColor={COLORS.bgPrimary} />
      
      <View style={styles.content}>
        {renderScreen()}
      </View>

      <View style={styles.navBar}>
        <NavItem
          icon={<Home color={currentScreen === 'inicio' ? COLORS.accent : COLORS.textMuted} size={24} />}
          label="Inicio"
          isActive={currentScreen === 'inicio'}
          onPress={() => setCurrentScreen('inicio')}
        />
        <NavItem
          icon={<Camera color={currentScreen === 'escanear' ? COLORS.accent : COLORS.textMuted} size={24} />}
          label="Escanear"
          isActive={currentScreen === 'escanear'}
          onPress={() => setCurrentScreen('escanear')}
        />
        <NavItem
          icon={<FileText color={currentScreen === 'facturas' ? COLORS.accent : COLORS.textMuted} size={24} />}
          label="Facturas"
          isActive={currentScreen === 'facturas'}
          onPress={() => setCurrentScreen('facturas')}
        />
        <NavItem
          icon={<Calculator color={currentScreen === 'calculadora' ? COLORS.accent : COLORS.textMuted} size={24} />}
          label="Calculadora"
          isActive={currentScreen === 'calculadora'}
          onPress={() => setCurrentScreen('calculadora')}
        />
      </View>
    </SafeAreaView>
  );
}

function NavItem({ icon, label, isActive, onPress }: { icon: React.ReactNode, label: string, isActive: boolean, onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.navItem} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.navIconContainer, isActive && styles.navIconActive]}>
        {icon}
      </View>
      <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
  },
  content: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.bgPrimary,
  },
  loadingText: {
    marginTop: SPACING.md,
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
  },
  navBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSecondary,
    paddingBottom: 24, // SafeArea padding for iOS
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    justifyContent: 'space-around',
    ...SHADOWS.large,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  navIconContainer: {
    padding: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
    marginBottom: 4,
  },
  navIconActive: {
    backgroundColor: COLORS.accent + '20',
  },
  navLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  navLabelActive: {
    color: COLORS.accent,
    fontWeight: '700',
  },
});
