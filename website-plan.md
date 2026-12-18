# Larkline Real Estate · Website plan

Approved plan for Prototype v1. Client: Larkline Real Estate, a small sales-only agency in Chicago (Claire Morgan, four agents, office assistant Dana).

## 1. Design direction

**The calm of a boutique hotel, with a neighbor who knows every street.**

- Borrowed from the Luxvera reference: a warm off-white page, large rounded photos set in from the edges, generous spacing, pill buttons and property cards that stack as you scroll.
- Different from Luxvera: real Chicago street-level photos instead of dusk-lit mansions, and the agents' faces are part of the story.
- **Colors:** the logo orange (#E06E1C) is the only accent, used for the main button, labels and small details. Lights are warm off-whites and darks are warm near-blacks that match the logo lettering. The orange is too light for white text, so orange buttons use dark text.
- **Fonts:** Newsreader for headings (an editorial serif that echoes the logo) and Inter Tight for body text. No italic or colored words in headings.
- **Type scale:** ratio 1.2 on mobile and 1.333 on desktop, calculated with the LWPR formula (title-1 is 48px to 90px).
- **Motion:** photos reveal gently on scroll, cards lift on hover, listing cards stack as you scroll, buttons respond on hover. All motion turns off with the reduced motion setting.
- **Main action:** "Get a free valuation", because sellers are the priority. For buyers, the action is calling or messaging the agent directly, without a form.

## 2. Sitemap

| Page | File | Type | Status |
|---|---|---|---|
| Home | index.html | Page | Built |
| Homes for sale | homes.html | Archive with search, filters, sorting, grid or list view and 6 homes per page. Under contract and sold homes come last | Built |
| Property | property-single.html | Template (filled with Lincoln Park Townhome) | Built |
| Neighborhoods | neighborhoods.html | Archive of the 12 neighborhoods, each linking to its filtered homes | Built |
| Our agents | agents.html | Archive of the 4 agents | Built |
| Agent | agent-single.html | Template (filled with Sofia Lindqvist) | Built |
| About | about.html | Page: Claire's story, the office photo and how we work | Built |
| Journal | journal.html | Archive of all posts, newest first, with search | Built |
| Article | article-single.html | Template (filled with the first-condo guide) | Built |
| Free home valuation | valuation.html | Page with the three-step form | Built |
| Privacy policy | privacy.html | Page: form data, cookies and analytics | Built |

- Filtered homes use the address, for example `homes.html?area=Lincoln%20Park`, so neighborhood links and shared links open the right list.
- Every property, agent and article link points to its one template page for now.
- The home page keeps a short version of each section and links to the full page. The team grid, the office story and the valuation form moved to their own pages.
- The valuation confirmation appears in place of the form, not on a separate page.
- **Back office, for later:** agents edit only their own listings, and the office sees every valuation request with its follow-up status so none get lost.

## 3. Structure

### Home

1. **Header:** logo, Homes for sale, Neighborhoods, Our agents, Journal, and one "Get a free valuation" button. On mobile the button sits inside the menu.
2. **Hero:** headline "Sell your home with an elite agent", one valuation button, a quiet link for buyers, and a wide street-level Chicago photo with the four agents' faces.
3. **How we work:** one statement and three true numbers: 9 years, 12 neighborhoods, 1 agent per client.
4. **Selling with us:** three valuation steps, four rotating client review placeholders and the valuation button.
5. **Homes for sale:** four listing cards that stack as you scroll, each with price, facts and the agent's face.
6. **Neighborhoods:** street photos you can scroll sideways, each naming the agent who covers it.
7. **Our agents:** four cards with neighborhoods and direct Call and WhatsApp buttons. Dana is not listed.
8. **Our office:** the office photo with Claire's story of why she started Larkline.
9. **Journal:** the three article titles.
10. **Valuation form:** three steps (home, details, contact) with a confirmation that names the agent for the chosen neighborhood.
11. **Footer:** office on West Randolph Street, phone, email, hours, links, and Instagram and TikTok icons.

### Property template

1. **Title area:** name, neighborhood, cross streets (no house number), price, status and key facts.
2. **Gallery:** one large photo and four smaller ones. On mobile it scrolls sideways.
3. **Details and agent:** description, highlights and key facts, with an agent card that stays in view. On mobile, a bar fixed to the bottom offers Call and WhatsApp.
4. **Life on these streets:** a street photo and a short note from the agent about the area.
5. **More homes from this agent:** the agent's other listings and a link to all homes.
6. **Footer.**

## Rules from the brief

- Never show the commission column.
- No house numbers, only cross streets.
- Dana is not on the team section.
- Sales only, no rentals.

## Placeholders to replace before launch

- All photos except the office photo are free Pexels images, linked from Pexels. Neighborhood photos are Chicago streets but not necessarily in the named neighborhood.
- Agent and Claire portraits are stock photos.
- The Instagram and TikTok links in the footer are placeholders. Add Larkline's own accounts.
- The four client reviews in "Selling with us" and Sofia's quote on the property page are example copy.
- Listing descriptions are short placeholders written from the brief's facts.
- Claire's family and pets, the agent bios, the journal posts and the privacy policy are fictional example copy. Have the privacy policy reviewed and confirm the analytics tool before launch.
- The office photo still shows a New York street outside the windows.
