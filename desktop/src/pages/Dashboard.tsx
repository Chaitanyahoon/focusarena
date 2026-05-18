import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { taskAPI, analyticsAPI, leaderboardAPI } from '../services/api'
import { type Task, TaskStatus, TaskCategory } from '../types'
import type { DashboardStats } from '../types'
import { useAuthStore } from '../stores/authStore'
import TaskItem from '../components/TaskItem'
import NoteItem from '../components/NoteItem'
import LeaderboardOverlay from '../components/LeaderboardOverlay'
import BadgeUnlockModal from '../components/BadgeUnlockModal'
import {
    ArrowsPointingInIcon,
    ArrowRightOnRectangleIcon,
    ArrowsPointingOutIcon,
    SwatchIcon,
    XMarkIcon,
    PlusIcon,
    PlayIcon,
    PauseIcon,
    ArrowPathIcon,
    TrophyIcon,
    SparklesIcon
} from '@heroicons/react/24/solid'
import { useTimerStore } from '../stores/timerStore'

interface LocalNote {
    id: string
    text: string
    createdAt: string
}

const ipcRenderer = (window as any).electron ? (window as any).electron.ipcRenderer : { send: () => console.warn('IPC not available') }

const THEMES = [
    {
        name: 'Obsidian',
        accent: 'zinc-100',
        accentClass: 'bg-zinc-100',
        accentText: 'text-zinc-100',
        accentBorder: 'border-zinc-100/40',
        accentSoft: 'bg-zinc-100/10',
        textAccent: 'text-black',
    },
    {
        name: 'Midnight',
        accent: 'indigo-500',
        accentClass: 'bg-indigo-500',
        accentText: 'text-indigo-400',
        accentBorder: 'border-indigo-400/40',
        accentSoft: 'bg-indigo-500/10',
        textAccent: 'text-white',
    },
    {
        name: 'Forest',
        accent: 'emerald-500',
        accentClass: 'bg-emerald-500',
        accentText: 'text-emerald-400',
        accentBorder: 'border-emerald-400/40',
        accentSoft: 'bg-emerald-500/10',
        textAccent: 'text-white',
    },
    {
        name: 'Crimson',
        accent: 'rose-500',
        accentClass: 'bg-rose-500',
        accentText: 'text-rose-400',
        accentBorder: 'border-rose-400/40',
        accentSoft: 'bg-rose-500/10',
        textAccent: 'text-white',
    }
]

export default function Dashboard() {
    const { user, logout } = useAuthStore()
    const [tasks, setTasks] = useState<Task[]>([])
    const [localNotes, setLocalNotes] = useState<LocalNote[]>([])
    const [newItemTitle, setNewItemTitle] = useState('')
    const [isMiniMode, setIsMiniMode] = useState(false)
    const [activeTab, setActiveTab] = useState<'quests' | 'notes'>('quests')
    const [showSettings, setShowSettings] = useState(false)
    const [theme, setTheme] = useState(THEMES[0])
    const [stats, setStats] = useState<DashboardStats | null>(null)
    const [stealthMode, setStealthMode] = useState(() => localStorage.getItem('stealthMode') === 'true')
    const [userRank, setUserRank] = useState<number | string>('?')
    const [showLeaderboard, setShowLeaderboard] = useState(false)
    const [newBadge, setNewBadge] = useState<string | null>(null)

    useEffect(() => {
        const saved = localStorage.getItem('desktopNotes')
        if (saved) {
            try { setLocalNotes(JSON.parse(saved)) } catch {}
        }
    }, [])

    useEffect(() => {
        localStorage.setItem('stealthMode', stealthMode.toString())
        ipcRenderer.send('update-taskbar-visibility', stealthMode && isMiniMode)
    }, [stealthMode, isMiniMode])

    const fetchTasks = async () => {
        try {
            const [taskData, statsData] = await Promise.all([
                taskAPI.getAll(),
                analyticsAPI.getDashboardStats()
            ])
            setTasks(taskData || [])
            setStats(statsData)
            fetchRank()
        } catch {
            // silent fail for offline
        }
    }

    const fetchRank = async () => {
        try {
            const global = await leaderboardAPI.getGlobal()
            const myRank = global.find(u => u.userId === user?.id)
            if (myRank) setUserRank(myRank.rank)
        } catch {}
    }

    const { secondsLeft, isRunning, mode, start, pause, reset, tick, toggleMode, totalSessions } = useTimerStore()

    useEffect(() => {
        let interval: ReturnType<typeof setInterval>
        if (isRunning) {
            interval = setInterval(tick, 1000)
        }
        return () => clearInterval(interval)
    }, [isRunning, tick])

    useEffect(() => {
        fetchTasks()
        ipcRenderer.send('resize-window', 320, 540)

        const unsubscribe = ipcRenderer.on('toggle-mini-mode', () => {
            toggleMiniMode()
        })

        return () => {
            if (unsubscribe) unsubscribe()
        }
    }, [])

    const toggleMiniMode = () => {
        setIsMiniMode(prev => {
            const next = !prev
            ipcRenderer.send('resize-window', next ? 140 : 320, next ? 48 : 540)
            return next
        })
    }

    const handleAddItem = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newItemTitle.trim()) return

        try {
            if (activeTab === 'notes') {
                const note: LocalNote = {
                    id: Date.now().toString(),
                    text: newItemTitle.trim(),
                    createdAt: new Date().toISOString()
                }
                const updated = [note, ...localNotes]
                setLocalNotes(updated)
                localStorage.setItem('desktopNotes', JSON.stringify(updated))
            } else {
                await taskAPI.create({
                    title: newItemTitle,
                    category: TaskCategory.Personal,
                    difficulty: 1,
                    recurrence: 0
                })
                fetchTasks()
            }
            setNewItemTitle('')
        } catch {
            // silent fail
        }
    }

    const handleComplete = useCallback(async (id: number) => {
        try {
            const result = await taskAPI.complete(id)
            setTasks(prev => prev.filter(t => t.id !== id))
            if (result.badgesEarned?.length) setNewBadge(result.badgesEarned[0].name)
            const statsData = await analyticsAPI.getDashboardStats()
            setStats(statsData)
            fetchRank()
        } catch {}
    }, [])

    const handleDelete = useCallback(async (id: number) => {
        try {
            if (activeTab === 'notes') {
                const updated = localNotes.filter(n => n.id !== id.toString())
                setLocalNotes(updated)
                localStorage.setItem('desktopNotes', JSON.stringify(updated))
            } else {
                await taskAPI.delete(id)
                setTasks(prev => prev.filter(t => t.id !== id))
            }
        } catch {}
    }, [activeTab, localNotes])

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const filteredItems = activeTab === 'notes'
        ? localNotes.map(n => ({
            id: parseInt(n.id),
            title: n.text,
            category: 99 as TaskCategory,
            difficulty: 0,
            status: TaskStatus.Todo,
            xpReward: 0,
            createdAt: n.createdAt,
            description: undefined,
            completedAt: undefined,
            dueDate: undefined,
            recurrence: undefined,
            recurrenceInterval: undefined,
            isGuildTask: undefined,
            guildRaidId: undefined,
            taskId: undefined,
            userId: 0,
        }))
        : tasks.filter(t => {
            if (t.status === TaskStatus.Done && t.completedAt) {
                const d = new Date(t.completedAt)
                d.setHours(0, 0, 0, 0)
                return d.getTime() === today.getTime()
            }
            return true
        })

    const activeTasks = tasks.filter(t => t.status !== TaskStatus.Done)
    const todoCount = activeTasks.length
    const nextTask = activeTasks[0]
    const sessionsToday = totalSessions
    const timerDuration = mode === 'focus' ? 25 * 60 : 5 * 60
    const timerProgress = 1 - secondsLeft / timerDuration
    const progress = stats ? stats.completedTasks / (stats.totalTasks || 1) : 0
    const strokeDasharray = 88

    return (
        <div className="relative h-screen w-screen overflow-hidden bg-transparent">
            <div className="relative z-10 flex h-full w-full items-center justify-center p-2">
                <AnimatePresence mode="wait">
                    {isMiniMode ? (
                        <motion.div
                            key="pill"
                            layoutId="main-card"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            transition={{ duration: 0.3, type: 'spring', stiffness: 200, damping: 20 }}
                            onClick={toggleMiniMode}
                            className={`desktop-shell h-[42px] w-[132px] cursor-pointer rounded-full px-3 app-drag-region group ${isRunning ? 'timer-active' : ''}`}
                        >
                            <div className="flex h-full w-full items-center justify-between">
                                <div className="flex flex-col items-start justify-center no-drag">
                                    <span className="text-[9px] font-bold uppercase tracking-widest text-white/40 transition-colors group-hover:text-white/80">
                                        {mode === 'focus' ? 'Focus' : 'Break'}
                                    </span>
                                    <span className={`text-[11px] font-black tabular-nums transition-colors ${isRunning ? theme.accentText : 'text-white/60'}`}>
                                        {Math.floor(secondsLeft / 60)}:{(secondsLeft % 60).toString().padStart(2, '0')}
                                    </span>
                                </div>

                                <div className="relative flex items-center justify-center no-drag">
                                    <svg className="absolute h-8 w-8 -rotate-90">
                                        <circle cx="16" cy="16" r="14" className="stroke-white/10 fill-none" strokeWidth="1.5" />
                                        <motion.circle
                                            cx="16" cy="16" r="14"
                                            className={`fill-none stroke-current ${theme.accentText}`}
                                            strokeWidth="1.5"
                                            strokeDasharray={strokeDasharray}
                                            initial={{ strokeDashoffset: strokeDasharray }}
                                            animate={{ strokeDashoffset: strokeDasharray - strokeDasharray * progress }}
                                            transition={{ duration: 1.5, ease: 'easeOut' }}
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                    <div className={`relative z-10 flex h-6 min-w-[24px] items-center justify-center rounded-full px-1.5 ${theme.accentClass} shadow-lg`}>
                                        <span className={`text-[11px] font-black ${theme.name === 'Obsidian' ? 'text-black' : 'text-white'}`}>
                                            {todoCount}
                                        </span>
                                    </div>
                                    {todoCount > 0 && (
                                        <div className={`absolute inset-0 rounded-full ${theme.accentClass} animate-pulse blur-md scale-110 opacity-20`} />
                                    )}
                                </div>

                                <div className="no-drag opacity-0 transition-opacity group-hover:opacity-100">
                                    <ArrowsPointingOutIcon className="h-3 w-3 text-white/50" />
                                </div>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="expanded"
                            layoutId="main-card"
                            initial={{ opacity: 0, scale: 0.95, y: -10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -10 }}
                            transition={{ duration: 0.3, type: 'spring', stiffness: 200, damping: 20 }}
                            className="desktop-shell flex h-[520px] w-[300px] flex-col overflow-hidden rounded-3xl"
                        >
                            {/* Settings Overlay */}
                            <AnimatePresence>
                                {showSettings && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="absolute inset-0 z-50 flex flex-col gap-4 bg-black/80 p-5 backdrop-blur-xl"
                                    >
                                        <div className="flex items-center justify-between">
                                            <h3 className="section-label">Palette Vault</h3>
                                            <button onClick={() => setShowSettings(false)} className="rounded-full p-2 transition-colors hover:bg-white/10 no-drag">
                                                <XMarkIcon className="h-5 w-5" />
                                            </button>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <div className="command-card flex items-center justify-between rounded-2xl p-3 no-drag">
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="text-xs font-bold text-white">Stealth Mode</span>
                                                    <span className="text-[10px] text-white/40">Hide from taskbar in Pill mode</span>
                                                </div>
                                                <button
                                                    onClick={() => setStealthMode(!stealthMode)}
                                                    className={`relative h-5 w-10 rounded-full transition-colors ${stealthMode ? theme.accentClass : 'bg-white/10'}`}
                                                >
                                                    <motion.div
                                                        animate={{ x: stealthMode ? 22 : 2 }}
                                                        className={`absolute top-1 h-3 w-3 rounded-full ${stealthMode ? (theme.name === 'Obsidian' ? 'bg-black' : 'bg-white') : 'bg-white/40'}`}
                                                    />
                                                </button>
                                            </div>
                                            <h3 className="section-label mt-1">Palettes</h3>
                                            {THEMES.map(t => (
                                                <button
                                                    key={t.name}
                                                    onClick={() => { setTheme(t); setShowSettings(false) }}
                                                    className={`command-card flex items-center justify-between rounded-2xl p-2.5 transition-all no-drag ${theme.name === t.name ? 'border-white/20 bg-white/5' : 'border-transparent'}`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className={`h-3 w-3 rounded-full ${t.accentClass}`} />
                                                        <span className="text-xs font-bold">{t.name}</span>
                                                    </div>
                                                    {theme.name === t.name && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                                                </button>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Header */}
                            <div className="flex h-11 shrink-0 items-center justify-between px-5 app-drag-region">
                                <div className="flex items-center gap-2 cursor-pointer no-drag group" onClick={toggleMiniMode}>
                                    <div className={`h-2 w-2 rounded-full ${theme.accentClass} ${todoCount > 0 ? 'animate-pulse' : ''}`} />
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/80 transition-colors group-hover:text-white">Arena</span>
                                </div>
                                <div className="flex items-center gap-0.5 no-drag">
                                    <button onClick={() => setShowLeaderboard(true)} className="rounded-full p-1.5 text-white/30 transition-all hover:bg-amber-500/10 hover:text-amber-400">
                                        <TrophyIcon className="h-4 w-4" />
                                    </button>
                                    <button onClick={() => setShowSettings(true)} className="rounded-full p-1.5 text-white/30 transition-all hover:bg-white/5 hover:text-white">
                                        <SwatchIcon className="h-4 w-4" />
                                    </button>
                                    <button onClick={toggleMiniMode} className="rounded-full p-1.5 text-white/30 transition-all hover:bg-white/5 hover:text-white">
                                        <ArrowsPointingInIcon className="h-4 w-4" />
                                    </button>
                                    <button onClick={() => ipcRenderer.send('quit-app')} className="rounded-full p-1.5 text-white/30 transition-all hover:bg-red-500/10 hover:text-red-400">
                                        <XMarkIcon className="h-4 w-4" />
                                    </button>
                                    <button onClick={logout} className="rounded-full p-1.5 text-white/30 transition-all hover:bg-white/5 hover:text-white">
                                        <ArrowRightOnRectangleIcon className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>

                            {/* User Card */}
                            <div className="px-4 pb-2 no-drag">
                                <div className="command-card flex items-center gap-2 rounded-2xl p-2.5">
                                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${theme.accentClass}`}>
                                        <SparklesIcon className={`h-4 w-4 ${theme.name === 'Obsidian' ? 'text-black' : 'text-white'}`} />
                                    </div>
                                    <div className="flex min-w-0 flex-1 flex-col">
                                        <div className="flex items-center gap-1.5">
                                            <span className="truncate text-[11px] font-black text-white/80">{user?.name || 'Hunter'}</span>
                                            <span className="rounded bg-white/5 px-1 py-0.5 text-[8px] font-black text-white/40">Lv.{user?.level || 1}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-white/30">
                                            <span>#{userRank}</span>
                                            <span className="text-white/15">·</span>
                                            <span>{user?.xp || 0} XP</span>
                                        </div>
                                    </div>
                                    <div className={`rounded-xl border px-2 py-1.5 text-right ${theme.accentSoft} ${theme.accentBorder}`}>
                                        <div className={`text-[8px] font-black uppercase tracking-wider ${theme.accentText}`}>Open</div>
                                        <div className="text-sm font-black text-white">{todoCount}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Today's Run */}
                            <div className="px-4 pb-2 no-drag">
                                <div className="command-card rounded-2xl p-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <div className="section-label">Today&apos;s run</div>
                                            <h2 className="mt-1 text-[14px] font-black tracking-tight text-white">
                                                {nextTask ? nextTask.title : activeTab === 'notes' ? 'Log the next idea.' : 'No active quests.'}
                                            </h2>
                                        </div>
                                        <div className={`rounded-xl border px-2 py-1 text-right ${theme.accentSoft} ${theme.accentBorder}`}>
                                            <div className={`text-[8px] font-black uppercase tracking-wider ${theme.accentText}`}>Open</div>
                                            <div className="text-base font-black text-white">{todoCount}</div>
                                        </div>
                                    </div>
                                    <div className="mt-3 grid grid-cols-3 gap-1.5">
                                        <div className="rounded-xl border border-white/6 bg-black/20 px-2 py-2">
                                            <div className="section-label">Streak</div>
                                            <div className="mt-0.5 text-sm font-black text-white tabular-nums">{stats?.currentStreak ?? user?.streakCount ?? 0}</div>
                                        </div>
                                        <div className="rounded-xl border border-white/6 bg-black/20 px-2 py-2">
                                            <div className="section-label">Sessions</div>
                                            <div className="mt-0.5 text-sm font-black text-white tabular-nums">{sessionsToday}</div>
                                        </div>
                                        <div className="rounded-xl border border-white/6 bg-black/20 px-2 py-2">
                                            <div className="section-label">Focus</div>
                                            <div className="mt-0.5 text-sm font-black text-white tabular-nums">{Math.round(timerProgress * 100)}%</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Timer */}
                            <div className="px-4 pb-2 no-drag">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <button onClick={toggleMode} className="text-[9px] font-black uppercase tracking-[0.2em] text-white/30 transition-colors hover:text-white no-drag">
                                            {mode === 'focus' ? 'Deep Work' : 'Refuel Break'}
                                        </button>
                                        <h2 className={`text-xl font-black tabular-nums ${isRunning ? theme.accentText : 'text-white/90'}`}>
                                            {Math.floor(secondsLeft / 60)}:{(secondsLeft % 60).toString().padStart(2, '0')}
                                        </h2>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <button onClick={reset} className="rounded-xl p-2 text-white/40 transition-all hover:bg-white/10 hover:text-white no-drag" title="Reset">
                                            <ArrowPathIcon className="h-4 w-4" />
                                        </button>
                                        <button
                                            onClick={isRunning ? pause : start}
                                            className={`rounded-xl p-2.5 shadow-xl transition-all hover:scale-105 active:scale-95 no-drag ${isRunning ? 'bg-white/10 text-white' : `${theme.accentClass} ${theme.name === 'Obsidian' ? 'text-black' : 'text-white'}`}`}
                                        >
                                            {isRunning ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="h-4 w-4" />}
                                        </button>
                                    </div>
                                </div>
                                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                                    <motion.div
                                        className={`h-full ${theme.accentClass}`}
                                        initial={false}
                                        animate={{ width: `${timerProgress * 100}%` }}
                                        transition={{ duration: 1, ease: 'linear' }}
                                    />
                                </div>
                            </div>

                            {/* Tabs */}
                            <div className="px-4 pb-1 no-drag">
                                <div className="relative flex rounded-xl bg-white/5 p-0.5">
                                    <motion.div
                                        layoutId="tab-bg"
                                        className="absolute inset-0.5 rounded-lg bg-white/10"
                                        initial={false}
                                        animate={{ x: activeTab === 'quests' ? 0 : '100%' }}
                                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                                        style={{ width: 'calc(50% - 4px)' }}
                                    />
                                    <button
                                        onClick={() => setActiveTab('quests')}
                                        className={`relative z-10 flex-1 py-1.5 text-[10px] font-black uppercase tracking-wider transition-colors ${activeTab === 'quests' ? 'text-white' : 'text-white/30'}`}
                                    >
                                        Quests
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('notes')}
                                        className={`relative z-10 flex-1 py-1.5 text-[10px] font-black uppercase tracking-wider transition-colors ${activeTab === 'notes' ? 'text-white' : 'text-white/30'}`}
                                    >
                                        Logs
                                    </button>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="min-h-0 flex-1 overflow-y-auto px-3 py-1 no-drag">
                                <AnimatePresence mode="popLayout">
                                    {filteredItems.length === 0 ? (
                                        <motion.div
                                            key="empty"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="flex h-full flex-col items-center justify-center gap-3 py-8 text-white/20"
                                        >
                                            <div className="command-card flex h-12 w-12 items-center justify-center rounded-full border-dashed">
                                                <div className="h-2 w-2 rotate-45 rounded-sm bg-white/25" />
                                            </div>
                                            <p className="text-[10px] font-bold uppercase tracking-widest text-center">
                                                {activeTab === 'quests' ? 'No contracts queued' : 'No notes captured'}
                                            </p>
                                        </motion.div>
                                    ) : (
                                        <div className="flex flex-col gap-1">
                                            {filteredItems.map((item, i) => (
                                                activeTab === 'notes' ? (
                                                    <NoteItem
                                                        key={item.id}
                                                        item={item}
                                                        theme={theme}
                                                        onDelete={handleDelete}
                                                        index={i}
                                                    />
                                                ) : (
                                                    <TaskItem
                                                        key={item.id}
                                                        item={item}
                                                        theme={theme}
                                                        onComplete={handleComplete}
                                                        onDelete={handleDelete}
                                                    />
                                                )
                                            ))}
                                        </div>
                                    )}
                                </AnimatePresence>
                            </div>

                            {/* Input */}
                            <div className="shrink-0 p-4 pt-1 no-drag">
                                <form onSubmit={handleAddItem} className="relative group">
                                    <div className="absolute inset-0 rounded-xl bg-white/5 transition-colors group-focus-within:bg-white/10" />
                                    <input
                                        type="text"
                                        value={newItemTitle}
                                        onChange={e => setNewItemTitle(e.target.value)}
                                        placeholder={activeTab === 'quests' ? 'Add a new quest...' : 'Log a thought...'}
                                        className="relative z-10 w-full bg-transparent px-4 py-2.5 text-xs font-medium text-white outline-none placeholder:text-white/20"
                                    />
                                    <div className="absolute right-3 top-1/2 z-10 -translate-y-1/2 opacity-0 transition-opacity group-focus-within:opacity-100">
                                        <button type="submit" className={`rounded-lg p-1 ${theme.accentClass} text-black shadow-lg`}>
                                            <PlusIcon className="h-3 w-3" />
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Overlays */}
            <AnimatePresence>
                {showLeaderboard && (
                    <LeaderboardOverlay
                        onClose={() => setShowLeaderboard(false)}
                        theme={theme}
                        currentUserId={user?.id}
                    />
                )}
                {newBadge && (
                    <BadgeUnlockModal
                        badgeName={newBadge}
                        onClose={() => setNewBadge(null)}
                        theme={theme}
                    />
                )}
            </AnimatePresence>
        </div>
    )
}
