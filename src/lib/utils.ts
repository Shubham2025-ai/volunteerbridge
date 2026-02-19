import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { CompensationType } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCompensation(
  type: CompensationType,
  amount: number | null,
  currency = 'INR'
): string {
  if (type === 'unpaid') return 'Volunteer (Unpaid)'
  if (!amount) return type === 'stipend' ? 'Stipend' : 'Paid'
  const symbol = currency === 'INR' ? '₹' : '$'
  if (type === 'stipend') return `Stipend: ${symbol}${amount.toLocaleString()}/week`
  if (type === 'paid_hourly') return `${symbol}${amount}/hr`
  if (type === 'paid_fixed') return `${symbol}${amount.toLocaleString()} fixed`
  return 'Paid'
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function timeAgo(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}
