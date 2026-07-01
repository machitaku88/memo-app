export interface Profile {
  id: string
  display_name: string
  avatar_url: string | null
  locale: string
}

export interface Group {
  id: string
  name: string
  type: string
  plan: 'free' | 'premium'
  enabled_modules: string[]
}

export interface Membership {
  id: string
  user_id: string
  group_id: string
  role: 'owner' | 'admin' | 'member'
}

export interface Document {
  id: string
  group_id: string
  title: string
  lines: unknown
  created_by: string | null
  created_at: string
  updated_at: string
  version: number
}

export interface Snapshot {
  id: string
  module: string
  resource_id: string
  group_id: string
  data: unknown
  title: string
  snapshot_type: 'edit_start' | 'manual' | 'auto'
  created_by: string | null
  created_by_name: string
  created_at: string
}
