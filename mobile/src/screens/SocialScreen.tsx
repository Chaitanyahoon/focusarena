import React, { useEffect, useState } from 'react'
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, ActivityIndicator, Alert,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { useSocialStore } from '../stores/socialStore'
import { useFriendStore } from '../stores/friendStore'
import type { LeaderboardEntry, ChatUser } from '../types'
import { mobileTheme } from '../theme'
import { LinearGradient } from 'expo-linear-gradient'

type ActiveView = 'leaderboard' | 'messages'

export default function SocialScreen() {
  const navigation = useNavigation<any>()
  const [activeView, setActiveView] = useState<ActiveView>('leaderboard')
  const { sendRequest } = useFriendStore()

  const {
    leaderboard, leaderboardTab, leaderboardLoading,
    recentChats, chatsLoading,
    setLeaderboardTab, fetchLeaderboard, fetchRecentChats, initRealtime,
  } = useSocialStore()

  useEffect(() => {
    const cleanup = initRealtime()
    return cleanup
  }, [initRealtime])

  useEffect(() => {
    if (activeView === 'leaderboard') fetchLeaderboard()
    else fetchRecentChats()
  }, [activeView, fetchLeaderboard, fetchRecentChats])

  const isLoading = activeView === 'leaderboard' ? leaderboardLoading : chatsLoading
  const onRefresh = activeView === 'leaderboard' ? fetchLeaderboard : fetchRecentChats

  const handleAddFriend = (userId: number, name: string) => {
    Alert.alert('Add Friend', `Send request to ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Send', onPress: () => sendRequest(userId).catch(() => Alert.alert('Failed', 'Could not send.')) },
    ])
  }

  const handleOpenChat = (user: ChatUser) => {
    navigation.navigate('Chat', { userId: user.id, userName: user.name })
  }

  const getRankStyle = (rank: number) => {
    if (rank === 1) return { bg: '#FFD700', text: '#050914' }
    if (rank === 2) return { bg: '#C0C0C0', text: '#050914' }
    if (rank === 3) return { bg: '#CD7F32', text: '#fff' }
    return { bg: 'rgba(255,255,255,0.06)', text: mobileTheme.textDim }
  }

  const renderLeaderboardItem = ({ item }: { item: LeaderboardEntry }) => {
    const rankStyle = getRankStyle(item.rank)
    return (
      <View style={styles.lbRow}>
        <View style={[styles.rankBadge, { backgroundColor: rankStyle.bg }]}>
          <Text style={[styles.rankText, { color: rankStyle.text }]}>{item.rank}</Text>
        </View>
        <View style={styles.lbAvatar}>
          <Ionicons name="person" size={18} color={mobileTheme.textDim} />
        </View>
        <View style={styles.lbInfo}>
          <Text style={styles.lbName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.lbMeta}>Level {item.level}</Text>
        </View>
        <Text style={styles.lbXp}>{item.xp.toLocaleString()}</Text>
        <TouchableOpacity onPress={() => handleAddFriend(item.userId, item.name)} hitSlop={8} style={styles.addFriendBtn}>
          <Ionicons name="person-add" size={18} color={mobileTheme.accent} />
        </TouchableOpacity>
      </View>
    )
  }

  const renderChatItem = ({ item }: { item: ChatUser }) => (
    <TouchableOpacity style={styles.chatRow} activeOpacity={0.7} onPress={() => handleOpenChat(item)}>
      <View style={styles.chatAvatar}>
        <Ionicons name="person" size={18} color={mobileTheme.textDim} />
        {item.isOnline && <View style={styles.onlineDot} />}
      </View>
      <View style={styles.chatInfo}>
        <Text style={styles.chatName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.chatLastMsg} numberOfLines={1}>{item.lastMessage || 'No messages yet'}</Text>
      </View>
      {item.unreadCount != null && item.unreadCount > 0 && (
        <View style={styles.unreadBadge}>
          <Text style={styles.unreadText}>{item.unreadCount}</Text>
        </View>
      )}
      <Ionicons name="chevron-forward" size={16} color={mobileTheme.textDim} />
    </TouchableOpacity>
  )

  const EmptyState = ({ icon, title, subtitle }: { icon: string; title: string; subtitle: string }) => (
    <View style={styles.emptyContainer}>
      <Ionicons name={icon as any} size={40} color={mobileTheme.textDim} />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptySubtitle}>{subtitle}</Text>
    </View>
  )

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['rgba(0,234,255,0.08)', 'rgba(5,9,20,0.98)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.heroEyebrow}>GLOBAL ARENA</Text>
            <Text style={styles.heroTitle}>Social</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Friends')} style={styles.friendsBtn}>
            <Ionicons name="people" size={14} color={mobileTheme.accent} />
            <Text style={styles.friendsBtnText}>FRIENDS</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.segmentedControl}>
        <TouchableOpacity style={[styles.segment, activeView === 'leaderboard' && styles.segmentActive]} onPress={() => setActiveView('leaderboard')}>
          <Ionicons name="trophy" size={14} color={activeView === 'leaderboard' ? mobileTheme.accent : mobileTheme.textDim} />
          <Text style={[styles.segmentText, activeView === 'leaderboard' && styles.segmentTextActive]}>Leaderboard</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.segment, activeView === 'messages' && styles.segmentActive]} onPress={() => setActiveView('messages')}>
          <Ionicons name="chatbubbles" size={14} color={activeView === 'messages' ? mobileTheme.accent : mobileTheme.textDim} />
          <Text style={[styles.segmentText, activeView === 'messages' && styles.segmentTextActive]}>Messages</Text>
        </TouchableOpacity>
      </View>

      {activeView === 'leaderboard' && (
        <View style={styles.subTabs}>
          {(['global', 'weekly'] as const).map(t => (
            <TouchableOpacity key={t} style={[styles.subTab, leaderboardTab === t && styles.subTabActive]} onPress={() => setLeaderboardTab(t)}>
              <Text style={[styles.subTabText, leaderboardTab === t && styles.subTabTextActive]}>{t === 'global' ? 'Global' : 'Weekly'}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {activeView === 'leaderboard' ? (
        <FlatList
          data={leaderboard}
          keyExtractor={item => item.userId.toString()}
          renderItem={renderLeaderboardItem}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={isLoading} onRefresh={onRefresh} tintColor={mobileTheme.accent} />}
          ListEmptyComponent={
            isLoading ? <ActivityIndicator color={mobileTheme.accent} style={{ marginTop: 40 }} /> :
            <EmptyState icon="trophy-outline" title="No Rankings" subtitle="Complete quests to climb the leaderboard." />
          }
        />
      ) : (
        <FlatList
          data={recentChats}
          keyExtractor={item => item.id.toString()}
          renderItem={renderChatItem}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={isLoading} onRefresh={onRefresh} tintColor={mobileTheme.accent} />}
          ListEmptyComponent={
            isLoading ? <ActivityIndicator color={mobileTheme.accent} style={{ marginTop: 40 }} /> :
            <EmptyState icon="chatbubbles-outline" title="No Conversations" subtitle="Find hunters from the leaderboard." />
          }
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: mobileTheme.background },
  hero: { marginHorizontal: 16, marginTop: 12, marginBottom: 12, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: mobileTheme.border },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  heroEyebrow: { color: mobileTheme.textDim, fontSize: 9, fontWeight: '800', letterSpacing: 2 },
  heroTitle: { color: mobileTheme.text, fontSize: 24, fontWeight: '900', marginTop: 2 },
  friendsBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: mobileTheme.accentSoft, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: mobileTheme.border },
  friendsBtnText: { color: mobileTheme.accent, fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  segmentedControl: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 8, backgroundColor: mobileTheme.panelSoft, borderRadius: 12, padding: 3, borderWidth: 1, borderColor: mobileTheme.borderSoft },
  segment: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 8, borderRadius: 10, gap: 5 },
  segmentActive: { backgroundColor: mobileTheme.accentSoft },
  segmentText: { color: mobileTheme.textDim, fontSize: 12, fontWeight: '700' },
  segmentTextActive: { color: mobileTheme.accent },
  subTabs: { flexDirection: 'row', marginHorizontal: 16, gap: 8, marginBottom: 8 },
  subTab: { paddingVertical: 5, paddingHorizontal: 14, borderRadius: 16, borderWidth: 1, borderColor: mobileTheme.borderSoft },
  subTabActive: { backgroundColor: mobileTheme.accentSoft, borderColor: mobileTheme.border },
  subTabText: { color: mobileTheme.textDim, fontSize: 11, fontWeight: '700' },
  subTabTextActive: { color: mobileTheme.accent },
  listContent: { paddingHorizontal: 16, paddingBottom: 100 },
  lbRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: mobileTheme.panelSoft, borderRadius: 12, padding: 12, marginBottom: 6, borderWidth: 1, borderColor: mobileTheme.borderSoft, gap: 10 },
  rankBadge: { width: 28, height: 28, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  rankText: { fontWeight: '900', fontSize: 13 },
  lbAvatar: { width: 36, height: 36, borderRadius: 10, backgroundColor: mobileTheme.blackGlass, alignItems: 'center', justifyContent: 'center' },
  lbInfo: { flex: 1 },
  lbName: { color: mobileTheme.text, fontSize: 14, fontWeight: '800' },
  lbMeta: { color: mobileTheme.textDim, fontSize: 10, fontWeight: '600', marginTop: 2 },
  lbXp: { color: mobileTheme.accent, fontSize: 13, fontWeight: '900' },
  addFriendBtn: { padding: 4 },
  chatRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: mobileTheme.panelSoft, borderRadius: 12, padding: 12, marginBottom: 6, borderWidth: 1, borderColor: mobileTheme.borderSoft, gap: 10, minHeight: 58 },
  chatAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: mobileTheme.blackGlass, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  onlineDot: { position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, borderRadius: 5, backgroundColor: mobileTheme.success, borderWidth: 2, borderColor: mobileTheme.background },
  chatInfo: { flex: 1 },
  chatName: { color: mobileTheme.text, fontSize: 14, fontWeight: '800' },
  chatLastMsg: { color: mobileTheme.textDim, fontSize: 11, marginTop: 2 },
  unreadBadge: { minWidth: 20, height: 20, borderRadius: 10, backgroundColor: mobileTheme.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  unreadText: { color: '#050914', fontSize: 10, fontWeight: '900' },
  emptyContainer: { alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyTitle: { color: mobileTheme.textMuted, fontSize: 16, fontWeight: '800' },
  emptySubtitle: { color: mobileTheme.textDim, fontSize: 12, textAlign: 'center', paddingHorizontal: 32 },
})
