import React, { useEffect, useState } from 'react'
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { API_HEALTH_URL } from '../config'
import { useAppStore } from '../stores/appStore'
import { mobileTheme } from '../theme'

export default function DashboardScreen() {
  const navigation = useNavigation<any>()
  const { auth, profile, stats, tasks, hydrateDashboard, dashboardLoading } = useAppStore()
  const [serverState, setServerState] = useState<'checking' | 'ready' | 'slow'>('checking')

  useEffect(() => {
    const pingHealth = async () => {
      setServerState('checking')
      const timeoutId = setTimeout(() => setServerState('slow'), 5000)
      try {
        await fetch(API_HEALTH_URL)
        clearTimeout(timeoutId)
        setServerState('ready')
      } catch {
        clearTimeout(timeoutId)
        setServerState('slow')
      }
    }
    pingHealth()
  }, [])

  const activeTasks = tasks.filter((task) => task.status !== 2)
  const nextTask = activeTasks[0]
  const completionRatio = stats && stats.totalTasks > 0
    ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
    : 0
  const hunterLevel = profile?.level || auth?.level || 1
  const hunterName = profile?.name || auth?.name || 'Hunter'
  const xpPercentage = Math.min(((profile?.xp || 0) % 100) / 100 * 100, 100)
  const currentStreak = profile?.streakCount || stats?.currentStreak || 0

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={dashboardLoading} onRefresh={hydrateDashboard} tintColor={mobileTheme.accent} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logoText}>FOCUS<Text style={{ color: mobileTheme.accent }}>ARENA</Text></Text>
            <Text style={styles.headerCaption}>Hunter System</Text>
          </View>
          <View style={[styles.statusBadge, serverState === 'ready' ? styles.statusReady : styles.statusSlow]}>
            <View style={[styles.statusDot, serverState === 'ready' ? styles.dotReady : styles.dotSlow]} />
            <Text style={styles.statusText}>{serverState === 'ready' ? 'ONLINE' : 'DELAY'}</Text>
          </View>
        </View>

        {/* Hero Card */}
        <LinearGradient
          colors={['rgba(0,234,255,0.12)', 'rgba(10,15,30,0.98)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.heroTop}>
            <View style={styles.heroAvatar}>
              <Ionicons name="flash" size={28} color="#050914" />
            </View>
            <View style={styles.heroInfo}>
              <Text style={styles.heroTag}>ACTIVE HUNTER</Text>
              <Text style={styles.heroName}>{hunterName}</Text>
              <Text style={styles.heroLevel}>Level {hunterLevel}</Text>
            </View>
            <View style={styles.rankBadge}>
              <Text style={styles.rankLabel}>RANK</Text>
              <Text style={styles.rankValue}>{hunterLevel >= 25 ? 'MONARCH' : hunterLevel >= 10 ? 'A-CLASS' : 'RISING'}</Text>
            </View>
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statTile}>
              <Text style={styles.statLabel}>STREAK</Text>
              <Text style={styles.statValue}>{currentStreak}D</Text>
            </View>
            <View style={styles.statTile}>
              <Text style={styles.statLabel}>CLEAR</Text>
              <Text style={styles.statValue}>{completionRatio}%</Text>
            </View>
            <View style={styles.statTile}>
              <Text style={styles.statLabel}>OPEN</Text>
              <Text style={styles.statValue}>{activeTasks.length}</Text>
            </View>
          </View>

          {/* XP Bar */}
          <View style={styles.xpRow}>
            <Text style={styles.xpLabel}>XP</Text>
            <View style={styles.xpBarBg}>
              <View style={[styles.xpBarFill, { width: `${xpPercentage}%` }]} />
            </View>
            <Text style={styles.xpValue}>{profile?.xp || auth?.xp || 0}</Text>
          </View>
        </LinearGradient>

        {/* Next Objective */}
        <View style={styles.sectionLabel}>
          <Text style={styles.sectionTitle}>NEXT OBJECTIVE</Text>
        </View>
        <View style={styles.objectiveCard}>
          <View style={styles.objectiveIcon}>
            <Ionicons name="flag" size={20} color={mobileTheme.accent} />
          </View>
          <View style={styles.objectiveInfo}>
            <Text style={styles.objectiveTitle}>{nextTask ? nextTask.title : 'No active quests'}</Text>
            <Text style={styles.objectiveDesc}>
              {nextTask ? 'Clear this to keep your streak alive.' : 'Create a quest to get started.'}
            </Text>
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.quickStats}>
          <View style={styles.quickTile}>
            <Ionicons name="checkmark-circle" size={20} color={mobileTheme.success} />
            <Text style={styles.quickValue}>{stats?.completedTasks || 0}</Text>
            <Text style={styles.quickLabel}>COMPLETED</Text>
          </View>
          <View style={styles.quickTile}>
            <Ionicons name="sparkles" size={20} color={mobileTheme.accent} />
            <Text style={styles.quickValue}>{stats?.totalXP || profile?.xp || auth?.xp || 0}</Text>
            <Text style={styles.quickLabel}>TOTAL XP</Text>
          </View>
          <View style={styles.quickTile}>
            <Ionicons name="trophy" size={20} color={mobileTheme.gold} />
            <Text style={styles.quickValue}>{profile?.badgesEarned || stats?.badgesEarned || 0}</Text>
            <Text style={styles.quickLabel}>BADGES</Text>
          </View>
        </View>

        {/* Action Buttons */}
        <TouchableOpacity style={styles.primaryBtn} onPress={() => navigation.navigate('Quests')}>
          <Ionicons name="list" size={18} color="#050914" />
          <Text style={styles.primaryBtnText}>OPEN QUEST LOG</Text>
        </TouchableOpacity>

        <View style={styles.secondaryRow}>
          <TouchableOpacity style={styles.secondaryBtn} onPress={() => navigation.navigate('Gates')}>
            <Ionicons name="planet" size={16} color={mobileTheme.accent} />
            <Text style={styles.secondaryBtnText}>GATES</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryBtn} onPress={() => navigation.navigate('DailyQuests')}>
            <Ionicons name="today" size={16} color={mobileTheme.accent} />
            <Text style={styles.secondaryBtnText}>DAILY</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: mobileTheme.background },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 32, gap: 18 },

  // Header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
  logoText: { fontSize: 22, fontWeight: '900', color: mobileTheme.text, letterSpacing: 2 },
  headerCaption: { marginTop: 2, color: mobileTheme.textDim, fontSize: 10, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1 },
  statusReady: { borderColor: 'rgba(0,255,157,0.2)', backgroundColor: 'rgba(0,255,157,0.08)' },
  statusSlow: { borderColor: 'rgba(255,215,0,0.2)', backgroundColor: 'rgba(255,215,0,0.08)' },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  dotReady: { backgroundColor: mobileTheme.success },
  dotSlow: { backgroundColor: mobileTheme.warning },
  statusText: { fontSize: 10, fontWeight: '800', letterSpacing: 1 },

  // Hero
  heroCard: { borderRadius: 20, padding: 18, borderWidth: 1, borderColor: mobileTheme.border, gap: 16 },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  heroAvatar: { width: 52, height: 52, borderRadius: 16, backgroundColor: mobileTheme.accent, alignItems: 'center', justifyContent: 'center' },
  heroInfo: { flex: 1 },
  heroTag: { color: mobileTheme.textDim, fontSize: 9, fontWeight: '800', letterSpacing: 1.8, textTransform: 'uppercase' },
  heroName: { color: mobileTheme.text, fontSize: 20, fontWeight: '900', marginTop: 2 },
  heroLevel: { color: mobileTheme.accent, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginTop: 2 },
  rankBadge: { borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: 'rgba(0,0,0,0.3)', borderWidth: 1, borderColor: mobileTheme.borderSoft, alignItems: 'center' },
  rankLabel: { color: mobileTheme.textDim, fontSize: 8, fontWeight: '800', letterSpacing: 1.5 },
  rankValue: { color: mobileTheme.text, fontSize: 11, fontWeight: '900', marginTop: 3, letterSpacing: 0.5 },

  // Stats
  statsRow: { flexDirection: 'row', gap: 8 },
  statTile: { flex: 1, borderRadius: 14, padding: 12, backgroundColor: 'rgba(0,0,0,0.25)', borderWidth: 1, borderColor: mobileTheme.borderSoft },
  statLabel: { color: mobileTheme.textDim, fontSize: 9, fontWeight: '800', letterSpacing: 1.2 },
  statValue: { color: mobileTheme.text, fontSize: 20, fontWeight: '900', marginTop: 6 },

  // XP Bar
  xpRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  xpLabel: { color: mobileTheme.textMuted, fontSize: 11, fontWeight: '700', width: 22 },
  xpBarBg: { flex: 1, height: 6, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 3, overflow: 'hidden' },
  xpBarFill: { height: '100%', backgroundColor: mobileTheme.accent, borderRadius: 3 },
  xpValue: { color: mobileTheme.text, fontSize: 11, fontWeight: '700', width: 35, textAlign: 'right' },

  // Section
  sectionLabel: { marginLeft: 2 },
  sectionTitle: { color: mobileTheme.textDim, fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },

  // Objective
  objectiveCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: mobileTheme.panel, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: mobileTheme.borderSoft, gap: 14 },
  objectiveIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: mobileTheme.accentSoft, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: mobileTheme.border },
  objectiveInfo: { flex: 1 },
  objectiveTitle: { color: mobileTheme.text, fontSize: 15, fontWeight: '800' },
  objectiveDesc: { color: mobileTheme.textMuted, fontSize: 12, marginTop: 3, lineHeight: 17 },

  // Quick Stats
  quickStats: { flexDirection: 'row', gap: 8 },
  quickTile: { flex: 1, backgroundColor: mobileTheme.panelSoft, borderRadius: 14, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: mobileTheme.borderSoft, gap: 6 },
  quickValue: { color: mobileTheme.text, fontSize: 16, fontWeight: '900' },
  quickLabel: { color: mobileTheme.textDim, fontSize: 8, fontWeight: '800', letterSpacing: 1 },

  // Buttons
  primaryBtn: { backgroundColor: mobileTheme.accent, borderRadius: 14, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  primaryBtnText: { color: '#050914', fontSize: 12, fontWeight: '900', letterSpacing: 1.2 },
  secondaryRow: { flexDirection: 'row', gap: 10 },
  secondaryBtn: { flex: 1, backgroundColor: mobileTheme.accentSoft, borderRadius: 14, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 1, borderColor: mobileTheme.border },
  secondaryBtnText: { color: mobileTheme.accent, fontSize: 11, fontWeight: '900', letterSpacing: 1 },
})
