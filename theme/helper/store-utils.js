export function generateStoreSlug(storeName) {
  if (!storeName) return "";

  return storeName
      .toLowerCase()
      .trim()
      // Replace spaces, hyphens, and special characters with hyphens
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      // Remove leading/trailing hyphens
      .replace(/^-+|-+$/g, "");
}

export function findStoreBySlug(stores, slug) {
  if (!stores || !Array.isArray(stores) || !slug) return null;

  return stores.find((store) => {
      const storeSlug = generateStoreSlug(store.store_name);
      return storeSlug === slug;
  }) || null;
}

/** Dummy store data – no API call. Replace with real API when ready. */
export const DUMMY_STORE_DATA = [
  {
    _id: "store-1",
    store_name: "Levisons Sandton City",
    store_address_line_1: "Sandton City Shopping Centre, Cnr Rivonia Rd & 5th St",
    store_address_line_2: "Sandton, Johannesburg",
    store_city: "Johannesburg",
    store_state: "Gauteng",
    store_latitude: "-26.107566",
    store_longitutde: "28.056701",
    phone_number: "011 884 5678",
    email_address: "sandton@levisons.co.za",
    store_timings: [
      { weekday: "Monday", open: true, slots: [{ opening: { hour: "09", minute: "00" }, closing: { hour: "18", minute: "00" } }] },
      { weekday: "Tuesday", open: true, slots: [{ opening: { hour: "09", minute: "00" }, closing: { hour: "18", minute: "00" } }] },
      { weekday: "Wednesday", open: true, slots: [{ opening: { hour: "09", minute: "00" }, closing: { hour: "18", minute: "00" } }] },
      { weekday: "Thursday", open: true, slots: [{ opening: { hour: "09", minute: "00" }, closing: { hour: "19", minute: "00" } }] },
      { weekday: "Friday", open: true, slots: [{ opening: { hour: "09", minute: "00" }, closing: { hour: "19", minute: "00" } }] },
      { weekday: "Saturday", open: true, slots: [{ opening: { hour: "09", minute: "00" }, closing: { hour: "17", minute: "00" } }] },
      { weekday: "Sunday", open: false, slots: [] },
    ],
  },
  {
    _id: "store-2",
    store_name: "Levisons V&A Waterfront",
    store_address_line_1: "V&A Waterfront, Dock Rd",
    store_address_line_2: "Cape Town",
    store_city: "Cape Town",
    store_state: "Western Cape",
    store_latitude: "-33.902499",
    store_longitutde: "18.419788",
    phone_number: "021 419 1234",
    email_address: "waterfront@levisons.co.za",
    store_timings: [
      { weekday: "Monday", open: true, slots: [{ opening: { hour: "10", minute: "00" }, closing: { hour: "20", minute: "00" } }] },
      { weekday: "Tuesday", open: true, slots: [{ opening: { hour: "10", minute: "00" }, closing: { hour: "20", minute: "00" } }] },
      { weekday: "Wednesday", open: true, slots: [{ opening: { hour: "10", minute: "00" }, closing: { hour: "20", minute: "00" } }] },
      { weekday: "Thursday", open: true, slots: [{ opening: { hour: "10", minute: "00" }, closing: { hour: "20", minute: "00" } }] },
      { weekday: "Friday", open: true, slots: [{ opening: { hour: "10", minute: "00" }, closing: { hour: "21", minute: "00" } }] },
      { weekday: "Saturday", open: true, slots: [{ opening: { hour: "09", minute: "00" }, closing: { hour: "21", minute: "00" } }] },
      { weekday: "Sunday", open: true, slots: [{ opening: { hour: "10", minute: "00" }, closing: { hour: "18", minute: "00" } }] },
    ],
  },
  {
    _id: "store-3",
    store_name: "Levisons Gateway Theatre of Shopping",
    store_address_line_1: "1 Palm Blvd, Umhlanga Ridge",
    store_address_line_2: "Durban",
    store_city: "Durban",
    store_state: "KwaZulu-Natal",
    store_latitude: "-29.727269",
    store_longitutde: "31.086384",
    phone_number: "031 566 7890",
    email_address: "gateway@levisons.co.za",
    store_timings: [
      { weekday: "Monday", open: true, slots: [{ opening: { hour: "09", minute: "00" }, closing: { hour: "19", minute: "00" } }] },
      { weekday: "Tuesday", open: true, slots: [{ opening: { hour: "09", minute: "00" }, closing: { hour: "19", minute: "00" } }] },
      { weekday: "Wednesday", open: true, slots: [{ opening: { hour: "09", minute: "00" }, closing: { hour: "19", minute: "00" } }] },
      { weekday: "Thursday", open: true, slots: [{ opening: { hour: "09", minute: "00" }, closing: { hour: "19", minute: "00" } }] },
      { weekday: "Friday", open: true, slots: [{ opening: { hour: "09", minute: "00" }, closing: { hour: "20", minute: "00" } }] },
      { weekday: "Saturday", open: true, slots: [{ opening: { hour: "09", minute: "00" }, closing: { hour: "17", minute: "00" } }] },
      { weekday: "Sunday", open: true, slots: [{ opening: { hour: "10", minute: "00" }, closing: { hour: "16", minute: "00" } }] },
    ],
  },
];
