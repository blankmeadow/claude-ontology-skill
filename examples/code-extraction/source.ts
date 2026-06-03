export type AccountStatus = 'pending' | 'active' | 'suspended'

export interface Account {
  id: string
  email: string
  organizationIds: string[]
  status: AccountStatus
}

export interface Organization {
  id: string
  displayName: string
  ownerAccountId: string
}
