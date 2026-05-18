import { create } from 'zustand'
import { SoundService } from '../services/soundService'

export type TimerMode = 'focus' | 'break'

interface TimerStore {
    secondsLeft: number
    isRunning: boolean
    mode: TimerMode
    totalSessions: number
    
    start: () => void
    pause: () => void
    reset: () => void
    tick: () => void
    toggleMode: () => void
    setMode: (mode: TimerMode) => void
}

const FOCUS_TIME = 25 * 60
const BREAK_TIME = 5 * 60

export const useTimerStore = create<TimerStore>((set, get) => ({
    secondsLeft: FOCUS_TIME,
    isRunning: false,
    mode: 'focus',
    totalSessions: 0,

    start: () => set({ isRunning: true }),
    pause: () => set({ isRunning: false }),
    
    reset: () => set((state) => ({
        secondsLeft: state.mode === 'focus' ? FOCUS_TIME : BREAK_TIME,
        isRunning: false
    })),

    tick: () => set((state) => {
        if (!state.isRunning) return state
        
        if (state.secondsLeft > 0) {
            return { secondsLeft: state.secondsLeft - 1 }
        } else {
            const nextMode: TimerMode = state.mode === 'focus' ? 'break' : 'focus'
            const newState = {
                mode: nextMode,
                secondsLeft: nextMode === 'focus' ? FOCUS_TIME : BREAK_TIME,
                isRunning: false,
                totalSessions: state.mode === 'focus' ? state.totalSessions + 1 : state.totalSessions
            };
            
            SoundService.playChime();

            return newState;
        }
    }),

    toggleMode: () => set((state) => {
        const nextMode: TimerMode = state.mode === 'focus' ? 'break' : 'focus'
        return {
            mode: nextMode,
            secondsLeft: nextMode === 'focus' ? FOCUS_TIME : BREAK_TIME,
            isRunning: false
        }
    }),

    setMode: (mode: TimerMode) => set({
        mode,
        secondsLeft: mode === 'focus' ? FOCUS_TIME : BREAK_TIME,
        isRunning: false
    }),
}))
