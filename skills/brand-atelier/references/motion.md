# Motion

Read this when the brief asks for animation, or when the direction's signature moves. Examples come from [field-notes.md](field-notes.md).

## Choose the one movement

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

## Set the pace

- One large movement per page. Everything else stays still or answers the visitor's own action.
- Tie long movements to scroll position, so the visitor holds the speed and can go back. Never take over the scroll or trap the visitor in a section.
- Short responses such as a menu or button take about 150 to 300 ms. A single entrance can take up to about 800 ms.
- Move position, scale, rotation and opacity. Avoid animating size, spacing or large blurs, which stutter on ordinary phones.
- Use the simplest means that does the job: style rules first, then a small script, then a 3D scene only when depth itself is the idea.

## Keep the page usable

- **Works while loading.** Name, offer and main action are readable at once. No percentage counter in front of the content.
- **Works without motion.** When the visitor prefers reduced motion, show the finished state of every scene, not an empty one.
- **Real text.** Headings and links stay in the page as text, even over a 3D scene, so search engines and screen readers find them.
- **Another way through.** Anything reached by scrolling or dragging is also reachable by keyboard and by an ordinary link.
- **Can be stopped.** Anything that moves by itself for more than five seconds has a pause control. Nothing flashes more than three times a second.
- **Phones get their own version.** Fewer layers and a shorter path, or a still picture.

## Check it

Look at the start, the middle and the end of each movement, at 1440 and 390 px. Then check once with reduced motion on and once with the pictures blocked. The middle frame matters most: visitors stop anywhere, and text must be readable there too. If only still screenshots are available, say that smoothness was not judged.
