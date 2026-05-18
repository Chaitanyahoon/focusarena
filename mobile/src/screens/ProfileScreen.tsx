import React from 'react'
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { useNavigation } from '@react-navigation/native'
import { useAppStore } from '../stores/appStore'
import { useThemeStore, ThemeName } from '../stores/themeStore'
import { mobileTheme } from '../theme'

export default function ProfileScreen() {
  const navigation = useNavigation<any>()
  const { auth, profile, stats, logout } = useAppStore()
  const { currentTheme, colors, setTheme } = useThemeStore()

  const statGrid = [
    { icon: 'flash', label: 'XP', value: (profile?.xp || auth?.xp || 0).toLocaleString(), color: mobileTheme.accent },
    { icon: 'flame', label: 'Streak', value: `${profile?.streakCount || stats?.currentStreak || 0}d`, color: '#FF5E00' },
    { icon: 'trophy', label: 'Badges', value: profile?.badgesEarned || stats?.badgesEarned || 0, color: mobileTheme.gold },
    { icon: 'logo-bitcoin', label: 'Gold', value: (profile?.gold || 0).toLocaleString(), color: mobileTheme.gold },
    { icon: 'checkmark-done', label: 'Done', value: profile?.totalTasksCompleted || stats?.completedTasks || 0, color: mobileTheme.success },
    { icon: 'calendar', label: 'Daily XP', value: stats?.averageDailyXP || 0, color: mobileTheme.accent },
  ]

  const availableThemes: { id: ThemeName; label: string }[] = [
    { id: 'obsidian', label: 'Obsidian' },
    { id: 'midnight', label: 'Midnight' },
    { id: 'forest', label: 'Forest' },
    { id: 'crimson', label: 'Crimson' },
  ]

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.primary }]}>PROFILE</Text>
          <Text style={styles.headerCaption}>Identity ledger</Text>
        </View>

        {/* Identity Card */}
        <LinearGradient
          colors={[`${colors.primary}20`, 'rgba(10,15,30,0.98)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.identityCard, { borderColor: `${colors.primary}25` }]}
        >
          <View style={styles.identityTopRow}>
            <View style={[styles.avatarContainer, { backgroundColor: colors.primary }]}>
              <Ionicons name="person" size={32} color={colors.background} />
            </View>
            <View style={styles.identityMain}>
              <Text style={styles.identityTag}>REGISTERED HUNTER</Text>
              <Text style={[styles.hunterName, { color: colors.text }]}>{profile?.name || auth?.name || 'Unknown'}</Text>
              <Text style={[styles.emailText, { color: colors.muted }]}>{profile?.email || auth?.email || ''}</Text>
            </View>
          </View>

          <View style={styles.identityStatsRow}>
            <View style={[styles.levelBadge, { backgroundColor: `${colors.primary}15` }]}>
              <Ionicons name="shield-checkmark" size={12} color={colors.primary} />
              <Text style={[styles.levelText, { color: colors.primary }]}>LV {profile?.level || auth?.level || 1}</Text>
            </View>
            <View style={styles.rankBadge}>
              <Text style={styles.rankBadgeLabel}>STATUS</Text>
              <Text style={styles.rankBadgeValue}>{(profile?.streakCount || stats?.currentStreak || 0) > 0 ? 'ASCENDING' : 'DORMANT'}</Text>
            </View>
          </View>

          <View style={styles.identityFootRow}>
            <View style={styles.identityFootTile}>
              <Text style={styles.identityFootLabel}>TASKS</Text>
              <Text style={styles.identityFootValue}>{profile?.totalTasksCompleted || stats?.completedTasks || 0}</Text>
            </View>
            <View style={styles.identityFootTile}>
              <Text style={styles.identityFootLabel}>BADGES</Text>
              <Text style={styles.identityFootValue}>{profile?.badgesEarned || stats?.badgesEarned || 0}</Text>
            </View>
            <View style={styles.identityFootTile}>
              <Text style={styles.identityFootLabel}>GOLD</Text>
              <Text style={styles.identityFootValue}>{profile?.gold || 0}</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Stats Grid */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.muted }]}>SYSTEM READOUT</Text>
        </View>
        <View style={styles.gridContainer}>
          {statGrid.map((stat, idx) => (
            <View key={idx} style={styles.gridItem}>
              <View style={[styles.gridIconBg, { backgroundColor: `${stat.color}15` }]}>
                <Ionicons name={stat.icon as any} size={16} color={stat.color} />
              </View>
              <Text style={[styles.gridValue, { color: colors.text }]}>{stat.value}</Text>
              <Text style={[styles.gridLabel, { color: colors.muted }]}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Theme */}
        <View style={styles.themeSection}>
          <Text style={[styles.sectionTitle, { color: colors.muted }]}>THEME</Text>
          <View style={styles.themeRow}>
            {availableThemes.map(t => (
              <TouchableOpacity
                key={t.id}
                style={[
                  styles.themeButton,
                  currentTheme === t.id && { borderColor: colors.primary, backgroundColor: `${colors.primary}15` }
                ]}
                onPress={() => setTheme(t.id)}
              >
                <Text style={[
                  styles.themeButtonText,
                  { color: currentTheme === t.id ? colors.primary : colors.muted }
                ]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionRow} activeOpacity={0.7} onPress={() => navigation.navigate('Shop')}>
            <Ionicons name="storefront" size={18} color={colors.muted} />
            <Text style={[styles.actionText, { color: colors.text }]}>Shop</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.muted} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionRow} activeOpacity={0.7} onPress={() => navigation.navigate('DailyQuests')}>
            <Ionicons name="today" size={18} color={colors.muted} />
            <Text style={[styles.actionText, { color: colors.text }]}>Daily Contracts</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.muted} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionRow} activeOpacity={0.7} onPress={() => Linking.openURL('https://github.com/Chaitanyahoon/FocusArena')}>
            <Ionicons name="help-circle" size={18} color={colors.muted} />
            <Text style={[styles.actionText, { color: colors.text }]}>Help & Support</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.muted} />
          </TouchableOpacity>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <Ionicons name="log-out" size={18} color={mobileTheme.danger} />
          <Text style={styles.logoutText}>LOGOUT</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>FocusArena v1.0</Text>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: mobileTheme.background },
  scrollContent: { paddingBottom: 80 },
  header: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 12 },
  headerTitle: { fontSize: 22, fontWeight: '900', letterSpacing: 2 },
  headerCaption: { marginTop: 2, color: mobileTheme.textDim, fontSize: 10, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
  identityCard: { marginHorizontal: 18, borderRadius: 18, padding: 18, borderWidth: 1, marginBottom: 18 },
  identityTopRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  avatarContainer: { width: 60, height: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  identityMain: { flex: 1 },
  identityTag: { color: mobileTheme.textDim, fontSize: 9, fontWeight: '800', letterSpacing: 1.7, textTransform: 'uppercase' },
  hunterName: { fontSize: 18, fontWeight: '900', marginTop: 2 },
  identityStatsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 14 },
  levelBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 16 },
  levelText: { fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  rankBadge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 8, backgroundColor: 'rgba(0,0,0,0.25)', borderWidth: 1, borderColor: mobileTheme.borderSoft, alignItems: 'flex-end' },
  rankBadgeLabel: { color: mobileTheme.textDim, fontSize: 8, fontWeight: '800', letterSpacing: 1.5 },
  rankBadgeValue: { marginTop: 3, color: mobileTheme.text, fontSize: 11, fontWeight: '900' },
  emailText: { fontSize: 11, marginTop: 2 },
  identityFootRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
  identityFootTile: { flex: 1, minHeight: 60, borderRadius: 14, padding: 10, backgroundColor: 'rgba(0,0,0,0.25)', borderWidth: 1, borderColor: mobileTheme.borderSoft },
  identityFootLabel: { color: mobileTheme.textDim, fontSize: 9, fontWeight: '800', letterSpacing: 1.2 },
  identityFootValue: { marginTop: 6, color: mobileTheme.text, fontSize: 18, fontWeight: '900' },
  sectionHeader: { paddingHorizontal: 18, marginBottom: 8 },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 18, gap: 8, marginBottom: 20 },
  gridItem: { width: '30%', flexGrow: 1, backgroundColor: mobileTheme.panelSoft, borderRadius: 12, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: mobileTheme.borderSoft },
  gridIconBg: { width: 32, height: 32, borderRadius: 9, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  gridValue: { fontSize: 14, fontWeight: '900', textAlign: 'center' },
  gridLabel: { fontSize: 9, fontWeight: '700', marginTop: 2, letterSpacing: 0.5, textAlign: 'center' },
  actionsContainer: { marginHorizontal: 18, backgroundColor: mobileTheme.panelSoft, borderRadius: 12, borderWidth: 1, borderColor: mobileTheme.borderSoft, marginBottom: 18, overflow: 'hidden' },
  actionRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 14, gap: 10, borderBottomWidth: 1, borderBottomColor: mobileTheme.borderSoft, minHeight: 48 },
  actionText: { flex: 1, fontSize: 14, fontWeight: '600' },
  logoutButton: { marginHorizontal: 18, backgroundColor: 'rgba(255,0,60,0.1)', borderWidth: 1, borderColor: 'rgba(255,0,60,0.15)', borderRadius: 12, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 16 },
  logoutText: { color: mobileTheme.danger, fontWeight: '900', fontSize: 13, letterSpacing: 1 },
  versionText: { textAlign: 'center', color: mobileTheme.textDim, fontSize: 10, marginBottom: 16 },
  themeSection: { marginHorizontal: 18, marginBottom: 18 },
  sectionTitle: { fontSize: 10, fontWeight: '800', letterSpacing: 1.5, marginBottom: 8, marginLeft: 2 },
  themeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  themeButton: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 14, borderWidth: 1, borderColor: mobileTheme.borderSoft, backgroundColor: mobileTheme.panelSoft },
  themeButtonText: { fontSize: 11, fontWeight: '800' },
})
