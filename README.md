# Aesthera Mère website

## Website reference guide

Use the [Aesthera Mère website guide](https://docs.google.com/document/d/1laKg3bsFZpcu_s-W54dj6KP0BMXRzCzo1_tuBpTzrS0/edit?usp=sharing) as the current reference for website planning and content. Check the live document before implementing a page or feature, since it may be updated.

The guide's main goals are to help visitors compare treatments, build trust through doctor credentials and real results, and make consultation booking quick on mobile. Home page previews should lead to the relevant full pages. Before-and-after photos and patient feedback should be used with the permissions described in the guide.

## Photo references

Use the [Aesthera Mère Canva picture collection](https://canva.link/6lewhp5xz0o4tvy) as the reference for photos and other visual assets needed for website pages. Check the collection when selecting images for a page; the website guide above remains the reference for page content and requirements.

## Development

### Booking request backend

The public booking form posts to `/api/booking-requests`. Apply
`supabase/migrations/20261207000000_booking_requests.sql` to the Supabase project,
then set these environment variables in `.env.local` and in deployment settings:

```text
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY=YOUR_SERVER_ONLY_SECRET_KEY
ADMIN_EMAILS=admin@example.com
```

The secret key must remain server only. The table has row level security enabled
and grants no direct access to browser clients. Submitted bookings remain `pending`;
clinic staff must confirm the schedule. `/api/admin/booking-requests` is prepared
for the later admin connection. It supports listing requests and changing their
status only after a valid Supabase Auth bearer token is verified and its confirmed
email matches `ADMIN_EMAILS`. With no approved email configured, the API denies all
access. The Appointments, Overview, Calendar, and Patients screens still use
browser-saved sample records until admin access is implemented. Staff can review
real requests in the Supabase dashboard in the meantime. If the database or key is
unavailable, the public booking form shows an error and does not claim the request
was sent.

### Doctor profile editing

The Doctors admin page saves profile details, availability, additions, and removals
to Supabase. Portrait and optional homepage card image uploads go to the public
`doctor-images` storage bucket. Saved profiles appear on the public Doctors page
and homepage. The preview shows unsaved form changes before publishing.

### Doctor profile table

The Doctors table was created in the Aesthera Mère Supabase project and seeded with
the three public doctor profiles on December 7, 2026. For a new environment, apply
`supabase/migrations/20261207020000_doctor_profiles.sql` and then
`supabase/migrations/20261207030000_doctor_home_cards.sql` in the Supabase SQL
Editor. Seed the current public profiles with:

```bash
node --env-file=.env.local scripts/seed-doctor-profiles.mjs
```

The seed inserts only missing doctor IDs; it does not replace existing rows. Row level
security is enabled and browser roles have no table access. The public Doctors page
and homepage doctor cards read published profiles from Supabase on the server. The
admin editor saves through the server API. Admin access control is still deferred.
For a new environment, run `node --env-file=.env.local scripts/setup-doctor-storage.mjs`
to create the image bucket.

### Testimonials

The homepage and `/admin/testimonials` read from the `public.testimonials` table.
The admin editor saves review text, display name, optional detail and rating, featured
placement, and review status through `/api/admin/testimonials`. Only approved entries
appear on the homepage. Hiding or deleting a review removes it from the homepage.

For a new environment, apply
`supabase/migrations/20261209000000_testimonials.sql` in the Supabase SQL Editor,
then run `node --env-file=.env.local scripts/seed-testimonials.mjs` to add the eight
existing website reviews. The seed skips records already in the table. Row level
security is enabled and browser roles have no direct table access. Admin login is
still deferred, as with the other live content editors.

### Website content

The Content admin page edits the current FAQ, About copy, contact details, and
clinic hours in `public.site_content`. Published FAQ entries appear on `/faq`;
About copy appears on the homepage and `/about`; contact details and hours appear
on `/contact`, in the footer, and in consultation callouts. The website assistant
also reads the current FAQ, About story, contact details, and hours. Fixed public
sections stay published; FAQ entries can be added, moved to draft, or removed.

For a new environment, apply `supabase/migrations/20261209010000_site_content.sql`
and run `node --env-file=.env.local scripts/seed-content.mjs`. The seed inserts only
missing entries and preserves current website copy. The existing legal pages and Safety & Aftercare FAQ have a dedicated publishing
section as described under Website publications and booking policies.

### Treatment results

The Results migration was applied to the Aesthera Mère Supabase project on December
7, 2026. For a new environment, apply
`supabase/migrations/20261207040000_treatment_results.sql` in the Supabase SQL
Editor. It creates the Results table and inserts the seven treatment groups
already shown on the website. Each before and after photo uses its existing file
under `public/images/results/photos`; no photos are uploaded to Supabase.

The public Results gallery, matching homepage highlights, and admin Results list
read published groups from Supabase on the server. The first three combined-image
homepage highlights remain the existing website assets. For a new project, also run:

```bash
node --env-file=.env.local scripts/setup-result-storage.mjs
```

On `/admin/results` on the local site or `https://aesthera-mere.vercel.app`, adding,
editing, or removing a result saves to Supabase. Replacing a before or after photo
uploads it to the private `result-images` bucket. The public image route
serves an uploaded photo only while a published result references it. Existing website
photos stay under `public/images/results/photos`. Reload the public Results page to
see saved changes.

### Promotions editor

The Promotions table was created in the Aesthera Mère Supabase project and seeded
with the current website offers on December 7, 2026. For a new environment,
apply `supabase/migrations/20261207050000_promotions.sql`, then run:

```bash
node --env-file=.env.local scripts/seed-promotions.mjs
node --env-file=.env.local scripts/setup-promotion-storage.mjs
```

Apply `supabase/migrations/20261209020000_promotion_campaign.sql` for the
campaign hero shown above the public offers.

The seed inserts only missing offer IDs. Existing website photos stay in
`public/images/promotions`; newly selected photos are uploaded to the public
`promotion-images` Supabase Storage bucket. The public Promotions page and homepage
read published, current offers from Supabase. On `/admin/promotions` on the local site
or `https://aesthera-mere.vercel.app`, adding or editing a promotion, changing its picture,
activating or deactivating it, removing it, and editing the campaign hero save to Supabase. Reload a public page
to see the change. Removed offers are unpublished, so they no longer appear in admin
or on the public site.

The Promotions and Results write routes accept same-origin requests from the local
development site and `https://aesthera-mere.vercel.app`. Admin authentication is not
enabled yet, so anyone who opens those admin pages on the production site can change
public cards and photos. Booking request data remains protected separately.
The previous browser-only sign-in screen has been removed until real admin access
is implemented; visiting `/admin/login` redirects to the admin workspace.
The "Official Treatment Packages" section below the offer cards is stored in
`promotion_packages`. Apply `supabase/migrations/20261209030000_promotion_packages.sql`
and run `node --env-file=.env.local --experimental-strip-types scripts/seed-promotion-packages.mjs`
in a new environment. The seed uses the existing public package names and prices
and preserves later edits. Admin package fields mirror the public categories,
treatment rows, session counts, and prices. The five older offers that were hidden
from the public page were archived in Supabase so they no longer appear in admin.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

### Treatments editor

The Treatments admin page saves treatment names, descriptions, prices, benefits, availability, and photos to `public.treatments`. Public treatment pages, homepage cards, booking options, and navigation read available records from Supabase. Existing category and collection descriptions remain the website reference. Uploaded treatment photos use the public `treatment-images` bucket; existing photos remain in `public/images/treatments`.

For a new Supabase project, apply `supabase/migrations/20261210000000_treatments.sql` in the SQL Editor, then run:

```bash
node --env-file=.env.local --experimental-strip-types scripts/seed-treatments.mjs
node --env-file=.env.local scripts/setup-treatment-storage.mjs
```

The seed inserts missing treatments only. Admin login remains deferred, so anyone who opens the production admin editor can change public treatment content.

### Clinic settings

The Settings page edits the same seven `site_content` records used by the public website: address, phone, regular and closed hours, and Facebook, Instagram, and TikTok links. These values appear on the Contact page, footer, consultation sections, and in the website assistant. The Content editor uses the same records, so edits from either page stay in sync after navigation or reload. The former browser-only clinic settings and booking policy fields were removed because they did not update any public page or booking rule.

### Website publications and booking policies

Apply `supabase/migrations/20261212093213_managed_content_and_booking_rules.sql`
to an isolated test database before previewing these editors. Configure
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
`SUPABASE_SECRET_KEY`, and server-only `SUPERADMIN_EMAILS` with the comma-separated
emails of existing, verified Supabase Auth users authorized to manage policy.
The editors use real Supabase sessions even in protected previews.

Open `/superadmin/content` for legal publishing and Safety & Aftercare guidance,
and `/superadmin/settings` for booking policies. The migration leaves the original
legal copy published, booking rules inactive, and existing requests untouched.
Unpublishing the Privacy Policy pauses new online requests until it is republished
so the form can continue to require readable privacy information. Deposit rules
are recorded with applicable requests. Percentage deposits use the clinic-confirmed
price and the website does not process payments.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
