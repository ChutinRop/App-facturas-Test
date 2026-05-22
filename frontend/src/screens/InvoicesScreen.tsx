import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { Invoice, InvoiceCategory } from '../types';
import { COLORS, CATEGORY_COLORS, CATEGORY_ICONS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../theme';
import { formatCurrency } from '../utils/helpers';

interface InvoicesScreenProps {
  invoices: Invoice[];
}

const ALL_CATEGORIES: (InvoiceCategory | 'Todas')[] = [
  'Todas', 'Luz', 'Agua', 'Internet', 'Compras', 'Gas', 'Teléfono', 'Otro',
];

export default function InvoicesScreen({ invoices }: InvoicesScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<InvoiceCategory | 'Todas'>('Todas');

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const matchesCategory = selectedCategory === 'Todas' || inv.category === selectedCategory;
      const matchesSearch =
        searchQuery === '' ||
        inv.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (inv.invoiceNumber && inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [invoices, searchQuery, selectedCategory]);

  const renderInvoice = ({ item }: { item: Invoice }) => {
    const catColor = CATEGORY_COLORS[item.category] || COLORS.textMuted;
    return (
      <View style={styles.invoiceCard}>
        <View style={[styles.invoiceCategoryBadge, { backgroundColor: catColor + '20' }]}>
          <Text style={styles.invoiceCategoryIcon}>
            {CATEGORY_ICONS[item.category] || '📄'}
          </Text>
        </View>
        <View style={styles.invoiceInfo}>
          <Text style={styles.invoiceCompany} numberOfLines={1}>
            {item.company}
          </Text>
          <View style={styles.invoiceMeta}>
            <Text style={styles.invoiceDate}>{item.date}</Text>
            <View style={[styles.statusDot, {
              backgroundColor: item.status === 'processed' ? COLORS.success
                : item.status === 'pending' ? COLORS.warning
                : COLORS.error
            }]} />
            <Text style={[styles.statusText, {
              color: item.status === 'processed' ? COLORS.success
                : item.status === 'pending' ? COLORS.warning
                : COLORS.error
            }]}>
              {item.status === 'processed' ? 'Procesada'
                : item.status === 'pending' ? 'Pendiente'
                : 'Fallida'}
            </Text>
          </View>
        </View>
        <Text style={[styles.invoiceAmount, { color: catColor }]}>
          {formatCurrency(item.amount)}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Facturas</Text>
        <Text style={styles.subtitle}>
          {filteredInvoices.length} resultado{filteredInvoices.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por empresa o número..."
          placeholderTextColor={COLORS.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Text style={styles.clearButton}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Category Filter */}
      <FlatList
        horizontal
        data={ALL_CATEGORIES}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryFilterContainer}
        keyExtractor={(item) => item}
        renderItem={({ item: cat }) => {
          const isSelected = cat === selectedCategory;
          const catColor = cat === 'Todas' ? COLORS.accent : (CATEGORY_COLORS[cat] || COLORS.textMuted);
          return (
            <TouchableOpacity
              style={[
                styles.categoryChip,
                isSelected && { backgroundColor: catColor, borderColor: catColor },
              ]}
              onPress={() => setSelectedCategory(cat)}
              activeOpacity={0.7}
            >
              {cat !== 'Todas' && (
                <Text style={styles.chipIcon}>{CATEGORY_ICONS[cat] || ''}</Text>
              )}
              <Text
                style={[
                  styles.chipText,
                  isSelected && { color: COLORS.white },
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          );
        }}
      />

      {/* Invoice List */}
      <FlatList
        data={filteredInvoices}
        renderItem={renderInvoice}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🔍</Text>
            <Text style={styles.emptyText}>Sin resultados</Text>
            <Text style={styles.emptySubtext}>
              {invoices.length === 0
                ? 'Escanea una factura para que aparezca aquí'
                : 'Prueba con otro término de búsqueda'}
            </Text>
          </View>
        }
      />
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
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCard,
    marginHorizontal: SPACING.lg,
    marginVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    height: 48,
    ...SHADOWS.small,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.body,
  },
  clearButton: {
    fontSize: 18,
    color: COLORS.textMuted,
    paddingLeft: SPACING.sm,
  },
  categoryFilterContainer: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
    gap: SPACING.xs,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    marginRight: SPACING.xs,
  },
  chipIcon: {
    fontSize: 14,
    marginRight: SPACING.xs,
  },
  chipText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 100,
  },
  invoiceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCard,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...SHADOWS.small,
  },
  invoiceCategoryBadge: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  invoiceCategoryIcon: {
    fontSize: 20,
  },
  invoiceInfo: {
    flex: 1,
  },
  invoiceCompany: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  invoiceMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 6,
  },
  invoiceDate: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  invoiceAmount: {
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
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
});
