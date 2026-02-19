import { NextResponse } from 'next/server'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: Request) {
  const { name, email, orgName, opportunityId } = await request.json()

  try {
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL!,
      to: email,
      subject: `You expressed interest in a role at ${orgName} — VolunteerBridge`,
      html: `
        <div style="font-family: Georgia, serif; max-width: 520px; margin: 0 auto; background: #fefdf8; padding: 20px;">
          <div style="background: #193426; border-radius: 16px; padding: 32px; text-align: center; margin-bottom: 24px;">
            <h1 style="color: #fef3c7; margin: 0; font-size: 24px;">VolunteerBridge</h1>
          </div>
          <div style="background: white; border-radius: 16px; padding: 32px; border: 1px solid #e0ede5;">
            <h2 style="color: #193426; margin: 0 0 16px;">Hi ${name}! 👋</h2>
            <p style="color: #3d5a47; line-height: 1.6;">
              Your interest has been sent to <strong>${orgName}</strong>. They'll review your message and get back to you soon.
            </p>
            <div style="background: #f2f7f4; border-radius: 12px; padding: 16px; margin: 20px 0;">
              <p style="color: #2d6344; margin: 0; font-size: 14px;">
                <strong>What happens next?</strong><br/>
                The organization will contact you directly at this email address. 
                Make sure to check your inbox over the next few days.
              </p>
            </div>
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/opportunities/${opportunityId}"
               style="display: inline-block; background: #193426; color: #fef9ee; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px;">
              View the Opportunity
            </a>
          </div>
          <p style="color: #96bfa6; font-size: 12px; text-align: center; margin-top: 16px;">
            Sent via VolunteerBridge · Connecting communities
          </p>
        </div>
      `,
    })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Email error:', err)
    return NextResponse.json({ success: false })
  }
}