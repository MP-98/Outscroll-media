import { createServerClient } from './supabase-server'
import type { Creator } from './supabase'

export type CreatorFilters = {
  search?: string
  category?: string
  status?: string
  platform?: string
  sortBy?: 'followers_count' | 'engagement_rate' | 'median_views' | 'created_at'
  sortDir?: 'asc' | 'desc'
  page?: number
  pageSize?: number
}

export async function getCreators(filters: CreatorFilters = {}) {
  const supabase = createServerClient()
  const {
    search,
    category,
    status,
    platform,
    sortBy = 'created_at',
    sortDir = 'desc',
    page = 1,
    pageSize = 50,
  } = filters

  let query = supabase.from('creators').select('*', { count: 'exact' })

  if (search) {
    query = query.or(
      `name.ilike.%${search}%,handle_instagram.ilike.%${search}%,handle_tiktok.ilike.%${search}%,handle_youtube.ilike.%${search}%`
    )
  }
  if (category) query = query.eq('main_category', category)
  if (status) query = query.eq('status', status)
  if (platform) query = query.contains('platforms', [platform])

  query = query
    .order(sortBy, { ascending: sortDir === 'asc' })
    .range((page - 1) * pageSize, page * pageSize - 1)

  const { data, error, count } = await query
  if (error) throw error
  return { creators: (data ?? []) as Creator[], total: count ?? 0 }
}

export async function getCreator(id: string) {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('creators')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw error
  return data as Creator
}

export type DashboardStats = {
  total: number
  byStatus: Record<string, number>
  byCategory: Record<string, number>
  avgEngagement: number
  totalFollowers: number
}

export async function getStats(): Promise<DashboardStats> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('creators')
    .select('status, main_category, followers_count, engagement_rate')
  if (error) throw error

  const rows = data ?? []
  const total = rows.length

  const byStatus = rows.reduce<Record<string, number>>((acc, c) => {
    acc[c.status] = (acc[c.status] ?? 0) + 1
    return acc
  }, {})

  const byCategory = rows.reduce<Record<string, number>>((acc, c) => {
    acc[c.main_category] = (acc[c.main_category] ?? 0) + 1
    return acc
  }, {})

  const avgEngagement = total
    ? rows.reduce((sum, c) => sum + (c.engagement_rate ?? 0), 0) / total
    : 0

  const totalFollowers = rows.reduce((sum, c) => sum + (c.followers_count ?? 0), 0)

  return { total, byStatus, byCategory, avgEngagement, totalFollowers }
}
