import React, { useEffect, useState } from 'react'
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, Modal, TextInput, KeyboardAvoidingView, Pressable,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { useDailyQuestStore } from '../stores/dailyQuestStore'
import { mobileTheme } from '../theme'
import type { DailyQuest } from '../types'

const DIFFICULTIES = [
  { id: 1, label: 'E', color: mobileTheme.success },
  { id: 3, label: 'C', color: mobileTheme.accent },
  { id: 5, label: 'S', color: mobileTheme.danger },
]

export default function DailyQuestsScreen() {
  const { quests, status, isLoading, fetchQuests, createQuest, logProgress, error } = useDailyQuestStore()
  const [showModal, setShowModal] = useState(false)
  const [title, setTitle] = useState('')
  const [target, setTarget] = useState('5')
  const [unit, setUnit] = useState('times')
  const [difficulty, setDifficulty] = useState(1)

  useEffect(() => { fetchQuests() }, [fetchQuests])

  const handleCreate = async () => {
    if (!title.trim()) return
    await createQuest({ title: title.trim(), targetCount: parseInt(target) || 5, unit, difficulty })
    setTitle('')
    setTarget('5')
    setShowModal(false)
  }

  const pct = (q: DailyQuest) => Math.min(Math.round((q.currentCount / q.targetCount) * 100), 100)
  const diffColor = (d: number) => d >= 5 ? mobileTheme.danger : d >= 3 ? mobileTheme.accent : mobileTheme.success

  const renderQuest = ({ item }: { item: DailyQuest }) => (
    <View style={[s.questCard, item.isCompleted && s.questDone]}>
      <View style={s.questTop}>
        <View style={s.questInfo}>
          <View style={s.questBadgeRow}>
            <View style={[s.diffDot, { backgroundColor: diffColor(item.difficulty) }]} />
            <Text style={s.questLabel}>
              {item.isCompleted ? 'CLEARED' : `${item.currentCount}/${item.targetCount} ${item.unit}`}
            </Text>
          </View>
          <Text style={[s.questTitle, item.isCompleted && s.questTitleDone]}>{item.title}</Text>
        </View>
        {!item.isCompleted && (
          <TouchableOpacity style={s.incrementBtn} onPress={() => logProgress(item.id, 1)} activeOpacity={0.7}>
            <LinearGradient colors={[mobileTheme.accent, 'rgba(0,234,255,0.6)']} style={s.incrementGradient}>
              <Ionicons name="add" size={20} color="#050914" />
            </LinearGradient>
          </TouchableOpacity>
        )}
        {item.isCompleted && (
          <View style={s.checkCircle}>
            <Ionicons name="checkmark" size={18} color={mobileTheme.success} />
          </View>
        )}
      </View>
      <View style={s.progressBg}>
        <View style={[s.progressFill, { width: `${pct(item)}%` }, item.isCompleted && { backgroundColor: mobileTheme.success }]} />
      </View>
    </View>
  )

  const completedCount = status?.completedQuests || 0
  const totalCount = status?.totalQuests || 0
  const allDone = status?.isAllCompleted

  return (
    <SafeAreaView style={s.container}>
      {/* Header */}
      <LinearGradient
        colors={['rgba(0,234,255,0.1)', 'rgba(5,9,20,0.98)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={s.hero}
      >
        <View style={s.heroTop}>
          <View>
            <Text style={s.heroEyebrow}>REPEATING CONTRACTS</Text>
            <Text style={s.heroTitle}>Daily Quests</Text>
          </View>
          <Pressable onPress={() => setShowModal(true)} style={s.addChip}>
            <Ionicons name="add" size={16} color="#050914" />
          </Pressable>
        </View>

        {status && (
          <View style={s.readoutRow}>
            <View style={s.readout}>
              <Text style={s.readoutLabel}>CLEARED</Text>
              <Text style={s.readoutValue}>{completedCount}/{totalCount}</Text>
            </View>
            <View style={s.readout}>
              <Text style={s.readoutLabel}>CYCLE</Text>
              <Text style={[s.readoutValue, allDone ? { color: mobileTheme.success } : {}]}>
                {allDone ? 'COMPLETE' : 'ACTIVE'}
              </Text>
            </View>
          </View>
        )}
      </LinearGradient>

      {error ? <View style={s.errorBanner}><Text style={s.errorText}>{error}</Text></View> : null}

      <FlatList
        data={quests}
        keyExtractor={item => item.id.toString()}
        renderItem={renderQuest}
        contentContainerStyle={s.listContent}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={fetchQuests} tintColor={mobileTheme.accent} />}
        ListEmptyComponent={
          !isLoading ? (
            <View style={s.emptyState}>
              <Ionicons name="today-outline" size={36} color={mobileTheme.textDim} />
              <Text style={s.emptyTitle}>No daily contracts</Text>
              <Text style={s.emptyBody}>Create a repeating challenge.</Text>
            </View>
          ) : null
        }
      />

      {/* Create Modal */}
      <Modal visible={showModal} transparent animationType="slide">
        <KeyboardAvoidingView behavior="padding" style={s.modalOverlay}>
          <View style={s.modalContent}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>New Daily Contract</Text>
              <Pressable onPress={() => setShowModal(false)} hitSlop={10}>
                <Ionicons name="close" size={24} color={mobileTheme.textMuted} />
              </Pressable>
            </View>

            <Text style={s.inputLabel}>OBJECTIVE</Text>
            <TextInput value={title} onChangeText={setTitle} placeholder="E.g. Read 20 pages" placeholderTextColor={mobileTheme.textDim} style={s.input} autoFocus />

            <View style={s.row}>
              <View style={{ flex: 1 }}>
                <Text style={s.inputLabel}>TARGET</Text>
                <TextInput value={target} onChangeText={setTarget} keyboardType="number-pad" style={s.input} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.inputLabel}>UNIT</Text>
                <TextInput value={unit} onChangeText={setUnit} placeholder="pages, reps..." placeholderTextColor={mobileTheme.textDim} style={s.input} />
              </View>
            </View>

            <Text style={s.inputLabel}>RANK</Text>
            <View style={s.pillRow}>
              {DIFFICULTIES.map(d => (
                <TouchableOpacity key={d.id} onPress={() => setDifficulty(d.id)} style={[s.pill, difficulty === d.id && { backgroundColor: `${d.color}15`, borderColor: `${d.color}30` }]}>
                  <View style={[s.diffDot, { backgroundColor: d.color }]} />
                  <Text style={[s.pillText, difficulty === d.id && { color: d.color, fontWeight: '900' }]}>{d.label}-RANK</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Pressable onPress={handleCreate} style={s.submitBtn}>
              <Text style={s.submitText}>CREATE</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: mobileTheme.background },
  hero: { marginHorizontal: 16, marginTop: 12, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: mobileTheme.border, gap: 12 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  heroEyebrow: { color: mobileTheme.textDim, fontSize: 9, fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase' },
  heroTitle: { color: mobileTheme.text, fontSize: 24, fontWeight: '900', marginTop: 2 },
  addChip: { width: 40, height: 40, borderRadius: 12, backgroundColor: mobileTheme.accent, alignItems: 'center', justifyContent: 'center' },
  readoutRow: { flexDirection: 'row', gap: 8 },
  readout: { flex: 1, borderRadius: 12, padding: 10, backgroundColor: 'rgba(0,0,0,0.25)', borderWidth: 1, borderColor: mobileTheme.borderSoft },
  readoutLabel: { color: mobileTheme.textDim, fontSize: 9, fontWeight: '800', letterSpacing: 1.2 },
  readoutValue: { marginTop: 4, color: mobileTheme.text, fontSize: 16, fontWeight: '900' },
  listContent: { padding: 16, paddingBottom: 100 },
  questCard: { backgroundColor: mobileTheme.panel, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: mobileTheme.borderSoft, marginBottom: 10, gap: 10 },
  questDone: { opacity: 0.5 },
  questTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  questInfo: { flex: 1, marginRight: 10 },
  questBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  diffDot: { width: 7, height: 7, borderRadius: 4 },
  questLabel: { color: mobileTheme.textDim, fontSize: 10, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
  questTitle: { color: mobileTheme.text, fontSize: 14, fontWeight: '800', marginTop: 4, lineHeight: 20 },
  questTitleDone: { textDecorationLine: 'line-through', color: mobileTheme.textMuted },
  incrementBtn: { borderRadius: 14, overflow: 'hidden' },
  incrementGradient: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  checkCircle: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(0,255,157,0.1)', borderWidth: 1, borderColor: 'rgba(0,255,157,0.2)', alignItems: 'center', justifyContent: 'center' },
  progressBg: { height: 5, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3, backgroundColor: mobileTheme.accent },
  errorBanner: { marginHorizontal: 16, marginTop: 8, borderRadius: 12, backgroundColor: 'rgba(255,0,60,0.1)', borderWidth: 1, borderColor: 'rgba(255,0,60,0.15)', padding: 12 },
  errorText: { color: mobileTheme.danger, fontSize: 12, fontWeight: '600' },
  emptyState: { alignItems: 'center', paddingTop: 40, gap: 10 },
  emptyTitle: { color: mobileTheme.text, fontSize: 16, fontWeight: '800' },
  emptyBody: { color: mobileTheme.textDim, fontSize: 12, textAlign: 'center', paddingHorizontal: 32 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(5,9,20,0.92)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: mobileTheme.backgroundElevated, borderTopLeftRadius: 20, borderTopRightRadius: 20, borderWidth: 1, borderColor: mobileTheme.border, padding: 18, paddingBottom: 32, gap: 12 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { color: mobileTheme.accent, fontSize: 16, fontWeight: '900' },
  inputLabel: { color: mobileTheme.textDim, fontSize: 9, fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase', marginTop: 2 },
  input: { borderRadius: 12, borderWidth: 1, borderColor: mobileTheme.borderSoft, backgroundColor: mobileTheme.panelSoft, paddingHorizontal: 14, paddingVertical: 12, color: mobileTheme.text, fontSize: 15, minHeight: 44 },
  row: { flexDirection: 'row', gap: 10 },
  pillRow: { flexDirection: 'row', gap: 8 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 14, backgroundColor: mobileTheme.panelSoft, borderWidth: 1, borderColor: 'transparent' },
  pillText: { color: mobileTheme.textMuted, fontSize: 12, fontWeight: '700' },
  submitBtn: { backgroundColor: mobileTheme.accent, borderRadius: 12, paddingVertical: 13, alignItems: 'center', marginTop: 6 },
  submitText: { color: '#050914', fontSize: 12, fontWeight: '900', letterSpacing: 1.5 },
})
