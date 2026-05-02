'use server'

import { createServerClient } from './supabase-server'
import { revalidatePath } from 'next/cache'

export type ContactRow = {
  notion_id: string
  email: string | null
  phone: string | null
  photo_url: string | null
  avg_views: string | null
  engagement_rate: string | null
  rate_card: string | null
  brands: string | null
  notes: string | null
}

export async function getInfluencerContacts(): Promise<ContactRow[]> {
  const sb = createServerClient()
  const { data } = await sb
    .from('influencer_contacts')
    .select('notion_id, email, phone, photo_url, avg_views, engagement_rate, rate_card, brands')
  return (data as ContactRow[]) ?? []
}

export async function saveInfluencerContact(
  notionId: string,
  fields: {
    email: string | null
    phone: string | null
    avgViews: string | null
    engagementRate: string | null
    rateCard: string | null
    brands: string | null
    notes: string | null
  },
) {
  const sb = createServerClient()
  const { error } = await sb.from('influencer_contacts').upsert(
    {
      notion_id: notionId,
      email: fields.email || null,
      phone: fields.phone || null,
      avg_views: fields.avgViews || null,
      engagement_rate: fields.engagementRate || null,
      rate_card: fields.rateCard || null,
      brands: fields.brands || null,
      notes: fields.notes || null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'notion_id' },
  )
  if (error) throw new Error(error.message)
  revalidatePath('/influencers')
}
