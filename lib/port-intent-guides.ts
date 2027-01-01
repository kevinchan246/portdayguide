import articleCovers from "./article-covers.json" with { type: "json" };
import type { StoryPhotoId } from "@/components/StoryPhoto";

export type PortIntentGuide = {
  sourcePortSlug: string;
  urlPortSlug: string;
  topic: string;
  template?: "osaka-kaiyukan" | "standard" | "yokohama-terminal-editorial" | "tokyo-yokohama-transfer" | "yokohama-arrival" | "beach-transfer" | "cozumel-taxi";
  eyebrow: string;
  title: string;
  seoTitle: string;
  socialTitle?: string;
  description: string;
  lede: string;
  image?: { src: string; alt: string; sourceUrl: string; author?: string; position?: string; width?: number; height?: number; creditHref?: string };
  quickAnswerHeading?: string;
  quickAnswer: string;
  reviewed: string;
  facts: Array<{ label: string; value: string }>;
  fit: {
    bestFor: string;
    minimumWindow: string;
    diyLevel: string;
    mobility: string;
    weather: string;
    mainRisk: string;
  };
  sections: Array<{
    heading: string;
    paragraphs: string[];
    photo?: { id: StoryPhotoId; afterIntro?: boolean };
    bullets?: string[];
    links?: Array<{ href: string; label: string; context: string }>;
  }>;
  comparison?: {
    heading: string;
    columns: string[];
    rows: string[][];
  };
  steps: Array<{ title: string; text: string }>;
  decision: string;
  viator: {
    heading: string;
    copy: string;
    query: string;
    searchQueries?: string[];
    campaign: string;
    matchTerms?: string[];
    excludeTerms?: string[];
    urlTerms?: string[];
    productCodes?: string[];
  };
  sources: Array<{ label: string; url: string; note: string }>;
  faqs?: Array<{ question: string; answer: string }>;
  published?: string;
  modified?: string;
};

const guides: PortIntentGuide[] = [
  {
  "sourcePortSlug": "osaka",
  "urlPortSlug": "osaka",
  "topic": "kaiyukan-from-cruise-port",
  "template": "osaka-kaiyukan",
  "eyebrow": "Tempozan aquarium visit",
  "title": "Kaiyukan From Osaka Cruise Port: Does It Fit a Short Call?",
  "seoTitle": "Kaiyukan From Osaka Cruise Port: Short-Call Planning",
  "description": "Plan a Kaiyukan visit from Tempozan: choose a workable entry slot, allow time to return, check ticket costs, and account for children or mobility needs.",
  "lede": "Match a timed aquarium ticket to your Tempozan port call, with a worked return-time example and the current entry, re-entry and luggage rules.",
  "quickAnswer": "From a confirmed Tempozan berth, allow about two hours inside Kaiyukan plus terminal exit, walking, admission and return allowances. Book only a timed slot that fits your ship’s boarding instructions.",
  "reviewed": "October 6, 2026",
  "image": {
    "src": "/media/editorial/kaiyukan-exterior.webp",
    "alt": "Osaka Aquarium Kaiyukan's blue and red exterior beside Osaka Bay at Tempozan",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Kaiy%C5%ABkan.jpg",
    "author": "Sakai Yayoi",
    "position": "center 65%"
  },
  "facts": [],
  "fit": {
    "bestFor": "Independent passengers at Tempozan",
    "minimumWindow": "Calculate from the ship’s return deadline",
    "diyLevel": "Confirm the public walking route",
    "mobility": "Check the ship-to-aquarium approach separately",
    "weather": "Indoor visit; outdoor approach",
    "mainRisk": "Buying an entry slot that leaves too little return time"
  },
  "sections": [],
  "steps": [],
  "decision": "Choose only an entry slot that fits the complete visit and return.",
  "viator": {
    "heading": "Nearby taiko experiences if your return deadline allows",
    "copy": "A taiko workshop or UTAGE performance at Tempo Harbor Theater can be a separately ticketed option after Kaiyukan, only when the session and return journey fit.",
    "query": "Tempo Harbor Theater",
    "searchQueries": ["UTAGE Tempo Harbor Theater", "Wadaiko Rhythm Quest Japanese drum experience"],
    "campaign": "pdg-osaka-kaiyukan-from-cruise-port",
    "productCodes": ["467011P1", "467011P3"]
  },
  "sources": [],
  "published": "2026-10-01",
  "modified": "2026-10-06"
},
  {
    sourcePortSlug: "costa-maya",
    urlPortSlug: "costa-maya",
    topic: "to-mahahual",
    eyebrow: "Costa Maya transport decision",
    title: "Costa Maya Port to Mahahual: Taxi, Walking & Return Plan",
    seoTitle: "Costa Maya Port to Mahahual: Taxi, Time & Return Guide",
    description: "How to get from Costa Maya cruise port to Mahahual by taxi, what the ride usually costs, why walking is rarely the best cruise-day choice, and when to return.",
    lede: "Mahahual is the nearby beach town most cruise visitors mean when they say they want to leave the Costa Maya port complex. The distance is short, but the long pier, port exit, heat, taxi pickup, and return queue all belong in the plan.",
    quickAnswer: "Take a taxi from the signed transport area near the port exit. Recent visitor guides describe a 5–10 minute ride and a fare around US$4–5 per person, but the posted fare on your visit controls. Walking can take roughly 30–45 minutes after you reach the port exit, so it usually spends too much of a short call in heat and traffic exposure.",
    reviewed: "July 2026",
    facts: [
      { label: "Typical road time", value: "5–10 min after the port exit" },
      { label: "Planning fare", value: "About US$4–5 pp; confirm current board" },
      { label: "Walking estimate", value: "Roughly 30–45 min from the exit" },
      { label: "Return target", value: "Back inside port 90+ min before all-aboard" },
    ],
    fit: {
      bestFor: "A relaxed beach, lunch, or malecón day without a long inland excursion",
      minimumWindow: "4 hours ashore; 5–6 hours feels less rushed",
      diyLevel: "Easy once the correct taxi area and return point are understood",
      mobility: "The cruise pier can be long; Mahahual adds sand and uneven edges",
      weather: "Rain and sargassum can change the value of a beach-first plan",
      mainRisk: "Leaving the beach too late and meeting a taxi queue or port-entry walk",
    },
    sections: [
      {
        heading: "Where the trip actually starts",
        photo: { id: "mahahual-walk" },
        paragraphs: [
          "The ship does not place you on the road beside Mahahual. First comes the pier, then the Costa Maya visitor complex, and finally the signed exit and transport area. That first-mile sequence matters for anyone with limited walking tolerance or a fixed beach-club check-in.",
          "Use the cruise line's all-aboard time—not departure time—as the hard deadline. Photograph the port entrance or save a map pin before leaving so the return driver receives the exact destination rather than only “Costa Maya.”",
        ],
        bullets: [
          "Follow current signs to authorized ground transportation.",
          "Ask whether the quoted fare is per person or per vehicle and in USD or MXN.",
          "Agree on the fare before entering and keep small bills.",
          "Choose a Mahahual return landmark that a taxi can actually reach; the beachfront malecón itself has pedestrian-only sections.",
        ],
      },
      {
        heading: "Taxi or walk: the cruise-day tradeoff",
        paragraphs: [
          "The walk is possible for some travelers, but “walkable” is not the same as useful on a port call. The estimate begins after the port exit and does not erase the long ship-to-terminal walk. Midday heat, limited shade, traffic, and the same walk back can turn a nominally free option into the largest time cost of the day.",
          "A taxi makes the most sense for a focused Mahahual day. A prearranged beach transfer makes more sense when the price includes a reserved chair, clear meeting instructions, and round-trip timing that you have verified. A golf cart adds flexibility but also navigation, parking, rental, and return responsibilities; it is not necessary for a simple beach-and-lunch plan.",
        ],
        links: [{ href: "/ports/costa-maya/port-vs-mahahual", label: "Compare staying in Costa Maya port with visiting Mahahual", context: "Still deciding whether the taxi trip adds enough value?" }],
      },
      {
        heading: "A beach package is not a taxi fare",
        paragraphs: [
          "The Nohoch Kay beach package below lists a five-hour outing with food, drinks and seating. Choose its option with round-trip transportation if you need the ride; the beach-only option requires your own transport. For the transport option, the listing schedules pickup outside Costa Maya port's main access one hour after ship arrival, no earlier than 9 AM ship time, and asks you to arrive ten minutes early.",
          "A five-hour package needs more time than the four-hour minimum for a DIY outing above. Give the supplier your ship name and confirm return departure against all-aboard before paying. Vehicles accept foldable wheelchairs but are not wheelchair-adapted; confirm boarding assistance. Cancellation is advertised up to 24 hours beforehand. Check the per-person total, option and date; no sailing-specific availability is verified here.",
        ],
      },
      {
        heading: "How much return buffer to keep",
        paragraphs: [
          "PortdayGuide's conservative planning suggestion is to reach the port entrance at least 90 minutes before official all-aboard. This is an editorial allowance, not a port rule or a return guarantee. Leave the beach earlier when several ships are in port, rain is developing, someone walks slowly, or the taxi supply looks thin; follow any earlier deadline from your ship.",
          "Do not use the 5–10 minute road estimate as the total return time. Add time to request or find a taxi, travel, pass port controls, cross the visitor complex, and walk the pier. The buffer is deliberately conservative because a cheap taxi ride is not worth a missed-ship risk.",
        ],
      },
    ],
    comparison: {
      heading: "Best way to reach Mahahual",
      columns: ["Option", "Best for", "Real cost", "Cruise-day limitation"],
      rows: [
        ["Taxi", "Independent beach and lunch", "Current posted fare each way", "Return is your responsibility"],
        ["Beach transfer", "Reserved amenities and simpler pickup", "Higher bundled price", "Read the exact meeting point and return schedule"],
        ["Walk", "Fit adults with ample time and mild weather", "No fare", "Long pier plus 30–45 min each way from the exit"],
      ],
    },
    steps: [
      { title: "Confirm all-aboard", text: "Write down the ship's local all-aboard time and set a return alarm before leaving Wi-Fi." },
      { title: "Reach the signed taxi area", text: "Allow for the pier and port complex; do not arrange a pickup at a vague “cruise port” pin." },
      { title: "Agree on fare and drop-off", text: "Confirm per-person versus per-vehicle pricing, currency, and the Mahahual landmark." },
      { title: "Choose one beach zone", text: "Keep lunch, swimming, and the malecón in one compact area instead of adding a distant second route." },
      { title: "Start back early", text: "Target the port entrance 90 minutes or more before official all-aboard." },
    ],
    decision: "Choose Mahahual when you want a less enclosed, more local-feeling beach day and accept a short independent taxi ride. Stay in the port complex when minimizing walking uncertainty and transport decisions matters more than local atmosphere.",
    viator: {
      heading: "Mahahual beach package: check the transport option",
      copy: "Product and transport conditions checked October 16, 2026. This is a beach-day package, not a taxi-only transfer. Round-trip transport is included only with the appropriate option. The listing prices per person; a starting price does not establish your transport-inclusive party total or available date.",
      query: "Costa Maya All Included Beach Break",
      searchQueries: ["Costa Maya All Included Beach Break"],
      campaign: "pdg-costa-maya-to-mahahual",
      productCodes: ["420443P5"],
    },
    sources: [
      { label: "Viator Nohoch Kay beach package, 420443P5", url: "https://www.viator.com/tours/Costa-Maya/Costa-Maya-All-Included-Beach-Break/d4345-420443P5", note: "Product options and pickup/access/cancellation conditions checked October 16, 2026; not a selected-date quote." },
      { label: "Cruzely Costa Maya port guide", url: "https://www.cruzely.com/port-guide-costa-maya-mahahual-mexico/", note: "Recent observed taxi time, fare, walking estimate, and port-crowding context." },
      { label: "Costa Maya Tourbase transport guide", url: "https://costamayatourbase.com/travel-tips/costa-maya-transportation-and-navigation-advice", note: "Independent cross-check for the short road transfer and walking estimate." },
      { label: "PortdayGuide Costa Maya hub", url: "/ports/costa-maya", note: "Terminal, return-margin, weather, mobility, and excursion context." },
    ],
    modified: "2026-10-16",
  },
  {
    sourcePortSlug: "costa-maya",
    urlPortSlug: "costa-maya",
    topic: "port-vs-mahahual",
    eyebrow: "Costa Maya stay-or-go decision",
    title: "Costa Maya Port vs Mahahual: Which Is Better for a Cruise Day?",
    seoTitle: "Costa Maya Port vs Mahahual: Cruise-Day Comparison",
    description: "Compare the Costa Maya cruise port complex with Mahahual beach town by atmosphere, cost, transport, mobility, food, beach access, and missed-ship risk.",
    lede: "Costa Maya port and Mahahual are close on a map but deliver two different days. One is a controlled cruise complex beside the ship; the other is a small beachfront town reached by a short taxi ride.",
    quickAnswer: "Choose the port complex for the simplest, lowest-transport-risk day with pools, shops, food, and shade in one managed area. Choose Mahahual for a more local beachfront atmosphere, a longer malecón, and more choice among independent restaurants and beach setups. The tradeoff is a taxi each way and more responsibility for the return.",
    reviewed: "July 2026",
    facts: [
      { label: "Port complex", value: "Simplest logistics; busiest near ship arrivals" },
      { label: "Mahahual", value: "Short taxi ride; more local beach-town feel" },
      { label: "Best short call", value: "Port complex" },
      { label: "Best 5–7 hour call", value: "Mahahual if weather and mobility fit" },
    ],
    fit: {
      bestFor: "Travelers deciding whether leaving the port adds enough value",
      minimumWindow: "Port: 2–3 hours; Mahahual: 4+ hours ashore",
      diyLevel: "Port is very easy; Mahahual is easy with a taxi and return alarm",
      mobility: "Port has a long pier; Mahahual adds sand and uneven beachfront surfaces",
      weather: "Port offers more immediate shelter; Mahahual is more weather-dependent",
      mainRisk: "Treating nearby Mahahual as if no transport or return buffer is needed",
    },
    sections: [
      {
        heading: "What staying inside Costa Maya port is really like",
        photo: { id: "costa-maya-port-pool", afterIntro: true },
        paragraphs: [
          "The port complex is designed to keep the day self-contained. Shops, restaurants, bars, pools, photo stops, and excursion dispatch sit beyond the pier. You avoid a road transfer and can start the return walk whenever conditions change.",
          "That convenience is also the compromise. On multi-ship days the complex can feel crowded and highly curated. Prices and atmosphere reflect a captive cruise market, and the pool or lounger you imagined may not be as calm as it looked before several ships unloaded.",
        ],
        bullets: ["Best for a short call or uncertain weather", "Lowest transport complexity", "Easy to abandon the plan and return to the ship", "Less useful if your priority is a local town or long public beach walk"],
      },
      {
        heading: "What changes when you go to Mahahual",
        paragraphs: [
          "Mahahual spreads activity along the waterfront rather than containing it in one cruise village. You can choose a restaurant, beach setup, massage, or simple walk on the malecón, and spending reaches more businesses outside the terminal complex.",
          "The beach is public, but chairs, restrooms, shade, and service are often tied to a restaurant or beach-club purchase. Ask what a minimum spend or day pass includes before sitting down. Seaweed, rocky sections, crowds, and vendor activity vary by location and day, so inspect the exact stretch before committing.",
        ],
        links: [{ href: "/ports/costa-maya/to-mahahual", label: "Costa Maya port to Mahahual: taxi, walking and return plan", context: "If the beach town is your choice, check the actual journey before choosing a venue." }],
      },
      {
        heading: "The decision by traveler type",
        paragraphs: [
          "Families who need predictable restrooms, mixed-mobility groups, and anyone with a short or delayed call may value the port more. Travelers who want a local lunch, a less enclosed setting, and several hours by the water are more likely to prefer Mahahual.",
          "Neither option requires filling the day with a second inland attraction. Chacchoben and Bacalar are separate geographic decisions with much more road time. If Mahahual is the choice, let it be the main direction and return before the buffer becomes uncomfortable.",
        ],
      },
    ],
    comparison: {
      heading: "Costa Maya port and Mahahual side by side",
      columns: ["Decision", "Costa Maya port", "Mahahual"],
      rows: [
        ["Atmosphere", "Curated cruise complex", "Small beach town and malecón"],
        ["Transport", "No road transfer", "Taxi each way"],
        ["Swimming setup", "Pool and managed amenities", "Beachfront restaurants and clubs"],
        ["Food", "Convenient port venues", "Broader independent local choice"],
        ["Weather fallback", "More immediate shelter", "Depends on the chosen venue"],
        ["Return risk", "Lowest", "Low when you leave early; still independent"],
      ],
    },
    steps: [
      { title: "Check the usable window", text: "Subtract ship clearance, the pier walk and your return allowance. PortdayGuide suggests a conservative 90-minute port-entry margin; it is not an official minimum." },
      { title: "Check conditions", text: "Rain, wind, heat, sargassum, and the number of ships can change which option feels better." },
      { title: "Choose one environment", text: "Do not pay for a Mahahual setup and then rush back to duplicate the same activities in port." },
      { title: "Price the full choice", text: "For Mahahual, include round-trip taxi plus any minimum spend or day-pass charge." },
      { title: "Protect the return", text: "Set a leave-the-beach alarm, not only an all-aboard alarm." },
    ],
    decision: "For most first-time visitors with at least five comfortable hours ashore, Mahahual offers the more distinctive day. For short calls, uncertain mobility, poor weather, or travelers who want zero ground-transport decisions, the port complex is the better fit.",
    viator: {
      heading: "One bundled Mahahual option to compare",
      copy: "Product conditions checked October 23, 2026. This five-hour Nohoch Kay beach package is a Mahahual alternative, not admission to the Costa Maya port complex and not a taxi-only transfer. Round-trip transport is included only when that option is selected; otherwise you arrange both rides. Pickup for the transport option is outside the port's main access one hour after ship arrival, no earlier than 9 AM ship time. The listing prices per person, and its vehicle accepts foldable wheelchairs but is not wheelchair-adapted. Confirm the option, meeting instructions, return time, complete party price and selected-date availability against your ship schedule before paying.",
      query: "Costa Maya All Included Beach Break",
      searchQueries: ["Costa Maya All Included Beach Break"],
      campaign: "pdg-costa-maya-port-vs-mahahual",
      productCodes: ["420443P5"],
    },
    sources: [
      { label: "Viator Nohoch Kay beach package, 420443P5", url: "https://www.viator.com/tours/Costa-Maya/Costa-Maya-All-Included-Beach-Break/d4345-420443P5", note: "Product options, pickup, duration, vehicle and cancellation conditions checked October 23, 2026; not a selected-date quote." },
      { label: "Cruzely Costa Maya port guide", url: "https://www.cruzely.com/port-guide-costa-maya-mahahual-mexico/", note: "Observed layout, taxi, beach-access, and multi-ship crowd context." },
      { label: "Costa Maya Tourbase transport guide", url: "https://costamayatourbase.com/travel-tips/costa-maya-transportation-and-navigation-advice", note: "Transport comparison and independent-access context." },
      { label: "PortdayGuide Costa Maya hub", url: "/ports/costa-maya", note: "Return timing, weather fallback, and longer-excursion comparison." },
    ],
    modified: "2026-10-23",
  },
  {
    sourcePortSlug: "roatan",
    urlPortSlug: "roatan",
    topic: "mahogany-bay-vs-coxen-hole",
    eyebrow: "Roatán terminal decision",
    title: "Mahogany Bay vs Coxen Hole: Roatán Cruise Ports Compared",
    seoTitle: "Mahogany Bay (Isla Tropicale) vs Coxen Hole in Roatán",
    description: "Find your Roatán cruise port by name. Compare the beach at Isla Tropicale (formerly Mahogany Bay) with Coxen Hole, including pickup points and West Bay drives.",
    lede: "Roatán has two cruise ports. The name on your itinerary tells you whether you can walk to a beach or need a ride.",
    quickAnswerHeading: "Is Isla Tropicale the same port as Mahogany Bay?",
    quickAnswer: "Yes. Isla Tropicale is the new name for Mahogany Bay, where a path and a paid chairlift lead to the port beach. The Port of Roatán is in Coxen Hole, a separate town stop. Give your driver the terminal name and ship before agreeing on a pickup point.",
    reviewed: "December 30, 2026",
    facts: [
      { label: "Isla Tropicale", value: "Formerly Mahogany Bay, with a port beach" },
      { label: "Coxen Hole", value: "Capital-town terminal with local street access" },
      { label: "West Bay planning", value: "About 20 min from Coxen; 30 min from Mahogany in light traffic" },
      { label: "Return buffer", value: "PortdayGuide protects 120 min ship-side" },
    ],
    fit: {
      bestFor: "Anyone whose tour instructions mention a Roatán port without naming the terminal",
      minimumWindow: "4+ hours for an off-port activity; longer for a two-stop route",
      diyLevel: "Moderate because terminal exits and outside-gate pickups differ",
      mobility: "Hills, gangways, terminal paths, vehicles, sand, and docks vary",
      weather: "A near-port day is easier to simplify when rain slows island roads",
      mainRisk: "Waiting at the wrong terminal or underestimating traffic on the return",
    },
    sections: [
      {
        heading: "Can you walk to the beach at Isla Tropicale?",
        paragraphs: [
          "From the main plaza, follow the shaded path to Tropicale Beach or buy a chairlift pass for the ride over the trees. The Mangrove Bay pool, shops and food stands are also within the cruise complex. You can spend the day here without a road transfer.",
          "For an independent tour, ask whether the driver meets you inside the complex or beyond the exit gate. Allow time for the walk, especially if someone in your group needs a step-free route.",
        ],
      },
      {
        heading: "What can you do near the Coxen Hole terminal?",
        photo: { id: "coxen-hole-port" },
        paragraphs: [
          "The Port of Roatán opens into Coxen Hole, the island’s capital. Stay near the waterfront for local shops and a meal. If you want to swim at West Bay or catch a boat in West End, arrange a ride from the terminal.",
          "Ask the driver to confirm the name of the beach club or boat dock. West End and West Bay are separate destinations, and a booking that says only “west side” leaves the drop-off unclear.",
        ],
        links: [{ href: "/ports/roatan/west-bay-beach-from-cruise-port", label: "Plan West Bay Beach from either Roatán terminal", context: "Heading to the beach rather than staying near the ship?" }],
      },
      {
        heading: "What if your ticket only says Roatán?",
        paragraphs: [
          "Start with the port name in your cruise line’s arrival instructions. If they list only “Roatán,” ask the cruise line to confirm the berth before booking a ride. The cruise brand alone cannot confirm the gate.",
          "Carnival’s May 2026 announcement identifies Isla Tropicale as the former Mahogany Bay. An older voucher may still use that name. If your voucher says Coxen Hole and your ship is due at Isla Tropicale, ask the operator for a new meeting pin and walking directions.",
        ],
      },
    ],
    comparison: {
      heading: "Roatán terminal comparison",
      columns: ["Decision", "Isla Tropicale (Mahogany Bay)", "Coxen Hole"],
      rows: [
        ["Setting", "Landscaped cruise complex", "Working capital-town waterfront"],
        ["Near-port beach", "Cruise-passenger beach in the complex", "No equivalent terminal beach"],
        ["Independent pickup", "Often involves the terminal exit or outside gate", "More direct access to taxis and independent operators"],
        ["Best no-tour day", "Tropicale Beach or the Mangrove Bay pool", "Waterfront shops and a local meal"],
        ["West Bay", "Plan about 30 min in light traffic", "Plan about 20 min in light traffic"],
      ],
    },
    steps: [
      { title: "Read the cruise itinerary", text: "Find Mahogany Bay, Isla Tropicale, or Port of Roatán/Coxen Hole in the official call details." },
      { title: "Send the ship name", text: "Ask an independent operator to confirm the terminal and meeting point in writing." },
      { title: "Map the gate, not only the island", text: "Terminal-controlled pickup and outside-gate pickup are different instructions." },
      { title: "Choose one island zone", text: "West Bay, West End, wildlife, and east-island stops should not all be stacked into a short call." },
      { title: "Keep the largest return margin", text: "Roatán's narrow roads justify an earlier return than the map distance suggests." },
    ],
    decision: "At Isla Tropicale, you can walk to the port beach. At Coxen Hole, plan a short town visit or arrange a ride to the beach. For an island tour from either port, confirm the exact gate and return time before comparing prices.",
    viator: {
      heading: "A private driver option for a terminal-specific route",
      copy: "The verified listing below offers pickup from a Roatán cruise port and private transport for 1–6 hours. Its displayed starting price is per group for up to six travelers, not per person. Before paying, select the date and vehicle, name Mahogany Bay/Isla Tropicale or Coxen Hole, request the exact pickup instructions, and set the return time. This is transport, not a beach pass or attraction ticket.",
      query: "Roatan Private Transfers Airport Cruise Port or Hotel",
      searchQueries: ["Roatan Private Transfers Airport Cruise Port or Hotel"],
      campaign: "pdg-roatan-terminal-comparison",
      matchTerms: ["private transfers"],
      productCodes: ["113828P11"],
    },
    sources: [
      { label: "Carnival Cruise Line on Isla Tropicale", url: "https://www.carnival-news.com/2026/05/21/carnival-cruise-line-unveils-new-pool-area-and-brand-identity-for-roatan-destination-isla-tropicale", note: "Destination name and amenities announced on May 21, 2026." },
      { label: "Isla Tropicale port guide to Tropicale Beach", url: "https://www.islatropicaleport.com/mahogany-beach/", note: "Shaded walking path from the plaza and paid chairlift access." },
      { label: "Discover Roatán beach excursion", url: "https://discoverroatan.net/west-bay-beach-excursion/", note: "Operator estimates for reaching West Bay from each terminal." },
      { label: "Roatán Tourism Bureau terminal guide", url: "https://roatantourismbureau.com/community-updates/cruise-ports-roatan-coxen-hole-mahogany-bay", note: "Terminal locations, cruise-line patterns, amenities, and transport context." },
      { label: "Roatán Tourism Bureau", url: "https://roatantourismbureau.com/", note: "Local destination and cruise schedule context." },
      { label: "Viator private transport listing 113828P11", url: "https://www.viator.com/tours/Roatan/Roatan-Private-Transfers-Airport-Cruise-Port-or-Hotel/d4132-113828P11", note: "Cruise-port pickup, private-transport scope, duration, group pricing unit, accessibility and cancellation terms checked October 9, 2026." },
      { label: "PortdayGuide Roatán hub", url: "/ports/roatan", note: "Return buffer, mobility, weather, and activity planning." },
    ],
    modified: "2026-12-30",
  },
  {
    sourcePortSlug: "roatan",
    urlPortSlug: "roatan",
    topic: "west-bay-beach-from-cruise-port",
    template: "beach-transfer",
    eyebrow: "Roatán beach transport decision",
    title: "West Bay Beach From Roatán Cruise Port: Transport & Timing",
    seoTitle: "How to Get to West Bay Beach From Roatán Cruise Port",
    description: "Compare taxis and round-trip transfers to West Bay Beach from Coxen Hole or Isla Tropicale (Mahogany Bay), with drive times, day passes and return pickups.",
    lede: "West Bay Beach is a drive from either Roatán cruise port. Ask for your beach club by name to avoid a mix-up with West End or the beach at Isla Tropicale.",
    quickAnswerHeading: "How do you get to West Bay Beach from the cruise port?",
    quickAnswer: "Take a taxi or book a round-trip transfer to a named West Bay beach entrance. Discover Roatán estimates about 20 minutes by road from Coxen Hole and 30 minutes from Isla Tropicale (formerly Mahogany Bay). Allow extra time for the walk to pickup, traffic and the return to your ship.",
    reviewed: "December 30, 2026",
    facts: [
      { label: "From Coxen Hole", value: "About 20 min in light traffic" },
      { label: "From Isla Tropicale", value: "About 30 min in light traffic" },
      { label: "Comfortable beach block", value: "3–4 hours plus transfers" },
      { label: "Return rule", value: "Protect the full Roatán 120-min margin" },
    ],
    fit: {
      bestFor: "Travelers prioritizing beach quality, reef access, and a resort day pass",
      minimumWindow: "5 hours ashore; 6–8 hours gives a real beach block",
      diyLevel: "Moderate; strongest with a confirmed round-trip driver",
      mobility: "Sand, resort access, boat entries, and vehicle steps vary",
      weather: "Rain can slow roads; wind and sea state affect snorkeling",
      mainRisk: "Assuming map time equals dependable return time on island roads",
    },
    sections: [
      {
        heading: "Is West Bay Beach the same as Tabyana or West End?",
        paragraphs: [
          "West Bay is the beach zone at the island's western end. Tabyana is a marketed section of West Bay used by some excursion and cruise-line products. West End is a separate village and boat-diving hub farther along the coast. Product titles sometimes combine the names, so read the actual drop-off, included chair or resort, and transport details.",
          "A water taxi can connect West End and West Bay, but it does not replace the road transfer from Mahogany Bay or Coxen Hole. Adding West End is only sensible when the operator builds it into the route and the return time remains protected.",
        ],
      },
      {
        heading: "How to get to West Bay Beach from Mahogany Bay or Coxen Hole",
        paragraphs: [
          "A taxi can work, especially from Coxen Hole, but agree on price, passenger count, waiting, and the return arrangement before leaving. A dedicated driver offers more control for a family or mixed-mobility group. A resort transfer or excursion costs more but may bundle the chair, facilities, and a scheduled return.",
          "The words “round trip” are not enough. Verify the exact terminal gate, the West Bay venue, who to contact, the last return, and whether the vehicle waits or returns later. Port pickup claims must name your terminal, because Mahogany Bay and Coxen Hole have different gates and operator procedures.",
        ],
        bullets: ["Save the driver's WhatsApp contact offline", "Screenshot the terminal pickup instructions", "Confirm whether the beach chair, restroom, shower, snorkel gear, or entrance is included", "Carry a dry bag and a change of clothes if snorkeling"],
      },
      {
        heading: "How much return time should you keep from West Bay?",
        paragraphs: [
          "For a 5 pm all-aboard, PortdayGuide’s suggested two-hour margin puts you back at the ship by 3 pm. Work backward from 3 pm to cover the terminal walk, the drive, any traffic and the wait for your vehicle.",
          "For example, if your driver recommends allowing an hour from the beach pickup to the ship, be ready to leave by 2 pm. Move the pickup earlier if the forecast worsens or several ships are due to leave together. Drop any extra stops that would cut into that time.",
        ],
      },
    ],
    comparison: {
      heading: "Taxi, private driver, or resort transfer?",
      columns: ["Option", "Best for", "What to confirm", "Main drawback"],
      rows: [
        ["Taxi", "Flexible independent day", "Fare, return pickup, terminal", "You manage both timing and availability"],
        ["Private driver", "Families and custom timing", "Waiting time, contact, vehicle", "Higher total cost"],
        ["Resort transfer", "Chairs and facilities bundled", "Exact inclusions and return", "Less flexible schedule"],
        ["Combo excursion", "Wildlife plus beach", "Stop order and beach time", "Beach block can become very short"],
      ],
    },
    steps: [
      { title: "Confirm the terminal", text: "Mahogany Bay/Isla Tropicale and Coxen Hole require different pickup instructions." },
      { title: "Choose a specific West Bay venue", text: "Know whether the product uses Tabyana, a resort, or another beach access point." },
      { title: "Book the return before leaving", text: "A known driver or scheduled transfer is stronger than searching for a ride at the last minute." },
      { title: "Keep the beach day focused", text: "Add only one nearby activity when the route and return still fit." },
      { title: "Depart before the crowd", text: "Use an alarm and begin the road return before the protected ship-side margin starts." },
    ],
    decision: "West Bay is worth the transfer when beach quality and reef access are the main reason for going ashore. Mahogany Bay's own beach is the better choice when a traveler wants the lowest-effort day or when the usable call is too short for a relaxed West Bay block.",
    viator: {
      heading: "Choose a beach day or a private island outing",
      copy: "Compare only products that state a Roatán cruise-port pickup and identify the beach or resort. The live price should be weighed against round-trip transport and included facilities.",
      query: "West Bay Beach Roatan cruise port pickup resort pass",
      searchQueries: ["West Bay Beach Roatan cruise port pickup resort pass", "Roatan private customizable chocolate rum history tour"],
      campaign: "pdg-roatan-west-bay-from-port",
    },
    sources: [
      { label: "Discover Roatán West Bay guide", url: "https://discoverroatan.net/west-bay-beach-excursion/", note: "Beach-zone identity, light-traffic estimates from both terminals, and day-pass context." },
      { label: "Roatán Tourism Bureau terminal guide", url: "https://roatantourismbureau.com/community-updates/cruise-ports-roatan-coxen-hole-mahogany-bay", note: "Terminal differences and transport availability." },
      { label: "PortdayGuide Roatán hub", url: "/ports/roatan", note: "Full port-return and weather framework." },
      { label: "Mahogany Bay vs Coxen Hole guide", url: "/ports/roatan/mahogany-bay-vs-coxen-hole", note: "Terminal-specific pickup rules and the practical differences between Roatán's two cruise ports." },
    ],
    modified: "2026-12-30",
  },
  {
    sourcePortSlug: "cozumel",
    urlPortSlug: "cozumel",
    topic: "which-cruise-terminal",
    eyebrow: "Cozumel terminal decision",
    title: "Which Cozumel Cruise Terminal? Punta Langosta, International & Puerta Maya",
    seoTitle: "Which Cozumel Cruise Terminal? Pier Comparison Guide",
    description: "Identify your Cozumel cruise terminal and compare Punta Langosta, International Pier, and Puerta Maya by access, taxis, pickups, and beach routes.",
    lede: "Cozumel has three main cruise piers. A plan that works from downtown Punta Langosta can fail when copied to International Pier or Puerta Maya several miles south.",
    quickAnswer: "Punta Langosta is the downtown pier and is roughly a five-minute walk from San Miguel's main square. International Pier (SSA) and Puerta Maya are south of downtown and normally need a short taxi for San Miguel. All three have taxi access, but tour pickup instructions and fares begin from the exact pier, so confirm the terminal in the cruise app before booking.",
    reviewed: "July 2026",
    facts: [
      { label: "Punta Langosta", value: "Downtown; easiest for San Miguel on foot" },
      { label: "International Pier", value: "South hotel zone; taxi-first for downtown" },
      { label: "Puerta Maya", value: "Southern cruise complex with its own amenities" },
      { label: "Assignment rule", value: "Cruise itinerary and same-day operations control" },
    ],
    fit: {
      bestFor: "Every independent tour, taxi plan, ferry idea, and downtown walking route",
      minimumWindow: "Terminal check takes minutes and should happen before booking",
      diyLevel: "Easy after the correct pier and gate are saved",
      mobility: "Pier length and terminal plazas add walking before outside transport",
      weather: "A wrong pickup is harder to fix in rain or peak ship traffic",
      mainRisk: "Using a generic Cozumel port pin or meeting at the wrong pier",
    },
    sections: [
      {
        heading: "Punta Langosta: the downtown arrival",
        paragraphs: [
          "Punta Langosta sits beside San Miguel. After the pier and terminal crossing, the main square, waterfront, shops, restaurants, and many downtown meeting points are reachable on foot. This is the only one of the three main cruise piers where “walk into town” is a dependable starting assumption for many travelers.",
          "Downtown access does not make every excursion walkable. Beach clubs, Chankanaab, Punta Sur, San Gervasio, and the east side still require transport. The ferry to Playa del Carmen also uses a separate passenger-ferry pier; a mainland trip adds ferry schedules and sea conditions to the ship-return risk.",
        ],
      },
      {
        heading: "International Pier and Puerta Maya: south of town",
        photo: { id: "cozumel-puerta-maya", afterIntro: true },
        paragraphs: [
          "International Pier, often labeled SSA, and Puerta Maya sit in the southern cruise corridor. Local Cozumel guidance places both about a short taxi ride from the main square. They are near each other but are still separate terminals with different gates and meeting landmarks.",
          "Puerta Maya is a large cruise complex with shops, dining, and current port schedules on its official site. International Pier has its own shopping and taxi area. For independent excursions, “meet outside the port” may mean crossing the full terminal area and gate before seeing the operator's sign.",
        ],
        links: [{ href: "/ports/cozumel/taxi-rates", label: "Cozumel taxi fares and round-trip group budget", context: "Once the pier is confirmed, compare transport from that exact starting point." }],
      },
      {
        heading: "How to confirm the terminal without guessing by cruise line",
        paragraphs: [
          "Cruise lines have common pier patterns, but operational assignments can change. Do not build a taxi budget or meeting plan from an old list of which brand “always” uses which pier. The official cruise itinerary, ship app, daily announcement, and operator confirmation are stronger evidence.",
          "Save the terminal name as text and a map screenshot. When messaging a tour operator, include the ship name, call date, and terminal. Ask whether pickup is inside the terminal, at a named business, or outside the port gate. Those details matter more than a promise of “port pickup.”",
        ],
        bullets: ["Look for Punta Langosta, Muelle Internacional/SSA, or Puerta Maya", "Match the voucher's landmark to the same terminal", "Photograph the pier name before entering a taxi", "Use the terminal—not only “Cozumel”—for the return destination"],
      },
    ],
    comparison: {
      heading: "Cozumel cruise terminals at a glance",
      columns: ["Terminal", "Downtown access", "Best independent fit", "Common planning mistake"],
      rows: [
        ["Punta Langosta", "About 5 min walk to the main square", "San Miguel, food, museum, waterfront", "Assuming southern beaches are walkable"],
        ["International Pier (SSA)", "Taxi to downtown San Miguel", "Taxis, tours, southern attractions", "Confusing its gate with Puerta Maya"],
        ["Puerta Maya", "Taxi to downtown San Miguel", "Port amenities, taxis, beach-club route", "Using a downtown meeting point without transfer time"],
      ],
    },
    steps: [
      { title: "Check the official itinerary", text: "Record the named Cozumel pier before paying for a pickup or making a walking plan." },
      { title: "Cross-check the voucher", text: "The terminal name and meeting landmark should describe the same place." },
      { title: "Save an offline pin", text: "Keep the terminal name and gate available without cellular service." },
      { title: "Price transport from that pier", text: "Taxi rates are origin-and-zone based; another terminal's quote is not your quote." },
      { title: "Return to the exact terminal", text: "Show the saved pier name to the driver and preserve a ship-side margin." },
    ],
    decision: "The terminal does not decide whether Cozumel is a good port day, but it changes the first and last mile. Punta Langosta favors a downtown DIY plan; International and Puerta Maya favor taxi-based beach, reef, or island routes.",
    viator: {
      heading: "Cozumel excursions with a terminal-aware pickup",
      copy: "Compare products only after the meeting instructions identify your pier or a specific nearby landmark. A generic “Cozumel port pickup” is not enough detail.",
      query: "Cozumel shore excursion cruise port pickup terminal",
      campaign: "pdg-cozumel-which-terminal",
    },
    sources: [
      { label: "Quintana Roo port authority", url: "https://www.apiqroo.com.mx/cozumel/terminal-de-cruceros-de-cozumel-ssa-mexico/", note: "Cozumel’s SSA México terminal and passenger services. Terminal name and arrival calendar checked January 1, 2027." },
      { label: "Puerta Maya official port site", url: "https://www.puertamayaport.com/", note: "Current Puerta Maya location, port schedule, and transport information." },
      { label: "This Is Cozumel pier guide", url: "https://thisiscozumel.com/tourist-info/91-transport/419-piers-and-cruise-terminals", note: "Three-pier layout and downtown access comparison." },
      { label: "Cruise Critic Cozumel terminal guide", url: "https://www.cruisecritic.com/articles/cozumel-cruise-port-parking-address-amenity-info", note: "Independent cross-check for the three terminal names, locations, and passenger facilities." },
    ],
    modified: "2027-01-01",
  },
  {
    sourcePortSlug: "cozumel",
    urlPortSlug: "cozumel",
    topic: "taxi-rates",
    template: "cozumel-taxi",
    eyebrow: "Cozumel ground-transport decision",
    title: "Cozumel Taxi Rates From Each Cruise Terminal",
    seoTitle: "Cozumel Taxi Rates by Cruise Pier and Beach Club",
    description: "See one-way taxi estimates for 1–4 people to Paradise Beach and Nachi Cocom from Cozumel cruise ports. Calculate the round-trip cost for your group.",
    lede: "Start with your cruise pier, destination and group size. Use the calculator to compare two taxi rides with a private driver.",
    quickAnswerHeading: "Are Cozumel taxi fares per person or per cab?",
    quickAnswer: "For 1–4 people, Nachi Cocom quotes US$20 per taxi one way from Puerta Maya or International Pier and US$22 from Punta Langosta. Paradise Beach estimates about US$16 per taxi each way without naming a pier. Check the current fare board and confirm the return price separately.",
    reviewed: "December 30, 2026",
    modified: "2026-12-30",
    facts: [
      { label: "Meter", value: "No; cruise fares use posted destination pricing" },
      { label: "Base group", value: "Commonly up to 4 passengers" },
      { label: "Larger groups", value: "Higher posted rate or taxi-van pricing" },
      { label: "Payment", value: "Confirm USD vs MXN and carry small bills" },
    ],
    fit: {
      bestFor: "DIY beach clubs, San Miguel, Chankanaab, Punta Sur, and island drives",
      minimumWindow: "Add queue and return time, not only the road estimate",
      diyLevel: "Easy when the fare board, group size, and return are explicit",
      mobility: "Ask for a suitable vehicle and verify step/storage needs",
      weather: "Rain can lengthen queues and reduce available vehicles",
      mainRisk: "Confusing a per-vehicle board with per-person pricing—or using an old fare",
    },
    sections: [
      {
        heading: "How Cozumel taxi pricing works",
        paragraphs: [
          "If the dispatcher confirms US$20 for four people from Puerta Maya to Nachi Cocom, each person pays US$5 for the outward ride. A fifth passenger could change the vehicle or the fare. Ask for a new total before splitting the bill.",
          "At the stand, ask “How much for all of us, one way, in pesos or dollars?” In Spanish, try “¿Cuánto cuesta para todos, solo ida? ¿Pesos o dólares?” Save the terminal name for your return.",
        ],
      },
      {
        heading: "Useful planning rates—not a substitute for the board",
        paragraphs: [
          "Paradise Beach's own FAQ gives about US$16 per taxi each way for 1–4 people but does not identify the starting cruise pier. Nachi Cocom's FAQ lists US$20 from Puerta Maya or International Pier and US$22 from Punta Langosta, per cab for up to four people, one way. Neither venue page states a fare effective date; confirm the current board.",
          "Those numbers are a budget tool, not a guarantee. Venue names, zones, group size, road conditions, and current union schedules can change. If the posted board differs, ask the dispatcher to confirm before entering rather than arguing from a screenshot of an old webpage.",
        ],
      },
      {
        heading: "Round-trip cost and return strategy",
        paragraphs: [
          "A one-way fare does not cover the full transport budget. Ask the destination how return taxis work, whether staff call them, and how long pickup can take. For remote locations or a multi-stop island loop, a negotiated driver or bookable excursion may be more predictable than several point-to-point rides.",
          "Keep the final stop on the terminal side of the island. Punta Sur and the east coast deserve earlier departures because the return route is longer and there are fewer fallback vehicles than in San Miguel or the southern beach-club corridor.",
        ],
        bullets: ["Do not enter before the total is agreed", "Confirm vehicle total versus per-person amount", "Ask whether USD or MXN is being quoted", "Keep small bills and avoid relying on change", "Save the exact terminal name for the return"],
      },
    ],
    comparison: {
      heading: "Older cruise-pier taxi reference — May 2025 source",
      columns: ["Destination", "May 2025 reference", "Planning note"],
      rows: [
        ["San Miguel downtown", "About US$8", "Punta Langosta is already downtown; confirm your origin"],
        ["Chankanaab", "About US$12", "Admission is separate"],
        ["San Francisco Beach", "About US$15", "Confirm the exact club name and current fare"],
        ["Playa Mia / Mr. Sanchos", "About US$17", "Historical fare reference; check transport inclusions separately"],
        ["Playa Palancar", "About US$25", "Return taxi availability matters"],
        ["Punta Sur", "About US$35", "Park admission and a longer return route are separate"],
      ],
    },
    steps: [
      { title: "Identify the terminal", text: "Punta Langosta, International, and Puerta Maya are different fare origins." },
      { title: "Read the current board", text: "Find the destination and the correct passenger-count column." },
      { title: "Confirm the total", text: "State the group size, currency, and whether the price is for the vehicle." },
      { title: "Plan the return", text: "Know who will call the taxi and how early to request it." },
      { title: "Compare the full cost", text: "For multiple stops, compare two-way taxis with a private driver or port-aware excursion." },
    ],
    decision: "Use taxis for one clear destination and a simple return. For a family visiting multiple zones, a remote park, or an east-island loop, compare the total taxi budget with a driver-led option that states the terminal and return plan.",
    viator: {
      heading: "Compare private drivers and guided island outings",
      copy: "These live private and small-group options are alternatives to stacking several taxis. Compare the official price unit—per group or per person—with your full round-trip taxi budget.",
      query: "Cozumel private island tour cruise port pickup",
      searchQueries: ["Cozumel private driver customizable island tour cruise port pickup", "Cozumel private chauffeur driver guide island tour"],
      campaign: "pdg-cozumel-taxi-rates",
    },
    sources: [
      { label: "Paradise Beach official FAQ", url: "https://www.paradisebeachcozumel.com/faqs", note: "Venue taxi estimate for 1–4 people and return-taxi guidance; origin pier and fare effective date are unspecified. Checked December 30, 2026." },
      { label: "Nachi Cocom official FAQ", url: "https://cozumelnachicocom.com/faqs/", note: "Per-cab estimates by departure pier and excluded transport; fares are subject to change. Checked December 30, 2026." },
      { label: "Mr. Sancho's official day pass", url: "https://mrsanchos.com/activity/mr-sanchos-beach-club-all-inclusive-day-pass/", note: "The venue's own all-inclusive pass excludes transportation. Checked September 21, 2026." },
      { label: "EverythingCozumel taxi table", url: "https://everythingcozumel.com/taxis-city/", note: "Historical third-party estimates from May 2025. Confirm current prices at the stand." },
      { label: "Puerta Maya taxi information", url: "https://www.puertamayaport.com/taxi-and-rental-car-information/", note: "Official terminal taxi contact; this page does not publish current fares." },
      { label: "Private island tour inclusions", url: "https://cozumelcruiseexcursions.com/cozumel/cozumel-private-island-tours/", note: "Seller example of passenger bands, reserved hours, driver/guide and excluded admissions; individual Viator listings have their own terms." },
      { label: "PortdayGuide terminal comparison", url: "/ports/cozumel/which-cruise-terminal", note: "How to identify the correct fare origin and pickup gate." },
    ],
  },
  {
    sourcePortSlug: "george-town-grand-cayman",
    urlPortSlug: "grand-cayman",
    topic: "tender-guide",
    eyebrow: "Grand Cayman tender decision",
    title: "Grand Cayman Tender Guide: George Town Timing & Pickup",
    seoTitle: "Grand Cayman Tenders: George Town, Spotts and Pickups",
    description: "Find Grand Cayman tender landings in George Town, what to do if your ship uses Spotts, and how to time a tour pickup and return for the last tender.",
    lede: "Cruise ships anchor offshore in Grand Cayman. Your first ride is a tender boat, so allow time between ship arrival and an onshore pickup.",
    quickAnswerHeading: "Where do cruise tenders land in Grand Cayman?",
    quickAnswer: "Most Grand Cayman tenders land in George Town at North, South or Royal Watler. Weather can move the landing to Spotts. Confirm the landing with your ship before meeting a driver, and use the ship’s last-tender time to plan your return.",
    reviewed: "December 30, 2026",
    facts: [
      { label: "Port type", value: "Tender; ships anchor offshore" },
      { label: "George Town landings", value: "North, South, and Royal Watler area" },
      { label: "Start time", value: "When ashore—not scheduled ship arrival" },
      { label: "Return deadline", value: "Cruise line's last tender controls" },
    ],
    fit: {
      bestFor: "Anyone booking an independent tour, taxi, beach transfer, or timed entry",
      minimumWindow: "Subtract tendering on both ends before judging the usable day",
      diyLevel: "Moderate; easy downtown, but ship-to-shore timing is variable",
      mobility: "Tender steps, gangways, boat motion, and boarding assistance vary",
      weather: "Wind and sea state can slow, relocate, or cancel tender operations",
      mainRisk: "Promising a fixed pickup at scheduled arrival or missing the last tender",
    },
    sections: [
      {
        heading: "What tendering changes in the morning",
        photo: { id: "george-town-from-ship" },
        paragraphs: [
          "A published 8:00 a.m. arrival means the ship is scheduled to reach the anchorage. It does not promise that every passenger will stand in George Town at 8:00. The ship must clear, tenders must load, and cruise-line excursions or priority groups may disembark first.",
          "Independent operators familiar with Grand Cayman usually write pickup rules around the actual tender. Prefer instructions such as “meet after you come ashore” with a named landmark and contact method over a rigid time that assumes immediate disembarkation.",
        ],
        bullets: ["Read the ship's tender-ticket or priority procedure", "Keep the operator's contact and meeting image offline", "Do not use the ship's arrival time as the pickup promise", "Tell the operator if the tender queue or sea state changes"],
      },
      {
        heading: "What if your tender lands at Spotts instead of George Town?",
        paragraphs: [
          "North, South and Royal Watler are separate stops along the George Town waterfront. Read the sign as you leave the landing and compare it with the meeting point on your voucher. Your driver may wait outside a different exit.",
          "If the ship announces Spotts, contact the operator before leaving the landing. Spotts is outside downtown George Town. Ask whether the driver can collect you there, whether the price changes and where to meet for the return tender.",
        ],
      },
      {
        heading: "The return is controlled by the last tender",
        paragraphs: [
          "All-aboard and last-tender instructions from the cruise line are the controlling deadlines. The return trip may include road traffic, a walk through George Town, security, a tender queue, and the boat ride. Arriving at the waterfront at the deadline is not a safe plan.",
          "Return to the landing your ship designates, even if a beach transfer normally ends in George Town. For Stingray City and other boat tours, confirm how the operator handles a late arrival and what time you will be back at the tender queue.",
        ],
        links: [{ href: "/ports/grand-cayman/seven-mile-beach-from-port", label: "Choose a Seven Mile Beach access and return transport", context: "Planning an independent beach visit after the tender?" }],
      },
    ],
    comparison: {
      heading: "Tender-aware booking choices",
      columns: ["Booking type", "Timing strength", "What must be written"],
      rows: [
        ["Cruise-line excursion", "Ask whether priority tendering applies", "Meeting deck/time and return instruction"],
        ["Cruise-specialist local tour", "Often adapts to actual tender arrival", "Named landing area, contact, last return"],
        ["Generic timed tour", "Weakest for early fixed starts", "Late-arrival policy and exact meeting point"],
        ["DIY taxi or bus", "Flexible outward trip", "Your own leave-by time for the waterfront"],
      ],
    },
    steps: [
      { title: "Read the tender procedure", text: "Know whether the ship uses tickets, priority groups, or open boarding." },
      { title: "Use an ashore-based pickup", text: "Choose instructions tied to actual landing, not scheduled arrival." },
      { title: "Save the meeting landmark", text: "North, South, Royal Watler, or another named point should appear in writing." },
      { title: "Record the last tender", text: "Use the cruise line's same-day announcement and set more than one alarm." },
      { title: "Return before the queue", text: "Allow for road time, security, and tender boarding—not only the boat ride." },
    ],
    decision: "Grand Cayman works well independently when the activity has a flexible start and the return is conservative. Avoid an early fixed-time booking that penalizes a delayed tender or gives vague “near the port” instructions.",
    viator: {
      heading: "Grand Cayman tours built for cruise arrivals",
      copy: "These results favor shore-excursion language and George Town pickup. Verify how each operator handles delayed tender arrival and the last return before booking.",
      query: "Grand Cayman shore excursion George Town cruise tender pickup",
      campaign: "pdg-grand-cayman-tender-guide",
    },
    sources: [
      { label: "Port Authority of the Cayman Islands", url: "https://www.caymanport.com/port-of-george-town-closed-2/", note: "Example of a weather diversion to Spotts in January 2020. Follow your ship’s instructions for today’s landing." },
      { label: "Cayman Islands official tourism: George Town", url: "https://www.visitcaymanislands.com/things-to-do/popular-attractions/george-town", note: "Official George Town and cruise-arrival context." },
      { label: "Grand Cayman terminal overview", url: "https://www.cruisecritic.com/articles/grand-cayman-cruise-port-terminal-information", note: "Cross-check for tender status and the grouped waterfront terminals." },
      { label: "PortdayGuide Grand Cayman hub", url: "/ports/grand-cayman", note: "Return buffer, top activities, and weather fallback." },
    ],
    modified: "2026-12-30",
  },
  {
    sourcePortSlug: "george-town-grand-cayman",
    urlPortSlug: "grand-cayman",
    topic: "seven-mile-beach-from-port",
    template: "beach-transfer",
    eyebrow: "Grand Cayman beach transport decision",
    title: "Seven Mile Beach From Grand Cayman Cruise Port",
    seoTitle: "How to Get to Seven Mile Beach From Grand Cayman Port",
    description: "Compare taxis and buses from George Town to Seven Mile Beach. Find the Edward Street bus depot, choose a beach entrance and plan for the last tender.",
    lede: "Choose a beach entrance before leaving George Town. The closest drop-off may be a long walk from the shade, restrooms or chairs you want.",
    quickAnswerHeading: "How do you get to Seven Mile Beach from the cruise port?",
    quickAnswer: "From the George Town tender landing, take a taxi to a named access point such as Governor’s Beach, or catch bus 1 or 2 toward West Bay from the Edward Street depot beside the public library. If your ship tenders to Spotts, arrange a ride from there instead.",
    reviewed: "December 30, 2026",
    facts: [
      { label: "Light-traffic drive", value: "About 10 min from George Town center" },
      { label: "Public bus", value: "Routes 1 and 2; fares start at CI$2.50" },
      { label: "Beach type", value: "Long coastline with multiple public access points" },
      { label: "Return constraint", value: "Road plus tender queue and last-tender deadline" },
    ],
    fit: {
      bestFor: "A flexible, low-complexity beach day near George Town",
      minimumWindow: "4+ hours ashore; 5–6 hours gives a useful beach block",
      diyLevel: "Easy by taxi; moderate by public bus on a strict ship clock",
      mobility: "Sand access, shade, restrooms, and curb-to-beach distance vary",
      weather: "Wind, rain, heat, and sea conditions can change the value quickly",
      mainRisk: "Saying only “Seven Mile Beach” and being dropped at the wrong access",
    },
    sections: [
      {
        heading: "Which Seven Mile Beach access should cruise passengers use?",
        paragraphs: [
          "For a swim and some natural shade, ask for Governor’s Beach beside the Governor’s residence. Cemetery Beach is another public access farther north. Agree on the entrance where your driver will meet you for the return.",
          "If you need a restroom, a chair or lunch, check the facilities at a specific beach club before you leave. Access to the public shoreline does not include the use of hotel equipment.",
        ],
      },
      {
        heading: "How to get to Seven Mile Beach from George Town",
        paragraphs: [
          "A taxi is the strongest cruise-day choice for families, mobility needs, beach gear, or anyone who wants a specific access point. Agree on the destination and fare before leaving, and ask how to arrange the return. Shared cruise-day vans may also operate, but confirm the exact beach and price.",
          "Look for the yellow route 1 or lime green route 2 marking. Ask which stop is closest to your beach entrance and where to flag a bus back to George Town. Keep enough time and cash for a taxi if the bus fills up.",
        ],
      },
      {
        heading: "How far is Seven Mile Beach from the cruise port?",
        paragraphs: [
          "The official tourism site describes Seven Mile Beach as about a 10-minute drive from George Town center, but light-traffic road time is not the whole return. Add time to leave the sand, find transport, move through traffic, walk to the correct tender area, clear security, and queue for the boat.",
          "Use the cruise line's last-tender announcement as the hard limit and aim to reach the waterfront much earlier. On a crowded multi-ship day, the return queue itself can be part of the port experience. A final downtown meal after the beach is only sensible when it keeps you beside the tender landing with the buffer intact.",
        ],
        bullets: ["Save the exact beach-access name", "Carry small USD or Cayman dollars", "Ask about restrooms and chair access before committing", "Set a leave-the-beach alarm", "Recheck last tender after returning ashore"],
      },
    ],
    comparison: {
      heading: "Taxi, public bus, or beach transfer?",
      columns: ["Option", "Best for", "Cost pattern", "Cruise-day tradeoff"],
      rows: [
        ["Taxi", "Specific access, families, gear", "Fare agreed before travel", "Costs more but gives more control"],
        ["Public bus 1 or 2", "Budget travelers with time", "Starts at CI$2.50", "Waiting and stop location are less predictable"],
        ["Beach transfer", "Simple round trip and facilities", "Bundled per-person price", "Less flexible and inclusions vary"],
        ["Walk", "Not recommended as the default beach plan", "No fare", "Uses too much of a tender-port day"],
      ],
    },
    steps: [
      { title: "Land by tender", text: "Start the usable clock only after reaching George Town." },
      { title: "Name the access", text: "Choose Governor's, Cemetery, or a specific commercial venue before boarding transport." },
      { title: "Confirm the return method", text: "Know whether to flag a bus, call a taxi, or meet a scheduled transfer." },
      { title: "Watch the weather and crowd", text: "Shorten the beach block when road or tender conditions become less predictable." },
      { title: "Reach George Town early", text: "Return well before the last tender and use downtown only as a flexible final stop." },
    ],
    decision: "Taxi is the best default for a first visit because it reduces uncertainty and reaches a named beach access. Public bus is a real budget option for experienced independent travelers who leave early and accept a less exact schedule.",
    viator: {
      heading: "Seven Mile Beach transfers and beach stops",
      copy: "Compare a bundled transfer with the full taxi or bus plan. Check the named beach access, facilities, pickup, and return time rather than booking only from the words “Seven Mile Beach.”",
      query: "Seven Mile Beach shore excursion Grand Cayman",
      searchQueries: [
        "Grand Cayman Seven Mile Beach shore excursion",
        "Grand Cayman Seven Mile Beach cruise port transfer",
        "Grand Cayman Seven Mile Beach beach break",
      ],
      campaign: "pdg-grand-cayman-seven-mile-beach",
      matchTerms: ["Seven Mile Beach", "7 Mile Beach"],
      excludeTerms: ["airport", "scooter", "rental", "jet car", "negril", "montego bay", "rick's cafe"],
      urlTerms: ["Grand Cayman"],
    },
    sources: [
      { label: "Cayman Islands Public Transport Unit", url: "https://www.caymantransport.ky/transportation-services/bus-depot", note: "Location of the George Town bus depot on Edward Street." },
      { label: "Cayman Islands tourism guide to Governor’s Beach", url: "https://www.visitcaymanislands.com/en-gb/things-to-do/beaches/governor-s-beach", note: "Location and natural shade at this Seven Mile Beach access point." },
      { label: "Cayman Islands official transport guide", url: "https://www.visitcaymanislands.com/planning/getting-around", note: "Public bus routes, starting fare, payment, and operating context." },
      { label: "Official George Town guide", url: "https://www.visitcaymanislands.com/things-to-do/popular-attractions/george-town", note: "Official 10-minute light-traffic drive estimate from George Town." },
      { label: "Official Seven Mile Beach guide", url: "https://www.visitcaymanislands.com/things-to-do/beaches/seven-mile-beach", note: "Beach identity and public-access context." },
      { label: "Grand Cayman tender guide", url: "/ports/grand-cayman/tender-guide", note: "Tender arrival, last-tender timing, and George Town landing-area planning." },
    ],
    modified: "2026-12-30",
  },
  {
    sourcePortSlug: "yokohama-tokyo",
    urlPortSlug: "yokohama-tokyo",
    topic: "things-to-do-near-yokohama-cruise-terminal",
    template: "yokohama-terminal-editorial",
    eyebrow: "Yokohama terminal-area guide",
    title: "Things to Do Near Yokohama Cruise Terminal: Osanbashi Walks",
    seoTitle: "Things to Do Near Yokohama Cruise Terminal",
    description: "Choose a walking plan from Osanbashi to Yamashita Park, Chinatown or the Red Brick Warehouse; check museum tickets and keep your ship's return time in view.",
    lede: "Choose one central Yokohama sightseeing route from Osanbashi, with nearby parks, food stops, museum booking checks and a clear return plan.",
    quickAnswer: "Osanbashi is close to Yamashita Park, Chinatown, the Red Brick Warehouse, and the wider Minato Mirai waterfront. Confirm the exact berth first, then group nearby stops and preserve the return to the ship.",
    reviewed: "October 7, 2026",
    facts: [
      { label: "Guide focus", value: "Osanbashi and central Yokohama" },
      { label: "Easy pair", value: "Yamashita Park + Chinatown" },
      { label: "Waterfront route", value: "Red Brick Warehouse + Minato Mirai" },
      { label: "First check", value: "Confirm Osanbashi, Shinko, or Daikoku" },
    ],
    fit: {
      bestFor: "Cruise travelers planning a self-guided day around central Yokohama",
      minimumWindow: "About 4 hours ashore for a compact central route",
      diyLevel: "Easy from Osanbashi; terminal-dependent from Shinko or Daikoku",
      mobility: "Mostly urban walking, with transit or taxi useful for longer routes",
      weather: "Museums, malls, and dining provide practical rain alternatives",
      mainRisk: "Following an Osanbashi walking plan from a different Yokohama terminal",
    },
    sections: [],
    steps: [],
    decision: "Choose a compact Osanbashi-area route when the ship is centrally berthed. Treat Sankeien Garden or Tokyo as a separate main outing rather than another stop on the same short day.",
    viator: {
      heading: "Yokohama food tours near Osanbashi",
      copy: "Compare Yokohama Chinatown street-food walks, ramen experiences, and guided local tastings that fit the dining stops in this guide. Check the meeting point and leave enough time to return to your terminal.",
      query: "Yokohama Chinatown food tour",
      campaign: "pdg-yokohama-terminal-dining",
      matchTerms: ["food", "street food", "ramen", "wagashi", "sweet", "culinary", "cuisine", "noodle", "izakaya", "bar hopping", "eat"],
    },
    sources: [
      { label: "Complete Yokohama port guide", url: "/ports/yokohama-tokyo", note: "Terminal comparison, transport context, timing, and return-aware planning." },
      { label: "Official Osanbashi visitor information", url: "https://www.yokohamajapan.com/cruise/terminal/osanbashi/", note: "Central-terminal setting, rooftop and nearby walking attractions. Checked October 7, 2026." },
      { label: "Official Yamashita Park guide", url: "https://www.yokohamajapan.com/things-to-do/detail.php?bbid=190", note: "The waterfront park beside the Osanbashi area. Checked October 7, 2026." },
      { label: "Cup Noodles Museum hours and fees", url: "https://www.cupnoodles-museum.jp/en/yokohama/guide/admission/", note: "Closed-day rule and separate attraction fees. Checked October 7, 2026." },
      { label: "Cup Noodles Museum booking FAQ", url: "https://www.cupnoodles-museum.jp/en/yokohama/guide/faq/", note: "Museum admission and activity reservations are separate decisions. Checked October 7, 2026." },
      { label: "Sankeien Garden official access", url: "https://www.sankeien.or.jp/en_access/", note: "A separate transport-based outing rather than a nearby waterfront walking stop. Checked October 7, 2026." },
    ],
    faqs: [
      { question: "What makes Yokohama Cruise Terminal stand out?", answer: "Osanbashi is both an international passenger terminal and a waterfront landmark. Its public rooftop promenade offers open space and panoramic harbor and skyline views close to central Yokohama." },
      { question: "How do I get from Tokyo to Yokohama Cruise Terminal?", answer: "Rail is usually the most economical option, including services such as the JR Tokaido and Keihin-Tohoku lines. A taxi or private transfer can reduce luggage and final-connection friction. Always match the route to Osanbashi, Shinko, or Daikoku as named in the cruise documents." },
      { question: "Which cultural landmarks near Osanbashi should I prioritize?", answer: "Yokohama Chinatown and the Cup Noodles Museum fit central waterfront plans, while Sankeien Garden is farther away and works better as the main outing. Group nearby stops rather than crossing the city repeatedly." },
      { question: "Where can I find waterfront views and green space?", answer: "Yamashita Park offers lawns, paths, and harbor views near Osanbashi. The terminal rooftop itself is also a public promenade with panoramic views and seating." },
      { question: "What dining and shopping areas are near the terminal?", answer: "Chinatown is strong for regional Chinese food, the Red Brick Warehouse combines shops and restaurants in historic buildings, and Minato Mirai offers malls, museums, entertainment, and waterfront dining." },
    ],
    published: "2026-07-26",
    modified: "2026-10-07",
  },
  {
    sourcePortSlug: "yokohama-tokyo",
    urlPortSlug: "yokohama-tokyo",
    topic: "tokyo-to-yokohama-cruise-terminal",
    template: "tokyo-yokohama-transfer",
    eyebrow: "Tokyo to Yokohama embarkation guide",
    title: "Tokyo to Yokohama Cruise Terminal: Train, Taxi & Transfers",
    seoTitle: "Tokyo to Yokohama Cruise Port by Train or Private Transfer",
    socialTitle: "Tokyo to Yokohama Cruise Terminal: Train & Transfers",
    description: "Compare trains, taxis, and private transfers from Tokyo hotels to Yokohama cruise terminals, with luggage advice and routes for Osanbashi, Shinko, and Daikoku.",
    lede: "Walk from the train to Osanbashi or Shinko. For Daikoku, plan a taxi or a confirmed cruise transfer.",
    quickAnswerHeading: "How do I get from Tokyo to Yokohama Cruise Terminal?",
    quickAnswer: "From Tokyo Station, take the JR Tokaido Line to Yokohama and change to the Minatomirai Line. Get off at Nihon-odori for Osanbashi or Bashamichi for Shinko. For Daikoku, take a taxi from Motomachi-Chukagai or use a confirmed cruise transfer.",
    reviewed: "December 30, 2026",
    facts: [
      { label: "Journey direction", value: "Tokyo hotel or city → Yokohama cruise terminal" },
      { label: "Terminal check", value: "Osanbashi, Shinko, or Daikoku" },
      { label: "Train decision", value: "Include station changes and the final connection" },
      { label: "Arrival deadline", value: "Use your cruise line’s check-in instructions" },
    ],
    fit: {
      bestFor: "Travelers leaving a Tokyo hotel to begin a cruise in Yokohama",
      minimumWindow: "Work backward from the assigned arrival window and final check-in deadline",
      diyLevel: "Rail suits manageable luggage; the final connection depends on the terminal",
      mobility: "Check station elevators, walking distances, and vehicle accessibility before choosing",
      weather: "Rain or heat can make a station-to-terminal walk difficult with cruise luggage",
      mainRisk: "Booking the wrong terminal or treating a station arrival as completed embarkation travel",
    },
    sections: [],
    steps: [],
    decision: "Use rail when you can handle your luggage through stations and the final connection. Choose a taxi or private transfer when direct hotel pickup and a confirmed terminal drop-off are worth the extra cost. In either case, follow the cruise line’s embarkation instructions.",
    viator: {
      heading: "Tokyo hotel to Yokohama cruise terminal transfers",
      copy: "Compare private transfers with pickup in Tokyo city and drop-off at Yokohama cruise port. Confirm your hotel address, exact terminal, passenger and luggage capacity, pickup time, and cancellation terms before booking.",
      query: "Tokyo hotel to Yokohama cruise port private transfer",
      searchQueries: ["Tokyo hotel to Yokohama cruise port private transfer", "Tokyo city to Yokohama port transfer"],
      campaign: "pdg-tokyo-to-yokohama-cruise-terminal",
      matchTerms: ["transfer"],
    },
    sources: [
      { label: "Official Osanbashi terminal access", url: "https://osanbashi.jp/en/access/", note: "Rail routes from Tokyo stations and the final connection from Nihon-odori to Osanbashi." },
      { label: "City of Yokohama cruise terminal information", url: "https://www.city.yokohama.lg.jp/lang/overseas/port/cruise/terminal_info.html", note: "Taxi connections from Motomachi-Chukagai and Shin-Koyasu to Daikoku." },
      { label: "City of Yokohama terminal access (Japanese)", url: "https://www.city.yokohama.lg.jp/kanko-bunka/minato/kyakusen/terminal.html", note: "Pier addresses and station exits for Osanbashi and Shinko." },
      { label: "Shinko Pier Cruise Terminal (Yokohama Hammerhead)", url: "https://www.yokohamajapan.com/cruise/terminal/shinko/", note: "Shinko terminal location at Yokohama Hammerhead and access from Bashamichi." },
      { label: "Official Shinko and Daikoku access instructions", url: "https://osanbashi.jp/en/other/", note: "Daikoku entry documents, passenger-only access, and organizer-specified arrival timing." },
      { label: "Minatomirai Line accessibility information", url: "https://www.mm21railway.co.jp/global/english/info/", note: "Official station elevator and accessibility information." },
      { label: "Yokohama cruise port guide", url: "/ports/yokohama-tokyo", note: "Wider terminal context and planning a stay around your cruise." },
    ],
    faqs: [
      { question: "How long does it take from Tokyo Station to Osanbashi?", answer: "Osanbashi lists about 25 minutes by JR to Yokohama, 6 minutes to Nihon-odori and 7 minutes on foot. Those 38 minutes exclude the station change, train waits, luggage handling and check-in. Leave extra time before your assigned arrival window." },
      { question: "Can I take a train from Tokyo to Yokohama Cruise Terminal?", answer: "Yes, with a final connection that depends on your terminal. For Osanbashi, travel from Tokyo Station on the JR Tokaido Line to Yokohama, then take the Minatomirai Line to Nihon-odori and walk. Shinko uses a different station connection; Daikoku needs onward road transport." },
      { question: "Is a train or private transfer better with cruise luggage?", answer: "Rail works when you can manage every bag through stations and the final connection. A taxi or private transfer can simplify the trip with heavy luggage or limited mobility. Confirm vehicle capacity for both passengers and bags, and request any accessibility arrangements before booking." },
      { question: "Are Osanbashi, Shinko, and Daikoku the same cruise terminal?", answer: "No. They are separate terminals. Nihon-odori serves Osanbashi; Bashamichi is a walking option for Shinko; Daikoku requires an onward road connection. Give your driver or transfer operator the exact terminal shown in your cruise documents." },
      { question: "What time should I arrive at Yokohama Cruise Terminal?", answer: "Follow the assigned arrival window and final check-in or boarding deadline in your cruise documents, allowing for transport, luggage handling, and delays. Daikoku specifically asks passengers to arrive after the time set by their organizer. The ship’s departure time is not your terminal arrival deadline." },
    ],
    published: "2026-09-10",
    modified: "2026-12-30",
  },
  {
    sourcePortSlug: "yokohama-tokyo",
    urlPortSlug: "yokohama-tokyo",
    topic: "yokohama-cruise-port-to-tokyo",
    template: "yokohama-arrival",
    eyebrow: "After your cruise",
    title: "Yokohama Cruise Port to Tokyo Hotels",
    seoTitle: "Yokohama Cruise Port to Tokyo Hotels by Train or Car",
    description: "Find your first station from Osanbashi or Shinko, plan a Daikoku pickup and compare a train to Shibuya or Tokyo Station with a private hotel transfer.",
    lede: "Travelling light? Take the train to Shibuya or change at Yokohama for Tokyo Station. With bulky bags, compare your group’s rail fare with a hotel pickup.",
    quickAnswerHeading: "Can I get to my hotel by train?",
    quickAnswer: "From Osanbashi or Shinko, take the Minatomirai Line toward Yokohama. For Shibuya, look for a through train. For Tokyo Station, change at Yokohama for JR. At Daikoku, arrange a ride off the pier first.",
    reviewed: "December 29, 2026",
    facts: [
      { label: "Osanbashi", value: "Nihon-odori" },
      { label: "Shinko", value: "Bashamichi" },
      { label: "Daikoku", value: "Confirm road transport" },
    ],
    fit: {
      bestFor: "Passengers staying in Tokyo after disembarkation",
      minimumWindow: "Use your assigned departure group to plan a pickup",
      diyLevel: "Choose a train with luggage you can handle at stations",
      mobility: "Confirm lift access and suitable vehicle space",
      weather: "Allow extra walking time in rain",
      mainRisk: "Booking a driver before your party can clear the terminal",
    },
    sections: [],
    steps: [],
    decision: "Choose a through train for a hotel near Shibuya. With several heavy bags, compare a taxi to the station with a confirmed hotel pickup.",
    viator: {
      heading: "Private ride from Yokohama to a Tokyo hotel",
      copy: "Select port pickup. This operator requires a Tokyo hotel with an 03 phone number.",
      query: "Yokohama Private Departure Transfer from Yokohama Port or Hotels to Tokyo Hotels",
      campaign: "pdg-yokohama-port-to-tokyo",
      productCodes: ["60559P97"],
      matchTerms: ["transfer"],
      excludeTerms: ["airport", "narita", "haneda"],
    },
    sources: [
      { label: "City of Yokohama", url: "https://www.city.yokohama.lg.jp/lang/overseas/port/cruise/terminal_info.html", note: "Cruise terminals, station access and indicative journey times." },
      { label: "Osanbashi terminal", url: "https://osanbashi.jp/en/access/", note: "Walk to Nihon-odori Station." },
      { label: "JR East Yokohama station map", url: "https://www.jreast.co.jp/en/e/stations/e1638.html", note: "JR gates on B1 and platforms on 1F." },
      { label: "Minatomirai station guide", url: "https://www.mm21railway.co.jp/global/english/station/yokohama/stationmap.html", note: "Yokohama transfers and IC fares for the first leg." },
      { label: "Minatomirai service map", url: "https://www.mm21railway.co.jp/global/english/info/route_map.html", note: "Daytime train types, stops and travel times." },
      { label: "Using the ticket gates", url: "https://www.mm21railway.co.jp/global/english/howto/", note: "IC cards and paper tickets." },
      { label: "Tokyu fares", url: "https://www.tokyu.co.jp/railway/ticket/fares/", note: "Toyoko Line fare bands for the Shibuya leg." },
      { label: "JR East fares (PDF)", url: "https://www.jreast.co.jp/2026unchin-kaitei/assets/pdf/dentoku_yamate.pdf", note: "Yokohama to Tokyo fares after the March 2026 revision." },
      { label: "Tokyo Station City", url: "https://www.tokyostationcity.com/en/introduction/", note: "Marunouchi and Yaesu exits." },
      { label: "Tokyu rail map (PDF)", url: "https://www.tokyu.co.jp/railway/map/pdf/rosen-japanese.pdf", note: "Station numbers and routes." },
      { label: "Yokohama visitor guide", url: "https://www.yokohamajapan.com/cruise/terminal/shinko/", note: "Walking connections from Shinko Pier at Hammerhead." },
      { label: "Port of Yokohama", url: "https://osanbashi.jp/en/other/", note: "Daikoku access restrictions and vehicle arrangements." },
      { label: "Minatomirai Line", url: "https://www.mm21railway.co.jp/global/english/info/", note: "Through service to Shibuya and station accessibility." },
      { label: "JR East", url: "https://timetables.jreast.co.jp/en/timetable/list1638.html", note: "Tokyo-bound services from Yokohama Station by day of travel." },
      { label: "Princess Cruises", url: "https://www.princess.com/en-int/faq/post-cruise", note: "Disembarkation groups and a cruise line’s guidance on timing." },
    ],
    published: "2026-12-29",
    modified: "2026-12-29",
  },
];

export const portIntentGuides: PortIntentGuide[] = guides.map((guide) => ({
  ...guide,
  image: (articleCovers as Record<string, PortIntentGuide["image"]>)[`/ports/${guide.urlPortSlug}/${guide.topic}`] ?? guide.image,
}));

export function intentGuide(urlPortSlug: string, topic: string) {
  return portIntentGuides.find((guide) => guide.urlPortSlug === urlPortSlug && guide.topic === topic);
}

export function intentGuidesForPort(sourcePortSlug: string) {
  return portIntentGuides.filter((guide) => guide.sourcePortSlug === sourcePortSlug);
}

export function intentGuidePath(guide: PortIntentGuide) {
  return `/ports/${guide.urlPortSlug}/${guide.topic}`;
}
