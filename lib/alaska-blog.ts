import { articleCover } from "@/lib/article-covers";
import { portPhotoPath, portPhotos } from "@/lib/port-photos";

const cover = articleCover("/blog/alaska-cruise-ports")!;

export const alaskaCruisePortsPost = {
  slug: "alaska-cruise-ports",
  title: "Alaska Cruise Ports: Things to Do and Routes to Compare",
  seoTitle: "Alaska Cruise Ports: Things to Do & Routes",
  description: "Choose a glacier trip in Juneau, a Creek Street walk in Ketchikan or the train in Skagway. Compare five Alaska ports, scenic cruising and departure cities.",
  excerpt: "Which Alaska stops suit a walk, a train ride or a whale-watching trip? Compare five shore days and see where you’ll stay on board.",
  category: "Alaska Cruises",
  published: "2026-07-27",
  publishedLabel: "July 27, 2026",
  modified: "2026-12-30",
  modifiedLabel: "Dec 30, 2026",
  author: "PortdayGuide editorial",
  readTime: "11 min read",
  image: cover.src,
  imageAlt: cover.alt,
  imageWidth: cover.width,
  imageHeight: cover.height,
  imageAuthor: cover.author,
  imageCreditHref: cover.creditHref,
  targetKeywords: [
    "Alaska cruise ports",
    "top Alaska cruise ports",
    "Alaska cruise routes",
    "Alaska cruise itinerary",
    "Inside Passage cruise map",
    "Alaska cruise destinations",
    "cruise ship stops in Alaska",
  ],
  toc: [
    { id: "things-to-do", label: "Five ports at a glance" },
    { id: "departure-ports", label: "Major departure ports" },
    { id: "routes", label: "Routes and itineraries" },
    { id: "inside-passage", label: "Inside Passage" },
    { id: "juneau", label: "Juneau" },
    { id: "ketchikan", label: "Ketchikan" },
    { id: "skagway", label: "Skagway" },
    { id: "sitka", label: "Sitka" },
    { id: "glacier-bay", label: "Glacier Bay" },
    { id: "more-ports", label: "More Alaska ports" },
    { id: "planning", label: "Maps, tips and excursions" },
    { id: "faq", label: "Q&A" },
  ],
} as const;

export const alaskaCruisePortsPath = `/blog/${alaskaCruisePortsPost.slug}`;

export const alaskaCruisePortGuides = [
  {
    slug: "juneau",
    title: "Juneau Cruise Port Guide",
    description: "Plan Mendenhall Glacier, whale watching, downtown time, transport, and a protected return to the ship.",
  },
  {
    slug: "ketchikan",
    title: "Ketchikan Cruise Port Guide",
    description: "Compare Creek Street, totem parks, rainforest routes, Misty Fjords options, and realistic port-day timing.",
  },
  {
    slug: "skagway",
    title: "Skagway Cruise Port Guide",
    description: "Plan the White Pass railway, Gold Rush history, local transport, excursions, and return timing.",
  },
  {
    slug: "sitka",
    title: "Sitka Cruise Port Guide",
    description: "Understand the terminal shuttle, Russian and Tlingit heritage, wildlife options, and time ashore.",
  },
  {
    slug: "icy-strait-point",
    title: "Icy Strait Point Cruise Port Guide",
    description: "Compare whale watching, Tlingit culture, nature trails, port facilities, and excursion choices.",
  },
] as const;

export const alaskaCruisePortsFaq = [
  {
    question: "Which Alaska cruise ports can I explore on foot?",
    answer: "Downtown Ketchikan and Skagway are good choices for a walk. From Ward Cove, take the shuttle into Ketchikan first. In Sitka, check whether you land in town or at the terminal outside it.",
  },
  {
    question: "Can I go ashore in Glacier Bay?",
    answer: "On a large cruise ship, plan to watch the glaciers from the ship. For time on land near a glacier, look for a Juneau call with a suitable transfer to Mendenhall.",
  },
  {
    question: "How do I choose between Juneau and Icy Strait Point for whale watching?",
    answer: "Compare the meeting point and full tour length at both stops. If Mendenhall Glacier is a priority, keep Juneau for the glacier and look for a boat trip at Icy Strait Point. Wildlife sightings vary.",
  },
  {
    question: "How does a one-way Alaska cruise change my travel plans?",
    answer: "A round trip brings you back to your departure city. On a one-way cruise ending in Seward or Whittier, price the transfer to Anchorage and check the flight time before you compare fares.",
  },
] as const;

export const alaskaCruisePortsHtml = String.raw`
<h2 id="things-to-do">Things to do in five Alaska cruise ports</h2>
<p>For a walk from the ship, look for a downtown berth in Ketchikan or Skagway. For a glacier visit on land, check the time in Juneau. A Glacier Bay listing on a large-ship itinerary means a day of viewing from the ship.</p>
<ul>
  <li><strong><a href="/ports/juneau">Juneau</a></strong> · Visit Mendenhall Glacier or take a whale-watching boat from Auke Bay.</li>
  <li><strong><a href="/ports/ketchikan">Ketchikan</a></strong> · Follow the boardwalk along Creek Street. From Ward Cove, take the town shuttle first.</li>
  <li><strong><a href="/ports/skagway">Skagway</a></strong> · Ride the White Pass train for mountain views or walk Broadway for Gold Rush history.</li>
  <li><strong><a href="/ports/sitka">Sitka</a></strong> · Follow Lincoln Street toward the forest and carved poles at Sitka National Historical Park.</li>
  <li><strong><a href="/ports/icy-strait-point">Icy Strait Point</a></strong> · Pair a cannery visit with a shoreline walk or reserve a whale-watching trip.</li>
</ul>
<h2 id="departure-ports">Where do Alaska cruises leave from?</h2>
<p>Start with the first and last city on the itinerary. Seattle works well for a round trip with flights in and out of the same airport. From Vancouver, compare round trips with one-way voyages to or from Alaska. San Francisco sailings can save a flight for Bay Area travelers, but check how many days you’ll spend at sea.</p>
<p>If your itinerary lists Anchorage, find the actual embarkation port. A ship departing from Seward or Whittier requires a ground transfer from Anchorage. Check the connection before choosing a flight.</p>

<h2 id="routes">How do Alaska cruise routes differ?</h2>
<p><a href="https://www.travelalaska.com/explore-alaska/articles/types-cruises-alaska" target="_blank" rel="noopener noreferrer">Travel Alaska distinguishes Inside Passage and cross-gulf sailings</a>, alongside small-ship and Arctic options. The important booking question is whether your itinerary returns to its starting city or finishes at a different endpoint.</p>
<ul>
  <li><strong>Round-trip Inside Passage:</strong> Southeast Alaska ports followed by a return to the departure city.</li>
  <li><strong>Cross-gulf, usually one-way:</strong> Inside Passage ports plus the Gulf of Alaska, commonly linking Vancouver or Seattle with Seward or Whittier, or traveling in reverse. Anchorage airport is a separate onward ground journey from those two ports.</li>
  <li><strong>Small-ship or Arctic itineraries:</strong> Check the specific route and embarkation arrangements rather than treating these as another version of a standard weeklong cruise.</li>
</ul>
<p>For a one-way sailing, price flights, nights before or after the cruise, and ground transfers for the complete party. A lower cruise fare does not establish a lower total trip cost. Compare the actual arrival and departure times at each port before reserving fixed-time activities.</p>

<p>Choosing between two specific sailings? Use our <a href="/blog/alaska-one-way-vs-round-trip">one-way versus round-trip Alaska cruise comparison</a> to check the airport connection and calculate the whole-party fare saving needed to cover extra travel costs.</p>

<h2 id="inside-passage">Inside Passage: The Heart of Alaska Cruise Destinations</h2>
<p>The Inside Passage is a coastal corridor of islands, channels, and mountain scenery. A route map helps show the ports on your sailing; it does not guarantee calm conditions or that every ship uses the same channels.</p>
<p>Two ships can follow similar routes but offer very different days in town. When comparing sailings, circle the port where you want a timed excursion. Check its departure against the time you can actually reach the meeting point. A morning at a remote berth can leave less usable time than a shorter stop downtown.</p>

<h2 id="juneau">Juneau: Alaska&apos;s Capital and Glacier Gateway</h2>
<p>For Mendenhall Glacier, check where your ride ends. <a href="https://juneaucapitaltransit.org/glacier/">Juneau Capital Transit</a> puts its nearest bus stop about 1.5 miles from the visitor center. That adds roughly three miles of walking for a round trip, before you set foot on a trail. A glacier shuttle can save that walk.</p>
<p>For whale watching, check whether the trip includes the ride to Auke Bay. If the glacier matters just as much, compare a combined tour with separate tickets. On a short afternoon call, a waterfront walk leaves more flexibility.</p>
<figure><img src="${portPhotoPath("juneau")}" alt="${portPhotos.juneau.alt}" loading="lazy" width="1600" height="1067"><figcaption><a href="/photo-credits#juneau">Ifly6</a></figcaption></figure>

<h2 id="ketchikan">Ketchikan: Totem Poles and Rainforest Adventures</h2>
<p>Start with your dock. From a downtown berth, walk toward the Welcome Arch and turn inland for the wooden boardwalk on Creek Street. Follow the bend of the creek to see how the buildings sit on pilings above the water.</p>
<p>From Ward Cove, check the <a href="https://wardcoveak.com/schedules/">shuttle schedule</a> and locate the return stop in town. For a visit to Totem Bight State Historical Park, arrange the ride in both directions before adding the downtown walk.</p>
<figure><img src="${portPhotoPath("ketchikan")}" alt="${portPhotos.ketchikan.alt}" loading="lazy" width="1600" height="1067"><figcaption><a href="/photo-credits#ketchikan">ThomsonM</a></figcaption></figure>

<h2 id="skagway">Skagway: Gold Rush History and Scenic Railways</h2>
<p>For the White Pass &amp; Yukon Route, check the boarding point printed on your ticket. Some trains board near the ship. Others use the depot. The railway’s <a href="https://wpyr.com/excursions/company-info/dock-info/">dock guide</a> shows where to meet.</p>
<p>On foot, start by the depot and follow Broadway through the historic district. Turn toward the Moore Homestead to see how the settlement looked before the gold rush. This walk also works after a train ride if you have time left.</p>
<figure><img src="${portPhotoPath("skagway")}" alt="${portPhotos.skagway.alt}" loading="lazy" width="1280" height="870"><figcaption><a href="/photo-credits#skagway">Christopher Michel</a></figcaption></figure>

<h2 id="sitka">Sitka: Russian Heritage and Natural Beauty</h2>
<p>From Sitka Sound Cruise Terminal, take the <a href="https://visitsitka.org/learn/faqs">shuttle into town</a> and find the return line near Harrigan Centennial Hall. If you arrive by tender, confirm your landing before starting the walk.</p>
<p>Walk along Lincoln Street to Sitka National Historical Park for the Totem Trail. Look for the carved figures in the forest and the openings onto the water. For a shorter outing, stay downtown around St. Michael’s Cathedral.</p>
<figure><img src="${portPhotoPath("sitka")}" alt="${portPhotos.sitka.alt}" loading="lazy" width="1600" height="1071"><figcaption><a href="/photo-credits#sitka">Gillfoto</a></figcaption></figure>

<h2 id="glacier-bay">Glacier Bay National Park: Majestic Glaciers and Wildlife</h2>
<p>Glacier Bay National Park stands as a crown jewel on many Alaska cruise itineraries. This UNESCO World Heritage Site is a paradise for nature lovers and adventurers alike.</p>
<p><strong>For passengers on large cruise ships, Glacier Bay is a scenic cruising day, not a normal stop for going ashore.</strong> The <a href="https://www.nps.gov/glba/planyourvisit/cruising.htm" target="_blank" rel="noopener noreferrer">National Park Service explains that passengers remain aboard while park naturalists join the ship</a>. Small tour vessels and independent park visits have different arrangements; do not book a land activity assuming your large ship will dock here.</p>
<!-- photo:glacier-bay-mar -->
<p>Cruise passengers are often greeted by towering glaciers that create a breathtaking seascape. The park&apos;s vast ice fields are a stunning reminder of Earth&apos;s natural beauty.</p>
<p>Wildlife enthusiasts will relish the sight of humpback whales breaching the bay&apos;s waters. In addition, sightings of sea lions and bears along the shore add to the experience.</p>
<p>The park provides an unforgettable backdrop for anyone seeking adventure in raw, untouched nature. A day at Glacier Bay is a serene yet thrilling experience.</p>
<ul>
  <li><strong>Glaciers</strong>: Marvel at massive icy formations.</li>
  <li><strong>Whale Watching</strong>: Spot majestic marine mammals.</li>
  <li><strong>Wildlife</strong>: Catch glimpses of bears and sea lions.</li>
</ul>

<h2 id="more-ports">Icy Strait Point: Authentic Alaska and Whale Watching</h2>
<p>Icy Strait Point offers a genuine Alaskan experience, blending culture and nature seamlessly. This unique port is owned by Huna Totem Corporation, representing the native Tlingit people.</p>
<p>Whale watching is a highlight here, with humpback whales frequently seen in the surrounding waters. Visitors can also explore beautiful trails or embark on cultural tours led by local guides.</p>
<p>Experience the rustic charm and rich traditions of this community. It&apos;s a place where natural wonders meet cultural history for an unforgettable visit.</p>
<ul>
  <li><strong>Whale Encounters</strong>: Frequent humpback sightings.</li>
  <li><strong>Cultural Tours</strong>: Learn about Tlingit heritage.</li>
  <li><strong>Nature Trails</strong>: Explore scenic paths.</li>
</ul>
<figure><img src="${portPhotoPath("icy-strait-point")}" alt="${portPhotos["icy-strait-point"].alt}" loading="lazy" width="1600" height="1071"><figcaption><a href="/photo-credits#icy-strait-point">Moira Dunworth</a></figcaption></figure>

<h2 id="haines">Haines: Outdoor Adventure and Native Culture</h2>
<p>Haines offers both thrilling adventures and rich cultural experiences. This picturesque port is perfect for nature lovers and history enthusiasts alike. Explore vast wilderness areas teeming with wildlife and majestic landscapes.</p>
<p>The Chilkat Bald Eagle Preserve draws visitors for its remarkable eagle population. You can also enjoy hiking, fishing, and kayaking in this pristine environment.</p>
<p>Indulge in Haines&apos; cultural richness with exhibitions at the Sheldon Museum. Discover local artwork and historical artifacts that tell stories of native Tlingit history and culture.</p>
<ul>
  <li><strong>Chilkat Preserve</strong>: Home to many bald eagles.</li>
  <li><strong>Outdoor Activities</strong>: Hiking, fishing, kayaking.</li>
  <li><strong>Sheldon Museum</strong>: Explore Tlingit heritage.</li>
</ul>

<h2 id="seward">Seward: Gateway to Kenai Fjords National Park</h2>
<p>Seward serves as a key entry point to breathtaking Kenai Fjords National Park. Known for stunning fjords and abundant marine life, it captivates nature enthusiasts. Many visitors embark on boat tours to witness these iconic sights.</p>
<p>Seward is also famous for its thrilling outdoor activities. Hiking the Harding Icefield Trail presents an exciting challenge with rewarding views. Wildlife enthusiasts will appreciate the Alaska SeaLife Center, which showcases local marine species.</p>
<p>The full Harding Icefield Trail is a strenuous hike. <a href="https://www.nps.gov/kefj/planyourvisit/harding_icefield_trail.htm" target="_blank" rel="noopener noreferrer">NPS advises allowing at least six to eight hours</a>, with road travel to the Exit Glacier area additional. Consider it on a dedicated pre- or post-cruise day, after checking seasonal snow and trail conditions, rather than assuming it fits a short port call or an airport-transfer day.</p>
<p>Highlights of Seward include:</p>
<ul>
  <li><strong>Kenai Fjords Boat Tours</strong>: Explore dramatic fjords.</li>
  <li><strong>Harding Icefield Trail</strong>: Offers challenging hikes.</li>
  <li><strong>Alaska SeaLife Center</strong>: Learn about marine life.</li>
</ul>

<h2 id="whittier-valdez">Whittier and Valdez: Off-the-Beaten-Path Alaska Ports</h2>
<p>Whittier and Valdez offer a quieter escape from bustling ports. These lesser-known destinations provide access to rugged natural landscapes. They cater to adventurous travelers seeking unique experiences and are rewarding Alaska cruise stops on select itineraries.</p>
<p>In Whittier, visitors can enjoy scenic train rides through mountain tunnels. Outdoor lovers will relish exploring the stunning Prince William Sound. This area is perfect for kayaking and wildlife observation.</p>
<p>Valdez, known for its waterfalls and hiking trails, captures the essence of Alaskan beauty. Here, fishing is also popular, drawing enthusiasts year-round.</p>
<p>Highlights include:</p>
<ul>
  <li><strong>Scenic Train Rides in Whittier</strong></li>
  <li><strong>Kayaking in Prince William Sound</strong></li>
  <li><strong>Valdez Waterfall Tours</strong></li>
</ul>

<h2 id="smaller-ports">Smaller and Unique Alaska Cruise Stops</h2>
<p>Several hidden gems await in Alaska&apos;s lesser-visited ports. These quaint towns offer unique experiences far from the crowds. Each location provides a glimpse into Alaska&apos;s rich, diverse culture and includes charming cruise ship stops in Alaska.</p>
<p>Exploring these smaller stops allows travelers to connect with nature on a deeper level. Visitors can expect charming communities and untouched wilderness. These ports provide a more intimate view of Alaska.</p>
<p>Notable small ports include:</p>
<ul>
  <li><strong>Petersburg</strong>: Known for its Scandinavian heritage.</li>
  <li><strong>Wrangell</strong>: Offers ancient petroglyphs and tribal culture.</li>
  <li><strong>Hoonah</strong>: Features thriving community charm and beauty.</li>
</ul>

<h2 id="planning">Planning Your Alaska Cruise: Maps, Tips, and Excursions</h2>
<p>Use the cruise line&apos;s itinerary and route map for your sailing date. Record the named berth or tender arrangement, arrival time, all-aboard deadline and whether a listed destination is a port call or scenic cruising. Then check each operator&apos;s complete pickup-to-return duration, including road transfers and meeting walks.</p>
<p>Choose one main commitment per port before adding another fixed booking. Flights and boat trips depend on operating conditions; keep a flexible town option and review the changed-call and cancellation terms before paying.</p>
<p>Here are some top excursion options:</p>
<ul>
  <li><strong>Helicopter tours</strong>: Fly over majestic glaciers.</li>
  <li><strong>Fishing trips</strong>: Experience Alaska&apos;s abundant waterways.</li>
  <li><strong>Wildlife viewing</strong>: Spot bears and eagles in their habitat.</li>
</ul>

<h2 id="conclusion">Choose the route, then plan the individual shore days</h2>
<p>Before paying a deposit, compare the complete trip from your arrival airport to your return flight. Once the sailing is chosen, use the individual port guides for berth-specific transport, excursion pickup and your return deadline. Keep scenic cruising and a separate pre- or post-cruise stay distinct from the hours available during a port call.</p>

`;
