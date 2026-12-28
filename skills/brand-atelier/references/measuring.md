# Measuring a page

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

## Comparing with references

Go through each reference in turn and list only what both pages share:

1. **Colour.** Two saturated colours that look the same side by side. Skip black, white and greys, which everyone uses.
2. **Typeface.** The same family, leaving out system fonts.
3. **Phrases.** Four or more consecutive words shared by two headings.
4. **Order.** The same section types in nearly the same sequence.

One shared item is ordinary. Several with the *same* reference deserve a change. Give no originality score, because none would be honest.
