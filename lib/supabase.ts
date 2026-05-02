import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Creator = {
  id: string
  name: string
  handle_instagram: string | null
  handle_tiktok: string | null
  handle_youtube: string | null
  platforms: string[]
  main_category: string
  sub_niches: string[]
  followers_count: number
  engagement_rate: number
  median_views: number
  avg_likes: number
  avg_comments: number
  email: string | null
  country: string
  language: string
  profile_image_url: string | null
  bio: string | null
  top_hashtags: string[]
  notes: string | null
  status: 'not_contacted' | 'in_discussion' | 'collaborated' | 'blacklisted'
  added_by: string | null
  created_at: string
  updated_at: string
}

export const CATEGORIES = [
  'Fitness',
  'Haircare',
  'Skincare',
  'Fashion',
  'Activewear',
  'Beauty',
  'Nutrition',
  'Wellness',
  'Lifestyle',
  'Travel',
  'Food',
  'Tech',
  'Parenting',
  'Finance',
]

export const SUB_NICHES: Record<string, string[]> = {
  Fitness: ['Bridal Fitness', 'Yoga', 'Running', 'Pilates', 'CrossFit', 'Home Workout', 'Weight Loss', 'Strength Training', 'Dance Fitness'],
  Haircare: ['Curly Hair', 'Dandruff', 'Rough Hair', 'Hair Growth', 'Natural Hair', 'Hair Loss', 'Colour Treated', 'Scalp Care', 'Oily Hair'],
  Skincare: ['Acne', 'Anti-aging', 'Sensitive Skin', 'Oily Skin', 'Dry Skin', 'Hyperpigmentation', 'Natural Skincare', 'SPF & Sun Care', 'Glass Skin'],
  Fashion: ['OOTD', 'Indian Fashion', 'Ethnic Wear', 'Streetwear', 'Sustainable Fashion', 'Luxury', 'Affordable Fashion', 'Plus Size', 'Bridal'],
  Activewear: ['Gym Wear', 'Running Gear', 'Yoga Wear', 'Sports Bra', 'Athleisure'],
  Beauty: ['Makeup', 'Nail Art', 'Lip Care', 'Eye Makeup', 'Drugstore Beauty', 'Luxury Beauty'],
  Nutrition: ['Protein', 'Supplements', 'Vegan', 'Weight Management', 'Sports Nutrition'],
  Wellness: ['Mental Health', 'Meditation', 'Sleep', 'Gut Health', 'Hormones'],
  Lifestyle: ['Home Decor', 'Productivity', 'Morning Routine', 'Minimalism'],
  Travel: ['Budget Travel', 'Luxury Travel', 'Solo Female Travel', 'Weekend Getaways', 'India Travel'],
  Food: ['Healthy Eating', 'Baking', 'Indian Food', 'Meal Prep', 'Vegan Food'],
  Tech: [],
  Parenting: ['New Mom', 'Toddler', 'Pregnancy', 'Baby Products'],
  Finance: ['Investing', 'Personal Finance', 'Frugal Living'],
}
