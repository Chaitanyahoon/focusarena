import React, { useCallback, useState } from 'react'
import {
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { useAppStore } from '../stores/appStore'
import TaskCard from '../components/TaskCard'
import type { Task } from '../types'
import { mobileTheme } from '../theme'

const CATEGORIES = [
  { id: 0, label: 'Study', icon: 'book' },
  { id: 1, label: 'Work', icon: 'briefcase' },
  { id: 2, label: 'Fitness', icon: 'barbell' },
  { id: 3, label: 'Personal', icon: 'person' },
  { id: 4, label: 'Learning', icon: 'school' },
]

const DIFFICULTIES = [
  { id: 0, label: 'E', color: mobileTheme.textMuted },
  { id: 1, label: 'C', color: mobileTheme.accent },
  { id: 2, label: 'S', color: mobileTheme.danger },
]

export default function QuestsScreen() {
  const navigation = useNavigation<any>()
  const { tasks, completeTask, createTask, deleteTask, hydrateDashboard, dashboardLoading } = useAppStore()
  
  const [modalVisible, setModalVisible] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskDesc, setNewTaskDesc] = useState('')
  const [newTaskCategory, setNewTaskCategory] = useState(1)
  const [newTaskDifficulty, setNewTaskDifficulty] = useState(0)

  const activeTasks = tasks.filter((task) => task.status !== 2)

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const completedTasks = tasks.filter(t => {
      if (t.status !== 2) return false
      if (!t.completedAt) return true
      const d = new Date(t.completedAt)
      d.setHours(0, 0, 0, 0)
      return d.getTime() === today.getTime()
  })

  const handleCreateTask = async () => {
    if (!newTaskTitle.trim()) return
    await createTask({
      title: newTaskTitle.trim(),
      description: newTaskDesc.trim() || undefined,
      category: newTaskCategory,
      difficulty: newTaskDifficulty,
      recurrence: 0,
    })
    setNewTaskTitle('')
    setNewTaskDesc('')
    setModalVisible(false)
  }

  const renderItem = useCallback(
    ({ item }: { item: Task }) => <TaskCard task={item} onComplete={completeTask} onDelete={deleteTask} />,
    [completeTask, deleteTask]
  )

  const keyExtractor = useCallback((item: Task) => item.id.toString(), [])

  const renderFooter = () => {
    if (completedTasks.length === 0) return null
    return (
      <View style={styles.footerContainer}>
        <View style={styles.footerHeader}>
          <Text style={styles.footerLabel}>COMPLETED TODAY</Text>
          <Text style={styles.footerXp}>{completedTasks.reduce((acc, curr) => acc + curr.xpReward, 0)} XP</Text>
        </View>
        {completedTasks.map(task => (
          <View key={task.id} style={styles.completedCard}>
            <View style={styles.completedDot} />
            <Text style={styles.completedTitle}>{task.title}</Text>
            <Text style={styles.completedXp}>+{task.xpReward}</Text>
          </View>
        ))}
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['rgba(0,234,255,0.1)', 'rgba(5,9,20,0.98)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerLabel}>QUEST LOG</Text>
            <Text style={styles.headerTitle}>{activeTasks.length} Active</Text>
          </View>
          <Pressable onPress={() => setModalVisible(true)} style={styles.addBtn}>
            <Ionicons name="add" size={20} color="#050914" />
          </Pressable>
        </View>
        <TouchableOpacity style={styles.dailyLink} onPress={() => navigation.navigate('DailyQuests')}>
          <Ionicons name="today" size={14} color={mobileTheme.accent} />
          <Text style={styles.dailyLinkText}>DAILY CONTRACTS</Text>
          <Ionicons name="chevron-forward" size={12} color={mobileTheme.textDim} />
        </TouchableOpacity>
      </LinearGradient>

      <FlatList
        data={activeTasks}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={dashboardLoading} onRefresh={hydrateDashboard} tintColor={mobileTheme.accent} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="flag-outline" size={48} color={mobileTheme.textDim} />
            <Text style={styles.emptyTitle}>No active quests</Text>
            <Text style={styles.emptyBody}>Tap + to create your first quest</Text>
          </View>
        }
        ListFooterComponent={renderFooter}
      />

      {/* Create Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <KeyboardAvoidingView behavior="padding" style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Quest</Text>
              <Pressable onPress={() => setModalVisible(false)} hitSlop={10}>
                <Ionicons name="close" size={24} color={mobileTheme.textMuted} />
              </Pressable>
            </View>

            <TextInput
              value={newTaskTitle}
              onChangeText={setNewTaskTitle}
              placeholder="Quest title..."
              placeholderTextColor={mobileTheme.textDim}
              style={styles.modalInput}
              autoFocus
            />
            <TextInput
              value={newTaskDesc}
              onChangeText={setNewTaskDesc}
              placeholder="Description (optional)"
              placeholderTextColor={mobileTheme.textDim}
              style={[styles.modalInput, { height: 60 }]}
              multiline
            />

            <Text style={styles.sectionLabel}>CATEGORY</Text>
            <View style={styles.catGrid}>
              {CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => setNewTaskCategory(cat.id)}
                  style={[styles.catPill, newTaskCategory === cat.id && styles.catPillActive]}
                >
                  <Ionicons name={cat.icon as any} size={14} color={newTaskCategory === cat.id ? '#050914' : mobileTheme.textMuted} />
                  <Text style={[styles.catPillText, newTaskCategory === cat.id && styles.catPillTextActive]}>{cat.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionLabel}>DIFFICULTY</Text>
            <View style={styles.diffRow}>
              {DIFFICULTIES.map(diff => (
                <TouchableOpacity
                  key={diff.id}
                  onPress={() => setNewTaskDifficulty(diff.id)}
                  style={[styles.diffPill, newTaskDifficulty === diff.id && { borderColor: diff.color, backgroundColor: `${diff.color}15` }]}
                >
                  <Text style={[styles.diffPillText, { color: newTaskDifficulty === diff.id ? diff.color : mobileTheme.textMuted }]}>{diff.label}-RANK</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Pressable onPress={handleCreateTask} style={styles.submitButton}>
              <Text style={styles.submitButtonText}>CREATE QUEST</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: mobileTheme.background },
  header: { marginHorizontal: 16, marginTop: 12, marginBottom: 6, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: mobileTheme.border, gap: 12 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  headerLabel: { color: mobileTheme.textDim, fontSize: 10, fontWeight: '800', letterSpacing: 2 },
  headerTitle: { color: mobileTheme.text, fontSize: 26, fontWeight: '900', marginTop: 2 },
  addBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: mobileTheme.accent, alignItems: 'center', justifyContent: 'center' },
  dailyLink: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: mobileTheme.borderSoft },
  dailyLinkText: { color: mobileTheme.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 1, flex: 1 },
  listContent: { padding: 16, paddingBottom: 100 },

  emptyState: { alignItems: 'center', paddingTop: 60, gap: 12 },
  emptyTitle: { color: mobileTheme.text, fontSize: 18, fontWeight: '800' },
  emptyBody: { color: mobileTheme.textDim, fontSize: 13 },

  footerContainer: { marginTop: 24, opacity: 0.7 },
  footerHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  footerLabel: { color: mobileTheme.textDim, fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  footerXp: { color: mobileTheme.success, fontSize: 12, fontWeight: '800' },
  completedCard: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, backgroundColor: mobileTheme.panelSoft, borderRadius: 10, marginBottom: 6, borderWidth: 1, borderColor: mobileTheme.borderSoft },
  completedDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: mobileTheme.success },
  completedTitle: { color: mobileTheme.textMuted, fontSize: 13, flex: 1, textDecorationLine: 'line-through' },
  completedXp: { color: mobileTheme.success, fontSize: 11, fontWeight: '700' },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(5,9,20,0.92)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: mobileTheme.backgroundElevated, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, borderColor: mobileTheme.border, padding: 20, paddingBottom: 36, gap: 14 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { color: mobileTheme.text, fontSize: 18, fontWeight: '900' },
  modalInput: { borderRadius: 14, borderWidth: 1, borderColor: mobileTheme.borderSoft, backgroundColor: mobileTheme.panelSoft, paddingHorizontal: 14, paddingVertical: 12, color: mobileTheme.text, fontSize: 15, minHeight: 48 },
  sectionLabel: { color: mobileTheme.textDim, fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },

  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, backgroundColor: mobileTheme.panelSoft, borderWidth: 1, borderColor: 'transparent' },
  catPillActive: { backgroundColor: mobileTheme.accent, borderColor: mobileTheme.accent },
  catPillText: { color: mobileTheme.textMuted, fontSize: 12, fontWeight: '700' },
  catPillTextActive: { color: '#050914', fontWeight: '800' },

  diffRow: { flexDirection: 'row', gap: 8 },
  diffPill: { flex: 1, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: mobileTheme.borderSoft, alignItems: 'center' },
  diffPillText: { fontSize: 13, fontWeight: '800', letterSpacing: 1 },

  submitButton: { backgroundColor: mobileTheme.accent, borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  submitButtonText: { color: '#050914', fontSize: 13, fontWeight: '900', letterSpacing: 1.5 },
})
