import { runAssessment, writeBriefToSite, describeProviders } from "./pipeline";

/**
 * CLI generator: runs the assessment agent and writes the Brief to the site.
 */

const [, , businessName, ...cityParts] = process.argv;
const city = cityParts.join(" ").trim();

if (!businessName || !city) {
  console.error('Usage: npm run generate -- "<business name>" "<city>"');
  console.error('Example: npm run generate -- "Cool Breeze HVAC" "Austin, TX"');
  process.exit(1);
}

console.log(`providers: ${describeProviders()}`);
const brief = await runAssessment(businessName, city);
await writeBriefToSite(brief);

console.log(`✓ Brief generated for "${brief.business.name}" (${brief.business.trade})`);
console.log(`  wrote site/src/data/brief.json — ${brief.seo.serviceAreaPages.length} service-area pages`);
if (brief.copy?.heroHeadline) console.log(`  bespoke headline: "${brief.copy.heroHeadline}"`);
