'use server'

import { revalidatePath } from 'next/cache'

const NOTION_API = 'https://api.notion.com/v1'
const NOTION_VERSION = '2022-06-28'

function rt(content: string) {
  return [{ text: { content } }]
}

export type AddInfluencerInput = {
  name: string
  link?: string
  followers?: number
  tier?: string
  niche?: string
  avgReach?: string
  commercials?: string
  notes?: string
  contentPov?: string
  potentialCollabIdeas?: string
  englishLevel?: string
  fitnessLevel?: string
  looksPresentation?: string
  backgroundQuality?: string
  currentlyRepped?: string
  openToManagement?: string
}

export async function addInfluencerToNotion(input: AddInfluencerInput) {
  const properties: Record<string, unknown> = {
    'Influencer Name': { title: rt(input.name) },
  }

  if (input.link)               properties['Link']                   = { url: input.link }
  if (input.followers != null)  properties['Followers']              = { number: input.followers }
  if (input.tier)               properties['Tier']                   = { select: { name: input.tier } }
  if (input.niche)              properties['Influencer Niche']       = { select: { name: input.niche } }
  if (input.avgReach)           properties['Avg Reach']              = { rich_text: rt(input.avgReach) }
  if (input.commercials)        properties['Commercials']            = { rich_text: rt(input.commercials) }
  if (input.notes)              properties['Notes']                  = { rich_text: rt(input.notes) }
  if (input.contentPov)         properties['Content POV']            = { rich_text: rt(input.contentPov) }
  if (input.potentialCollabIdeas) properties['Potential Collab Ideas'] = { rich_text: rt(input.potentialCollabIdeas) }
  if (input.englishLevel)       properties['English Level']          = { select: { name: input.englishLevel } }
  if (input.fitnessLevel)       properties['Fitness Level']          = { select: { name: input.fitnessLevel } }
  if (input.looksPresentation)  properties['Looks / Presentation']   = { select: { name: input.looksPresentation } }
  if (input.backgroundQuality)  properties['Background Quality']     = { select: { name: input.backgroundQuality } }
  if (input.currentlyRepped)    properties['Currently Repped']       = { select: { name: input.currentlyRepped } }
  if (input.openToManagement)   properties['Open to Management']     = { select: { name: input.openToManagement } }

  const res = await fetch(`${NOTION_API}/pages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.NOTION_API_KEY}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      parent: { database_id: process.env.NOTION_DATABASE_ID },
      properties,
    }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Failed to add to Notion: ${text}`)
  }

  revalidatePath('/influencers')
}
