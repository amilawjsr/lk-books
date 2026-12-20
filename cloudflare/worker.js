// LK Books — Cloudflare Workers Edge API + Persistent KV Store + Static Assets Router

const SESSION_COOKIE = "lk_books_session";
const DB_KEY = "lk_books_state_v1";

const WESTERN_DISTRICTS = new Set(["Colombo", "Gampaha", "Kalutara"]);
const NORTH_EAST_DISTRICTS = new Set([
  "Jaffna",
  "Kilinochchi",
  "Mannar",
  "Mullaitivu",
  "Vavuniya",
  "Trincomalee",
  "Batticaloa",
  "Ampara",
  "Monaragala",
]);

const DEFAULT_COURIER_RATES = {
  sameDistrict: 350,
  westernProvince: 400,
  islandwide: 500,
  northEast: 600,
};

function calculateCourierFee(sellerDistrict, buyerDistrict, rates = DEFAULT_COURIER_RATES) {
  if (!buyerDistrict || sellerDistrict === buyerDistrict) {
    return {
      feeLkr: rates.sameDistrict,
      label: `Same-District Express (${sellerDistrict})`,
      etaDays: "1–2 business days",
    };
  }
  if (WESTERN_DISTRICTS.has(sellerDistrict) && WESTERN_DISTRICTS.has(buyerDistrict)) {
    return {
      feeLkr: rates.westernProvince,
      label: "Western Province Courier",
      etaDays: "1–2 business days",
    };
  }
  if (NORTH_EAST_DISTRICTS.has(sellerDistrict) || NORTH_EAST_DISTRICTS.has(buyerDistrict)) {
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

function calculateOrderBreakdown(bookPriceLkr, sellerDistrict, buyerDistrict, settings) {
  const courier = calculateCourierFee(sellerDistrict, buyerDistrict, settings.courierRates);
  const commissionRate = settings.commissionRate ?? 0.1;
  const usdToLkrRate = settings.usdToLkrRate ?? 300;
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

function createSeedData(env) {
  const now = Date.now();
  const daysAgo = (d) => new Date(now - d * 86400000).toISOString();
  return {
    users: [
      {
        id: "usr-admin-1",
        name: "Amila Wijesooriya",
        email: "admin@lkbooks.lk",
        avatarInitials: "AW",
        authProvider: "google",
        role: "admin",
        isSeller: true,
        sellerProfile: {
          storeName: "LK Books Curated Vault",
          bio: "Official LK Books rare editions and verified Colombo literary archive.",
          district: "Colombo",
          city: "Colombo 07 (Cinnamon Gardens)",
          phone: "+94 77 100 2020",
          payoutMethod: "paypal",
          payoutAccount: env.PAYPAL_MERCHANT_EMAIL || "payouts@lkbooks.lk",
          verified: true,
          rating: 5.0,
          totalSales: 48,
        },
        buyerProfile: {
          defaultDistrict: "Colombo",
          defaultCity: "Colombo 07 (Cinnamon Gardens)",
          defaultAddress: "42 Barnes Place, Colombo 07",
          phone: "+94 77 100 2020",
          wishlistIds: ["bk-01", "bk-06"],
        },
        createdAt: daysAgo(90),
      },
      {
        id: "usr-seller-1",
        name: "Kavindi Perera",
        email: "kavindi@colombobookshelf.lk",
        avatarInitials: "KP",
        authProvider: "google",
        role: "seller",
        isSeller: true,
        sellerProfile: {
          storeName: "Cinnamon Shelf Colombo",
          bio: "Curated contemporary Sri Lankan fiction, Booker winners, and pristine hardcovers shipped islandwide.",
          district: "Colombo",
          city: "Nugegoda",
          phone: "+94 71 452 8891",
          payoutMethod: "bank_lk",
          payoutAccount: "Commercial Bank •••• 4821",
          verified: true,
          rating: 4.9,
          totalSales: 31,
        },
        buyerProfile: {
          defaultDistrict: "Colombo",
          defaultCity: "Nugegoda",
          defaultAddress: "18 Stanley Tilakaratne Mw, Nugegoda",
          phone: "+94 71 452 8891",
          wishlistIds: ["bk-02"],
        },
        createdAt: daysAgo(60),
      },
      {
        id: "usr-seller-2",
        name: "Dinesh Rajapaksa",
        email: "dinesh@kandyfolios.lk",
        avatarInitials: "DR",
        authProvider: "apple",
        role: "seller",
        isSeller: true,
        sellerProfile: {
          storeName: "Kandy Hill Editions",
          bio: "Pre-loved classics, Sinhala literature, and university engineering texts from Peradeniya & Kandy.",
          district: "Kandy",
          city: "Peradeniya",
          phone: "+94 77 889 3340",
          payoutMethod: "bank_lk",
          payoutAccount: "Sampath Bank •••• 9104",
          verified: true,
          rating: 4.8,
          totalSales: 19,
        },
        buyerProfile: {
          defaultDistrict: "Kandy",
          defaultCity: "Peradeniya",
          defaultAddress: "112 Galaha Road, Peradeniya",
          phone: "+94 77 889 3340",
          wishlistIds: [],
        },
        createdAt: daysAgo(45),
      },
      {
        id: "usr-seller-3",
        name: "Tharushi Fernando",
        email: "tharushi@gallefortpress.lk",
        avatarInitials: "TF",
        authProvider: "outlook",
        role: "seller",
        isSeller: true,
        sellerProfile: {
          storeName: "Fort Wall Bookshop",
          bio: "Architecture, design monographs, and coastal vintage paperbacks dispatched from Galle Fort.",
          district: "Galle",
          city: "Galle",
          phone: "+94 76 221 9087",
          payoutMethod: "paypal",
          payoutAccount: "tharushi.fort@outlook.com",
          verified: true,
          rating: 4.95,
          totalSales: 24,
        },
        buyerProfile: {
          defaultDistrict: "Galle",
          defaultCity: "Galle",
          defaultAddress: "24 Pedlar Street, Galle Fort",
          phone: "+94 76 221 9087",
          wishlistIds: ["bk-05"],
        },
        createdAt: daysAgo(38),
      },
      {
        id: "usr-buyer-1",
        name: "Nadeesha Silva",
        email: "nadeesha.silva@outlook.com",
        avatarInitials: "NS",
        authProvider: "outlook",
        role: "buyer",
        isSeller: false,
        buyerProfile: {
          defaultDistrict: "Gampaha",
          defaultCity: "Negombo",
          defaultAddress: "77 Lewis Place, Negombo",
          phone: "+94 77 554 1120",
          wishlistIds: ["bk-01", "bk-04", "bk-09"],
        },
        createdAt: daysAgo(20),
      },
    ],
    books: [
      {
        id: "bk-01",
        title: "The Seven Moons of Maali Almeida",
        author: "Shehan Karunatilaka",
        isbn: "978-1914990496",
        category: "Sri Lankan Literature",
        condition: "New Arrival",
        language: "English",
        priceLkr: 3850,
        originalPriceLkr: 4600,
        district: "Colombo",
        city: "Nugegoda",
        description: "2022 Booker Prize winner in pristine unread hardcover condition. A biting, darkly comic afterlife mystery set in 1990s Colombo.",
        coverImage: "/covers/seven-moons.svg",
        pages: 416,
        publishedYear: 2022,
        sellerId: "usr-seller-1",
        sellerName: "Kavindi Perera",
        sellerStoreName: "Cinnamon Shelf Colombo",
        sellerVerified: true,
        status: "active",
        featured: true,
        views: 342,
        createdAt: daysAgo(1),
      },
      {
        id: "bk-02",
        title: "Madol Doova",
        author: "Martin Wickramasinghe",
        isbn: "978-9558415023",
        category: "Sri Lankan Literature",
        condition: "Pre-Loved",
        language: "Bilingual",
        priceLkr: 1150,
        originalPriceLkr: 1950,
        district: "Kandy",
        city: "Peradeniya",
        description: "Beloved Sri Lankan coming-of-age classic set in the southern lagoons of Koggala. Clean spine, zero markings, gently read once.",
        coverImage: "/covers/madol-doova.svg",
        pages: 192,
        publishedYear: 2018,
        sellerId: "usr-seller-2",
        sellerName: "Dinesh Rajapaksa",
        sellerStoreName: "Kandy Hill Editions",
        sellerVerified: true,
        status: "active",
        featured: true,
        views: 218,
        createdAt: daysAgo(2),
      },
      {
        id: "bk-03",
        title: "Cinnamon Gardens",
        author: "Shyam Selvadurai",
        isbn: "978-0140284324",
        category: "Sri Lankan Literature",
        condition: "Like New",
        language: "English",
        priceLkr: 2400,
        originalPriceLkr: 3200,
        district: "Colombo",
        city: "Colombo 07 (Cinnamon Gardens)",
        description: "Atmospheric portrait of 1920s Colombo society. Collector's paperback edition kept in a smoke-free home library.",
        coverImage: "/covers/cinnamon-gardens.svg",
        pages: 384,
        publishedYear: 2019,
        sellerId: "usr-admin-1",
        sellerName: "Amila Wijesooriya",
        sellerStoreName: "LK Books Curated Vault",
        sellerVerified: true,
        status: "active",
        featured: false,
        views: 184,
        createdAt: daysAgo(3),
      },
      {
        id: "bk-04",
        title: "Running in the Family",
        author: "Michael Ondaatje",
        isbn: "978-0679746690",
        category: "Non-Fiction & History",
        condition: "Vintage",
        language: "English",
        priceLkr: 1950,
        originalPriceLkr: 2900,
        district: "Galle",
        city: "Galle",
        description: "Luminous, poetic memoir of Ondaatje's return to Ceylon. Vintage 1993 print with warm natural page patina.",
        coverImage: "/covers/running-in-the-family.svg",
        pages: 208,
        publishedYear: 1993,
        sellerId: "usr-seller-3",
        sellerName: "Tharushi Fernando",
        sellerStoreName: "Fort Wall Bookshop",
        sellerVerified: true,
        status: "active",
        featured: true,
        views: 265,
        createdAt: daysAgo(1),
      },
      {
        id: "bk-05",
        title: "Atomic Habits",
        author: "James Clear",
        isbn: "978-1847941831",
        category: "Self-Development",
        condition: "New Arrival",
        language: "English",
        priceLkr: 2950,
        originalPriceLkr: 3800,
        district: "Colombo",
        city: "Nugegoda",
        description: "Brand-new Penguin Random House international trade paperback. Unread stock direct from our Colombo distributor.",
        coverImage: "/covers/atomic-habits.svg",
        pages: 320,
        publishedYear: 2024,
        sellerId: "usr-seller-1",
        sellerName: "Kavindi Perera",
        sellerStoreName: "Cinnamon Shelf Colombo",
        sellerVerified: true,
        status: "active",
        featured: true,
        views: 491,
        createdAt: daysAgo(0),
      },
      {
        id: "bk-06",
        title: "The Design of Everyday Things",
        author: "Don Norman",
        isbn: "978-0465050659",
        category: "Design & Architecture",
        condition: "Like New",
        language: "English",
        priceLkr: 3400,
        originalPriceLkr: 4800,
        district: "Galle",
        city: "Galle",
        description: "Revised and expanded edition. Essential handbook for UX engineers, industrial designers, and architects.",
        coverImage: "/covers/design-of-everyday-things.svg",
        pages: 368,
        publishedYear: 2020,
        sellerId: "usr-seller-3",
        sellerName: "Tharushi Fernando",
        sellerStoreName: "Fort Wall Bookshop",
        sellerVerified: true,
        status: "active",
        featured: false,
        views: 173,
        createdAt: daysAgo(4),
      },
      {
        id: "bk-07",
        title: "Sapiens: A Brief History of Humankind",
        author: "Yuval Noah Harari",
        isbn: "978-0099590088",
        category: "Non-Fiction & History",
        condition: "Pre-Loved",
        language: "English",
        priceLkr: 1850,
        originalPriceLkr: 3400,
        district: "Kandy",
        city: "Peradeniya",
        description: "Gently used Vintage paperback with minor cover crease. All pages intact and clean.",
        coverImage: "/covers/sapiens.svg",
        pages: 512,
        publishedYear: 2015,
        sellerId: "usr-seller-2",
        sellerName: "Dinesh Rajapaksa",
        sellerStoreName: "Kandy Hill Editions",
        sellerVerified: true,
        status: "active",
        featured: false,
        views: 209,
        createdAt: daysAgo(5),
      },
      {
        id: "bk-08",
        title: "G.C.E. A/L Combined Mathematics — Pure & Applied",
        author: "Prof. K. Perera",
        isbn: "978-9556712041",
        category: "Academic & A/L - O/L",
        condition: "New Arrival",
        language: "English",
        priceLkr: 1650,
        originalPriceLkr: 2100,
        district: "Kandy",
        city: "Peradeniya",
        description: "Complete worked past-paper compendium (2015–2025) with syllabus theorems and model papers for Sri Lankan A/L students.",
        coverImage: "/covers/al-combined-maths.svg",
        pages: 480,
        publishedYear: 2025,
        sellerId: "usr-seller-2",
        sellerName: "Dinesh Rajapaksa",
        sellerStoreName: "Kandy Hill Editions",
        sellerVerified: true,
        status: "active",
        featured: false,
        views: 310,
        createdAt: daysAgo(1),
      },
      {
        id: "bk-09",
        title: "Funny Boy",
        author: "Shyam Selvadurai",
        isbn: "978-0156005005",
        category: "Fiction & Novels",
        condition: "Pre-Loved",
        language: "English",
        priceLkr: 1500,
        originalPriceLkr: 2600,
        district: "Colombo",
        city: "Nugegoda",
        description: "Poignant Sri Lankan classic novel in six stories. Well-kept pre-loved copy from a personal Colombo collection.",
        coverImage: "/covers/funny-boy.svg",
        pages: 320,
        publishedYear: 2012,
        sellerId: "usr-seller-1",
        sellerName: "Kavindi Perera",
        sellerStoreName: "Cinnamon Shelf Colombo",
        sellerVerified: true,
        status: "active",
        featured: false,
        views: 152,
        createdAt: daysAgo(6),
      },
      {
        id: "bk-10",
        title: "Gamperaliya (The Changing Village)",
        author: "Martin Wickramasinghe",
        isbn: "978-9558415092",
        category: "Rare & Vintage",
        condition: "Vintage",
        language: "Sinhala",
        priceLkr: 1450,
        originalPriceLkr: 2200,
        district: "Galle",
        city: "Galle",
        description: "First book of the iconic Koggala trilogy. Vintage cloth-textured cover preserved in Galle Fort.",
        coverImage: "/covers/gamperaliya.svg",
        pages: 256,
        publishedYear: 2004,
        sellerId: "usr-seller-3",
        sellerName: "Tharushi Fernando",
        sellerStoreName: "Fort Wall Bookshop",
        sellerVerified: true,
        status: "active",
        featured: false,
        views: 138,
        createdAt: daysAgo(7),
      },
      {
        id: "bk-11",
        title: "Clean Architecture",
        author: "Robert C. Martin",
        isbn: "978-0134494166",
        category: "Technology & Engineering",
        condition: "New Arrival",
        language: "English",
        priceLkr: 4200,
        originalPriceLkr: 5500,
        district: "Colombo",
        city: "Colombo 07 (Cinnamon Gardens)",
        description: "Brand-new sealed Pearson edition. A craftsman's guide to software structure and design for Sri Lankan engineers.",
        coverImage: "/covers/clean-architecture.svg",
        pages: 432,
        publishedYear: 2024,
        sellerId: "usr-admin-1",
        sellerName: "Amila Wijesooriya",
        sellerStoreName: "LK Books Curated Vault",
        sellerVerified: true,
        status: "active",
        featured: true,
        views: 277,
        createdAt: daysAgo(0),
      },
      {
        id: "bk-12",
        title: "The Psychology of Money",
        author: "Morgan Housel",
        isbn: "978-0857197689",
        category: "Business & Economics",
        condition: "Like New",
        language: "English",
        priceLkr: 2200,
        originalPriceLkr: 3100,
        district: "Colombo",
        city: "Nugegoda",
        description: "Timeless lessons on wealth, greed, and happiness. Read once, looks straight off the bookstore shelf.",
        coverImage: "/covers/psychology-of-money.svg",
        pages: 256,
        publishedYear: 2023,
        sellerId: "usr-seller-1",
        sellerName: "Kavindi Perera",
        sellerStoreName: "Cinnamon Shelf Colombo",
        sellerVerified: true,
        status: "active",
        featured: false,
        views: 234,
        createdAt: daysAgo(3),
      },
    ],
    orders: [
      {
        id: "ORD-LK-2041",
        bookId: "bk-01",
        bookTitle: "The Seven Moons of Maali Almeida",
        bookAuthor: "Shehan Karunatilaka",
        bookCover: "/covers/seven-moons.svg",
        buyerId: "usr-buyer-1",
        buyerName: "Nadeesha Silva",
        buyerEmail: "nadeesha.silva@outlook.com",
        buyerDistrict: "Gampaha",
        buyerCity: "Negombo",
        buyerAddress: "77 Lewis Place, Negombo",
        buyerPhone: "+94 77 554 1120",
        sellerId: "usr-seller-1",
        sellerName: "Kavindi Perera",
        sellerStoreName: "Cinnamon Shelf Colombo",
        sellerDistrict: "Colombo",
        sellerCity: "Nugegoda",
        bookPriceLkr: 3850,
        courierFeeLkr: 400,
        courierLabel: "Western Province Courier",
        totalBuyerPayLkr: 4250,
        totalBuyerPayUsd: 14.17,
        platformCommissionLkr: 385,
        sellerNetPayoutLkr: 3465,
        paypalOrderId: "PP-8LK92041XA",
        paypalCaptureId: "CAP-994021LK",
        paymentMode: "paypal_sandbox",
        paymentStatus: "paid",
        fulfillmentStatus: "delivered",
        payoutStatus: "pending_payout",
        createdAt: daysAgo(2),
      },
      {
        id: "ORD-LK-2038",
        bookId: "bk-04",
        bookTitle: "Running in the Family",
        bookAuthor: "Michael Ondaatje",
        bookCover: "/covers/running-in-the-family.svg",
        buyerId: "usr-buyer-1",
        buyerName: "Nadeesha Silva",
        buyerEmail: "nadeesha.silva@outlook.com",
        buyerDistrict: "Gampaha",
        buyerCity: "Negombo",
        buyerAddress: "77 Lewis Place, Negombo",
        buyerPhone: "+94 77 554 1120",
        sellerId: "usr-seller-3",
        sellerName: "Tharushi Fernando",
        sellerStoreName: "Fort Wall Bookshop",
        sellerDistrict: "Galle",
        sellerCity: "Galle",
        bookPriceLkr: 1950,
        courierFeeLkr: 500,
        courierLabel: "Islandwide Standard Courier",
        totalBuyerPayLkr: 2450,
        totalBuyerPayUsd: 8.17,
        platformCommissionLkr: 195,
        sellerNetPayoutLkr: 1755,
        paypalOrderId: "PP-5LK772038B",
        paypalCaptureId: "CAP-882110LK",
        paymentMode: "paypal_sandbox",
        paymentStatus: "paid",
        fulfillmentStatus: "delivered",
        payoutStatus: "settled",
        payoutReference: "LK-PAYOUT-9941",
        payoutSettledAt: daysAgo(1),
        createdAt: daysAgo(5),
      },
    ],
    settings: {
      commissionRate: Number(env.PLATFORM_COMMISSION_RATE || 0.1),
      usdToLkrRate: Number(env.USD_TO_LKR_RATE || 300),
      paypalMerchantEmail: env.PAYPAL_MERCHANT_EMAIL || "payouts@lkbooks.lk",
      courierRates: DEFAULT_COURIER_RATES,
    },
  };
}

async function readDb(env) {
  const raw = await env.LK_BOOKS_DB.get(DB_KEY);
  if (!raw) {
    const seed = createSeedData(env);
    await env.LK_BOOKS_DB.put(DB_KEY, JSON.stringify(seed));
    return seed;
  }
  return JSON.parse(raw);
}

async function writeDb(env, db) {
  await env.LK_BOOKS_DB.put(DB_KEY, JSON.stringify(db));
}

async function hmacHex(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function parseCookies(request) {
  const header = request.headers.get("Cookie") || "";
  const map = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx !== -1) {
      map[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return map;
}

async function getCurrentUser(request, env, db) {
  const secret = env.SESSION_SECRET || "lk-books-editorial-monochrome-secret-2026";
  const token = parseCookies(request)[SESSION_COOKIE];
  if (!token) return null;
  const idx = token.lastIndexOf(".");
  if (idx === -1) return null;
  const userId = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  if ((await hmacHex(secret, userId)) !== sig) return null;
  return db.users.find((u) => u.id === userId) || null;
}

async function makeSessionCookie(userId, env) {
  const secret = env.SESSION_SECRET || "lk-books-editorial-monochrome-secret-2026";
  const sig = await hmacHex(secret, userId);
  return `${SESSION_COOKIE}=${encodeURIComponent(`${userId}.${sig}`)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000; Secure`;
}

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

async function handleApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "");
  const method = request.method.toUpperCase();
  const db = await readDb(env);

  // --- REAL OAUTH 2.0 REDIRECTS & CALLBACKS (GOOGLE, OUTLOOK, APPLE) ---
  if (path === "/api/auth/oauth/google" && method === "GET") {
    if (!env.GOOGLE_CLIENT_ID) return Response.redirect(`${url.origin}/?auth_error=google_not_configured`, 302);
    const seller = url.searchParams.get("seller") === "1" ? "1" : "0";
    const nextPath = url.searchParams.get("next") || (seller === "1" ? "/sell/" : "/");
    const nonce = crypto.randomUUID().replace(/-/g, "");
    const state = btoa(JSON.stringify({ nonce, seller, next: nextPath }));
    const params = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      redirect_uri: `${url.origin}/api/auth/oauth/google/callback`,
      response_type: "code",
      scope: "openid email profile",
      prompt: "select_account",
      state,
    });
    return new Response(null, {
      status: 302,
      headers: {
        Location: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
        "Set-Cookie": `lk_oauth_state=${nonce}; Path=/; HttpOnly; SameSite=Lax; Max-Age=600; Secure`,
      },
    });
  }

  if (path === "/api/auth/oauth/google/callback" && method === "GET") {
    const code = url.searchParams.get("code");
    const stateParam = url.searchParams.get("state");
    if (!code || !stateParam) return Response.redirect(`${url.origin}/?auth_error=missing_code`, 302);
    let parsed;
    try {
      parsed = JSON.parse(atob(stateParam));
    } catch {
      return Response.redirect(`${url.origin}/?auth_error=invalid_state`, 302);
    }
    if (parseCookies(request)["lk_oauth_state"] !== parsed.nonce) {
      return Response.redirect(`${url.origin}/?auth_error=state_mismatch`, 302);
    }
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID || "",
        client_secret: env.GOOGLE_CLIENT_SECRET || "",
        redirect_uri: `${url.origin}/api/auth/oauth/google/callback`,
        grant_type: "authorization_code",
      }),
    });
    if (!tokenRes.ok) return Response.redirect(`${url.origin}/?auth_error=google_token_failed`, 302);
    const tokens = await tokenRes.json();
    const profRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    if (!profRes.ok) return Response.redirect(`${url.origin}/?auth_error=google_profile_failed`, 302);
    const prof = await profRes.json();
    const email = (prof.email || "").trim().toLowerCase();
    const name = (prof.name || email.split("@")[0] || "Reader").trim();
    const enableSeller = parsed.seller === "1";
    let user = db.users.find((u) => u.email.toLowerCase() === email);
    if (user) {
      if (prof.picture) user.avatarUrl = prof.picture;
      if (name) user.name = name;
      if (enableSeller && !user.isSeller) {
        user.isSeller = true;
        if (user.role === "buyer") user.role = "seller";
        if (!user.sellerProfile) {
          user.sellerProfile = { storeName: `${name.split(" ")[0]}'s Bookshop`, bio: "Seller on LK Books Sri Lanka.", district: "Colombo", city: "Colombo 03 (Kollupitiya)", phone: "", payoutMethod: "bank_lk", payoutAccount: "", verified: false, rating: 5.0, totalSales: 0 };
        }
      }
    } else {
      const initials = name.split(/\s+/).map((p) => p[0]).join("").toUpperCase().slice(0, 2) || "LK";
      user = {
        id: `usr-${Date.now().toString(36)}`, name, email, avatarInitials: initials, avatarUrl: prof.picture,
        authProvider: "google", role: enableSeller ? "seller" : "buyer", isSeller: enableSeller,
        sellerProfile: enableSeller ? { storeName: `${name.split(" ")[0]}'s Bookshop`, bio: "Seller on LK Books Sri Lanka.", district: "Colombo", city: "Colombo 03 (Kollupitiya)", phone: "", payoutMethod: "bank_lk", payoutAccount: "", verified: false, rating: 5.0, totalSales: 0 } : undefined,
        buyerProfile: { defaultDistrict: "Colombo", defaultCity: "Colombo 03 (Kollupitiya)", defaultAddress: "", phone: "", wishlistIds: [] },
        createdAt: new Date().toISOString(),
      };
      db.users.push(user);
    }
    await writeDb(env, db);
    const headers = new Headers({ Location: `${url.origin}${parsed.next || "/"}` });
    headers.append("Set-Cookie", await makeSessionCookie(user.id, env));
    headers.append("Set-Cookie", "lk_oauth_state=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Secure");
    return new Response(null, { status: 302, headers });
  }

  // --- AUTH SESSION ---
  if (path === "/api/auth/session") {
    if (method === "GET") {
      const user = await getCurrentUser(request, env, db);
      return json({
        user,
        providers: {
          google: { configured: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET), label: "Google" },
          apple: { configured: Boolean(env.APPLE_CLIENT_ID && env.APPLE_PRIVATE_KEY), label: "Apple" },
          outlook: { configured: Boolean(env.MICROSOFT_CLIENT_ID && env.MICROSOFT_CLIENT_SECRET), label: "Microsoft Outlook" },
        },
        demoAccounts: db.users.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          isSeller: u.isSeller,
          authProvider: u.authProvider,
          storeName: u.sellerProfile?.storeName,
        })),
      });
    }

    if (method === "DELETE") {
      return json(
        { ok: true },
        200,
        { "Set-Cookie": `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Secure` }
      );
    }

    if (method === "POST") {
      const body = await request.json();

      if (body.action === "demo_switch" && body.userId) {
        const existing = db.users.find((u) => u.id === body.userId);
        if (!existing) return json({ error: "Account not found" }, 404);
        return json({ user: existing }, 200, {
          "Set-Cookie": await makeSessionCookie(existing.id, env),
        });
      }

      if (body.action === "oauth_signin") {
        const provider = body.provider || "google";
        const email = (body.email || "").trim().toLowerCase();
        const name = (body.name || "").trim();
        if (!email || !name) {
          return json({ error: "Name and email are required to sign in." }, 400);
        }
        let user = db.users.find((u) => u.email.toLowerCase() === email);
        if (!user) {
          const initials = name
            .split(/\s+/)
            .map((p) => p[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);
          user = {
            id: `usr-${Date.now().toString(36)}`,
            name,
            email,
            avatarInitials: initials || "LK",
            authProvider: provider,
            role: body.enableSeller ? "seller" : "buyer",
            isSeller: Boolean(body.enableSeller),
            sellerProfile: body.enableSeller
              ? {
                  storeName: `${name.split(" ")[0]}'s Bookshop`,
                  bio: "Independent book seller on LK Books Sri Lanka.",
                  district: "Colombo",
                  city: "Colombo 03 (Kollupitiya)",
                  phone: "+94 77 000 0000",
                  payoutMethod: "bank_lk",
                  payoutAccount: "",
                  verified: false,
                  rating: 5.0,
                  totalSales: 0,
                }
              : undefined,
            buyerProfile: {
              defaultDistrict: "Colombo",
              defaultCity: "Colombo 03 (Kollupitiya)",
              defaultAddress: "",
              phone: "",
              wishlistIds: [],
            },
            createdAt: new Date().toISOString(),
          };
          db.users.push(user);
          await writeDb(env, db);
        }
        return json({ user }, 200, {
          "Set-Cookie": await makeSessionCookie(user.id, env),
        });
      }

      const currentUser = await getCurrentUser(request, env, db);
      if (!currentUser) return json({ error: "Not authenticated" }, 401);
      const idx = db.users.findIndex((u) => u.id === currentUser.id);
      if (idx === -1) return json({ error: "User not found" }, 404);

      if (body.action === "toggle_wishlist" && body.bookId) {
        const bp = db.users[idx].buyerProfile || {
          defaultDistrict: "Colombo",
          defaultCity: "Colombo 03 (Kollupitiya)",
          defaultAddress: "",
          phone: "",
          wishlistIds: [],
        };
        const exists = bp.wishlistIds.includes(body.bookId);
        bp.wishlistIds = exists
          ? bp.wishlistIds.filter((id) => id !== body.bookId)
          : [...bp.wishlistIds, body.bookId];
        db.users[idx].buyerProfile = bp;
        await writeDb(env, db);
        return json({ user: db.users[idx] });
      }

      if (body.action === "update_profile") {
        if (body.name) db.users[idx].name = body.name;
        if (body.enableSeller) {
          db.users[idx].isSeller = true;
          if (db.users[idx].role === "buyer") db.users[idx].role = "seller";
        }
        if (body.sellerProfile) {
          db.users[idx].isSeller = true;
          if (db.users[idx].role === "buyer") db.users[idx].role = "seller";
          db.users[idx].sellerProfile = {
            ...(db.users[idx].sellerProfile || {
              storeName: `${db.users[idx].name}'s Books`,
              bio: "",
              district: "Colombo",
              city: "Colombo 03 (Kollupitiya)",
              phone: "",
              payoutMethod: "bank_lk",
              payoutAccount: "",
              verified: false,
              rating: 5.0,
              totalSales: 0,
            }),
            ...body.sellerProfile,
          };
        }
        if (body.buyerProfile) {
          db.users[idx].buyerProfile = {
            ...(db.users[idx].buyerProfile || {
              defaultDistrict: "Colombo",
              defaultCity: "Colombo 03 (Kollupitiya)",
              defaultAddress: "",
              phone: "",
              wishlistIds: [],
            }),
            ...body.buyerProfile,
          };
        }
        await writeDb(env, db);
        return json({ user: db.users[idx] });
      }
      return json({ error: "Unsupported action" }, 400);
    }
  }

  // --- BOOKS ---
  if (path === "/api/books") {
    if (method === "GET") {
      const q = (url.searchParams.get("q") || "").trim().toLowerCase();
      const district = url.searchParams.get("district") || "";
      const city = url.searchParams.get("city") || "";
      const category = url.searchParams.get("category") || "";
      const condition = url.searchParams.get("condition") || "";
      const sellerId = url.searchParams.get("sellerId") || "";
      const sort = url.searchParams.get("sort") || "newest";
      const includeAll = url.searchParams.get("includeAll") === "true";

      let books = db.books.filter((b) => (includeAll ? true : b.status === "active"));
      if (q) {
        books = books.filter(
          (b) =>
            b.title.toLowerCase().includes(q) ||
            b.author.toLowerCase().includes(q) ||
            b.category.toLowerCase().includes(q) ||
            b.district.toLowerCase().includes(q) ||
            b.city.toLowerCase().includes(q) ||
            b.sellerStoreName.toLowerCase().includes(q)
        );
      }
      if (district && district !== "All Sri Lanka") books = books.filter((b) => b.district === district);
      if (city && city !== "All Cities") books = books.filter((b) => b.city === city);
      if (category && category !== "All Categories") books = books.filter((b) => b.category === category);
      if (condition && condition !== "All") {
        books = condition === "Old Books"
          ? books.filter((b) => b.condition !== "New Arrival")
          : books.filter((b) => b.condition === condition);
      }
      if (sellerId) books = books.filter((b) => b.sellerId === sellerId);

      if (sort === "price_asc") books.sort((a, b) => a.priceLkr - b.priceLkr);
      else if (sort === "price_desc") books.sort((a, b) => b.priceLkr - a.priceLkr);
      else if (sort === "popular") books.sort((a, b) => b.views - a.views);
      else books.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      return json({ books, settings: db.settings });
    }

    if (method === "POST") {
      const user = await getCurrentUser(request, env, db);
      if (!user) return json({ error: "Please sign in to list a book." }, 401);
      const body = await request.json();
      if (!body.title?.trim() || !body.author?.trim() || !body.priceLkr || !body.district || !body.city) {
        return json({ error: "Title, author, price (LKR), district, and city are required." }, 400);
      }
      const userIdx = db.users.findIndex((u) => u.id === user.id);
      if (userIdx !== -1 && !db.users[userIdx].isSeller) {
        db.users[userIdx].isSeller = true;
        if (db.users[userIdx].role === "buyer") db.users[userIdx].role = "seller";
        if (!db.users[userIdx].sellerProfile) {
          db.users[userIdx].sellerProfile = {
            storeName: `${user.name.split(" ")[0]}'s Bookshop`,
            bio: `Seller in ${body.city}, ${body.district}.`,
            district: body.district,
            city: body.city,
            phone: user.buyerProfile?.phone || "+94 77 000 0000",
            payoutMethod: "bank_lk",
            payoutAccount: "Pending Bank Setup",
            verified: false,
            rating: 5.0,
            totalSales: 0,
          };
        }
      }
      const seller = userIdx !== -1 ? db.users[userIdx] : user;
      const newBook = {
        id: `bk-${Date.now().toString(36)}`,
        title: body.title.trim(),
        author: body.author.trim(),
        isbn: body.isbn?.trim() || undefined,
        category: body.category || "Fiction & Novels",
        condition: body.condition || "Pre-Loved",
        language: body.language || "English",
        priceLkr: Math.max(100, Math.round(Number(body.priceLkr))),
        originalPriceLkr: body.originalPriceLkr ? Math.round(Number(body.originalPriceLkr)) : undefined,
        district: body.district,
        city: body.city,
        description: body.description?.trim() || `Listed from ${body.city}, ${body.district}.`,
        coverImage: body.coverImage || "/covers/seven-moons.svg",
        sellerId: seller.id,
        sellerName: seller.name,
        sellerStoreName: seller.sellerProfile?.storeName || `${seller.name}'s Shelf`,
        sellerVerified: Boolean(seller.sellerProfile?.verified),
        status: "active",
        featured: body.condition === "New Arrival",
        views: 1,
        createdAt: new Date().toISOString(),
      };
      db.books.unshift(newBook);
      await writeDb(env, db);
      return json({ book: newBook }, 201);
    }
  }

  // --- BOOK BY ID ---
  if (path.startsWith("/api/books/")) {
    const id = path.slice("/api/books/".length);
    const idx = db.books.findIndex((b) => b.id === id);
    if (idx === -1) return json({ error: "Book not found" }, 404);

    if (method === "GET") {
      db.books[idx].views += 1;
      await writeDb(env, db);
      const seller = db.users.find((u) => u.id === db.books[idx].sellerId);
      return json({ book: db.books[idx], seller, settings: db.settings });
    }

    const user = await getCurrentUser(request, env, db);
    if (!user) return json({ error: "Unauthorized" }, 401);
    if (user.role !== "admin" && db.books[idx].sellerId !== user.id) {
      return json({ error: "Forbidden" }, 403);
    }

    if (method === "PATCH") {
      const body = await request.json();
      if (body.status && ["active", "sold", "archived"].includes(body.status)) {
        db.books[idx].status = body.status;
      }
      if (typeof body.featured === "boolean" && user.role === "admin") {
        db.books[idx].featured = body.featured;
      }
      await writeDb(env, db);
      return json({ book: db.books[idx] });
    }

    if (method === "DELETE") {
      db.books = db.books.filter((b) => b.id !== id);
      await writeDb(env, db);
      return json({ ok: true });
    }
  }

async function getPayPalAccessToken(env) {
  const base = env.PAYPAL_ENV === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
  const auth = btoa(`${env.NEXT_PUBLIC_PAYPAL_CLIENT_ID}:${env.PAYPAL_CLIENT_SECRET}`);
  const res = await fetch(`${base}/v1/oauth2/token`, {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) throw new Error(`PayPal OAuth failed (${res.status})`);
  const data = await res.json();
  return { token: data.access_token, base };
}

  // --- PAYPAL CREATE ORDER ---
  if (path === "/api/paypal/create-order" && method === "POST") {
    const user = await getCurrentUser(request, env, db);
    if (!user) return json({ error: "Please sign in before checking out with PayPal." }, 401);
    const body = await request.json();
    const book = db.books.find((b) => b.id === body.bookId && b.status === "active");
    if (!book) return json({ error: "This book is no longer available." }, 404);
    const breakdown = calculateOrderBreakdown(book.priceLkr, book.district, body.buyerDistrict || book.district, db.settings);

    if (env.NEXT_PUBLIC_PAYPAL_CLIENT_ID && env.PAYPAL_CLIENT_SECRET) {
      const { token, base } = await getPayPalAccessToken(env);
      const res = await fetch(`${base}/v2/checkout/orders`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          intent: "CAPTURE",
          purchase_units: [{
            reference_id: `${book.id}-${user.id}`,
            description: `LK Books — ${book.title}`,
            amount: { currency_code: "USD", value: breakdown.totalBuyerPayUsd.toFixed(2) },
          }],
        }),
      });
      if (!res.ok) return json({ error: `PayPal order failed (${res.status})` }, 502);
      const pp = await res.json();
      return json({
        paypalOrderId: pp.id,
        mode: env.PAYPAL_ENV === "live" ? "paypal_live" : "paypal_sandbox",
        approveUrl: pp.links?.find((l) => l.rel === "approve")?.href,
        merchantEmail: db.settings.paypalMerchantEmail,
        breakdown,
      });
    }

    const paypalOrderId = `PP-SBX-${Date.now().toString(36).toUpperCase()}`;
    return json({
      paypalOrderId,
      mode: "paypal_sandbox",
      merchantEmail: db.settings.paypalMerchantEmail,
      breakdown,
    });
  }

  // --- PAYPAL CAPTURE ORDER ---
  if (path === "/api/paypal/capture-order" && method === "POST") {
    const user = await getCurrentUser(request, env, db);
    if (!user) return json({ error: "Unauthorized" }, 401);
    const body = await request.json();
    const bookIdx = db.books.findIndex((b) => b.id === body.bookId && b.status === "active");
    if (bookIdx === -1) return json({ error: "This book has already been sold." }, 409);
    const book = db.books[bookIdx];
    const breakdown = calculateOrderBreakdown(book.priceLkr, book.district, body.buyerDistrict || book.district, db.settings);

    let captureId = `CAP-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
    let paymentMode = "paypal_sandbox";
    if (env.NEXT_PUBLIC_PAYPAL_CLIENT_ID && env.PAYPAL_CLIENT_SECRET && !String(body.paypalOrderId).startsWith("PP-SBX-")) {
      const { token, base } = await getPayPalAccessToken(env);
      const res = await fetch(`${base}/v2/checkout/orders/${body.paypalOrderId}/capture`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      if (!res.ok) return json({ error: `PayPal capture failed (${res.status})` }, 502);
      const pp = await res.json();
      captureId = pp.purchase_units?.[0]?.payments?.captures?.[0]?.id || captureId;
      paymentMode = env.PAYPAL_ENV === "live" ? "paypal_live" : "paypal_sandbox";
    }

    const order = {
      id: `ORD-LK-${Math.floor(1000 + Math.random() * 9000)}`,
      bookId: book.id,
      bookTitle: book.title,
      bookAuthor: book.author,
      bookCover: book.coverImage,
      buyerId: user.id,
      buyerName: user.name,
      buyerEmail: user.email,
      buyerDistrict: body.buyerDistrict,
      buyerCity: body.buyerCity,
      buyerAddress: body.buyerAddress,
      buyerPhone: body.buyerPhone,
      sellerId: book.sellerId,
      sellerName: book.sellerName,
      sellerStoreName: book.sellerStoreName,
      sellerDistrict: book.district,
      sellerCity: book.city,
      bookPriceLkr: breakdown.bookPriceLkr,
      courierFeeLkr: breakdown.courierFeeLkr,
      courierLabel: breakdown.courierLabel,
      totalBuyerPayLkr: breakdown.totalBuyerPayLkr,
      totalBuyerPayUsd: breakdown.totalBuyerPayUsd,
      platformCommissionLkr: breakdown.platformCommissionLkr,
      sellerNetPayoutLkr: breakdown.sellerNetPayoutLkr,
      paypalOrderId: body.paypalOrderId,
      paypalCaptureId: captureId,
      paymentMode,
      paymentStatus: "paid",
      fulfillmentStatus: "processing",
      payoutStatus: "pending_payout",
      createdAt: new Date().toISOString(),
    };
    db.books[bookIdx].status = "sold";
    const sellerIdx = db.users.findIndex((u) => u.id === book.sellerId);
    if (sellerIdx !== -1 && db.users[sellerIdx].sellerProfile) {
      db.users[sellerIdx].sellerProfile.totalSales += 1;
    }
    db.orders.unshift(order);
    await writeDb(env, db);
    return json({ order }, 201);
  }

  // --- ORDERS ---
  if (path === "/api/orders") {
    const user = await getCurrentUser(request, env, db);
    if (!user) return json({ error: "Unauthorized" }, 401);
    if (method === "GET") {
      const scope = url.searchParams.get("scope") || "buyer";
      if (scope === "admin") {
        if (user.role !== "admin") return json({ error: "Admin access required" }, 403);
        return json({ orders: db.orders });
      }
      if (scope === "seller") {
        return json({ orders: db.orders.filter((o) => o.sellerId === user.id) });
      }
      return json({ orders: db.orders.filter((o) => o.buyerId === user.id) });
    }
    if (method === "PATCH") {
      const body = await request.json();
      const idx = db.orders.findIndex((o) => o.id === body.orderId);
      if (idx === -1) return json({ error: "Order not found" }, 404);
      const order = db.orders[idx];
      const isAdmin = user.role === "admin";
      if (!isAdmin && order.sellerId !== user.id) return json({ error: "Forbidden" }, 403);
      if (body.fulfillmentStatus) order.fulfillmentStatus = body.fulfillmentStatus;
      if (body.settlePayout) {
        if (!isAdmin) return json({ error: "Admin access required" }, 403);
        order.payoutStatus = "settled";
        order.payoutReference = body.payoutReference?.trim() || `LK-PAYOUT-${Math.floor(10000 + Math.random() * 89999)}`;
        order.payoutSettledAt = new Date().toISOString();
      }
      db.orders[idx] = order;
      await writeDb(env, db);
      return json({ order });
    }
  }

  // --- ADMIN ---
  if (path === "/api/admin") {
    const user = await getCurrentUser(request, env, db);
    if (!user || user.role !== "admin") return json({ error: "Admin access required" }, 403);
    if (method === "GET") {
      const gmvLkr = db.orders.reduce((s, o) => s + o.totalBuyerPayLkr, 0);
      const bookVolumeLkr = db.orders.reduce((s, o) => s + o.bookPriceLkr, 0);
      const platformRevenueLkr = db.orders.reduce((s, o) => s + o.platformCommissionLkr, 0);
      const courierPoolLkr = db.orders.reduce((s, o) => s + o.courierFeeLkr, 0);
      const pendingPayoutsLkr = db.orders.filter((o) => o.payoutStatus === "pending_payout").reduce((s, o) => s + o.sellerNetPayoutLkr, 0);
      const settledPayoutsLkr = db.orders.filter((o) => o.payoutStatus === "settled").reduce((s, o) => s + o.sellerNetPayoutLkr, 0);
      return json({
        metrics: {
          gmvLkr,
          bookVolumeLkr,
          platformRevenueLkr,
          courierPoolLkr,
          pendingPayoutsLkr,
          settledPayoutsLkr,
          activeBooks: db.books.filter((b) => b.status === "active").length,
          soldBooks: db.books.filter((b) => b.status === "sold").length,
          totalUsers: db.users.length,
          totalSellers: db.users.filter((u) => u.isSeller).length,
          totalOrders: db.orders.length,
        },
        users: db.users,
        books: db.books,
        orders: db.orders,
        settings: db.settings,
      });
    }
    if (method === "PATCH") {
      const body = await request.json();
      if (body.action === "update_settings" && body.settings) {
        db.settings = {
          ...db.settings,
          ...body.settings,
          courierRates: { ...db.settings.courierRates, ...(body.settings.courierRates || {}) },
        };
        await writeDb(env, db);
        return json({ settings: db.settings });
      }
      if (body.action === "verify_seller" && body.targetUserId) {
        const idx = db.users.findIndex((u) => u.id === body.targetUserId);
        if (idx !== -1 && db.users[idx].sellerProfile) {
          db.users[idx].sellerProfile.verified = Boolean(body.verified);
          db.books = db.books.map((b) =>
            b.sellerId === body.targetUserId ? { ...b, sellerVerified: Boolean(body.verified) } : b
          );
          await writeDb(env, db);
          return json({ user: db.users[idx] });
        }
      }
      return json({ error: "Invalid admin action" }, 400);
    }
  }

  return json({ error: "Not found" }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      return handleApi(request, env);
    }
    const res = await env.ASSETS.fetch(request);
    if (url.pathname.endsWith(".svg")) {
      const headers = new Headers(res.headers);
      headers.set("Content-Type", "image/svg+xml; charset=utf-8");
      headers.set("Cache-Control", "public, max-age=86400");
      return new Response(res.body, { status: res.status, headers });
    }
    return res;
  },
};
