export interface MenuRow {
  name: string;
  singlePrice: number;
  offerPrice?: number;
  includedSessions?: number;
  detail?: string;
  pricePrefix?: string;
}

export interface MenuCollection {
  id: string;
  title: string;
  eyebrow: string;
  description?: string;
  singleLabel?: string;
  offerLabel?: string;
  rows: MenuRow[];
}

export interface MenuCategory {
  id: string;
  label: string;
  collections: MenuCollection[];
}

function bundles(includedSessions: number, rows: Array<[string, number, number, string?]>): MenuRow[] {
  return rows.map(([name, singlePrice, offerPrice, detail]) => ({
    name, singlePrice, offerPrice, includedSessions, detail,
  }));
}

function singles(rows: Array<[string, number, string?]>): MenuRow[] {
  return rows.map(([name, singlePrice, detail]) => ({ name, singlePrice, detail }));
}

/** Prices and offer quantities transcribed from the supplied BEReady Holiday Deals menu. */
export const holidayMenu: MenuCategory[] = [
  {
    id: "facials",
    label: "Facial Packages",
    collections: [
      {
        id: "premium-facials", title: "Premium Facial Collection", eyebrow: "Buy 10 · Get 1 Free",
        offerLabel: "10 + 1 Package",
        rows: bundles(11, [
          ["Aqua Reset Facial", 999, 9990],
          ["Oxy Radiance Facial", 1199, 11990],
          ["Korean Skin Reset Facial", 1299, 12990],
          ["Korean Acne Clarity Facial", 1499, 14990],
          ["Carbon Laser Facial", 1499, 14990],
        ]),
      },
      {
        id: "elite-facials", title: "Elite Facial Collection", eyebrow: "Buy 10 · Get 1 Free",
        offerLabel: "10 + 1 Package",
        rows: bundles(11, [
          ["Aqua Reset Fusion", 2299, 22990],
          ["Oxy Radiance Fusion", 2399, 23990],
          ["Korean Whitening Facial", 2499, 24990],
          ["Korean Age Defy Facial", 2499, 24990],
        ]),
      },
    ],
  },
  {
    id: "drips",
    label: "Aesthera Drips",
    collections: [
      {
        id: "hero-drips", title: "Hero Aesthera Drips", eyebrow: "Buy 10 · Get 1 Free",
        offerLabel: "10 + 1 Package",
        rows: bundles(11, [
          ["Harmonia’s Push (Balance)", 899, 8990],
          ["Helen’s Drip (Trio)", 1499, 14990],
          ["Hercules Drip (Myer’s Cocktail)", 1599, 15990],
        ]),
      },
      {
        id: "divine-drips", title: "Divine Aesthera Drips", eyebrow: "Buy 10 · Get 1 Free",
        description: "Medical-grade formulations.", offerLabel: "10 + 1 Package",
        rows: bundles(11, [
          ["Apollo Drip", 1899, 18990, "Repair + cellular growth"],
          ["Poseidon Drip", 2399, 23990, "Immunity booster"],
          ["Aphrodite Drip", 2499, 24990, "Whitening + anti-aging"],
          ["Artemis Drip", 2799, 27990, "Slimming + metabolism"],
          ["Zeus Drip", 3399, 33990, "Energy + performance"],
        ]),
      },
      {
        id: "drip-addons", title: "Drip Add-ons", eyebrow: "Per ampoule",
        singleLabel: "1 Ampoule",
        rows: singles([
          ["Collagen Boost", 330],
          ["Placenta Boost", 1200],
        ]),
      },
    ],
  },
  {
    id: "laser",
    label: "Laser Treatments",
    collections: [
      {
        id: "diode", title: "Diode Hair Removal", eyebrow: "10 + 2 Menu Offer",
        offerLabel: "10 + 2 Price",
        rows: bundles(12, [
          ["Face", 999, 9990], ["Underarm", 999, 9990],
          ["Arms (Full)", 1999, 19990], ["Legs (Full)", 2999, 21990],
          ["Buttocks", 1299, 12990], ["Bikini", 1299, 12990],
        ]),
      },
      {
        id: "pico", title: "Thera Pico Treatment", eyebrow: "10 + 2 Menu Offer",
        offerLabel: "10 + 2 Price",
        rows: bundles(12, [
          ["Face", 2495, 12475], ["Underarm", 2495, 12475],
          ["Buttocks", 3495, 17475], ["Bikini", 3495, 12475],
          ["Kneecap", 1495, 7475], ["Elbow", 1495, 7475],
        ]),
      },
      {
        id: "ipl-whitening", title: "IPL Whitening", eyebrow: "10 + 2 Menu Offer",
        offerLabel: "10 + 2 Price",
        rows: bundles(12, [
          ["Face", 999, 9990], ["Underarm", 999, 9990],
          ["Arms (Full)", 1999, 19990], ["Legs (Full)", 2999, 21990],
          ["Buttocks", 1299, 12990], ["Bikini", 1299, 12990],
        ]),
      },
      {
        id: "ipl-hair", title: "IPL Hair Removal", eyebrow: "10 + 2 Menu Offer",
        offerLabel: "10 + 2 Price",
        rows: bundles(12, [
          ["Face", 999, 9990], ["Underarm", 999, 9990],
          ["Arms (Full)", 1999, 19990], ["Legs (Full)", 2999, 21990],
          ["Buttocks", 1299, 12990], ["Bikini", 1299, 12990],
        ]),
      },
      {
        id: "ipl-bright", title: "IPL Bright and Smooth", eyebrow: "10 + 2 Menu Offer",
        offerLabel: "10 + 2 Price",
        rows: bundles(12, [
          ["Face", 1799, 17990], ["Underarm", 1799, 17990],
          ["Arms (Full)", 3499, 34990], ["Legs (Full)", 3599, 35990],
          ["Buttocks", 1999, 19990], ["Bikini", 1999, 19990],
        ]),
      },
      {
        id: "ipl-clarity", title: "IPL Skin Clarity", eyebrow: "10 + 2 Menu Offer",
        offerLabel: "10 + 2 Price",
        rows: bundles(12, [
          ["Face", 999, 9990], ["Buttocks", 1299, 12990], ["Bikini", 1999, 19990],
        ]),
      },
      {
        id: "fractional", title: "Thera Fractional Laser", eyebrow: "3-Session Menu Offer",
        offerLabel: "3-Session Price",
        rows: bundles(3, [
          ["Full Face", 4995, 11988], ["Neck", 3995, 9588],
          ["Full Face + Neck", 6995, 16788], ["Acne Scars (Spot)", 2995, 7188],
        ]),
      },
      {
        id: "wart-removal", title: "Precision Laser Wart Removal", eyebrow: "3-Session Menu Offer",
        offerLabel: "3-Session Price",
        rows: bundles(3, [["Per Area", 2995, 7188]]),
      },
    ],
  },
  {
    id: "injectables",
    label: "Injectables",
    collections: [
      {
        id: "theratox", title: "TheraTox", eyebrow: "Per Session",
        rows: singles([
          ["Upper Face", 9990], ["Jawtox", 9990], ["Barbie Face", 11990],
          ["Barbie Arms", 14990], ["Traptox", 11990], ["Sweatox", 14990],
        ]),
      },
      {
        id: "theratox-elite", title: "TheraTox Elite (Xeomin)", eyebrow: "Per Session",
        rows: singles([
          ["Upper Face", 16990], ["Jawtox", 16990], ["Barbie Face", 18990],
          ["Barbie Arms", 29990], ["Traptox", 18990], ["Sweatox", 29990],
        ]),
      },
      {
        id: "sculptra", title: "Thera Sculptra", eyebrow: "Per Treatment",
        singleLabel: "Treatment Price",
        rows: singles([["Thera Sculptra", 44990]]),
      },
      {
        id: "lip-booster", title: "Thera Italian Lip Booster", eyebrow: "3-Session Menu Offer",
        offerLabel: "3-Session Price",
        rows: bundles(3, [["Lip Booster", 12990, 35073]]),
      },
    ],
  },
  {
    id: "contouring",
    label: "Lifting & Contouring",
    collections: [
      {
        id: "ultraformer", title: "Ultraformer MPT", eyebrow: "Per Session",
        rows: singles([
          ["Full Face + Double Chin", 59990], ["Lower Face + Double Chin", 49990],
          ["Middle + Lower Face", 49990], ["Neck", 39990],
          ["Abdomen", 89990], ["Arms", 74990],
        ]),
      },
      {
        id: "ultraformer-bespoke", title: "Ultraformer MPT Bespoke", eyebrow: "By Unit Count",
        singleLabel: "Treatment Price",
        rows: singles([
          ["200 units", 17000, "₱85 per unit"], ["400 units", 32000, "₱80 per unit"],
          ["600 units", 45000, "₱75 per unit"], ["800 units", 52000, "₱65 per unit"],
          ["1,000 units", 60000, "₱60 per unit"],
        ]),
      },
      {
        id: "threads", title: "Threads Elite", eyebrow: "Starting Price",
        singleLabel: "Treatment Price",
        rows: [{ name: "Thera Aptos Namica Thread Lifting", singlePrice: 64990, pricePrefix: "From" }],
      },
      {
        id: "slimming", title: "Thera Slimming Injections", eyebrow: "Buy 5 · Get 1 Free",
        description: "Lemon Bottle + Thera Exilift 360.", offerLabel: "5 + 1 Package",
        rows: bundles(6, [["Lemon Bottle + Thera Exilift 360", 6990, 34950]]),
      },
    ],
  },
  {
    id: "renewal",
    label: "Skin & Wellness",
    collections: [
      {
        id: "theraprp", title: "TheraPRP Regenerative Therapy", eyebrow: "3-Session Menu Offer",
        offerLabel: "3-Session Price",
        rows: bundles(3, [["Face", 3990, 9576], ["Hair", 5990, 14376]]),
      },
      {
        id: "nad", title: "Thera RejuvaNAD+", eyebrow: "3-Session Menu Offer",
        offerLabel: "3-Session Price",
        rows: bundles(3, [["125mg", 9999, 26997], ["250mg", 17999, 48597]]),
      },
      {
        id: "prx", title: "Thera PRX Glow", eyebrow: "3-Session Menu Offer",
        offerLabel: "3-Session Price",
        rows: bundles(3, [["Full Face", 9990, 23976], ["Full Face + Neck", 11990, 28776]]),
      },
      {
        id: "prx-premium", title: "Thera PRX Glow Premium", eyebrow: "3-Session Menu Offer",
        offerLabel: "3-Session Price",
        rows: bundles(3, [["Full Face", 12990, 31176], ["Full Face + Neck", 14990, 35976]]),
      },
    ],
  },
];
