import React, { useEffect, useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView, Pressable, Modal,
  TextInput, ActivityIndicator, TouchableOpacity, FlatList, Alert,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { useAppStore } from '../stores/appStore'
import { useGuildStore } from '../stores/guildStore'
import { signalRService } from '../services/signalr'
import { mobileTheme } from '../theme'
import type { Guild } from '../types'

export default function GuildScreen() {
  const navigation = useNavigation<any>()
  const { profile } = useAppStore()
  const {
    currentGuild, searchResults, activeRaid, isLoading, raidLoading,
    fetchMyGuild, searchGuilds, createGuild, joinGuild, leaveGuild, fetchActiveRaid,
  } = useGuildStore()

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showBrowseModal, setShowBrowseModal] = useState(false)
  const [newGuildName, setNewGuildName] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchMyGuild()
  }, [fetchMyGuild])

  useEffect(() => {
    if (currentGuild) {
      fetchActiveRaid()
      signalRService.joinGuild(currentGuild.id)
    }
  }, [currentGuild, fetchActiveRaid])

  const handleCreateGuild = async () => {
    if (!newGuildName.trim()) return
    await createGuild({ name: newGuildName.trim(), isPrivate: false })
    setShowCreateModal(false)
    setNewGuildName('')
  }

  const handleBrowse = () => {
    setShowBrowseModal(true)
    searchGuilds('')
  }

  const handleSearch = () => {
    searchGuilds(searchQuery)
  }

  const handleJoin = (guild: Guild) => {
    Alert.alert('Join Guild', `Join "${guild.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Join', onPress: () => { joinGuild(guild.id); setShowBrowseModal(false) } },
    ])
  }

  const handleLeave = () => {
    Alert.alert('Leave Guild', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: () => leaveGuild() },
    ])
  }

  const hasGuild = !!profile?.guildId && !!currentGuild
  const raidHP = activeRaid ? Math.round((activeRaid.currentHP / activeRaid.totalHP) * 100) : 0

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {!hasGuild ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <Ionicons name="shield" size={40} color={mobileTheme.accent} />
            </View>
            <Text style={styles.emptyTitle}>No Guild</Text>
            <Text style={styles.emptySubtitle}>Join or create a guild for raids and shared XP.</Text>
            <Pressable style={styles.primaryButton} onPress={handleBrowse}>
              <Text style={styles.primaryButtonText}>BROWSE GUILDS</Text>
            </Pressable>
            <Pressable style={styles.secondaryButton} onPress={() => setShowCreateModal(true)}>
              <Text style={styles.secondaryButtonText}>CREATE GUILD</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.guildWrapper}>
            {/* Guild Card */}
            <View style={styles.guildCard}>
              <View style={styles.guildHeaderRow}>
                <View style={styles.guildIcon}>
                  <Ionicons name="shield" size={28} color={mobileTheme.accent} />
                </View>
                <View style={styles.guildInfo}>
                  <Text style={styles.guildName}>{currentGuild.name}</Text>
                  <Text style={styles.guildMeta}>Level {currentGuild.level} · {currentGuild.members?.length || 1}/{currentGuild.capacity}</Text>
                </View>
              </View>
              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{currentGuild.members?.length || 1}/{currentGuild.capacity}</Text>
                  <Text style={styles.statLabel}>MEMBERS</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{currentGuild.xp.toLocaleString()}</Text>
                  <Text style={styles.statLabel}>GUILD XP</Text>
                </View>
              </View>
            </View>

            {/* Active Raid */}
            <Text style={styles.sectionTitle}>ACTIVE RAID</Text>
            {raidLoading ? (
              <ActivityIndicator color={mobileTheme.accent} />
            ) : activeRaid ? (
              <View style={styles.raidCard}>
                <View style={styles.raidHeader}>
                  <Ionicons name="skull" size={16} color={mobileTheme.danger} />
                  <Text style={styles.raidTitle}>{activeRaid.bossName || activeRaid.title}</Text>
                </View>
                <View style={styles.progressBarBg}>
                  <View style={[styles.progressBarFill, { width: `${raidHP}%` }]} />
                </View>
                <Text style={styles.raidProgress}>{activeRaid.currentHP}/{activeRaid.totalHP} HP</Text>
              </View>
            ) : (
              <View style={styles.noRaidBox}>
                <Ionicons name="shield-checkmark" size={20} color={mobileTheme.textDim} />
                <Text style={styles.noRaidText}>No active raid. Leader can start one.</Text>
              </View>
            )}

            {/* Guild Chat */}
            <Pressable style={styles.chatButton} onPress={() => navigation.navigate('GuildChat', { guildId: currentGuild.id, guildName: currentGuild.name })}>
              <Ionicons name="chatbubbles" size={18} color="#050914" />
              <Text style={styles.chatButtonText}>GUILD CHAT</Text>
            </Pressable>

            {/* Leave */}
            <TouchableOpacity style={styles.leaveButton} onPress={handleLeave}>
              <Ionicons name="exit" size={16} color={mobileTheme.danger} />
              <Text style={styles.leaveButtonText}>LEAVE GUILD</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Create Modal */}
      <Modal visible={showCreateModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Guild</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <Ionicons name="close" size={24} color={mobileTheme.textMuted} />
              </TouchableOpacity>
            </View>
            <Text style={styles.inputLabel}>GUILD NAME</Text>
            <TextInput style={styles.textInput} placeholder="E.g. Shadow Monarchs" placeholderTextColor={mobileTheme.textDim} value={newGuildName} onChangeText={setNewGuildName} maxLength={20} autoCapitalize="words" />
            <TouchableOpacity style={[styles.primaryButton, { marginTop: 16 }, (!newGuildName.trim() || isLoading) && styles.disabledButton]} onPress={handleCreateGuild} disabled={!newGuildName.trim() || isLoading}>
              {isLoading ? <ActivityIndicator color="#050914" /> : <Text style={styles.primaryButtonText}>CREATE</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Browse Modal */}
      <Modal visible={showBrowseModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '75%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Browse Guilds</Text>
              <TouchableOpacity onPress={() => setShowBrowseModal(false)}>
                <Ionicons name="close" size={24} color={mobileTheme.textMuted} />
              </TouchableOpacity>
            </View>
            <View style={styles.searchRow}>
              <TextInput style={[styles.textInput, { flex: 1, marginBottom: 0 }]} placeholder="Search..." placeholderTextColor={mobileTheme.textDim} value={searchQuery} onChangeText={setSearchQuery} onSubmitEditing={handleSearch} />
              <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
                <Ionicons name="search" size={18} color="#050914" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={searchResults}
              keyExtractor={g => g.id.toString()}
              renderItem={({ item }) => (
                <View style={styles.browseRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.browseName}>{item.name}</Text>
                    <Text style={styles.browseMeta}>Lv.{item.level} · {item.members?.length || '?'}/{item.capacity}</Text>
                  </View>
                  <TouchableOpacity style={styles.joinBtn} onPress={() => handleJoin(item)}>
                    <Text style={styles.joinBtnText}>JOIN</Text>
                  </TouchableOpacity>
                </View>
              )}
              ListEmptyComponent={
                isLoading ? <ActivityIndicator color={mobileTheme.accent} style={{ marginTop: 20 }} /> : <Text style={styles.browseEmpty}>No guilds found.</Text>
              }
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: mobileTheme.background },
  content: { paddingHorizontal: 16, paddingBottom: 100, paddingTop: 12 },
  emptyContainer: { alignItems: 'center', paddingTop: 60, gap: 10 },
  emptyIcon: { width: 72, height: 72, borderRadius: 20, backgroundColor: mobileTheme.accentSoft, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: mobileTheme.border },
  emptyTitle: { color: mobileTheme.text, fontSize: 20, fontWeight: '800', marginTop: 12 },
  emptySubtitle: { color: mobileTheme.textDim, fontSize: 13, textAlign: 'center', paddingHorizontal: 24, lineHeight: 18, marginBottom: 16 },
  primaryButton: { backgroundColor: mobileTheme.accent, paddingVertical: 13, paddingHorizontal: 28, borderRadius: 14, width: '100%', alignItems: 'center' },
  primaryButtonText: { color: '#050914', fontSize: 12, fontWeight: '900', letterSpacing: 1.5 },
  secondaryButton: { backgroundColor: mobileTheme.panelSoft, borderWidth: 1, borderColor: mobileTheme.borderSoft, paddingVertical: 13, paddingHorizontal: 28, borderRadius: 14, width: '100%', alignItems: 'center' },
  secondaryButtonText: { color: mobileTheme.textMuted, fontSize: 12, fontWeight: '900', letterSpacing: 1.5 },
  guildWrapper: { gap: 16 },
  guildCard: { backgroundColor: mobileTheme.panel, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: mobileTheme.borderSoft },
  guildHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  guildIcon: { width: 52, height: 52, borderRadius: 14, backgroundColor: mobileTheme.accentSoft, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: mobileTheme.border },
  guildInfo: { flex: 1 },
  guildName: { color: mobileTheme.text, fontSize: 18, fontWeight: '800' },
  guildMeta: { color: mobileTheme.accent, fontSize: 12, fontWeight: '700', marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: 10 },
  statBox: { flex: 1, backgroundColor: mobileTheme.blackGlass, padding: 10, borderRadius: 12, alignItems: 'center' },
  statValue: { color: mobileTheme.text, fontSize: 16, fontWeight: '800' },
  statLabel: { color: mobileTheme.textDim, fontSize: 9, fontWeight: '800', letterSpacing: 1, marginTop: 4 },
  sectionTitle: { color: mobileTheme.textDim, fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1.5, marginLeft: 2 },
  raidCard: { backgroundColor: mobileTheme.panelSoft, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: mobileTheme.borderSoft },
  raidHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  raidTitle: { color: mobileTheme.text, fontSize: 14, fontWeight: '700' },
  progressBarBg: { height: 6, backgroundColor: mobileTheme.blackGlass, borderRadius: 3, overflow: 'hidden', marginBottom: 6 },
  progressBarFill: { height: '100%', backgroundColor: mobileTheme.danger, borderRadius: 3 },
  raidProgress: { color: mobileTheme.textMuted, fontSize: 10, fontWeight: '600', textAlign: 'right' },
  noRaidBox: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: mobileTheme.panelSoft, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: mobileTheme.borderSoft },
  noRaidText: { color: mobileTheme.textMuted, fontSize: 12, flex: 1 },
  chatButton: { backgroundColor: mobileTheme.accent, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 13, borderRadius: 14 },
  chatButtonText: { color: '#050914', fontSize: 12, fontWeight: '900', letterSpacing: 1.5 },
  leaveButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: 'rgba(255,0,60,0.1)', borderWidth: 1, borderColor: 'rgba(255,0,60,0.15)', borderRadius: 12, paddingVertical: 12 },
  leaveButtonText: { color: mobileTheme.danger, fontSize: 12, fontWeight: '900', letterSpacing: 1 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: mobileTheme.backgroundElevated, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 18, paddingBottom: 32, borderWidth: 1, borderColor: mobileTheme.border, borderBottomWidth: 0 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  modalTitle: { color: mobileTheme.accent, fontSize: 18, fontWeight: '900' },
  inputLabel: { color: mobileTheme.textDim, fontSize: 10, fontWeight: '800', marginBottom: 6, letterSpacing: 1 },
  textInput: { backgroundColor: mobileTheme.panelSoft, borderWidth: 1, borderColor: mobileTheme.borderSoft, borderRadius: 12, padding: 14, color: mobileTheme.text, fontSize: 15, marginBottom: 12 },
  disabledButton: { opacity: 0.5 },
  searchRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  searchBtn: { width: 46, height: 46, borderRadius: 12, backgroundColor: mobileTheme.accent, alignItems: 'center', justifyContent: 'center' },
  browseRow: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: mobileTheme.panelSoft, borderRadius: 12, marginBottom: 6, borderWidth: 1, borderColor: mobileTheme.borderSoft },
  browseName: { color: mobileTheme.text, fontSize: 14, fontWeight: '700' },
  browseMeta: { color: mobileTheme.textDim, fontSize: 10, marginTop: 2 },
  joinBtn: { backgroundColor: mobileTheme.accent, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 7 },
  joinBtnText: { color: '#050914', fontSize: 11, fontWeight: '900' },
  browseEmpty: { color: mobileTheme.textDim, textAlign: 'center', marginTop: 16, fontSize: 13 },
})
