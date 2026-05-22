import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
} from 'react-native';
import { Invoice, InvoiceCategory } from '../types';
import { COLORS, CATEGORY_COLORS, CATEGORY_ICONS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../theme';
import { formatCurrency } from '../utils/helpers';

interface DashboardScreenProps {
  invoices: Invoice[];
}

export default function DashboardScreen({ invoices }: DashboardScreenProps) {
  const totalMonth = invoices.reduce((sum, inv) => sum + inv.amount, 0);

  // Group by category
  const categoryTotals = invoices.reduce((acc, inv) => {
    acc[inv.category] = (acc[inv.category] || 0) + inv.amount;
    return acc;
  }, {} as Record<InvoiceCategory, number>);

  const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);

  const recentInvoices = invoices.slice(0, 5);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>¡Bienvenido! 👋</Text>
        <Text style={styles.subtitle}>Resumen de tus facturas</Text>
      </View>

      {/* Total Card */}
      <View style={styles.totalCard}>
        <View style={styles.totalCardGradient}>
          <Text style={styles.totalLabel}>Total del mes</Text>
          <Text style={styles.totalAmount}>{formatCurrency(totalMonth)}</Text>
          <Text style={styles.totalInvoices}>
            {invoices.length} factura{invoices.length !== 1 ? 's' : ''} registrada{invoices.length !== 1 ? 's' : ''}
          </Text>
        </View>
      </View>

      {/* Categories */}
      <Text style={styles.sectionTitle}>Categorías</Text>
      {sortedCategories.length > 0 ? (
        <View style={styles.categoriesGrid}>
          {sortedCategories.map(([category, total]) => (
            <View
              key={category}
              style={[
                styles.categoryCard,
                { borderLeftColor: CATEGORY_COLORS[category] || COLORS.textMuted },
              ]}
            >
              <Text style={styles.categoryIcon}>
                {CATEGORY_ICONS[category] || '📄'}
              </Text>
              <Text style={styles.categoryName}>{category}</Text>
              <Text style={styles.categoryAmount}>{formatCurrency(total)}</Text>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>📋</Text>
          <Text style={styles.emptyText}>Sin facturas aún</Text>
          <Text style={styles.emptySubtext}>Escanea una factura para comenzar</Text>
        </View>
      )}

      {/* Recent Invoices */}
      {recentInvoices.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Recientes</Text>
          {recentInvoices.map((invoice) => (
            <View key={invoice.id} style={styles.recentItem}>
              <View style={[styles.recentDot, { backgroundColor: CATEGORY_COLORS[invoice.category] }]} />
              <View style={styles.recentInfo}>
                <Text style={styles.recentCompany} numberOfLines={1}>
                  {invoice.company}
                </Text>
                <Text style={styles.recentDate}>{invoice.date}</Text>
              </View>
              <Text style={styles.recentAmount}>{formatCurrency(invoice.amount)}</Text>
            </View>
          ))}
        </>
      )}
      <View style={styles.bottomSpacer} />
    </ScrollView>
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
    paddingBottom: SPACING.md,
  },
  greeting: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  totalCard: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    ...SHADOWS.large,
  },
  totalCardGradient: {
    backgroundColor: COLORS.accent,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
  },
  totalLabel: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.8)',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    fontWeight: '600',
  },
  totalAmount: {
    fontSize: FONT_SIZES.xxxl,
    fontWeight: '800',
    color: COLORS.white,
    marginTop: SPACING.sm,
  },
  totalInvoices: {
    fontSize: FONT_SIZES.md,
    color: 'rgba(255,255,255,0.7)',
    marginTop: SPACING.xs,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    marginTop: SPACING.sm,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  categoryCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    width: '47%',
    borderLeftWidth: 4,
    ...SHADOWS.small,
  },
  categoryIcon: {
    fontSize: 24,
    marginBottom: SPACING.xs,
  },
  categoryName: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  categoryAmount: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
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
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCard,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.small,
  },
  recentDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: SPACING.md,
  },
  recentInfo: {
    flex: 1,
  },
  recentCompany: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  recentDate: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  recentAmount: {
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
    color: COLORS.accentLight,
  },
  bottomSpacer: {
    height: 100,
  },
});
