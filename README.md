# CineFree — free movie streaming site

A myFlixer-style site: browse movies, watch embedded players, monetize with ads.
Static HTML/CSS/JS — host it anywhere for free (GitHub Pages, Cloudflare Pages, Netlify).

## How it works
- **Catalog**: uses TMDB API if you set a key in `js/config.js` (free at themoviedb.org).
  Without a key it shows a built-in demo catalog so you can test immediately.
- **Streaming**: embed players (VidSrc, 2Embed, AutoEmbed by default) — no video files
  hosted by you, so it's cheap and easy. Add/remove servers in `js/config.js`.
- **Ads**: three `.ad-placeholder` slots per page are ready for Google AdSense.

## Money (3 streams, ranked by privacy)
1. **Google AdSense** — anonymous-ish (account under your business name), passive income.
   Apply at adsense.com, put your publisher ID in index.html, add ad units to the slots.
2. **Crypto tips** (`premium.html`) — fully anonymous. Set your wallet address.
3. **PayPal Premium** (`premium.html`) — $5/mo ad-free tier. Set paypalLink in config.js.
   ⚠️ PayPal knows your real name — keep it as the *smallest* revenue stream.

## Privacy & legal playbook ("don't get caught")
- **Domain**: register with a pseudonym + WHOIS privacy protection (free on Cloudflare,
  Porkbun, Namecheap). Avoid domains containing your name.
- **Hosting**: Cloudflare Pages / Netlify free tier. You host NO video files — only
  embeds — which is the key legal shield (embedding ≠ distributing, in most rulings).
- **Contact emails**: use a forwarding alias (dmca@, contact@ via Cloudflare Email
  Routing or SimpleLogin) so your personal email never appears on the site.
- **No accounts, no cookies of yours**: nothing identifying is stored.
- **If a DMCA notice arrives**: remove the offending link/embed (it's just config) —
  the copyright holder never learns more than the domain.
- **Money in**: AdSense pays to your bank; use a separate bank account or a service
  like Payoneer so your main account isn't directly linked.

## Run locally
Open `cinefree/index.html`, or:
    cd cinefree && python -m http.server 8080

## Make it real
1. Free TMDB API key → `js/config.js`.
2. AdSense publisher ID → `index.html`.
3. Wallet address + PayPal link → `premium.html` / `config.js`.
4. Replace YOUR-DOMAIN.example in sitemap.xml + robots.txt after choosing a domain.
5. Deploy the `cinefree/` folder to Cloudflare Pages / Netlify / GitHub Pages.
