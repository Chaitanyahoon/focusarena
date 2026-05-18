import React, { useEffect } from 'react'
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useAppStore } from '../stores/appStore'
import GateCard from '../components/GateCard'
import { mobileTheme } from '../theme'
import { LinearGradient } from 'expo-linear-gradient'

export default function GateScreen() {
  const { gates, gateLoading, fetchGate, scanAnomaly, error } = useAppStore()

  useEffect(() => {
    fetchGate()
  }, [fetchGate])

  const handleScan = async () => {
    await scanAnomaly()
  }

  const handleEnterGate = (gateId: number) => {
    console.log('Entering gate:', gateId)
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={gateLoading && gates.length > 0} onRefresh={fetchGate} tintColor={mobileTheme.accent} />
      }
    >
      {/* Header */}
      <LinearGradient
        colors={['rgba(0,234,255,0.1)', 'rgba(10,15,30,0.98)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <View style={styles.header}>
          <View style={styles.heroIcon}>
            <Ionicons name="planet" size={24} color={mobileTheme.accent} />
          </View>
          <View style={styles.heroCopy}>
            <Text style={styles.eyebrow}>Procedural Engine</Text>
            <Text style={styles.title}>The Gates</Text>
            <Text style={styles.subtitle}>Clear anomalies before they spread into your week.</Text>
          </View>
        </View>
        <View style={styles.readoutRow}>
          <View style={styles.readout}>
            <Text style={styles.readoutLabel}>ACTIVE</Text>
            <Text style={styles.readoutValue}>{gates.length}</Text>
          </View>
          <View style={styles.readout}>
            <Text style={styles.readoutLabel}>STATUS</Text>
            <Text style={styles.readoutValue}>{gateLoading ? 'SCANNING' : gates.length > 0 ? 'HOSTILE' : 'CLEAR'}</Text>
          </View>
        </View>
      </LinearGradient>

      {error ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {gates.length === 0 && !gateLoading && (
        <View style={styles.emptyState}>
          <View style={styles.radarCircle}>
            <Ionicons name="scan-outline" size={48} color={mobileTheme.textDim} />
          </View>
          <Text style={styles.emptyTitle}>All clear</Text>
          <Text style={styles.emptyBody}>No anomalies detected in your sector.</Text>
          <Pressable onPress={handleScan} style={styles.scanButton}>
            <Ionicons name="search" size={16} color="#050914" />
            <Text style={styles.scanButtonText}>SCAN FOR ANOMALIES</Text>
          </Pressable>
        </View>
      )}

      {gates.length === 0 && gateLoading && (
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={mobileTheme.accent} />
          <Text style={styles.loadingText}>Generating procedural anomaly...</Text>
        </View>
      )}

      {gates.length > 0 && (
        <View style={styles.gateWrapper}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionLabel}>Active Threats</Text>
            <Pressable onPress={handleScan} hitSlop={10} style={styles.scanPill}>
              <Ionicons name="scan" size={14} color={mobileTheme.accent} />
              <Text style={styles.scanPillText}>RESCAN</Text>
            </Pressable>
          </View>
          
          {gates.map(gate => (
            <GateCard key={gate.id} gate={gate} onAction={() => handleEnterGate(gate.id)} />
          ))}
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: mobileTheme.background },
  content: { padding: 16, paddingTop: 12, paddingBottom: 40, gap: 16 },
  hero: { borderRadius: 18, padding: 16, borderWidth: 1, borderColor: mobileTheme.border, gap: 14 },
  header: { flexDirection: 'row', gap: 12 },
  heroIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: mobileTheme.accentSoft, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: mobileTheme.border },
  heroCopy: { flex: 1 },
  eyebrow: { color: mobileTheme.textDim, fontSize: 9, fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase' },
  title: { color: mobileTheme.text, fontSize: 24, fontWeight: '900', marginTop: 2 },
  subtitle: { color: mobileTheme.textMuted, fontSize: 13, lineHeight: 18, marginTop: 3 },
  readoutRow: { flexDirection: 'row', gap: 8 },
  readout: { flex: 1, borderRadius: 14, padding: 10, backgroundColor: 'rgba(0,0,0,0.25)', borderWidth: 1, borderColor: mobileTheme.borderSoft },
  readoutLabel: { color: mobileTheme.textDim, fontSize: 9, fontWeight: '800', letterSpacing: 1.2 },
  readoutValue: { marginTop: 6, color: mobileTheme.text, fontSize: 18, fontWeight: '900' },
  errorBanner: { borderRadius: 14, backgroundColor: 'rgba(255,0,60,0.1)', borderWidth: 1, borderColor: 'rgba(255,0,60,0.2)', padding: 14 },
  errorText: { color: mobileTheme.danger, fontSize: 13, fontWeight: '600' },
  emptyState: { alignItems: 'center', paddingVertical: 40, borderRadius: 18, borderWidth: 1, borderColor: mobileTheme.borderSoft, backgroundColor: mobileTheme.panel, gap: 10 },
  radarCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: mobileTheme.panelSoft, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { color: mobileTheme.text, fontSize: 18, fontWeight: '800' },
  emptyBody: { color: mobileTheme.textDim, fontSize: 13, textAlign: 'center', paddingHorizontal: 24 },
  scanButton: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: mobileTheme.accent, borderRadius: 14, paddingHorizontal: 20, paddingVertical: 12, marginTop: 12 },
  scanButtonText: { color: '#050914', fontSize: 11, fontWeight: '900', letterSpacing: 1.5 },
  loadingState: { alignItems: 'center', paddingVertical: 50, gap: 12 },
  loadingText: { color: mobileTheme.text, fontSize: 15, fontWeight: '700' },
  gateWrapper: { gap: 10 },
  sectionLabel: { color: mobileTheme.textDim, fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  scanPill: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: mobileTheme.accentSoft, borderWidth: 1, borderColor: mobileTheme.border },
  scanPillText: { color: mobileTheme.accent, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
})
