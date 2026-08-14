import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CaseStatus, OverrideEntry } from '../data/types'

interface CaseState {
  statusOverrides: Record<string, CaseStatus>
  overrideLog: OverrideEntry[]
  applyDecision: (params: {
    caseId: string
    user: string
    action: string
    reasonCode: string
    previousState: string
    newState: CaseStatus
  }) => void
}

export const useCaseStore = create<CaseState>()(
  persist(
    (set) => ({
      statusOverrides: {},
      overrideLog: [],
      applyDecision: ({ caseId, user, action, reasonCode, previousState, newState }) =>
        set((state) => ({
          statusOverrides: { ...state.statusOverrides, [caseId]: newState },
          overrideLog: [
            {
              caseId,
              user,
              action,
              reasonCode,
              previousState,
              newState,
              timestamp: new Date().toISOString(),
            },
            ...state.overrideLog,
          ],
        })),
    }),
    { name: 'aurum-onboarding-case-actions' },
  ),
)
