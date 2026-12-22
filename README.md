# Brand Atelier

A Claude skill that studies real brand websites, develops an original direction from the client's own subject, builds the site, and checks the result for resemblance to its references.

[Türkçe](README.tr.md)

## What it does

1. **Research.** Opens brand sites in a local browser and records colours, type, structure and screenshots. Comes with dated notes on 40 homepages in 15 fields, from Apple and Stripe to the Rijksmuseum and Turkish coffee chains.
2. **Direction.** Drafts three directions from concrete facts about the subject, then rejects any that would suit a competitor just as well.
3. **Build.** Writes the copy, then the site, with visible placeholders in place of invented prices or quotes.
4. **Audit.** Lists shared colours, typefaces, phrases and section order between the new page and its references, for a person to judge. Also reviews existing sites.

## Install

In Claude Code:

    /plugin marketplace add Karakocahmet58/brand-atelier
    /plugin install brand-atelier@brand-atelier

For the Claude apps, zip the folder `skills/brand-atelier` and upload it as a custom skill.

Research and audit need Node.js 18 or later and Playwright:

    npm install playwright@1.66.1
    npx -y playwright@1.66.1 install chromium

Without them the skill still works from its bundled notes.

## Try it

- "Design a brand and a one-page site for a family cheesemaker in Kars. Look at sites from other fields first."
- "Give me three brand directions for a bakery that only opens at night."
- "Review my site and tell me what looks generic: https://example.com"

## Privacy and network use

The scripts open only the addresses chosen for the task, plus whatever those pages load. As with any visit, those sites see a request from your network. Results stay in your project folder. There are no hooks, no telemetry and no credentials.

## Limits

- The audit covers only the references you captured. It is not a trademark search or legal advice.
- Some sites refuse automated visits. The skill skips them and does not work around the block.
- Bundled notes describe homepages on 22 December 2026 and will age.

Brand names belong to their owners and appear only to identify the sites observed. No affiliation is implied, and no screenshots or assets from those sites are included.

## Development

    node --test tests/scripts.test.cjs
    claude plugin validate . --profile directory
    claude plugin eval .

The last command runs billed model sessions.

## License

Apache-2.0
