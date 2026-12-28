# Measuring a page, and making one move

The first sections cover recording a page, Motion covers designing animation, and the last section covers comparing a page with its references.

Use whatever browser tool the session offers. With no browser, read the page source or ask the user for screenshots, and say which facts that leaves unmeasured.

## What to record

Open the page at 1440 × 900, scroll to the end so late images load, return to the top, then note:

| Fact | How to read it |
|---|---|
| Background colours | Computed background of large blocks, as hex, with a rough share of the page. Ignore layers hidden behind others. |
| Text colours | Computed colour of headings, body and buttons |
| Typefaces | The first family in the computed font stack, and the size and weight of the `h1`, `h2` and body |
| Sections | In order from the top, one word each: media, text, grid, form |
| Words | `h1`, all `h2`, navigation labels, main button |
| Basics | `lang`, title, description, number of `h1` |

Take three screenshots: first screen, full page, and 390 px wide.

## When not to trust it

- **Unstyled page.** Times New Roman with `#0000ee` links means the styles did not load. Discard its colours, type and layout.
- **Missing font or image.** A fallback face or an empty area is a loading failure until shown otherwise.
- **Wrong page.** Error, maintenance and bot-check pages say nothing about the brand. So does a page with almost no text.
- **Covered page.** Cookie and region dialogs hide the composition. Note it instead of guessing.

## Split words in headings

At each width, check whether any single word in a heading occupies two lines. Usual causes are `overflow-wrap: anywhere` and a size too large for the column. Reduce the size or widen the column; do not hyphenate a headline.

## Motion

Read this when the brief asks for animation, or when the direction's signature moves. Examples come from the field notes.

### Choose the one movement

Take it from something the subject really does: a wheel turns, dough rises, a gate opens, ink dries. Write it as one sentence before building: "As the visitor scrolls, ___ does ___, which shows ___." If the last blank is only "looks nice", choose again.

Five patterns seen on real sites, with what each one suits:

| Pattern | What happens | Suits |
|---|---|---|
| Focus pull | The name gives way while the blurred scene behind it sharpens | A person, a place, an event |
| Turning range | Scrolling turns a wheel of products past a fixed point | A small family of similar products |
| Assembly | A line drawing gains surface, then stands complete | Something built or engineered |
| Scene to scene | Full-screen pictures dissolve into each other through a dark interval | A story with places or chapters |
| Product breaks its frame | The object overlaps the edge of its panel and carries colour between sections | Packaged goods, a playful voice |

These are patterns, not signatures. The object, the path and the pace must come from the client's subject. A wheel of jars over an arched slogan is Agrumea; a wheel of anything is only a wheel.

### Set the pace

- One large movement per page. Everything else stays still or answers the visitor's own action.
- Tie long movements to scroll position, so the visitor holds the speed and can go back. Never take over the scroll or trap the visitor in a section.
- Short responses such as a menu or button take about 150 to 300 ms. A single entrance can take up to about 800 ms.
- Move position, scale, rotation and opacity. Avoid animating size, spacing or large blurs, which stutter on ordinary phones.
- Use the simplest means that does the job: style rules first, then a small script, then a 3D scene only when depth itself is the idea.

### Keep the page usable

- **Works while loading.** The name, offer and main action are readable at once, with no percentage counter in front of them.
- **Works without motion.** When the visitor prefers reduced motion, show the finished state of every scene, not an empty one.
- **Real text.** Headings and links stay in the page as text, even over a 3D scene, so search engines and screen readers find them.
- **Another way through.** Anything reached by scrolling or dragging is also reachable by keyboard and by an ordinary link.
- **Can be stopped.** Anything that moves by itself for more than five seconds has a pause control. Nothing flashes more than three times a second.
- **Phones get their own version.** Fewer layers and a shorter path, or a still picture.

### Check it

Look at the start, the middle and the end of each movement, at 1440 and 390 px. Then check once with reduced motion on and once with the pictures blocked. The middle frame matters most: visitors stop anywhere, and text must be readable there too. If only still screenshots are available, say that smoothness was not judged.

## Comparing with references

Go through each reference in turn and list only what both pages share:

1. **Colour.** Two saturated colours that look the same side by side. Skip black, white and greys, which everyone uses.
2. **Typeface.** The same family, leaving out system fonts.
3. **Phrases.** Four or more consecutive words shared by two headings.
4. **Order.** The same section types in nearly the same sequence.

One shared item is ordinary. Several with the *same* reference deserve a change. Give no originality score, because none would be honest.
