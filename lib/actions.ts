'use server'

import { revalidatePath } from 'next/cache'
import { createServerClient } from './supabase-server'
import type { Creator } from './supabase'

type CreatorInput = Omit<Creator, 'id' | 'created_at' | 'updated_at'>

export async function createCreator(input: Partial<CreatorInput>) {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('creators')
    .insert(input)
    .select()
    .single()
  if (error) throw new Error(error.message)
  revalidatePath('/')
  return data as Creator
}

export async function updateCreator(id: string, input: Partial<CreatorInput>) {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('creators')
    .update(input)
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  revalidatePath('/')
  return data as Creator
}

export async function deleteCreator(id: string) {
  const supabase = createServerClient()
  const { error } = await supabase.from('creators').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/')
}

export async function updateCreatorStatus(id: string, status: Creator['status']) {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('creators')
    .update({ status })
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  revalidatePath('/')
  return data as Creator
}
