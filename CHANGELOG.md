# Flow Mama Changelog

This file records meaningful changes to the Flow Mama website and booking system.

## How to update this file

- Add an entry under **Unreleased** before every push that changes the site, booking flow, admin tools, customer communications, integrations, or deployment configuration.
- Describe the outcome in plain language rather than listing implementation details.
- Group entries under **Added**, **Changed**, **Fixed**, or **Removed** as appropriate.
- When changes are released to the live website, move the relevant entries into a dated release section.
- Never include passwords, API keys, webhook secrets, or other private configuration values.

## 2026-11-30 — Restore & Connect interest release

### Added

- Added a Restore & Connect interest form and an admin list for enquiries; ticket payments stay paused while the next date is being confirmed.

## Unreleased

### Added

- Send an email after a Restore & Connect ticket is paid, with the event details and what to bring for yin yoga.

## 2026-12-29 — Restore & Connect place count

### Changed

- Hid the Restore & Connect place count on the event page and homepage.

## 2026-12-28 — Restore & Connect ticket bookings

### Changed

- Replaced the Restore & Connect interest form with £20 ticket bookings through Stripe. The admin dashboard shows paid bookings and keeps previous interest registrations.

## 2026-12-28: Admin tidy and Classes intro

### Changed

- Added a line under the Classes heading saying what is provided and who is welcome, replacing the small list at the bottom of the section.
- Matched the admin area to the brand: coral buttons, brand colours on charts and messages, rounder cards and form boxes, and more space under the logo on phones. Nothing about how it works has changed.

## 2026-12-28: New brand on share images, icons and emails

### Added

- Added a designed picture for shared links, with the new wordmark, headline and a class photo. It now shows for the homepage and the booking, gift voucher, personal training and Restore & Connect pages.
- Added the Flow Mama brand guide and logo files to the project, so AI helpers such as Codex and Claude follow them.

### Changed

- Replaced the old heart icon with the "m" from the new wordmark in browser tabs, and the full new logo on phone home screens.
- Restyled booking emails with the new logo, colours and lettering. The logo is now an ordinary image that more email apps can show.
- Put the new logo in the admin area.
- Gave the class film a new ending with the new logo.

## 2026-12-28: New look for the whole site

### Added

- Added the new Flow Mama wordmark in horizontal, stacked and profile versions, in every brand colour, ready to use across the website.
- Added a MacBook setup guide, a demo preview launcher and plain-English instructions for editing and publishing the website.

### Changed

- Removed the line in the About section comparing Flow Mama with other postnatal classes.
- Tidied the phone menu: email and Instagram are now icons beside the Book a class button, the extra pages sit under a small heading, and spacing and alignment are more even.
- Added Personal training, Restore & Connect and Gift vouchers to the homepage menu: under "Classes & more" on larger screens, and as their own links in the phone menu. Personal training is now in the footer too.
- Reworded the film section so it invites people to watch rather than describing photographs.
- Removed the line under the film saying how long it runs.
- Made the "45 minutes of movement" line a little larger and less faint, on both the desktop strip and the scrolling version on phones.
- Removed the photographs from the Classes and "Is this for me?" sections; both now lead straight from the heading into the content.
- Wrote Amber's real biography, training and years teaching in place of the placeholders.
- Answered the postnatal questions properly: when you can start, C-sections, pelvic floor, tummy separation, and how Amber checks in.
- Answered the practical questions: what to bring, buggy and car parking, the walk from the station, toddler ages, and crying babies.
- Confirmed the Early Flow time on the homepage as 09:20 to 10:50.
- Replaced the term and block wording with weekly classes and packs, and removed the out-of-date block dates.
- Replaced the placeholder testimonials with three real ones, shown with initials until there are real photos.
- Fixed the picture shown when the homepage link is shared.
- Added a Restore & Connect section to the homepage, and put the confirmed date of Thursday 14 January on both it and the Restore & Connect page.
- Rewrote the sentences that used long dashes so the writing reads less uniform.
- Trimmed the footer: dropped the class day and times, which are already given in full further up, moved Instagram to its own icon, and removed the second Book a class button sitting just below the booking section.
- Changed the spelled-out "forty-five" to "45 mins" throughout.
- Redesigned the Book, Gift vouchers, Restore & Connect, Personal training, Terms and payment confirmation pages to match the new homepage, with the new wordmark and a shared header and footer.
- On phones, the class dates now come before the cart, and continuing to your details takes you straight to the form.
- Corrected the Restore & Connect evening to 90 minutes: 70 of yin yoga and 20 to chat and chill.
- Removed the unanswered "What happens if I miss a class?" question from the homepage FAQs.
- Updated the Terms to say classes can be paid for through Stripe on the website or by bank transfer arranged with Amber.
- Moved the Restore & Connect confirmation page, ticket checkout message and admin page to Thursday 14 January, 7.30 to 9pm. Ticket sales remain off.
- Updated the live schedule on 28 December: Early Flow classes from 4 January now finish at 10:50, and the stored Restore & Connect date is Thursday 14 January at 7.30pm.
- Put the three testimonials back into three equal tiles in a row.
- Set the C-section guidance to eight weeks with GP clearance on both the homepage and the Terms, which previously advised 10 to 12 weeks.
- Removed homepage claims that were not accurate or not confirmed: which class is busier, priority places for pack bookers, and how classes are adapted after a C-section. The two Monday classes now simply list their times.
- Removed the line about which weeks classes run and how to book from the Classes section; the booking page lists the actual dates and the pricing section covers packs and drop-ins.
- Reworked the Classes section so it explains what a class actually is. The two panels are now the two halves of the ninety minutes, movement and then coffee and chat, and the choice between the two Monday times sits below them as a separate, smaller decision.
- Kept the testimonials and pricing in three columns down to a narrower screen, so they no longer drop to two-and-one on a small laptop.
- Replaced the homepage photo gallery with the full Flow Mama film, with its captions and music, which plays when someone presses play. It stops just before the end card, which still carries the old logo.
- Moved a class photograph up into the About section.
- Made the homepage video fill most of the screen on phones instead of stopping short.
- Rebuilt the homepage with the new design: video hero, a clearer class section, new photography of the group and the coffee half of the session, real pictures with the testimonials, and a full-screen menu on phones.
- Changed the website typefaces to Gabarito for headings and buttons, Hanken Grotesk for body text, and Newsreader italic for short accent phrases.
- Replaced the old logo in the homepage header, footer and gift voucher panel with the new wordmark.
- Tidied the colour settings so the whole site, including the booking and voucher pages, uses one agreed set of brand colours.

### Added

- Included database setup updates for the revised Stay & Play time and free waitlist when setting up another copy of the site.

### Fixed

- Kept the mobile admin menu button anchored in the same top-right position when opening and closing the full-screen menu, with a smooth fade-and-lift transition.

- Fixed missing fonts on booking pages so rounded headings and pink italic accents display correctly.

### Removed

- Removed the outdated September new-term announcement banner from the main website.

### Changed

- Matched the Flow Mama class booking heading to the main landing page typography.

- Matched the Charity Stay & Play title typography to the main landing page headings.

- Removed the emojis from the Charity Stay & Play page title.

### Added

- Added a confirmed removal action to the Stay & Play attendee list so cancelled or test reservations free a ticket again.

- Added Stay & Play to the main website navigation on desktop and mobile.

- A Charity Stay & Play page for 2 November at Northfields Community Centre, with 15 free tickets, each covering one adult and their children, and an admin attendee list for the hospital fundraising morning.

## 2026-11-24 — Gift vouchers on the homepage

### Changed

- Made the homepage gift card shorter on mobile while keeping its width unchanged, and aligned its logo with the voucher text.

### Fixed

- Fixed older cached homepage styles causing the new gift voucher section to appear unstyled, especially on returning mobile browsers.

### Added

- Added a gift voucher feature below the homepage hero, introducing class packs from £60 as a gift for a new mama.
- Added Gift vouchers to the desktop and mobile website navigation.

## 2026-11-23 — Gift voucher testing

### Added

- A gift voucher page available by direct link only during testing: 3 classes for £60, 6 for £96 or 10 for £140, with secure Stripe checkout and recipient details in Payments & bookings for manual emailing.

## 2026-10-17 — Stay & Play waitlist

### Changed

- Marked Charity Stay & Play as fully booked and made joining the free waitlist the only signup option.

### Added

- Added a free Stay & Play waitlist with the same attendee details and a separate admin list in signup order.

## 2026-10-13 — Stay & Play time

### Changed

- Changed Charity Stay & Play on 2 November to 10:45am–12:00pm.

## 2026-09-25 — Admin payments and mobile navigation

### Added

- A dedicated Payments & Bookings section in the admin area showing received online totals and every reservation alongside its class, customer, amount or manual payment method, and status.

### Changed

- Replaced the mobile admin navigation with a top-right hamburger that opens an accessible full-screen menu, keeps Sign out at the bottom, and makes every admin section easy to reach.
- Repositioned admin page titles beneath the navigation on desktop and beneath the header on mobile for a clearer, consistent hierarchy.

## 2026-09-18 — Admin and booking refinements

### Added

- An Analytics tab in the admin navigation showing visitors, page views, popular pages, referral sources, device usage, paid bookings, and an estimated booking rate.
- A permanent session-delete action with a clear confirmation warning, including for sessions with bookings, while retaining customer, order and payment records.

### Changed

- Added privacy-conscious Vercel traffic collection while excluding admin, authentication, and booking-success pages.
- Updated site analytics with an interactive daily visitors and page-views graph inspired by the Vercel dashboard.
- Simplified the upcoming-sessions table by showing capacity within the booked total and removing the redundant spaces column.
- Updated the booking details form to refer to babies and toddlers inclusively.
- Replaced the baby or toddler numeric age field with separate years and months dropdowns.
- Replaced free-text session naming with consistent Early Flow, Late Flow, and Personal Training options when creating availability.
- Changed Personal Training bookings to close exactly 72 hours before each session and clarified the group confirmation and refund process.
- Added a live remaining-spots count to every Personal Training session that is available for group bookings.
- Removed the visible Personal Training cutoff reminder while continuing to enforce the 72-hour cutoff during booking.
- Reduced Personal Training group sessions to a maximum of two people and updated the booking guidance accordingly.
- Clarified that permanently deleting a booked session does not automatically issue Stripe refunds.

## 2026-09-17 — Booking, payments and admin system

### Added

- A mobile booking bar that keeps the selected class count and live total visible while the main summary is off-screen, with one-tap navigation back to the summary.
- A show/hide password control on the admin sign-in form.
- An admin-only Email previews screen for sending clearly labelled Flow Mama and Personal Training confirmation tests without creating bookings, payments, scripts, or temporary API keys.
- Programme filters across the admin overview, customer directory, and revenue reporting, with separate Flow Mama and Personal Training totals, schedules, customers, payments, and weekly chart series.
- A complete Flow Mama favicon set for browser tabs, bookmarks, Apple devices, and installed shortcuts.
- A maintained repository changelog and a project rule requiring it to be updated with future pushes.
- A complete multi-date class booking and Stripe payment flow for Early Flow and Late Flow sessions.
- Capacity-controlled sessions, a 9pm booking cutoff, and automatic pricing of £22 for 1–5 classes, £16 for 6–9 classes, and £14 for 10 or more classes.
- Customer details collection for name, email, phone number, baby’s name, and baby’s age.
- A Supabase-backed admin area with overview, session management, customer history, revenue reporting, manual bookings, booking moves, removals, and cancellations.
- Password-based admin access for the approved Flow Mama administrator.
- Branded booking-confirmation emails sent through Resend, including booked dates and times, pricing, venue directions, preparation guidance, the health-screening form, and Amber’s sign-off.
- A simplified branded personal-training confirmation email listing each booked session, its price, and the total paid.
- Plain-text fallbacks for transactional booking emails.
- Production and Preview integrations for Supabase, Stripe webhooks, and Resend.
- A dedicated Stripe sandbox webhook and stable Vercel branch preview for end-to-end test payments.
- An existing-customer picker for manual admin bookings, so saved contact and baby details can be reused.
- A `/personal-training` checkout for £30 group sessions and £50 one-to-one sessions, with multi-date selection and adult contact details.
- Shared personal-training availability that can be published as Group + 1:1, Group only, or 1:1 only.
- Automatic personal-training slot locking: the first paid booking determines Group or 1:1 for dual-purpose times, preventing conflicting bookings.
- A single admin availability form with a One-off / Recurring switch, showing only the scheduling fields needed for the selected option.
- A secure admin password-reset page for Supabase recovery links.

### Changed

- Centred the Flow Mama logo in the mobile booking header and moved the back control to the conventional top-left position.
- Updated the Flow Mama session summary language from “booking” to “cart” so it is clearer that customers are building a multi-session purchase.
- Documented the required Stripe price settings for Group and 1:1 Personal Training deployments.
- Group and 1:1 personal-training price choices now have a clearer interactive hover state.
- The booking page now explains pricing tiers before customers select their classes.
- The booking summary shows the customer’s saving once discounted pricing applies.
- The booking-page introduction is more compact while preserving the original navigation and logo sizing.
- The confirmation form no longer includes the separate postnatal-participation confirmation checkbox.
- The Terms and Conditions page now uses the supplied Flow Mama Terms & Conditions of Service.
- Manual admin bookings can be created without an email address.
- The admin availability form now supports choosing a programme and controlling which personal-training booking types each new time allows.
- Personal-training customers can be added manually from the existing customer directory without baby details.

### Fixed

- Fixed imported Flow Mama bookings being incorrectly shown as sold out after Personal Training availability was introduced.
- Corrected empty-state spacing above the booking-summary call to action.
- Allowed separate manual bookings for customers who share an email address.
- Added a clear selected state to the admin navigation.

## 2026-09-16 — Autumn term website

### Changed

- Updated the public website for the September 2026 term.
- Simplified the displayed class pricing.
