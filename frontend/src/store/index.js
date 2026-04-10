import { create } from 'zustand'

export const useAppStore = create((set) => ({
  activeView: 'today',
  statsRange: 'week',
  showCarryModal: false,
  pendingCarryTasks: [],
  selectedDate: new Date().toISOString().split('T')[0],

  setView:       (v)  => set({ activeView: v }),
  setStatsRange: (r)  => set({ statsRange: r }),
  setShowCarry:  (v, tasks) => set({ showCarryModal: v, pendingCarryTasks: tasks || [] }),
  setDate:       (d)  => set({ selectedDate: d }),
}))
