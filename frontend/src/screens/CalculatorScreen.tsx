import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { Invoice } from '../types';
import { COLORS, CATEGORY_COLORS, CATEGORY_ICONS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../theme';
import { formatCurrency } from '../utils/helpers';

interface CalculatorScreenProps {
  invoices: Invoice[];
}

export default function CalculatorScreen({ invoices }: CalculatorScreenProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const totalSelected = useMemo(() => {
    return invoices
      .filter((inv) => selectedIds.has(inv.id))
      .reduce((sum, inv) => sum + inv.amount, 0);
  }, [invoices, selectedIds]);

  const toggleSelection = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const selectAll = () => {
    if (selectedIds.size === invoices.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(invoices.map((inv) => inv.id)));
    }
  };

  const allSelected = invoices.length > 0 && selectedIds.size === invoices.length;

  const renderInvoice = ({ item }: { item: Invoice }) => {
    const isSelected = selectedIds.has(item.id);
    const catColor = CATEGORY_COLORS[item.category] || COLORS.textMuted;

    return (
      <TouchableOpacity
        style={[styles.invoiceCard, isSelected && styles.invoiceCardSelected]}
        onPress={() => toggleSelection(item.id)}
        activeOpacity={0.7}
      >
        {/* Checkbox */}
        <View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
          {isSelected && <Text style={styles.checkmark}>✓</Text>}
        </View>

        <View style={[styles.invoiceCategoryBadge, { backgroundColor: catColor + '20' }]}>
          <Text style={styles.invoiceCategoryIcon}>
            {CATEGORY_ICONS[item.category] || '📄'}
          </Text>
        </View>

        <View style={styles.invoiceInfo}>
          <Text style={styles.invoiceCompany} numberOfLines={1}>
            {item.company}
          </Text>
          <Text style={styles.invoiceDate}>{item.date}</Text>
        </View>

        <Text style={[styles.invoiceAmount, isSelected && { color: COLORS.accent }]}>
          {formatCurrency(item.amount)}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Calculadora</Text>
        <Text style={styles.subtitle}>
          Selecciona facturas para calcular el total
        </Text>
      </View>

      {/* Select All */}
      {invoices.length > 0 && (
        <TouchableOpacity
          style={styles.selectAllButton}
          onPress={selectAll}
          activeOpacity={0.7}
        >
          <View style={[styles.checkbox, allSelected && styles.checkboxChecked]}>
            {allSelected && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.selectAllText}>
            {allSelected ? 'Deseleccionar todas' : 'Seleccionar todas'}
          </Text>
          <Text style={styles.selectionCount}>
            {selectedIds.size}/{invoices.length}
          </Text>
        </TouchableOpacity>
      )}

      {/* Invoice List */}
      <FlatList
        data={invoices}
        renderItem={renderInvoice}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🧮</Text>
            <Text style={styles.emptyText}>Sin facturas</Text>
            <Text style={styles.emptySubtext}>
              Escanea facturas para poder calcular totales
            </Text>
          </View>
        }
      />

      {/* Floating Total Panel */}
      {selectedIds.size > 0 && (
        <View style={styles.floatingPanel}>
          <View style={styles.floatingContent}>
            <View>
              <Text style={styles.floatingLabel}>
                {selectedIds.size} factura{selectedIds.size !== 1 ? 's' : ''} seleccionada{selectedIds.size !== 1 ? 's' : ''}
              </Text>
              <Text style={styles.floatingTotal}>
                {formatCurrency(totalSelected)}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.clearSelectionButton}
              onPress={() => setSelectedIds(new Set())}
              activeOpacity={0.7}
            >
              <Text style={styles.clearSelectionText}>Limpiar</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.sm,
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
  selectAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  selectAllText: {
    flex: 1,
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginLeft: SPACING.md,
  },
  selectionCount: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    backgroundColor: COLORS.bgCardLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
    overflow: 'hidden',
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: 140,
  },
  invoiceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCard,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: 'transparent',
    ...SHADOWS.small,
  },
  invoiceCardSelected: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.accent + '10',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  checkboxChecked: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  checkmark: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
  invoiceCategoryBadge: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  invoiceCategoryIcon: {
    fontSize: 18,
  },
  invoiceInfo: {
    flex: 1,
  },
  invoiceCompany: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  invoiceDate: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  invoiceAmount: {
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: SPACING.xxl * 2,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  emptyText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  emptySubtext: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    textAlign: 'center',
    paddingHorizontal: SPACING.xl,
  },
  floatingPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.bgSecondary,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    paddingBottom: SPACING.xl,
    paddingTop: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.accent,
    ...SHADOWS.large,
  },
  floatingContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  floatingLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  floatingTotal: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '800',
    color: COLORS.accent,
    marginTop: SPACING.xs,
  },
  clearSelectionButton: {
    backgroundColor: COLORS.bgCardLight,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.full,
  },
  clearSelectionText: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
});
