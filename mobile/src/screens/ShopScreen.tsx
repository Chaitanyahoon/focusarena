import React, { useEffect, useState } from 'react'
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, ActivityIndicator, Alert,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { useShopStore } from '../stores/shopStore'
import { useAppStore } from '../stores/appStore'
import { mobileTheme } from '../theme'
import type { ShopItem, InventoryItem } from '../types'

type ShopTab = 'shop' | 'inventory'

const TYPE_ICON: Record<string, string> = { Consumable: 'flask', Cosmetic: 'color-palette', Passive: 'shield-half', Theme: 'sparkles' }
const TYPE_COLOR: Record<string, string> = { Consumable: '#3b82f6', Cosmetic: '#f59e0b', Passive: '#10b981', Theme: mobileTheme.accent }

export default function ShopScreen() {
  const [tab, setTab] = useState<ShopTab>('shop')
  const { items, inventory, isLoading, error, fetchItems, fetchInventory, buyItem } = useShopStore()
  const { profile } = useAppStore()
  const gold = profile?.gold || 0

  useEffect(() => { fetchItems(); fetchInventory() }, [fetchItems, fetchInventory])

  const handleBuy = (item: ShopItem) => {
    if (gold < item.price) return Alert.alert('Not Enough Gold', `Need ${item.price - gold} more.`)
    Alert.alert('Confirm', `Buy "${item.name}" for ${item.price} gold?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Buy', onPress: () => buyItem(item.id).catch(() => {}) },
    ])
  }

  const renderShopItem = ({ item }: { item: ShopItem }) => {
    const tColor = TYPE_COLOR[item.type] || mobileTheme.accent
    const tIcon = TYPE_ICON[item.type] || 'cube'
    const canAfford = gold >= item.price
    return (
      <View style={s.card}>
        <View style={s.cardHeader}>
          <View style={[s.typeIcon, { backgroundColor: `${tColor}15` }]}>
            <Ionicons name={tIcon as any} size={16} color={tColor} />
          </View>
          <View style={[s.typeBadge, { borderColor: `${tColor}30` }]}>
            <Text style={[s.typeBadgeText, { color: tColor }]}>{item.type.toUpperCase()}</Text>
          </View>
        </View>
        <Text style={s.cardName}>{item.name}</Text>
        {item.description ? <Text style={s.cardDesc} numberOfLines={2}>{item.description}</Text> : null}
        <View style={s.cardFooter}>
          <View style={s.pricePill}>
            <Ionicons name="sparkles" size={12} color={mobileTheme.gold} />
            <Text style={s.priceText}>{item.price}</Text>
          </View>
          <TouchableOpacity style={[s.buyBtn, !canAfford && s.btnDisabled]} onPress={() => handleBuy(item)} disabled={isLoading}>
            <Text style={s.buyBtnText}>{canAfford ? 'BUY' : 'LOCKED'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    )
  }

  const renderInvItem = ({ item }: { item: InventoryItem }) => (
    <View style={s.card}>
      <View style={s.cardHeader}>
        <View style={s.invQty}>
          <Text style={s.invQtyText}>×{item.quantity}</Text>
        </View>
      </View>
      <Text style={s.cardName}>{item.shopItem?.name || `Item #${item.shopItemId}`}</Text>
      {item.shopItem?.description ? <Text style={s.cardDesc}>{item.shopItem.description}</Text> : null}
    </View>
  )

  return (
    <SafeAreaView style={s.container}>
      {/* Header */}
      <LinearGradient
        colors={['rgba(255,215,0,0.1)', 'rgba(5,9,20,0.98)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={s.hero}
      >
        <View style={s.heroTop}>
          <View>
            <Text style={s.heroEyebrow}>MARKETPLACE</Text>
            <Text style={s.heroTitle}>Shop</Text>
          </View>
          <View style={s.goldBadge}>
            <Ionicons name="sparkles" size={12} color={mobileTheme.gold} />
            <Text style={s.goldText}>{gold.toLocaleString()}</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Tabs */}
      <View style={s.tabs}>
        {(['shop', 'inventory'] as ShopTab[]).map(t => (
          <TouchableOpacity key={t} style={[s.tab, tab === t && s.tabActive]} onPress={() => setTab(t)}>
            <Ionicons name={t === 'shop' ? 'storefront' : 'cube'} size={14} color={tab === t ? mobileTheme.accent : mobileTheme.textDim} />
            <Text style={[s.tabText, tab === t && s.tabTextActive]}>{t === 'shop' ? 'Shop' : 'Inventory'}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {error ? <View style={s.errBanner}><Text style={s.errText}>{error}</Text></View> : null}

      <FlatList
        data={tab === 'shop' ? items : inventory}
        keyExtractor={(item: any) => item.id.toString()}
        renderItem={tab === 'shop' ? renderShopItem as any : renderInvItem as any}
        contentContainerStyle={s.listContent}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={tab === 'shop' ? fetchItems : fetchInventory} tintColor={mobileTheme.accent} />}
        ListEmptyComponent={
          isLoading ? <ActivityIndicator color={mobileTheme.accent} style={{ marginTop: 40 }} /> : (
            <View style={s.emptyState}>
              <Ionicons name={tab === 'shop' ? 'storefront-outline' : 'cube-outline'} size={36} color={mobileTheme.textDim} />
              <Text style={s.emptyTitle}>{tab === 'shop' ? 'Shop is empty' : 'No items'}</Text>
              <Text style={s.emptyBody}>{tab === 'shop' ? 'Check back later.' : 'Buy items from the shop.'}</Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: mobileTheme.background },
  hero: { marginHorizontal: 16, marginTop: 12, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: 'rgba(255,215,0,0.12)' },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  heroEyebrow: { color: mobileTheme.textDim, fontSize: 9, fontWeight: '800', letterSpacing: 2 },
  heroTitle: { color: mobileTheme.text, fontSize: 24, fontWeight: '900', marginTop: 2 },
  goldBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,215,0,0.1)', borderWidth: 1, borderColor: 'rgba(255,215,0,0.2)', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8 },
  goldText: { color: mobileTheme.gold, fontSize: 14, fontWeight: '900' },
  tabs: { flexDirection: 'row', marginHorizontal: 16, marginTop: 12, backgroundColor: mobileTheme.panelSoft, borderRadius: 12, padding: 3, marginBottom: 4, borderWidth: 1, borderColor: mobileTheme.borderSoft },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 9, borderRadius: 10, gap: 5 },
  tabActive: { backgroundColor: mobileTheme.accentSoft },
  tabText: { color: mobileTheme.textDim, fontSize: 12, fontWeight: '700' },
  tabTextActive: { color: mobileTheme.accent },
  listContent: { padding: 16, paddingBottom: 100 },
  card: { backgroundColor: mobileTheme.panel, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: mobileTheme.borderSoft, marginBottom: 10, gap: 8 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  typeIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  typeBadge: { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3, borderWidth: 1 },
  typeBadgeText: { fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  cardName: { color: mobileTheme.text, fontSize: 15, fontWeight: '800' },
  cardDesc: { color: mobileTheme.textMuted, fontSize: 12, lineHeight: 16 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 },
  pricePill: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(255,215,0,0.08)', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5 },
  priceText: { color: mobileTheme.gold, fontSize: 14, fontWeight: '900' },
  buyBtn: { backgroundColor: mobileTheme.accent, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 18 },
  btnDisabled: { opacity: 0.35 },
  buyBtnText: { color: '#050914', fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  invQty: { backgroundColor: mobileTheme.accentSoft, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: mobileTheme.border },
  invQtyText: { color: mobileTheme.accent, fontSize: 12, fontWeight: '900' },
  errBanner: { marginHorizontal: 16, marginTop: 8, borderRadius: 12, backgroundColor: 'rgba(255,0,60,0.1)', borderWidth: 1, borderColor: 'rgba(255,0,60,0.15)', padding: 12 },
  errText: { color: mobileTheme.danger, fontSize: 12, fontWeight: '600' },
  emptyState: { alignItems: 'center', paddingTop: 40, gap: 10 },
  emptyTitle: { color: mobileTheme.text, fontSize: 16, fontWeight: '800' },
  emptyBody: { color: mobileTheme.textDim, fontSize: 12, textAlign: 'center', paddingHorizontal: 32 },
})
