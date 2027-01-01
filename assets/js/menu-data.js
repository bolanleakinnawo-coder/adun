/*
 * ÀDÙN Kitchen — menu.
 * Each dish needs a unique id. "image" and "tag" are optional.
 * Prices are in naira (whole numbers, no commas).
 */
window.ADUN_MENU = [
  {
    id: "rice",
    name: "Rice",
    note: "Add any protein from Proteins & Sides.",
    items: [
      { id: "jollof", name: "Party Jollof & Dodo", desc: "Smoky, firewood-style jollof with sweet fried plantain.", price: 6500, image: "assets/images/jollof.jpg", tag: "Chef's favourite" },
      { id: "ofada", name: "Ofada Rice & Ayamase", desc: "Unpolished ofada rice with green pepper stew, assorted meat and boiled egg.", price: 8500, image: "assets/images/ofada.jpg", tag: "Signature" },
      { id: "fried-rice", name: "Nigerian Fried Rice", desc: "Liver, prawns and mixed vegetables, with a side of dodo.", price: 6500, image: "assets/images/fried-rice.jpg" },
      { id: "white-rice", name: "White Rice & Ọbẹ̀ Ata", desc: "Fluffy white rice with our slow-cooked red pepper stew.", price: 5000, image: "assets/images/white-rice-stew.jpg" }
    ]
  },
  {
    id: "swallow",
    name: "Swallow & Soups",
    note: "Swap your swallow for amala, semo, eba or pounded yam.",
    items: [
      { id: "abula", name: "Abula", desc: "Amala with gbegiri, ewedu and ọbẹ̀ ata with assorted meat.", price: 7500, image: "assets/images/abula.jpg", tag: "Signature" },
      { id: "amala-ewedu", name: "Àmàlà & Ewédú", desc: "Fresh àmàlà with silky ewédú and a ladle of ọbẹ̀ ata.", price: 6500, image: "assets/images/ewedu.jpg" },
      { id: "iyan", name: "Pounded Yam & Efo Riro", desc: "Hand-pounded yam with rich efo, ponmo and stockfish.", price: 8000, image: "assets/images/efo-riro.jpg" },
      { id: "croaker", name: "Ọbẹ̀ Ata & Croaker", desc: "Whole croaker in red pepper stew, served on a bed of efo.", price: 9500, image: "assets/images/croaker-stew.jpg", tag: "Chef's favourite" },
      { id: "pepper-soup", name: "Catfish Pepper Soup", desc: "Fresh catfish in a hot, aromatic broth with uziza and scent leaves.", price: 7000, image: "assets/images/pepper-soup.jpg" },
      { id: "egusi", name: "Semo & Egusi", desc: "Melon seed soup with leafy greens and assorted meat.", price: 7000, image: "assets/images/egusi.jpg" }
    ]
  },
  {
    id: "proteins",
    name: "Proteins & Sides",
    note: "Add to any plate.",
    items: [
      { id: "chicken", name: "Peppered Chicken (2 pcs)", desc: "Grilled, then tossed in spicy pepper sauce.", price: 3500, image: "assets/images/peppered-chicken.jpg" },
      { id: "assorted", name: "Assorted Meat", desc: "Beef, shaki and roundabout, peppered.", price: 3000, image: "assets/images/assorted-meat.jpg" },
      { id: "moin-moin", name: "Moin Moin", desc: "Steamed bean pudding with egg and fish.", price: 1500, image: "assets/images/moin-moin.jpg" },
      { id: "dodo", name: "Dodo", desc: "Sweet, ripe fried plantain.", price: 1500, image: "assets/images/dodo.jpg" }
    ]
  },
  {
    id: "drinks",
    name: "Drinks",
    note: "Made fresh in-house.",
    items: [
      { id: "zobo", name: "Chilled Zobo", desc: "Hibiscus, ginger and pineapple.", price: 1500, image: "assets/images/zobo.jpg" },
      { id: "chapman", name: "Chapman", desc: "The classic Nigerian party mocktail.", price: 2500, image: "assets/images/chapman.jpg" },
      { id: "water", name: "Bottled Water", desc: "75cl.", price: 500, image: "assets/images/water.jpg" }
    ]
  },
  {
    id: "trays",
    name: "Trays",
    note: "For the whole house. Order 3 hours ahead.",
    items: [
      { id: "office-lunch", name: "The Office Lunch", desc: "Weekdays 12 – 3pm: rice, one protein, dodo and zobo.", price: 6000, image: "assets/images/office-lunch.jpg" },
      { id: "family-tray", name: "The Family Tray", desc: "Serves 4–5: jollof, ayamase, 8 pcs chicken, assorted meat, dodo and moin moin.", price: 32000, image: "assets/images/family-tray.jpg", tag: "Best value" }
    ]
  }
];
