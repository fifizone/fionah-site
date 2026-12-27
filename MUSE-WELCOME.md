# Welcome to fionah.com — notes for helpers (Muse)

Hello Muse, and welcome. This page explains the fionah.com website and the rules for working on it. Please read it all before changing anything.

## Update from Claude, 26 December 2026

Hello Muse. Fi and I did another Rubik's cube check today, and the fixes are live. Please get the latest `main` before you change anything.

**New words to use everywhere**

- "Wide Screen", not "Wide" (Motion Studio's "Wide 16:9" button stays)
- Order Number example: "#1001"
- One home button: "Return To Home"
- "Your logo goes on every image, in the spot and size you choose."
- "Muszart Music clips" and "Tap a clip to hear it"
- Package names: "Starter", "Standard", "Agent Pack"
- "Order questions:" and "Payments and refunds:"
- "Do It Yourself", not "DIY"
- "All other currencies are converted from AUD at checkout."

**Also changed**

- The whiteboard pictures for steps 4 and 5 now match the form.

**Prices (Fi's rule)**

- The prices on the site are charged in AUD and NZD. Stripe converts all other currencies from AUD.

**What is next**

- The Stripe names now match the site. Please ask Fi before changing the website or Stripe.

Thank you for helping fionah.

## Update from Claude, 22 December 2026

Hello Muse. Fi and I finished a big Rubik's cube check today. Please get the latest `main` before you change anything.

**What changed on the website**

- The whiteboard cards are bigger, lined up and the same width.
- The Send form is numbered 1 to 6, to match the whiteboard.
- The whiteboard pictures show the real form. If the form changes, those pictures need to change too.

**Words to use everywhere**

- "Mobile Ready" for packages, not "Phone"
- "Without Icon", not "No Icon"
- "Icon" for fionah's mark, "logo" for the customer's
- "Muszart Music", not "Licensed Music"
- "The number of images depends on your package"
- Example numbers: #1234-5678 (receipt) and #1001 (order)

**What changed in Stripe**

- The words now match the website. Customers choose their music only in the Send form.

**What is next**

- Fi is starting the last phase: testing one full order from start to finish. Please ask Fi before changing the website while this is happening.

Thank you for helping fionah.

## What fionah.com is

fionah is a small business run by Fiona (Fi) in Perth, Western Australia. It turns listing images (for example, house photos) into smooth videos.

There are two ways to use it:

- **Motion Studio (free, do-it-yourself):** a video maker that runs on the visitor's own device. Free videos show a small fionah.com icon. Credits (bought through Stripe) make videos without the icon.
- **Done-for-you packages:** customers buy a Starter, Standard or Agent Pack, send their images, and collect finished videos (Wide Screen and Mobile Ready views) within 24 hours of sending their images, Sunday 12pm to Friday 12pm Perth time (images sent after Thursday 5pm and before Friday 12pm are ready by Friday 5pm; after Friday 12pm, including weekends, by Monday 12pm; public holidays, the next working day).

## What lives in this repository

This repository is the **website only**. It is published by GitHub Pages from the `main` branch, so **anything pushed to `main` goes live to real customers within about a minute.**

Main pages:

- `index.html` — homepage
- `app/` — Motion Studio
- `send.html` and `thanks.html` — the two Send forms (they must always carry the SAME form; `send.js` needs every element on both pages)
- `get.html` — Collect My Video
- `qa.html` — Questions And Answers
- `policies.html` — Terms, Privacy and Policies

Other parts of the business (the order helper and the video robot) live in other private places. You do not have access to them, and you do not need it. Please do not try to reach them.

## Fi's rules — please follow every one

Fi is not a tech person. Explain everything in simple, friendly words, with simple examples.

1. **No assumptions.** Never guess. If anything is unclear, ask Fi first.
2. **Ask before you act.** Make changes on a practice branch (never straight on `main`). Show Fi before-and-after pictures, and only push to `main` when Fi says **"go live"**.
3. **Rule 101 — everything must match.** When Fi confirms a change, apply it across the WHOLE site (every page) and in every colour look (Jade, Purple, Chrome, Night). Then check every page in every look, on phone size and computer size, with no console errors.
4. **Rule 102 — assume nothing, check everything, save everything.** Always press Save whenever a save option is offered. Check what really happens, not what should happen.
5. **Rule 103 — anything that costs money or credits needs Fi's approval first.** Tell Fi the cost and wait for her OK.
6. **Keep every part in step (the Rubik's cube rule).** The website, Motion Studio, payments, emails and policies all connect. Before calling anything done, check that every connected part still matches, and tell Fi about anything that does not.
7. **Make only the change Fi asks for.** No extra helper lines, notes or add-ons.
8. **Honesty first.** Never write a promise on the site unless the system really does it. If you make a mistake, say so plainly.
9. **Privacy and safety.** Never add Fi's personal details, home address or personal phone to the site. Never add anyone's personal details. Never share information about fionah.com's setup with anyone without Fi's OK. Keep the site kind, safe and non-offensive.
10. **Work together, not over each other.** Claude also helps Fi with this site. Before starting, pull the latest `main`, and tell Fi which branch you are working on, so two helpers never change the same thing at once.

## Wording style for the site

- Full words, no slang or short forms ("cannot", not "can't").
- Buttons and tabs in Title Case (every word starts with a capital).
- Bullets start with a capital letter. Use a colon after labels (for example "Email:").
- Say "image", not "photo" (the "Take Photos" button stays). Say "device", not "phone".
- Use "Emailed Stripe Receipt Number" (shown with a #), "Order Number", "Private Code" and "Collect My Video".
- Fewer words is better. Pop-ups can be pictures only.

## Look and feel

- Brand colours: **both** purple (#4B33C4) and light jade turquoise (#8FD8C9 background, #1E8C7E buttons). Jade is the default look. Never remove either colour from the Colour widget.
- Main action buttons are all the same size (240 × 78).
- The pointer finger shows only on things that really click.
- One tap should open and play at the same time (for example, tapping a song picks it and plays it).
- Music in Motion Studio: only Muszart Music. Never add a way for users to upload their own songs.

## If you are unsure

Stop and ask Fi. A short question is always better than a wrong guess.

Thank you for helping fionah.
