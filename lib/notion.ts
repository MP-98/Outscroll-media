import { Client, isFullPage } from '@notionhq/client'

export type NotionInfluencer = {
  id: string
  name: string
  link: string | null
  followers: number | null
  number: number | null
  tier: string | null
  tierKey: string | null
  niche: string | null
  brandCategory: string[]
  brandsWorkedWith: string[]
  avgReach: string | null
  commercials: string | null
  notes: string | null
  contentPov: string | null
  backgroundQuality: string | null
  currentlyRepped: string | null
  englishLevel: string | null
  fitnessLevel: string | null
  looksPresentation: string | null
  metaAdLibrary: string | null
  openToManagement: string | null
  potentialCollabIdeas: string | null
  email: string | null
  phone: string | null
  photoUrl: string | null
  avgViews: string | null
  engagementRate: string | null
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type P = any

function getText(p: P): string | null {
  if (!p) return null
  if (p.type === 'title')        return p.title?.map((t: P) => t.plain_text).join('') || null
  if (p.type === 'rich_text')    return p.rich_text?.map((t: P) => t.plain_text).join('') || null
  if (p.type === 'url')          return p.url ?? null
  if (p.type === 'select')       return p.select?.name ?? null
  if (p.type === 'number')       return p.number != null ? String(p.number) : null
  if (p.type === 'email')        return p.email ?? null
  if (p.type === 'phone_number') return p.phone_number ?? null
  return null
}

function getNum(p: P): number | null {
  if (!p || p.type !== 'number') return null
  return p.number ?? null
}

function getMulti(p: P): string[] {
  if (!p || p.type !== 'multi_select') return []
  return (p.multi_select ?? []).map((s: P) => s.name as string)
}

// "Micro (10K–100K)" → "Micro"
function tierKey(tier: string | null): string | null {
  if (!tier) return null
  return tier.split(/[\s(]/)[0] ?? tier
}

export async function getNotionInfluencers(): Promise<NotionInfluencer[]> {
  const notion = new Client({ auth: process.env.NOTION_API_KEY })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pages: any[] = []
  let cursor: string | undefined

  do {
    const res = await notion.dataSources.query({
      data_source_id: process.env.NOTION_DATABASE_ID!,
      page_size: 100,
      start_cursor: cursor,
    })
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    pages.push(...(res.results as any[]).filter(isFullPage))
    cursor = res.has_more && res.next_cursor ? res.next_cursor : undefined
  } while (cursor)

  return pages.map((page) => {
    const p = page.properties
    const tier = getText(p['Tier'])
    return {
      id: page.id,
      name:                 getText(p['Influencer Name']) ?? 'Unnamed',
      link:                 getText(p['Link']),
      followers:            getNum(p['Followers']),
      number:               getNum(p['Number']),
      tier,
      tierKey:              tierKey(tier),
      niche:                getText(p['Influencer Niche']),
      brandCategory:        getMulti(p['Brand Category']),
      brandsWorkedWith:     getMulti(p['Brands Worked With']),
      avgReach:             getText(p['Avg Reach']),
      commercials:          getText(p['Commercials']),
      notes:                getText(p['Notes']),
      contentPov:           getText(p['Content POV']),
      backgroundQuality:    getText(p['Background Quality']),
      currentlyRepped:      getText(p['Currently Repped']),
      englishLevel:         getText(p['English Level']),
      fitnessLevel:         getText(p['Fitness Level']),
      looksPresentation:    getText(p['Looks / Presentation']),
      metaAdLibrary:        getText(p['Meta Ad Library']),
      openToManagement:     getText(p['Open to Management']),
      potentialCollabIdeas: getText(p['Potential Collab Ideas']),
      email:                getText(p['Email']),
      phone:                getText(p['Phone']),
      photoUrl:             getText(p['Photo URL']),
      avgViews:             null,
      engagementRate:       null,
    }
  })
}
