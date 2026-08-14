export type CaseStatus = 'Pending' | 'Auto Approved' | 'Approved' | 'Rejected' | 'Exception'
export type CaseMode = 'Auto' | 'HITL'
export type RiskTier = 'Low' | 'Medium' | 'High'

export interface OnboardingCase {
  id: string
  clientName: string
  segment: 'HNI' | 'UHNI'
  advisor: string
  valueBand: string
  status: CaseStatus
  mode: CaseMode
  confidenceScore: number
  modelVersion: string
  createdAt: string
  daysInCycle: number
  riskTier: RiskTier
  pillarId: string
}

export interface OverrideEntry {
  caseId: string
  user: string
  action: string
  reasonCode: string
  timestamp: string
  previousState: string
  newState: string
}
