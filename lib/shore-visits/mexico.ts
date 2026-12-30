import type { ShoreVisit } from "./types";

export const mexicoVisits = {
  "cabo-san-lucas": {
    area: "San José del Cabo",
    stops: ["Plaza Mijares", "San José Mission", "Calle Obregón"],
    walk: "For a day away from the marina, arrange a round trip to San José del Cabo. Start by the bandstand, cross to the mission and wander the art galleries on the streets behind it.",
    sights: {
      "El Arco": "Take a boat out from the marina to see the arch from the water. Ask whether the trip circles Land’s End or includes a beach stop.",
      "Medano Beach": "Head here for a lively beach lunch with a view of the bay. Check the minimum spend before you settle into a beachfront lounger.",
      "San José del Cabo": "Look for courtyard galleries and ceramic workshops in the Art District. A daytime visit works well even if you miss the evening Art Walk.",
      "Marina": "Follow the waterfront past the fishing boats, then pick a shaded spot for fish tacos. Keep your tender landing in sight on a short call.",
    },
  },
  "puerto-vallarta": {
    area: "Downtown Vallarta",
    stops: ["Seahorse sculpture", "Los Arcos amphitheater", "Plaza de Armas"],
    walk: "After a ride downtown, follow the Malecón south past the bronze seahorse. Turn inland at the stone arches toward the plaza for a view of the crown atop Our Lady of Guadalupe.",
    sights: {
      "Malecón": "Look for the bronze chairs of La Rotonda del Mar along the seafront. A sculpture hunt makes an easy walk to shorten in the heat.",
      "Zona Romántica": "Cross the Río Cuale into the old neighborhood. Look for the mosaic benches in Lázaro Cárdenas Park and the sail-shaped pier on Los Muertos Beach.",
      "Los Arcos": "These offshore rock arches south of town are a boat outing. Check that your trip visits the marine park, since the downtown amphitheater shares the name.",
      "Botanical Garden": "Give the orchid collections and forest paths their own outing south of town. Arrange the ride back before taking a longer trail.",
    },
  },
  mazatlan: {
    area: "Old Mazatlán",
    stops: ["Cathedral Basilica", "Plazuela Machado", "Ángela Peralta Theatre"],
    walk: "Start across from the cathedral in the historic center. Walk south to the shaded arcades of Plazuela Machado, then find the restored theater on the edge of the square.",
    sights: {
      "Centro Histórico": "Compare the cathedral’s twin yellow towers with the colorful façades around Plazuela Machado. Stop under an arcade for a glass of agua fresca.",
      "Malecón": "Choose the Olas Altas stretch for a seafront walk close to the old town. Pause at the curve of the bay for coastal views.",
      "Stone Island": "A short passenger boat crossing leads to Isla de la Piedra. Choose a beachfront palapa and confirm which landing to use for the boat back.",
      "El Faro": "The climb up Cerro del Crestón is exposed and ends with stairs. Check trail access before heading over and save the climb for cooler conditions.",
    },
  },
  ensenada: {
    area: "Ensenada waterfront",
    stops: ["Plaza Cívica", "Bandera Monumental", "Mercado Negro"],
    walk: "Find the three giant heads at Plaza Cívica, then head toward the waterfront flagpole. Follow the promenade to the fish market and order a battered fish taco with cabbage and lime nearby.",
    sights: {
      "La Bufadora": "Listen for the rumble before the sea shoots up through a rock opening. The spray varies with the swell, so the coastal drive is part of the appeal.",
      "Riviera del Pacífico": "Step away from the waterfront for the gardens and tiled arches of this former hotel and casino. Look for painted details around the courtyards.",
      "First Street": "Stroll Avenida López Mateos for small shops, cafés and a taste of local seafood. Turn toward the harbor when the shopping starts to repeat.",
      "Valle de Guadalupe": "Pick one winery with a lunch option and arrange a driver for the round trip. Vineyard roads and tastings take time between appointments.",
    },
  },
  progreso: {
    area: "Central Mérida",
    stops: ["Casa de Montejo", "Plaza Grande", "Mérida Cathedral"],
    walk: "This walk starts in Mérida, after the drive from Progreso. Study the carved stone doorway of Casa de Montejo on the square’s south side, then cross the plaza toward the twin cathedral towers.",
    sights: {
      "Mérida": "Explore the arcades around Plaza Grande, then look for a panucho, a bean-filled tortilla with toppings. Save Paseo de Montejo for a longer city visit.",
      "Dzibilchaltún": "Trace the ancient road toward the Temple of the Seven Dolls and look for the open chapel among the Maya structures. Check which areas are open.",
      "Progreso Beach": "Choose the beach along the traditional Malecón for a swim or a seafood lunch with a view of the long pier. Allow for the port shuttle.",
      "El Corchito": "A small boat takes visitors into the mangroves. Follow the paths between freshwater pools and check the reserve’s swimming rules before packing for a dip.",
    },
  },
} satisfies Record<string, ShoreVisit>;
