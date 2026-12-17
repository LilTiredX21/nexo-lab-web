// Observed product-page prices, not MSRP or live inventory.
export const offerDate = "17 dic 2026";
export const gpuOffers = {
  "rtx-5060": {
    id: "rtx-5060",
    model: "RTX 5060 · 8 GB",
    edition: "Gigabyte Windforce OC",
    sku: "GV-N5060WF2OC-8GD",
    cents: 49999,
    seller: "Newegg",
    url: "https://www.newegg.com/gigabyte-windforce-gv-n5060wf2oc-8gd-geforce-rtx-5060-8gb-graphics-card-double-fans/p/N82E16814932804?Item=N82E16814932804",
  },
  "rtx-5060-ti-8": {
    id: "rtx-5060-ti-8",
    model: "RTX 5060 Ti · 8 GB",
    edition: "ASUS Dual OC",
    sku: "DUAL-RTX5060TI-O8G",
    cents: 54799,
    seller: "Newegg",
    url: "https://www.newegg.com/asus-dual-rtx5060ti-o8g-geforce-rtx-5060-ti-8gb-graphics-card-double-fans/p/N82E16814126799?Item=N82E16814126799",
  },
  "rtx-5060-ti-16": {
    id: "rtx-5060-ti-16",
    model: "RTX 5060 Ti · 16 GB",
    edition: "ASUS Dual OC",
    sku: "DUAL-RTX5060TI-O16G",
    cents: 83999,
    seller: "Newegg",
    url: "https://www.newegg.com/asus-dual-rtx5060ti-o16g-geforce-rtx-5060-ti-16gb-graphics-card-double-fans/p/N82E16814126798?Item=N82E16814126798",
  },
  "rx-9060-xt-8": {
    id: "rx-9060-xt-8",
    model: "RX 9060 XT · 8 GB",
    edition: "Gigabyte Gaming OC",
    sku: "GV-R9060XTGAMING OC-8GD",
    cents: 69999,
    seller: "TECH EDGE · envío desde China",
    url: "https://www.newegg.com/gigabyte-gv-r9060xtgaming-oc-8gd-radeon-rx-9060-xt-8gb-graphics-card-triple-fans/p/N82E16814932807",
  },
  "rx-9060-xt-16": {
    id: "rx-9060-xt-16",
    model: "RX 9060 XT · 16 GB",
    edition: "Gigabyte Gaming OC",
    sku: "GV-R9060XTGAMING OC-16GD",
    cents: 75999,
    seller: "Newegg",
    url: "https://www.newegg.com/gigabyte-gv-r9060xtgaming-oc-16gd-radeon-rx-9060-xt-16gb-graphics-card-triple-fans/p/N82E16814932806",
  },
} as const;

export function offerFor(id: string) {
  return Object.hasOwn(gpuOffers, id)
    ? gpuOffers[id as keyof typeof gpuOffers]
    : undefined;
}
export function usdPrice(cents: number) {
  return "US$" + (cents / 100).toFixed(2);
}
export function offerLabel(id: keyof typeof gpuOffers) {
  const o = gpuOffers[id];
  return (
    usdPrice(o.cents) + " · " + o.edition + " · " + o.seller + " · " + offerDate
  );
}
