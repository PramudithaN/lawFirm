# Colombo Law Website Starter

Responsive Next.js starter for an individual Colombo-based legal practice, with English/Sinhala/Tamil content switching and a Cal.com booking embed.

## Run locally

```bash
pnpm install
Copy-Item .env.example .env.local
pnpm dev
```

Open http://localhost:3000.

## Booking setup

1. Create the client-owned Cal.com account and connect the lawyer's Google Calendar.
2. Create a 30-minute intro-call event; configure availability, buffer time, booking questions, confirmation and reminder emails, and video meeting integration.
3. Set `NEXT_PUBLIC_CAL_URL` in `.env.local` to the event URL, for example `https://cal.com/lawyer/intro-call`.
4. The page embeds the live booking page. Cal.com manages available slots, calendar invites and confirmation emails.

## Before launch

- Replace `YOUR FIRM`, `Your Name`, `yourfirm.lk`, and the sample email with approved client details.
- Have the lawyer review every service description, location claim, fee statement and FAQ. This is starter copy, not legal advice.
- Confirm language translations with a fluent reviewer.
- Connect and verify a professional domain, configure the final hosting account, and test the booking flow, time zones and emails.
- The contact address is currently a `mailto:` link. A server-side form using Resend is not yet implemented; add it only if the client needs a contact form.

## Stack

- Next.js 16, React 19, TypeScript
- Tailwind CSS 4 plus custom responsive styles
- Cal.com for booking, Google Calendar sync and booking emails
- No database in this first release
- Vercel-ready deployment
