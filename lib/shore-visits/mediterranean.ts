import type { ShoreVisit } from "./types";

export const mediterraneanVisits = {
  barcelona: {
    area: "Gothic Quarter",
    stops: ["Barcelona Cathedral", "Plaça de Sant Jaume", "Plaça Reial"],
    walk: "In the Gothic Quarter, follow Carrer del Bisbe under the stone bridge to Plaça de Sant Jaume. Continue along Carrer de Ferran and turn through Passatge de Madoz into Plaça Reial. The far side opens onto La Rambla.",
    sights: {
      "Sagrada Família": "Stand in the nave and follow the branching columns up to the ceiling. Look across from the cool blues of the Nativity windows to the fiery reds opposite.",
      "Gothic Quarter": "Start at the cathedral in the old town. Slip into Plaça del Rei for the medieval palace steps, then follow the lanes toward Plaça de Sant Jaume.",
      "Park Güell": "Climb past the mosaic salamander on the Dragon Stairway to the curved tile bench on Nature Square. The uphill approach makes this a good main outing.",
      "La Rambla": "Pick up a snack at La Boqueria when the market is open. Head downhill toward the waterfront, taking a detour to see Gaudí’s lampposts in Plaça Reial.",
    },
  },
  "civitavecchia-rome": {
    area: "Ancient Rome",
    stops: ["Arch of Constantine", "Colosseum", "Piazza Venezia"],
    walk: "Once in Rome, stand by the arch to frame the Colosseum, then follow Via dei Fori Imperiali toward the white Vittoriano monument. The street gives you views into the ancient forums even without an admission ticket.",
    sights: {
      Colosseum: "Look for the maze of underground corridors beneath the arena floor. Check exactly which levels your ticket covers before planning an underground visit.",
      "Vatican City": "Choose the basilica for Michelangelo’s Pietà or the Vatican Museums for the Sistine Chapel. They have separate entrances and queues on different sides of the walls.",
      "Trevi Fountain": "Approach from a side lane for the sudden view of Oceanus and his sea horses. Check current access rules if you want to reach the basin.",
      Civitavecchia: "Stay by the sea for a walk past Forte Michelangelo along the waterfront. Turn inland toward the market for produce and a casual lunch.",
    },
  },
  naples: {
    area: "Spaccanapoli",
    stops: ["Gesù Nuovo", "Santa Chiara", "San Domenico Maggiore"],
    walk: "Follow Spaccanapoli through the historic center. Start at the diamond-patterned stone façade of Gesù Nuovo. If you make one paid stop, try the cloister at Santa Chiara for its painted tiles and citrus trees.",
    sights: {
      Pompeii: "Use the Forum to get your bearings, then follow a street of shops and houses. Look for high stepping stones and wheel grooves in the paving.",
      "Historic Naples": "Take a side street off Spaccanapoli to see the miniature figures on Via San Gregorio Armeno. Try a flaky, shell-shaped sfogliatella along the way.",
      Capri: "From Marina Grande, choose Capri town for the Piazzetta and viewpoints or head up to Anacapri. Choose the return sailing before exploring the island.",
      "Amalfi Coast": "Choose a single town, such as Amalfi for its cathedral staircase and lanes leading inland. A multi-town drive can leave very little time outside the car.",
    },
  },
  "livorno-florence": {
    area: "Central Florence",
    stops: ["Florence Cathedral", "Piazza della Signoria", "Ponte Vecchio"],
    walk: "After the transfer to Florence, take Via dei Calzaiuoli from the Duomo to the open-air sculptures beside Palazzo Vecchio. Continue to the Arno and look back at the bridge’s overhanging shops from the riverbank.",
    sights: {
      Florence: "Choose the Uffizi for Renaissance paintings or the Accademia for Michelangelo’s David. On a short city visit, leave room for the squares between museums.",
      Pisa: "Step away from the tower for a view of the cathedral and round baptistery together. Reserve a climb only if the entry slot fits your train or driver.",
      Lucca: "Walk a section of the broad tree-lined ramparts, then drop into town to find the oval Piazza dell’Anfiteatro on the footprint of a Roman arena.",
      "Livorno canals": "Explore Venezia Nuova from its bridges for views of moored boats, warehouses and the red walls of Fortezza Nuova. Try cacciucco, Livorno’s seafood stew.",
    },
  },
  marseille: {
    area: "Vieux-Port",
    stops: ["Quai des Belges", "Hôtel de Ville", "Fort Saint-Jean"],
    walk: "Start at the head of the Vieux-Port beneath the mirrored canopy. Follow the north quay past the town hall toward Fort Saint-Jean, watching fishing boats give way to the harbor entrance.",
    sights: {
      "Vieux-Port": "Come in the morning for a chance to see the fish stalls along the quay. Look up under the mirrored canopy for an upside-down harbor photo.",
      "Notre-Dame de la Garde": "Ride up the hill for a panorama from the islands to the city rooftops. Inside, look for model ships suspended from the ceiling.",
      "Le Panier": "Walk up from the old port to the lanes around La Vieille Charité. The appeal is in the painted shutters, steep steps and small craft shops.",
      Cassis: "Choose a harbor lunch or a boat trip along the limestone calanques. Check sea conditions and the return connection to Marseille before committing to a sailing.",
    },
  },
  "palma-de-mallorca": {
    area: "Old Palma",
    stops: ["Parc de la Mar", "La Seu", "Almudaina Palace"],
    walk: "Once in central Palma, start beside the water for the cathedral reflection. Climb to the terrace between La Seu and the palace, then pause in the shaded gardens of S’Hort del Rei.",
    sights: {
      "Palma Cathedral": "Look for the huge rose window and Gaudí’s canopy above the altar. The park below gives you a full view of the waterfront façade.",
      "Old Town": "Follow the lanes behind the cathedral for glimpses into stone courtyards. Stop at a bakery for an ensaïmada, Mallorca’s spiral pastry.",
      "Bellver Castle": "Walk around the circular courtyard and look across Palma Bay from the hillside. Plan a ride up if you want to save your legs for town.",
      Sóller: "The historic train ends in town. Continuing to Port de Sóller means a separate tram ride, so decide whether the main square is enough before boarding.",
    },
  },
  "piraeus-athens": {
    area: "Below the Acropolis",
    stops: ["Hadrian’s Arch", "Acropolis Museum", "Odeon of Herodes Atticus"],
    walk: "In Athens, follow the pedestrian promenade of Dionysiou Areopagitou west below the Acropolis. The museum offers an indoor break before the stone theater. This route stays below the summit.",
    sights: {
      Acropolis: "Leave time for the climb through the monumental Propylaea. Beside the Parthenon, look for the porch supported by sculpted women at the Erechtheion.",
      Plaka: "Wander the lanes around the Lysicrates Monument. For a quieter break, follow the hillside steps into Anafiotika and keep to the public paths between homes.",
      "Acropolis Museum": "Find the original Caryatids, then head upstairs to the Parthenon Gallery. Look through the windows to see how the carved frieze lines up with the temple above.",
      Piraeus: "Head to Zea Marina for a walk beside the yachts and a seafood lunch. The marina is separate from the cruise berths, so check your route across town.",
    },
  },
  santorini: {
    area: "Caldera rim",
    stops: ["Fira cable car station", "Three Bells of Fira", "Firostefani"],
    walk: "Begin at the upper cable car station. Follow the caldera path north past whitewashed houses and terraces. Turn around in Firostefani with time for the cable car queue and the tender back to the ship.",
    sights: {
      Oia: "Photograph the caldera from the public lanes near the castle ruins. The village is a separate ride from Fira, and the narrow approaches can bottleneck.",
      Fira: "Keep to the rim for views across to the volcanic islands. Duck inland to the Museum of Prehistoric Thera for finds from Akrotiri.",
      Akrotiri: "Under the protective roof, follow the walkways past rooms and lanes buried by a volcanic eruption. Pair the site with a southern island outing.",
      "Caldera viewpoints": "Walk just the Fira to Firostefani stretch for blue domes and cliffside terraces. Save the full hike to Oia for a day without a tender deadline.",
    },
  },
  mykonos: {
    area: "Mykonos Town",
    stops: ["Old Port", "Panagia Paraportiani", "Little Venice"],
    walk: "From the Old Port in Chora, follow the water to the white church complex, then weave through the lanes to the overhanging balconies. From Tourlos, arrange the connection into town first.",
    sights: {
      "Mykonos Town": "Walk Matogianni for shopfronts and bright shutters, then take a quieter side lane. Use the Old Port as a landmark when the alleys begin to look alike.",
      "Little Venice": "Look across the water at the painted balconies from the windmill side. On a windy afternoon, take the parallel lane behind the waterfront tables.",
      Delos: "Choose this boat outing for the Terrace of the Lions and ancient mosaic floors. Check the last suitable return boat and sea conditions before leaving Chora.",
      Windmills: "Climb the short rise to Kato Mili for a broad view back over Little Venice. The exposed ridge catches more wind than the lanes below.",
    },
  },
  dubrovnik: {
    area: "Dubrovnik Old Town",
    stops: ["Pile Gate", "Onofrio’s Fountain", "Luža Square"],
    walk: "Enter the old town through Pile Gate, pause by the large stone fountain, then follow the limestone paving of Stradun to the clock tower. From Gruž, allow for transport to the gate first.",
    sights: {
      "City Walls": "Choose a cooler part of the day for the exposed stairways. Look for the contrast between the red roofs inland and the sheer drop on the sea side.",
      "Old Town": "Step off Stradun toward the Rector’s Palace and the Old Port. The harbor makes a good turnaround point for a flatter walk through the center.",
      "Mount Srđ": "Check visibility before buying a cable car ticket. On a clear day you can trace the entire line of the walls and spot Lokrum offshore.",
      Lokrum: "Boats depart from the Old Port by the walled city. Allow for the crossing both ways before choosing between the monastery grounds and a rocky swimming spot.",
    },
  },
  valletta: {
    area: "Valletta",
    stops: ["Upper Barrakka Gardens", "Castille Square", "St John’s Co-Cathedral"],
    walk: "From the cruise waterfront, follow signs for the Barrakka Lift if operating. Start with the Grand Harbour view, pass the ornate Auberge de Castille and follow the grid of streets toward the co-cathedral.",
    sights: {
      "Upper Barrakka Gardens": "Look over the parapet toward the Three Cities and the cannons of the Saluting Battery below. The arched terrace offers a shaded place to pause.",
      "St. John's Co-Cathedral": "Look down at the patterned marble tomb slabs before taking in the gilded chapels. Leave time for Caravaggio’s Beheading of Saint John in the Oratory.",
      Mdina: "Take a ride inland for the narrow streets of Malta’s old capital. Walk from the main gate toward the bastions for views over the surrounding countryside.",
      "Three Cities": "Concentrate on Birgu for the lanes of the Collachio and the marina leading to Fort St Angelo. Check the harbor crossing back to Valletta.",
    },
  },
  lisbon: {
    area: "Baixa",
    stops: ["Rossio", "Rua Augusta", "Praça do Comércio"],
    walk: "In the lower town, start at Rossio’s wave-pattern paving and follow pedestrian Rua Augusta through the triumphal arch. The square opens onto the Tagus, a good place to check the route to your assigned terminal.",
    sights: {
      Belém: "Pair the carved stonework of Jerónimos Monastery with a warm custard tart. Cross toward the river for the waterfront monuments if the monastery queue is long.",
      Alfama: "Start high at the tiled Santa Luzia viewpoint and wander downhill toward the river. Expect uneven cobbles and steps between the lanes.",
      Baixa: "Choose the lower town for an easier stroll. Look for traditional storefronts on the parallel streets off Rua Augusta and finish by the river.",
      Sintra: "Choose one palace. Reaching hilltop Pena from Sintra station takes another journey, so plan the return to Lisbon before reserving an entry slot.",
    },
  },
} satisfies Record<string, ShoreVisit>;
