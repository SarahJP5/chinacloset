# Website to-do list

Features I want to add to the site eventually.

## Next up

- [ ] Add photos of each piece (see "Adding photos" in the README)
- [ ] Fill in the Avg Sale Price column

## Ideas

- [ ] Remember the light switch setting between visits (probably better to start with the lights on every time)
- [ ] Change the light switch into a pull chain (like on a lamp or ceiling light) that follows the visitor as they scroll, so they can change the lights without scrolling back to the top. Keep it a real `<button>` with the "Lights: on / off" label for screen readers and keyboards, draw the chain and pull with CSS (like the switch plate), and use `position: fixed` or `sticky` so it stays on screen. Things to decide: keep it small and in a corner on phones so it doesn't cover cards or the Details popup, and have it "pull" down and spring back when clicked (reduce-motion support)
- [ ] Add a small "glows" chip in the corner of the photo on cards that have a black light photo, so people know to flip the light switch to see it
- [ ] On pieces that don't fluoresce (if any turn up), show a note such as "Doesn't glow under UV" (needs a marker in the UV Image column, e.g. `none`, so it isn't confused with "not photographed yet")
- [ ] Add a separate "What is uranium glass?" page explaining what it is and why I collect it, linked from the header (a plain HTML file in docs/ that reuses style.css)
- [ ] Add a tag for uranium glaze (like glazed dishes). It needs a color in both modes (a peach/orange for lights on, a brighter orange for lights off, previewed and looked good) and three edits in style.css: a `--glaze` color in `:root`, one in `.lights-off`, and a `.badge[data-type="Uranium Glaze"], .card[data-type="Uranium Glaze"]` line. The Type text in the CSV has to match exactly. Wait and see how the tags feel first: the glow and shine on each tag may be getting a bit much with more types
- [ ] Add music: a Spotify playlist embed that only shows in lights-off mode, with "Uranium Fever" first and some other atomic-age or spooky songs after it (it can't be hosted as a file because of copyright). Make a separate public playlist just for the site (anyone who opens it can see your Spotify profile name), then get the embed code from Spotify (Share, then Embed) and paste the iframe into index.html, hidden with CSS unless the page has the `lights-off` class. Things to know: visitors who aren't logged in to Spotify only get a 30-second preview of each song, there's no autoplay (they press play in Spotify's player), the full player is taller than the slim 80px bar, and `loading="lazy"` keeps it from contacting Spotify until needed. First check that the songs are on Spotify. A plain "Listen to Uranium Fever" link is the simpler fallback
- [ ] Add a Notes column to the CSV for each piece's story or condition (for example where I found it, or a small chip on the base). Needs a `notes` field in the build script, tests, and a place to show it, probably in the Details popup (see the Details button idea)
- [ ] Show the total value of the collection in the summary bar
- [ ] Add a wishlist section for pieces I want to collect

## Done

- [x] Show every piece on a card
- [x] Search, filter by type, and sort
- [x] Publish the site on GitHub Pages
- [x] Filter by production company
- [x] Sort by price
- [x] Clicking a type tag at the top (Uranium, Custard, etc.) applies that filter and shows only those pieces
- [x] Show two photos for each piece: the normal-light photo by default, and the black light (UV) photo when the lights are off (originally on hover, since replaced by the light switch)
- [x] Add a light switch button to the page (a real button with a clear "Lights: on / off" label). Lights on is the bright, cheery look (see the next item): normal photos. Lights off is today's dark, glowing look and shows the black light photo on every card that has one, so people can see all the glow at once. For pieces that don't glow, take a dark black light photo of them too and put it in the UV Image column, so every piece matches in lights-off mode with no extra code
- [x] Give the default (lights on) look a bright, cheery, stained glass inspired feel ("Sun catcher"): pale blue page, white cards, soft outlines, glassy sweeping title, glossy glowing tags, cards that lift and glow in the piece's color with a one-time photo shine, drifting colored light, a color fade when the switch flips, and reduce-motion support. Today's dark look stays as the lights-off look
- [x] Give the lights-off mode a purple black light tint
- [x] Remove carnival glass from the collection (it doesn't glow under UV): rows, tag color and README mention removed
- [x] Add a "Details" button to each card (bottom right) that opens a popup with the name, tag, details, and the normal and black light photos side by side. An explicit button, not a clickable card
- [x] Sort by production date, oldest first and newest first
