import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { Resend } from 'resend'
import { formatCompensation } from '@/lib/utils'
import type { Opportunity, EmailAlert } from '@/types'

const resend = new Resend(process.env.RESEND_API_KEY)

// This route is called by a Supabase cron job or external scheduler (e.g., cron-job.org)
// to send email alerts for new opportunities
export async function POST(request: Request) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.ALERT_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createAdminClient()

  // Get all active alerts
  const { data: alerts } = await supabase
    .from('email_alerts')
    .select('*')
    .eq('is_active', true)

  if (!alerts || alerts.length === 0) {
    return NextResponse.json({ sent: 0 })
  }

  let sent = 0

  for (const alert of alerts as EmailAlert[]) {
    // Find opportunities posted since last alert was sent (or in last 24h)
    const since = alert.last_sent_at || new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()

    let query = supabase
      .from('opportunities')
      .select('*, organizations(name)')
      .eq('status', 'active')
      .gte('created_at', since)
      .limit(5)

    if (alert.city) query = query.ilike('city', `%${alert.city}%`)
    if (alert.category) query = query.eq('category', alert.category)
    if (alert.compensation_type) query = query.eq('compensation_type', alert.compensation_type)

    const { data: opps } = await query

    if (!opps || opps.length === 0) continue

    // Send email
    const listItems = (opps as Opportunity[]).map(opp => `
      <tr>
        <td style="padding: 12px 0; border-bottom: 1px solid #e8f0ec;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/opportunities/${opp.id}" 
             style="font-weight:600; color:#193426; text-decoration:none; font-size:15px;">${opp.title}</a>
          <div style="color:#5a7a68; font-size:13px; margin-top:4px;">
            ${(opp as any).organizations?.name || ''} · ${opp.city} · ${formatCompensation(opp.compensation_type, opp.compensation_amount)}
          </div>
        </td>
      </tr>
    `).join('')

    const html = `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="font-family: Georgia, serif; background:#fefdf8; margin:0; padding:20px;">
        <div style="max-width:560px; margin:0 auto; background:white; border-radius:16px; overflow:hidden; border:1px solid #e0ede5;">
          <div style="background:#193426; padding:32px; text-align:center;">
            <h1 style="color:#fef3c7; font-size:24px; margin:0;">VolunteerBridge</h1>
            <p style="color:#96bfa6; margin:8px 0 0; font-size:14px;">New opportunities matching your alert</p>
          </div>
          <div style="padding:32px;">
            <h2 style="color:#193426; margin:0 0 16px; font-size:18px;">
              ${opps.length} new role${opps.length !== 1 ? 's' : ''} ${alert.city ? `in ${alert.city}` : 'for you'}
            </h2>
            <table style="width:100%; border-collapse:collapse;">
              ${listItems}
            </table>
            <div style="margin-top:24px; text-align:center;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/search?city=${alert.city || ''}&category=${alert.category || ''}"
                 style="background:#193426; color:#fef9ee; padding:12px 28px; border-radius:8px; text-decoration:none; font-size:14px; font-weight:600; display:inline-block;">
                View All Opportunities
              </a>
            </div>
          </div>
          <div style="padding:16px 32px; background:#f2f7f4; text-align:center;">
            <p style="color:#96bfa6; font-size:12px; margin:0;">
              You're receiving this because you set up an alert on VolunteerBridge. 
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/profile?tab=alerts" style="color:#2d6344;">Manage alerts</a>
            </p>
          </div>
        </div>
      </body>
      </html>
    `

    try {
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL!,
        to: alert.email,
        subject: `${opps.length} new volunteer opportunity${opps.length !== 1 ? 's' : ''} ${alert.city ? `in ${alert.city}` : ''} — VolunteerBridge`,
        html,
      })

      // Update last_sent_at
      await supabase
        .from('email_alerts')
        .update({ last_sent_at: new Date().toISOString() })
        .eq('id', alert.id)

      sent++
    } catch (err) {
      console.error('Failed to send alert email:', err)
    }
  }

  return NextResponse.json({ sent })
}
