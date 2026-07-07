import { assess } from "./agent";
import { MockPlacesProvider } from "./enrichment/places";
import { MockSiteScraper } from "./enrichment/scraper";
import { MockContentModel } from "./llm/claude";

const [, , businessName, ...cityParts] = process.argv;
const city = cityParts.join(" ").trim();

if (!businessName || !city) {
  console.error('Usage: npm run assess -- "<business name>" "<city>"');
  console.error('Example: npm run assess -- "Cool Breeze HVAC" "Austin, TX"');
  process.exit(1);
}

const brief = await assess(
  { businessName, city },
  {
    places: new MockPlacesProvider(),
    scraper: new MockSiteScraper(),
    content: new MockContentModel(),
  },
);

console.log(JSON.stringify(brief, null, 2));
