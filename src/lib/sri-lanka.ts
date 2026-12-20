export interface DistrictInfo {
  name: string;
  province: string;
  zone: "western" | "central_south" | "islandwide" | "north_east";
  cities: string[];
}

export const SRI_LANKA_DISTRICTS: DistrictInfo[] = [
  {
    name: "Colombo",
    province: "Western",
    zone: "western",
    cities: [
      "Colombo 01 (Fort)",
      "Colombo 03 (Kollupitiya)",
      "Colombo 04 (Bambalapitiya)",
      "Colombo 05 (Havelock Town)",
      "Colombo 06 (Wellawatte)",
      "Colombo 07 (Cinnamon Gardens)",
      "Dehiwala",
      "Mount Lavinia",
      "Nugegoda",
      "Maharagama",
      "Battaramulla",
      "Kotte",
      "Malabe",
      "Moratuwa",
      "Piliyandala",
      "Kottawa",
    ],
  },
  {
    name: "Gampaha",
    province: "Western",
    zone: "western",
    cities: ["Gampaha", "Negombo", "Kelaniya", "Kadawatha", "Wattala", "Ja-Ela", "Kiribathgoda", "Minuwangoda", "Ragama"],
  },
  {
    name: "Kalutara",
    province: "Western",
    zone: "western",
    cities: ["Kalutara", "Panadura", "Horana", "Beruwala", "Aluthgama", "Matugama", "Bandaragama"],
  },
  {
    name: "Kandy",
    province: "Central",
    zone: "central_south",
    cities: ["Kandy", "Peradeniya", "Katugastota", "Gampola", "Kundasale", "Nawalapitiya", "Digana", "Kadugannawa"],
  },
  {
    name: "Matale",
    province: "Central",
    zone: "islandwide",
    cities: ["Matale", "Dambulla", "Sigiriya", "Ukuwela", "Galewela"],
  },
  {
    name: "Nuwara Eliya",
    province: "Central",
    zone: "islandwide",
    cities: ["Nuwara Eliya", "Hatton", "Talawakele", "Nanu Oya", "Ginigathena"],
  },
  {
    name: "Galle",
    province: "Southern",
    zone: "central_south",
    cities: ["Galle", "Unawatuna", "Hikkaduwa", "Ambalangoda", "Karapitiya", "Elpitiya", "Ahangama"],
  },
  {
    name: "Matara",
    province: "Southern",
    zone: "central_south",
    cities: ["Matara", "Weligama", "Mirissa", "Akuressa", "Dikwella", "Kamburupitiya"],
  },
  {
    name: "Hambantota",
    province: "Southern",
    zone: "islandwide",
    cities: ["Hambantota", "Tangalle", "Tissamaharama", "Ambalantota", "Beliatta"],
  },
  {
    name: "Jaffna",
    province: "Northern",
    zone: "north_east",
    cities: ["Jaffna", "Nallur", "Chavakachcheri", "Point Pedro", "Chunnakam", "Kopay"],
  },
  {
    name: "Kilinochchi",
    province: "Northern",
    zone: "north_east",
    cities: ["Kilinochchi", "Pallai", "Paranthan"],
  },
  {
    name: "Mannar",
    province: "Northern",
    zone: "north_east",
    cities: ["Mannar", "Pesalai", "Murunkan"],
  },
  {
    name: "Mullaitivu",
    province: "Northern",
    zone: "north_east",
    cities: ["Mullaitivu", "Puthukkudiyiruppu", "Oddusuddan"],
  },
  {
    name: "Vavuniya",
    province: "Northern",
    zone: "north_east",
    cities: ["Vavuniya", "Cheddikulam", "Nedunkeni"],
  },
  {
    name: "Trincomalee",
    province: "Eastern",
    zone: "north_east",
    cities: ["Trincomalee", "Kinniya", "Kantale", "Mutur", "Nilaveli"],
  },
  {
    name: "Batticaloa",
    province: "Eastern",
    zone: "north_east",
    cities: ["Batticaloa", "Kattankudy", "Eravur", "Valaichchenai", "Kalkudah"],
  },
  {
    name: "Ampara",
    province: "Eastern",
    zone: "north_east",
    cities: ["Ampara", "Kalmunai", "Akkaraipattu", "Sainthamaruthu", "Pottuvil"],
  },
  {
    name: "Kurunegala",
    province: "North Western",
    zone: "islandwide",
    cities: ["Kurunegala", "Kuliyapitiya", "Narammala", "Wariyapola", "Pannala", "Polgahawela"],
  },
  {
    name: "Puttalam",
    province: "North Western",
    zone: "islandwide",
    cities: ["Puttalam", "Chilaw", "Wennappuwa", "Marawila", "Dankotuwa", "Anamaduwa"],
  },
  {
    name: "Anuradhapura",
    province: "North Central",
    zone: "islandwide",
    cities: ["Anuradhapura", "Kekirawa", "Tambuttegama", "Mihintale", "Medawachchiya"],
  },
  {
    name: "Polonnaruwa",
    province: "North Central",
    zone: "islandwide",
    cities: ["Polonnaruwa", "Kaduruwela", "Hingurakgoda", "Medirigiriya"],
  },
  {
    name: "Badulla",
    province: "Uva",
    zone: "islandwide",
    cities: ["Badulla", "Bandarawela", "Ella", "Welimada", "Haputale", "Mahiyanganaya"],
  },
  {
    name: "Monaragala",
    province: "Uva",
    zone: "north_east",
    cities: ["Monaragala", "Wellawaya", "Bibile", "Buttala", "Kataragama"],
  },
  {
    name: "Ratnapura",
    province: "Sabaragamuwa",
    zone: "islandwide",
    cities: ["Ratnapura", "Embilipitiya", "Balangoda", "Pelmadulla", "Eheliyagoda"],
  },
  {
    name: "Kegalle",
    province: "Sabaragamuwa",
    zone: "islandwide",
    cities: ["Kegalle", "Mawanella", "Warakapola", "Rambukkana", "Ruwanwella"],
  },
];

export const BOOK_CATEGORIES = [
  "Sri Lankan Literature",
  "Fiction & Novels",
  "Academic & A/L - O/L",
  "Technology & Engineering",
  "Business & Economics",
  "Non-Fiction & History",
  "Design & Architecture",
  "Self-Development",
  "Children & Young Adult",
  "Rare & Vintage",
] as const;

export const BOOK_CONDITIONS = [
  "New Arrival",
  "Like New",
  "Pre-Loved",
  "Vintage",
] as const;

export interface CourierRates {
  sameDistrict: number;
  westernProvince: number;
  islandwide: number;
  northEast: number;
}

export const DEFAULT_COURIER_RATES: CourierRates = {
  sameDistrict: 350,
  westernProvince: 400,
  islandwide: 500,
  northEast: 600,
};

export function calculateCourierFee(
  sellerDistrict: string,
  buyerDistrict: string,
  rates: CourierRates = DEFAULT_COURIER_RATES
): { feeLkr: number; label: string; etaDays: string } {
  if (!buyerDistrict || sellerDistrict === buyerDistrict) {
    return {
      feeLkr: rates.sameDistrict,
      label: `Same-District Express (${sellerDistrict})`,
      etaDays: "1–2 business days",
    };
  }

  const sellerInfo = SRI_LANKA_DISTRICTS.find((d) => d.name === sellerDistrict);
  const buyerInfo = SRI_LANKA_DISTRICTS.find((d) => d.name === buyerDistrict);

  if (sellerInfo?.zone === "western" && buyerInfo?.zone === "western") {
    return {
      feeLkr: rates.westernProvince,
      label: "Western Province Courier",
      etaDays: "1–2 business days",
    };
  }

  if (sellerInfo?.zone === "north_east" || buyerInfo?.zone === "north_east") {
    return {
      feeLkr: rates.northEast,
      label: "Islandwide Extended Courier",
      etaDays: "3–5 business days",
    };
  }

  return {
    feeLkr: rates.islandwide,
    label: "Islandwide Standard Courier",
    etaDays: "2–4 business days",
  };
}

export function calculateOrderBreakdown(
  bookPriceLkr: number,
  sellerDistrict: string,
  buyerDistrict: string,
  commissionRate = 0.1,
  usdToLkrRate = 300,
  courierRates: CourierRates = DEFAULT_COURIER_RATES
) {
  const courier = calculateCourierFee(sellerDistrict, buyerDistrict, courierRates);
  const platformCommissionLkr = Math.round(bookPriceLkr * commissionRate);
  const sellerNetPayoutLkr = bookPriceLkr - platformCommissionLkr;
  const totalBuyerPayLkr = bookPriceLkr + courier.feeLkr;
  const totalBuyerPayUsd = Number((totalBuyerPayLkr / usdToLkrRate).toFixed(2));

  return {
    bookPriceLkr,
    courierFeeLkr: courier.feeLkr,
    courierLabel: courier.label,
    courierEta: courier.etaDays,
    commissionRate,
    platformCommissionLkr,
    sellerNetPayoutLkr,
    totalBuyerPayLkr,
    totalBuyerPayUsd,
  };
}

export function formatLkr(amount: number): string {
  return `LKR ${amount.toLocaleString("en-LK")}`;
}
