'use client'
import { useEffect, useRef } from 'react'
import type { Opportunity } from '@/types'
import { formatCompensation } from '@/lib/utils'
import { CATEGORY_LABELS } from '@/types'

interface Props {
  opportunities: Opportunity[]
}

const CITY_COORDS: Record<string, [number, number]> = {
  'Mumbai': [19.0760, 72.8777],
  'Pune': [18.5204, 73.8567],
  'Bangalore': [12.9716, 77.5946],
  'Bengaluru': [12.9716, 77.5946],
  'Delhi': [28.6139, 77.2090],
  'New Delhi': [28.6139, 77.2090],
  'Chennai': [13.0827, 80.2707],
  'Hyderabad': [17.3850, 78.4867],
  'Kolkata': [22.5726, 88.3639],
  'Ahmedabad': [23.0225, 72.5714],
  'Jaipur': [26.9124, 75.7873],
  'Agra': [27.1767, 78.0081],
  'Surat': [21.1702, 72.8311],
  'Lucknow': [26.8467, 80.9462],
  'Chandigarh': [30.7333, 76.7794],
  'Bhopal': [23.2599, 77.4126],
  'Indore': [22.7196, 75.8577],
  'Nagpur': [21.1458, 79.0882],
  'Patna': [25.5941, 85.1376],
  'Goa': [15.2993, 74.1240],
}

export default function MapView({ opportunities }: Props) {
  const mapRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const initializedRef = useRef(false)

  useEffect(() => {
    if (initializedRef.current || !containerRef.current) return
    initializedRef.current = true

    // Load leaflet CSS
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'
    document.head.appendChild(link)

    import('leaflet').then((L) => {
      const Ldefault = L.default

      // Fix marker icons
      delete (Ldefault.Icon.Default.prototype as any)._getIconUrl
      Ldefault.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      })

      if (!containerRef.current) return

      // Create map
      const map = Ldefault.map(containerRef.current, {
        center: [20.5937, 78.9629],
        zoom: 5,
        scrollWheelZoom: false,
      })
      mapRef.current = map

      // Add tile layer
      Ldefault.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map)

      // Group by city
      const cityGroups: Record<string, Opportunity[]> = {}
      opportunities.forEach(opp => {
        const cityKey = Object.keys(CITY_COORDS).find(c =>
          opp.city.toLowerCase().includes(c.toLowerCase())
        ) || opp.city
        if (!cityGroups[cityKey]) cityGroups[cityKey] = []
        cityGroups[cityKey].push(opp)
      })

      // Add circle markers
      Object.entries(cityGroups).forEach(([city, opps]) => {
        const coords = CITY_COORDS[city]
        if (!coords) return

        const count = opps.length
        const radius = Math.min(8 + count * 4, 28)

        const popupContent = `
          <div style="min-width:200px; font-family:sans-serif;">
            <div style="font-weight:bold; font-size:14px; color:#193426; margin-bottom:8px;">
              📍 ${city} — ${count} opportunity${count !== 1 ? 's' : ''}
            </div>
            ${opps.slice(0, 3).map(opp => `
              <div style="margin-bottom:8px; padding-bottom:8px; border-bottom:1px solid #e0ede5;">
                <a href="/opportunities/${opp.id}" style="color:#2d6344; font-weight:600; font-size:13px; text-decoration:none;">
                  ${opp.title}
                </a>
                <div style="color:#5a7a68; font-size:11px; margin-top:2px;">
                  ${CATEGORY_LABELS[opp.category]} · ${formatCompensation(opp.compensation_type, opp.compensation_amount)}
                </div>
              </div>
            `).join('')}
            ${count > 3 ? `<a href="/search?city=${city}" style="color:#2d6344; font-size:12px; font-weight:600;">+${count - 3} more →</a>` : ''}
          </div>
        `

        Ldefault.circleMarker(coords, {
          radius,
          fillColor: '#2d6344',
          fillOpacity: 0.85,
          color: '#fbbf24',
          weight: 2,
        }).addTo(map).bindPopup(popupContent)
      })
    })

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
        initializedRef.current = false
      }
    }
  }, [])

  return (
    <div>
      <div
        ref={containerRef}
        style={{ height: '500px', width: '100%' }}
        className="rounded-2xl overflow-hidden border border-forest-100 shadow-sm"
      />
      <p className="text-xs text-forest-400 text-center mt-2">
        Click any circle to see opportunities · Larger circles = more opportunities
      </p>
    </div>
  )
}