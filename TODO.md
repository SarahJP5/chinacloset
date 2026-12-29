# Website to-do list

Features I want to add to the site eventually.

## Next up

- [ ] Add photos of each piece (see "Adding photos" in the README)
- [ ] Fill in the Avg Sale Price column
- [ ] Add a light switch button to the page (a real button with a clear "Lights: on / off" label). Lights on is the bright, cheery look (see the next item): normal photos, with the black light photo on hover (on phones, tapping a photo shows it and tapping elsewhere goes back, which already works). Lights off is today's dark, glowing look and shows the black light photo on every card that has one, so people can see all the glow at once. For pieces that don't glow, take a dark black light photo of them too and put it in the UV Image column, so every piece matches in lights-off mode with no extra code
- [ ] Give the default (lights on) look a bright, cheery, stained glass feel, and keep today's dark look as the lights-off look. The colors already live in variables at the top of style.css, so the plan is a second set of colors for the lights-off state. Stained glass ideas: jewel-tone panels, thin dark "lead line" borders around cards and badges, soft colored gradients. Check that text stays easy to read on the bright colors

## Ideas

- [ ] Make the lights-off mode feel even more like a black light, for example with a purple tint (try it and see if it looks good)
- [ ] Remember the light switch setting between visits (probably better to start with the lights on every time)
- [ ] Add a small "glows" chip in the corner of the photo on cards that have a black light photo, so people know to hover on a computer or tap on a phone (the light switch may make this less necessary)
- [ ] On pieces that don't fluoresce (like carnival glass), show a note such as "Doesn't glow under UV" (needs a marker in the UV Image column, e.g. `none`, so it isn't confused with "not photographed yet")
- [ ] Add a separate "What is uranium glass?" page explaining what it is and why I collect it, linked from the header (a plain HTML file in docs/ that reuses style.css)
- [ ] Add a "Details" button to each card that opens a bigger photo and all the details, showing both the normal and black light photos. Use an explicit button, not a clickable card, so tapping the photo keeps doing only the black light hover/tap
- [ ] Show the total value of the collection in the summary bar
- [ ] Add a wishlist section for pieces I want to collect

## Done

- [x] Show every piece on a card
- [x] Search, filter by type, and sort
- [x] Publish the site on GitHub Pages
- [x] Filter by production company
- [x] Sort by price
- [x] Clicking a type tag at the top (Uranium, Custard, etc.) applies that filter and shows only those pieces
- [x] Show two photos for each piece: the normal-light photo by default, and the black light (UV) photo when hovering over it