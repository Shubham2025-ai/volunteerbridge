'use client'
import { useState } from 'react'
import { Share2, Copy, Check, MessageCircle } from 'lucide-react'

interface ShareButtonProps {
  title: string
  orgName?: string
  id: string
}

export default function ShareButton({ title, orgName, id }: ShareButtonProps) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  const url = `${window.location.origin}/opportunities/${id}`
  const text = `Check out this volunteer opportunity: "${title}" by ${orgName} — apply on VolunteerBridge!`

  const handleCopy = async () => {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => { setCopied(false); setOpen(false) }, 2000)
  }

  const handleWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(text + '\n' + url)}`, '_blank')
    setOpen(false)
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="p-2.5 rounded-xl border border-forest-200 hover:border-forest-400 hover:bg-forest-50 transition-all text-forest-500 hover:text-forest-800"
        title="Share this opportunity"
      >
        <Share2 className="w-4 h-4" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-12 z-20 bg-white rounded-2xl border border-forest-100 shadow-xl p-3 w-52 animate-fade-in">
            <p className="text-xs font-semibold text-forest-500 uppercase tracking-wide px-2 mb-2">Share this role</p>

            <button
              onClick={handleWhatsApp}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-green-50 transition-colors text-left group"
            >
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center shrink-0">
                <MessageCircle className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-medium text-forest-800 group-hover:text-green-700">WhatsApp</span>
            </button>

            <button
              onClick={handleCopy}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-forest-50 transition-colors text-left group"
            >
              <div className="w-8 h-8 bg-forest-100 rounded-lg flex items-center justify-center shrink-0">
                {copied ? <Check className="w-4 h-4 text-forest-600" /> : <Copy className="w-4 h-4 text-forest-500" />}
              </div>
              <span className="text-sm font-medium text-forest-800">
                {copied ? 'Copied!' : 'Copy link'}
              </span>
            </button>
          </div>
        </>
      )}
    </div>
  )
}