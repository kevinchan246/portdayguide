import { americasPortAnswers } from "./americas-port-answers";
import { asianPortAnswers } from "./asian-port-answers";
import { europeanPortAnswers } from "./european-port-answers";
import { duration, portTimeline } from "./port-timeline";
import type { PortProfile } from "./shorepath";

type PortAnswer = {
  answer: string;
  url: string;
  label: string;
  question: string;
  detail: string;
};

export const portAnswers: Record<string, PortAnswer> = {
  ...americasPortAnswers,
  ...asianPortAnswers,
  ...europeanPortAnswers,
  "barcelona": {
    answer: "With a timed ticket, go straight to Sagrada Família for Gaudí’s stained glass. For a day without reservations, take the Cruise Bus from Moll Adossat and explore the Gothic Quarter on foot.",
    url: "https://www.portdebarcelona.cat/en/business-and-services/cruise-ships/information-passenger/services/transport-services",
    label: "Port of Barcelona",
    question: "What is the simplest way to reach La Rambla from Moll Adossat?",
    detail: "Take the Cruise Bus to its city stop and follow signs for the Columbus Monument at the foot of La Rambla. Note where to board for the ship.",
  },
};

function timeAshore(profile: PortProfile) {
  const { name, transfer, buffer } = profile;
  const six = portTimeline(6, transfer, buffer);
  const eight = portTimeline(8, transfer, buffer);
  const question = `How much time can I spend sightseeing in ${name}?`;
  const allowance = `Count from terminal exit to all-aboard. This example sets aside ${transfer} minutes each way and ${six.shipSide} minutes back at the ship.`;
  if (eight.localOnly) {
    return { question, answer: `Stay close to port on either schedule. Even an eight-hour call leaves less than 90 minutes at the distant stop. ${allowance}` };
  }
  const answer = six.localOnly
    ? `Use a six-hour call for a local outing. With eight hours, the longer trip leaves ${duration(eight.explore)} for sightseeing.`
    : `A six-hour call leaves ${duration(six.explore)} for sightseeing, compared with ${duration(eight.explore)} on an eight-hour call.`;
  return { question, answer: `${answer} ${allowance}` };
}

// The same questions and answers feed the visible disclosures and the FAQ markup.
export function portFaq(profile: PortProfile) {
  const { slug } = profile;
  const { question, detail } = portAnswers[slug];
  const first = { question, answer: detail };
  if (slug === "barcelona") {
    return [
      first,
      {
        question: "Can I fit Sagrada Família and Park Güell into one port day?",
        answer: "Both involve timed entry and a separate journey between them. With six hours, pick one. Even with eight, check the second admission slot, the uphill approach to the park and the ride back to your ship before buying both tickets.",
      },
      {
        question: "What if Sagrada Família tickets are sold out?",
        answer: "Compare the ornate Nativity façade from Plaça de Gaudí with the angular Passion façade on the opposite side. You can see both from outside. For a different day, walk the old town from Barcelona Cathedral to Plaça Reial.",
      },
      {
        question: "When should I leave the city for the ship?",
        answer: "The example allows 40 minutes for the trip back plus 120 minutes at the terminal. For a 5 pm all-aboard, that means leaving by 2:20 pm. Start earlier if the trip, shuttle line or your ship’s instructions require it.",
      },
    ];
  }

  const timing = timeAshore(profile);
  switch (slug) {
    case "cozumel":
      return [
        {
          question: "Is Cozumel cruise port walkable?",
          answer: "Yes, for a downtown walk from Punta Langosta. Cross into San Miguel and follow the waterfront toward the main square. From International Pier or Puerta Maya, take a taxi into town and walk from there.",
        },
        {
          question: "How do I check the taxi fare before leaving the pier?",
          answer: "Find your destination on the posted rate board. Confirm the price for your whole party, the currency and whether the quote covers one way or a round trip before getting in.",
        },
        timing,
      ];
    case "nassau":
      return [first, {
        question: "Can I visit the Queen’s Staircase without climbing it?",
        answer: "Approach the base from Elizabeth Avenue to see the limestone passage. Turn back there for a shorter walk, or climb the steps to continue toward Fort Fincastle.",
      }, timing];
    case "george-town-grand-cayman":
      return [first, {
        question: "When should I leave Seven Mile Beach for the tender?",
        answer: "Start with the ship’s last tender time. Work back from that deadline for the ride to the correct landing, the wait for a vehicle and the boarding line. Ask where to catch the return ride before settling in on the beach.",
      }];
    case "juneau":
      return [first, {
        question: "Can I combine Mendenhall Glacier with whale watching?",
        answer: "Choose a tour that schedules both stops and includes the transfer between the glacier and the whale-watching dock. With separate bookings, check where the boat trip ends before committing to a glacier shuttle.",
      }, timing];
    case "osaka":
      return [first, {
        question: "Should I visit Osaka Castle or Dotonbori on a short call?",
        answer: "Pick Osaka Castle for the grounds and the tower. Choose Dotonbori for food stalls and an easy turnaround at the canal. Leave Kyoto for a day with enough time for the intercity journey.",
      }, timing];
    case "yokohama-tokyo":
      return [first, {
        question: "Is a day trip to Tokyo practical during a Yokohama port call?",
        answer: "Check both train journeys and the transfer back to your berth before booking. Pick one Tokyo neighborhood if the full trip fits. For a shorter call, stay on the Yokohama waterfront around the Red Brick Warehouse and Minato Mirai.",
      }, timing];
    default:
      return [first, timing];
  }
}
