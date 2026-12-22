# Brand Atelier

A Claude skill that studies real brand websites, develops an original direction from the client's own subject, builds the site, and checks the result for resemblance to its references.

[Türkçe](README.tr.md)

## What it does

1. **Research.** Opens brand sites in Claude's browser tool and records colours, type, structure and screenshots. Comes with dated notes on 40 homepages in 15 fields, from Apple and Stripe to the Rijksmuseum and Turkish coffee chains.
2. **Direction.** Drafts three directions from concrete facts about the subject, then rejects any that would suit a competitor just as well.
3. **Build.** Writes the copy, then the site, with visible placeholders in place of invented prices or quotes.
4. **Audit.** Lists shared colours, typefaces, phrases and section order between the new page and its references, for a person to judge. Also reviews existing sites.

## Install

In Claude Code:

```
/plugin marketplace add Karakocahmet58/brand-atelier
/plugin install brand-atelier@brand-atelier
```

For the Claude apps, zip the folder `skills/brand-atelier` and upload it as a custom skill.

Fresh research and the visual audit use whatever browser tool your Claude session has. Without one, the skill works from its bundled notes and says what it could not check.

## Try it

- "Design a brand and a one-page site for a family cheesemaker in Kars. Look at sites from other fields first."
- "Give me three brand directions for a bakery that only opens at night."
- "Review my site and tell me what looks generic: https://example.com"

## Privacy and network use

The plugin is text only: instructions and notes, with no programs, hooks, telemetry or credentials. During research Claude opens the sites chosen for the task with its own tools, and those sites see an ordinary visit. Notes stay in your project.

## Limits

- The audit covers only the references visited, and it is Claude's judgement, not a measurement tool. It is not a trademark search or legal advice.
- Some sites refuse automated visits. The skill skips them and does not work around the block.
- Bundled notes describe homepages on 22 December 2026 and will age.

Brand names belong to their owners and appear only to identify the sites observed. No affiliation is implied, and no screenshots or assets from those sites are included.

## License

Apache-2.0
