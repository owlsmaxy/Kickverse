"use strict";

const demoProducts = [
  {
    id: "air-motion-01", name: "Air Motion 01", brand: "Nike", category: "Sneakers", gender: "men",
    price: 14500, discountPrice: 11900, isNew: true,
    description: "A familiar favorite with a fresh feel. Lightweight cushioning and a clean, versatile shape make this pair ready for everyday wear.",
    photos: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=82"],
    colorways: [{ color: "Red", imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=82", sortOrder: 0 }],
    variants: [{ size: 40, color: "Red", stock: 2 }, { size: 41, color: "Red", stock: 4 }, { size: 42, color: "Red", stock: 3 }, { size: 43, color: "Red", stock: 0 }, { size: 42, color: "Black", stock: 3 }]
  },
  {
    id: "court-low-classic", name: "Court Low Classic", brand: "Adidas", category: "Sneakers", gender: "unisex",
    price: 12800, discountPrice: null, isNew: true,
    description: "Clean court lines, soft padding and a timeless low-profile silhouette. An easy everyday staple, wherever your day takes you.",
    photos: ["https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=900&q=82"],
    variants: [{ size: 38, color: "White", stock: 2 }, { size: 39, color: "White", stock: 3 }, { size: 40, color: "White", stock: 4 }, { size: 41, color: "White", stock: 2 }, { size: 42, color: "White", stock: 2 }]
  },
  {
    id: "cloud-runner", name: "Cloud Runner", brand: "New Balance", category: "Sports shoes", gender: "women",
    price: 16900, discountPrice: 14900, isNew: false,
    description: "Responsive cushioning meets a breathable upper for smooth miles and all-day comfort. Built for the run, styled for the rest of the day.",
    photos: ["https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=900&q=82"],
    variants: [{ size: 37, color: "Grey", stock: 2 }, { size: 38, color: "Grey", stock: 3 }, { size: 39, color: "Grey", stock: 2 }, { size: 40, color: "Grey", stock: 0 }, { size: 38, color: "Blue", stock: 2 }]
  },
  {
    id: "heritage-high", name: "Heritage High", brand: "Converse", category: "Sneakers", gender: "unisex",
    price: 11200, discountPrice: null, isNew: false,
    description: "A high-top icon with durable canvas, a cushioned footbed and unmistakable throwback energy. Wear it your way, season after season.",
    photos: ["https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?auto=format&fit=crop&w=900&q=82"],
    variants: [{ size: 39, color: "Black", stock: 4 }, { size: 40, color: "Black", stock: 2 }, { size: 41, color: "Black", stock: 1 }, { size: 42, color: "Black", stock: 3 }]
  },
  {
    id: "city-leather", name: "City Leather Lace-Up", brand: "KICKVERSE", category: "Official shoes", gender: "men",
    price: 15600, discountPrice: null, isNew: true,
    description: "A refined lace-up with a smooth finish and a comfortable, supportive sole. Smart enough for the office, relaxed enough for after hours.",
    photos: ["https://images.unsplash.com/photo-1614252369475-531eba835eb1?auto=format&fit=crop&w=900&q=82"],
    variants: [{ size: 40, color: "Brown", stock: 2 }, { size: 41, color: "Brown", stock: 4 }, { size: 42, color: "Brown", stock: 3 }, { size: 43, color: "Brown", stock: 1 }]
  },
  {
    id: "trail-ground", name: "Trail Ground Boot", brand: "Timberland", category: "Boots", gender: "men",
    price: 22400, discountPrice: 19900, isNew: false,
    description: "A rugged everyday boot with a sturdy tread, padded collar and a dependable feel. Made for city streets and weekend escapes alike.",
    photos: ["https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=900&q=82"],
    variants: [{ size: 40, color: "Wheat", stock: 2 }, { size: 41, color: "Wheat", stock: 1 }, { size: 42, color: "Wheat", stock: 3 }, { size: 43, color: "Wheat", stock: 2 }]
  },
  {
    id: "everyday-slide", name: "Everyday Slide", brand: "Puma", category: "Sandals", gender: "women",
    price: 6800, discountPrice: 5400, isNew: false,
    description: "Easy on, easy out. A cushioned footbed and supportive strap make this slide your go-to for slow mornings and sunny afternoons.",
    photos: ["https://images.unsplash.com/photo-1603487742131-4160ec999306?auto=format&fit=crop&w=900&q=82"],
    variants: [{ size: 36, color: "Black", stock: 3 }, { size: 37, color: "Black", stock: 5 }, { size: 38, color: "Black", stock: 4 }, { size: 39, color: "Black", stock: 2 }]
  },
  {
    id: "studio-heel", name: "Studio Block Heel", brand: "KICKVERSE", category: "Heels", gender: "women",
    price: 9800, discountPrice: null, isNew: true,
    description: "A modern block heel with a softly cushioned insole and a secure fit. A little lift, a lot of confidence.",
    photos: ["https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=82"],
    variants: [{ size: 36, color: "Nude", stock: 2 }, { size: 37, color: "Nude", stock: 3 }, { size: 38, color: "Nude", stock: 2 }, { size: 39, color: "Nude", stock: 1 }]
  },
  {
    id: "junior-sprint", name: "Junior Sprint", brand: "Nike", category: "Sports shoes", gender: "kids",
    price: 8500, discountPrice: 7200, isNew: true,
    description: "Light, comfortable and ready for the playground. A flexible sole and easy on-and-off fit keep little feet moving.",
    photos: ["https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=900&q=82"],
    variants: [{ size: 30, color: "Blue", stock: 3 }, { size: 31, color: "Blue", stock: 2 }, { size: 32, color: "Blue", stock: 3 }, { size: 33, color: "Blue", stock: 1 }]
  }
];

let products = demoProducts;

const storage = {
  read(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value === null ? fallback : value;
    } catch (error) {
      console.warn(`Could not read ${key} from browser storage.`, error);
      return fallback;
    }
  },
  write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn(`Could not save ${key} to browser storage.`, error);
      showToast("Browser storage is unavailable. Your changes may not be saved.");
    }
  }
};

let cart = storage.read("kickverse-cart", []);
let wishlist = storage.read("kickverse-wishlist", []);
let activeCollection = "all";
let selectedProductId = null;
let selectedVariant = null;
let selectedColorways = [];
let selectedColorwayIndex = 0;
let viewerDrag = null;
let toastTimeout;
let checkoutZones = [];
let checkoutWhatsApp = "254142914469";
let supabaseClient = null;
let checkoutOpensAt = "09:00";
let checkoutClosesAt = "21:00";
let areAllBrandsShown = false;

const popularBrandNames = ["Nike", "Adidas", "Jordan", "Puma", "New Balance", "Vans", "Converse", "ASICS"];

const elements = {
  grid: document.querySelector("#productGrid"),
  resultCount: document.querySelector("#resultsCount"),
  catalogNotice: document.querySelector("#catalogNotice"),
  emptyState: document.querySelector("#emptyState"),
  category: document.querySelector("#categoryFilter"),
  gender: document.querySelector("#genderFilter"),
  brand: document.querySelector("#brandFilter"),
  size: document.querySelector("#sizeFilter"),
  price: document.querySelector("#priceFilter"),
  priceLabel: document.querySelector("#priceLabel"),
  sort: document.querySelector("#sortFilter"),
  search: document.querySelector("#searchInput"),
  shopSearch: document.querySelector("#shopSearchInput"),
  cartCount: document.querySelector("#cartCount"),
  navCartCount: document.querySelector("#navCartCount"),
  drawerCount: document.querySelector("#drawerCount"),
  wishlistCount: document.querySelector("#wishlistCount"),
  wishlistTabCount: document.querySelector("#wishlistTabCount"),
  cartItems: document.querySelector("#cartItems"),
  cartEmpty: document.querySelector("#cartEmpty"),
  drawerFooter: document.querySelector("#drawerFooter"),
  cartSubtotal: document.querySelector("#cartSubtotal"),
  cartCounty: document.querySelector("#cartCounty"),
  cartDelivery: document.querySelector("#cartDelivery"),
  cartTotal: document.querySelector("#cartTotal"),
  drawer: document.querySelector("#cartDrawer"),
  overlay: document.querySelector("#overlay"),
  dialog: document.querySelector("#productDialog"),
  detail: document.querySelector("#productDetail"),
  checkoutSection: document.querySelector("#checkoutSection"),
  checkoutForm: document.querySelector("#checkoutForm"),
  checkoutCounty: document.querySelector("#checkoutCounty"),
  checkoutItems: document.querySelector("#checkoutItems"),
  checkoutSubtotal: document.querySelector("#checkoutSubtotal"),
  checkoutDelivery: document.querySelector("#checkoutDelivery"),
  checkoutTotal: document.querySelector("#checkoutTotal"),
  placeOrderButton: document.querySelector("#placeOrderButton"),
  toast: document.querySelector("#toast")
};

const fallbackImage = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 800'%3E%3Crect width='800' height='800' fill='%23f0f2f5'/%3E%3Ctext x='50%25' y='52%25' text-anchor='middle' fill='%230066ff' font-family='Arial' font-size='86' font-weight='700'%3EK.%3C/text%3E%3C/svg%3E";

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function safeImageUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : fallbackImage;
  } catch {
    return fallbackImage;
  }
}

function getProductColorways(product) {
  const colors = [...new Map((product.variants || []).map(variant => [
    variant.color.toLowerCase(),
    variant.color
  ])).values()];
  const storedColorways = product.colorways || [];
  return colors.map((color, index) => {
    const saved = storedColorways.find(colorway => colorway.color.toLowerCase() === color.toLowerCase());
    const imageUrl = saved?.imageUrl || (colors.length === 1 ? product.photos?.[0] : null) || null;
    return {
      id: saved?.id || null,
      color,
      imageUrl,
      sortOrder: saved?.sortOrder ?? index
    };
  }).sort((a, b) => a.sortOrder - b.sortOrder);
}

function getProductImage(product, color) {
  if (color) {
    return getProductColorways(product).find(colorway =>
      colorway.color.toLowerCase() === color.toLowerCase()
    )?.imageUrl || null;
  }
  return getProductColorways(product).find(colorway => colorway.imageUrl)?.imageUrl
    || product.photos?.[0]
    || null;
}

function showCatalogNotice(message, type) {
  elements.catalogNotice.hidden = false;
  elements.catalogNotice.textContent = message;
  elements.catalogNotice.classList.toggle("is-error", type === "error");
}

function isSupabaseConfigured() {
  const config = window.KICKVERSE_CONFIG;
  return Boolean(
    config
    && typeof config.supabaseUrl === "string"
    && /^https?:\/\//i.test(config.supabaseUrl)
    && typeof config.supabaseAnonKey === "string"
    && config.supabaseAnonKey.length > 20
    && !config.supabaseUrl.includes("YOUR_")
    && !config.supabaseAnonKey.includes("YOUR_")
  );
}

async function loadSupabaseProducts() {
  if (!isSupabaseConfigured()) {
    showCatalogNotice("Demo catalog is showing. Add your Supabase project URL and public anon/publishable key in config.js to load the live catalog.");
    return;
  }
  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    throw new Error("The Supabase JavaScript client did not load. Check your internet connection and reload.");
  }

  const config = window.KICKVERSE_CONFIG;
  const client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey);
  const { data, error } = await client
    .from("products")
    .select("id,name,gender,price,discount_price,description,is_new,brand:brands(name),category:categories(name),photos:product_photos(image_url,sort_order),colorways:product_colorways(id,color,image_url,sort_order),variants:product_variants(id,size,color,stock)")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) throw error;

  products = data.map(row => ({
    id: row.id,
    name: row.name,
    brand: row.brand?.name || "KICKVERSE",
    category: row.category?.name || "Shoes",
    gender: row.gender,
    price: Number(row.price),
    discountPrice: row.discount_price === null ? null : Number(row.discount_price),
    description: row.description,
    isNew: row.is_new,
    photos: (row.photos || [])
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map(photo => photo.image_url),
    colorways: (row.colorways || [])
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map(colorway => ({
        id: colorway.id,
        color: colorway.color,
        imageUrl: colorway.image_url,
        sortOrder: colorway.sort_order
      })),
    variants: (row.variants || []).map(variant => ({
      id: variant.id,
      size: Number(variant.size),
      color: variant.color,
      stock: variant.stock
    }))
  }));
}

function formatPrice(value) {
  return `KSh ${Number(value).toLocaleString("en-KE")}`;
}

function getSupabaseClient() {
  if (!isSupabaseConfigured()) return null;
  if (!window.supabase || typeof window.supabase.createClient !== "function") return null;
  if (!supabaseClient) {
    supabaseClient = window.supabase.createClient(
      window.KICKVERSE_CONFIG.supabaseUrl,
      window.KICKVERSE_CONFIG.supabaseAnonKey
    );
  }
  return supabaseClient;
}

async function loadCheckoutData() {
  const client = getSupabaseClient();
  if (!client) {
    checkoutZones = [
      { county_name: "Nairobi", fee: 350, is_available: true },
      { county_name: "Mombasa", fee: 600, is_available: true }
    ];
    populateCountySelectors();
    return;
  }
  const [zonesResult, settingsResult] = await Promise.all([
    client.from("delivery_zones").select("county_name,fee,is_available").eq("is_available", true).order("county_name"),
    client.from("site_settings").select("setting_key,setting_value").in("setting_key", ["whatsapp_number", "opening_hours"])
  ]);
  if (zonesResult.error) throw zonesResult.error;
  if (settingsResult.error) throw settingsResult.error;
  checkoutZones = zonesResult.data || [];
  const whatsapp = (settingsResult.data || []).find(row => row.setting_key === "whatsapp_number");
  if (typeof whatsapp?.setting_value === "string") {
    const digits = whatsapp.setting_value.replace(/\D/g, "");
    checkoutWhatsApp = digits.startsWith("0") ? `254${digits.slice(1)}` : digits || checkoutWhatsApp;
  }
  const hours = (settingsResult.data || []).find(row => row.setting_key === "opening_hours");
  if (hours?.setting_value && typeof hours.setting_value === "object") {
    checkoutOpensAt = hours.setting_value.open || checkoutOpensAt;
    checkoutClosesAt = hours.setting_value.close || checkoutClosesAt;
  }
  populateCountySelectors();
  updateContactDetails();
}

function populateCountySelectors() {
  const options = '<option value="">Choose county</option>' + checkoutZones.map(zone =>
    `<option value="${escapeHtml(zone.county_name)}">${escapeHtml(zone.county_name)}</option>`
  ).join("");
  const selectedCounty = elements.cartCounty.value;
  elements.cartCounty.innerHTML = options;
  elements.cartCounty.value = selectedCounty;
}

function formatLocalContactNumber(number) {
  const digits = String(number || "").replace(/\D/g, "");
  if (digits.startsWith("254")) return `0${digits.slice(3)}`;
  return digits;
}

function updateContactDetails() {
  const phone = formatLocalContactNumber(checkoutWhatsApp);
  document.querySelectorAll("[data-whatsapp-link]").forEach(link => {
    link.href = `https://wa.me/${checkoutWhatsApp}`;
  });
  document.querySelectorAll("[data-track-order-link]").forEach(link => {
    const message = "Hi KICKVERSE, I'd like to track my order. My order number is: ";
    link.href = `https://wa.me/${checkoutWhatsApp}?text=${encodeURIComponent(message)}`;
  });
  document.querySelectorAll("[data-contact-phone]").forEach(link => {
    link.textContent = phone;
    link.href = `tel:${phone}`;
  });
  document.querySelectorAll("[data-call-link]").forEach(link => {
    link.href = `tel:${phone}`;
  });
  const hours = `${formatClockTime(checkoutOpensAt)}–${formatClockTime(checkoutClosesAt)} EAT`;
  document.querySelector("#contactHours").textContent = hours;
}

function formatClockTime(value) {
  const [rawHour, rawMinute] = String(value).split(":").map(Number);
  const hour = rawHour % 12 || 12;
  const minute = rawMinute ? `:${String(rawMinute).padStart(2, "0")}` : "";
  return `${hour}${minute}${rawHour >= 12 ? "pm" : "am"}`;
}

function renderCheckout() {
  const lines = getCartLines();
  const subtotal = lines.reduce((total, item) => total + productPrice(item.product) * item.quantity, 0);
  elements.checkoutItems.innerHTML = lines.map(item => `
    <div class="checkout-order-line">
      <div><strong>${escapeHtml(item.product.name)}</strong><span>Size ${escapeHtml(item.size)} · ${escapeHtml(item.color)} × ${escapeHtml(item.quantity)}</span></div>
      <b>${formatPrice(productPrice(item.product) * item.quantity)}</b>
    </div>
  `).join("");
  elements.checkoutSubtotal.textContent = formatPrice(subtotal);
  const countiesMarkup = '<option value="">Choose county</option>' + checkoutZones.map(zone =>
    `<option value="${escapeHtml(zone.county_name)}">${escapeHtml(zone.county_name)}</option>`
  ).join("");
  elements.checkoutCounty.innerHTML = countiesMarkup;
  elements.checkoutCounty.value = elements.cartCounty.value;
  updateCheckoutTotals();
}

function getCheckoutDelivery() {
  const zone = checkoutZones.find(item => item.county_name === elements.checkoutCounty.value);
  return zone ? Number(zone.fee) : null;
}

function updateCheckoutTotals() {
  const subtotal = getCartLines().reduce((total, item) => total + productPrice(item.product) * item.quantity, 0);
  const delivery = getCheckoutDelivery();
  elements.checkoutDelivery.textContent = delivery === null ? "Choose county" : formatPrice(delivery);
  elements.checkoutTotal.textContent = delivery === null ? formatPrice(subtotal) : formatPrice(subtotal + delivery);
}

function openCheckout() {
  if (!getCartLines().length) {
    showToast("Your bag is empty.");
    return;
  }
  if (!isSupabaseConfigured()) {
    showToast("Configure Supabase before placing a live order.");
    return;
  }
  renderCheckout();
  elements.checkoutSection.hidden = false;
  elements.checkoutSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeCheckout() {
  elements.checkoutSection.hidden = true;
  elements.drawer.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderCatalogHighlights() {
  const categoriesContainer = document.querySelector("#categoryCards");
  const categoryFilters = document.querySelector("#categoryFilterPills");
  const navCategories = document.querySelector("#navCategoryLinks");
  const categoryNames = [...new Set(products.map(product => product.category))].sort();
  const discounts = products.filter(product => product.discountPrice && product.discountPrice < product.price);
  renderBrandCards();

  categoriesContainer.innerHTML = categoryNames.length ? categoryNames.map(category => {
    const count = products.filter(product => product.category === category).length;
    const categoryProduct = products.find(product =>
      product.category === category && Array.isArray(product.photos) && product.photos[0]
    );
    const categoryImage = categoryProduct ? safeImageUrl(getProductImage(categoryProduct)) : "images/kickverse-hero.jpg";
    return `<button class="category-card" type="button" data-category-choice="${escapeHtml(category)}">
      <span class="category-icon" aria-hidden="true"><img src="${escapeHtml(categoryImage)}" alt="" loading="lazy" decoding="async"></span>
      <span><strong>${escapeHtml(category)}</strong><small>${count} ${count === 1 ? "style" : "styles"}</small></span>
      <span class="category-arrow" aria-hidden="true">↗</span>
    </button>`;
  }).join("") : '<p class="catalog-loading">Categories will appear when products are available.</p>';
  categoriesContainer.querySelectorAll(".category-icon img").forEach(image => {
    image.addEventListener("error", () => {
      image.src = "images/kickverse-hero.jpg";
    }, { once: true });
  });

  navCategories.innerHTML = '<a href="#shop">Shop all</a>' + categoryNames.map(category =>
    `<a href="#shop" data-category-choice="${escapeHtml(category)}">${escapeHtml(category)}</a>`
  ).join("");
  categoryFilters.innerHTML = [
    '<button class="filter-pill is-active" type="button" data-category-filter="" aria-pressed="true">All shoes</button>',
    ...categoryNames.map(category =>
      `<button class="filter-pill" type="button" data-category-filter="${escapeHtml(category)}" aria-pressed="false">${escapeHtml(category)}</button>`
    )
  ].join("");

  const offerProduct = discounts[0];
  if (offerProduct) {
    document.querySelector("#offerTitle").innerHTML = `Special offer on<br><em>${escapeHtml(offerProduct.name)}.</em>`;
    document.querySelector("#offerDescription").textContent = `${offerProduct.brand} · ${formatPrice(offerProduct.discountPrice)} (was ${formatPrice(offerProduct.price)}).`;
    document.querySelector("#offerProduct").innerHTML = `
      <img src="${escapeHtml(safeImageUrl(getProductImage(offerProduct)))}" alt="${escapeHtml(offerProduct.name)} by ${escapeHtml(offerProduct.brand)}" loading="lazy">
      <span class="offer-product-label">Offer · ${formatPrice(offerProduct.discountPrice)}</span>`;
    setImageFallback(document.querySelector("#offerProduct img"));
  } else {
    document.querySelector("#offerProduct").innerHTML = '<span class="offer-spark" aria-hidden="true">✳</span>';
    document.querySelector("#offerDescription").textContent = "Explore the full collection and find a pair for your next move.";
  }
}

function renderBrandCards() {
  const liveBrands = [...new Set(products.map(product => product.brand))];
  const brands = areAllBrandsShown
    ? [...new Map([...popularBrandNames, ...liveBrands].map(name => [name.toLowerCase(), name])).values()]
    : popularBrandNames;
  document.querySelector("#brandCards").innerHTML = brands.map(name =>
    `<button class="brand-card" type="button" data-brand-choice="${escapeHtml(name)}" aria-pressed="false"><span>${escapeHtml(name)}</span></button>`
  ).join("");
}

function setImageFallback(image) {
  image.addEventListener("error", () => {
    image.src = fallbackImage;
  }, { once: true });
}

function populateFilters() {
  const categories = [...new Set(products.map(product => product.category))].sort();
  const brands = [...new Set(products.map(product => product.brand))].sort();
  const sizes = [...new Set(products.flatMap(product => product.variants.map(variant => variant.size)))].sort((a, b) => a - b);
  categories.forEach(category => elements.category.add(new Option(category, category)));
  [...brands, ...popularBrandNames].forEach(brand => {
    const alreadyAdded = [...elements.brand.options].some(option => option.value.toLowerCase() === brand.toLowerCase());
    if (!alreadyAdded) elements.brand.add(new Option(brand, brand));
  });
  sizes.forEach(size => elements.size.add(new Option(size, size)));
}

function productPrice(product) {
  return product.discountPrice || product.price;
}

function renderProductCard(product) {
  const discounted = Boolean(product.discountPrice && product.discountPrice < product.price);
  const saved = wishlist.includes(product.id);
  const card = document.createElement("article");
  card.className = "product-card";
  card.innerHTML = `
    <div class="product-image">
      <button class="product-photo" type="button" data-product="${escapeHtml(product.id)}" aria-label="View ${escapeHtml(product.name)}">
        <img src="${escapeHtml(safeImageUrl(getProductImage(product)))}" alt="${escapeHtml(product.name)} by ${escapeHtml(product.brand)}" loading="lazy">
      </button>
      ${product.isNew ? '<span class="product-badge">Just dropped</span>' : discounted ? '<span class="product-badge sale">On sale</span>' : ""}
      <button class="wish-button${saved ? " is-saved" : ""}" type="button" data-wishlist="${escapeHtml(product.id)}" aria-label="${saved ? "Remove from" : "Add to"} wishlist" aria-pressed="${saved}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.7c0 5.2-8.8 10.1-8.8 10.1S3.2 13.9 3.2 8.7A4.6 4.6 0 0 1 12 6.5a4.6 4.6 0 0 1 8.8 2.2Z"></path></svg>
      </button>
      <button class="quick-add" type="button" data-product="${escapeHtml(product.id)}">Choose size &amp; colour</button>
    </div>
    <div class="product-info">
      <p class="product-brand">${escapeHtml(product.brand)}</p>
      <div class="product-title-row"><h3 class="product-name">${escapeHtml(product.name)}</h3></div>
      <p class="product-category">${escapeHtml(product.category)} · ${escapeHtml(product.gender === "unisex" ? "Unisex" : product.gender)}</p>
      <p class="product-price">${formatPrice(productPrice(product))}${discounted ? `<span class="old-price">${formatPrice(product.price)}</span><span class="discount-text">-${Math.round((1 - product.discountPrice / product.price) * 100)}%</span>` : ""}</p>
    </div>`;
  const image = card.querySelector("img");
  setImageFallback(image);
  return card;
}

function getFilteredProducts() {
  const search = elements.search.value.trim().toLowerCase();
  const selectedSize = elements.size.value;
  let visible = products.filter(product => {
    const matchesSearch = !search || [product.name, product.brand, product.category, product.gender].join(" ").toLowerCase().includes(search);
    const matchesCategory = !elements.category.value || product.category === elements.category.value;
    const matchesGender = !elements.gender.value || product.gender === elements.gender.value || product.gender === "unisex";
    const matchesBrand = !elements.brand.value || product.brand.toLowerCase() === elements.brand.value.toLowerCase();
    const matchesPrice = productPrice(product) <= Number(elements.price.value);
    const matchesSize = !selectedSize || product.variants.some(variant => variant.size === Number(selectedSize) && variant.stock > 0);
    const matchesCollection = activeCollection === "all" ||
      (activeCollection === "new" && product.isNew) ||
      (activeCollection === "sale" && Boolean(product.discountPrice)) ||
      (activeCollection === "wishlist" && wishlist.includes(product.id));
    return matchesSearch && matchesCategory && matchesGender && matchesBrand && matchesPrice && matchesSize && matchesCollection;
  });

  if (elements.sort.value === "newest") visible = visible.sort((a, b) => Number(b.isNew) - Number(a.isNew));
  if (elements.sort.value === "price-low") visible = visible.sort((a, b) => productPrice(a) - productPrice(b));
  if (elements.sort.value === "price-high") visible = visible.sort((a, b) => productPrice(b) - productPrice(a));
  return visible;
}

function renderProducts() {
  const visible = getFilteredProducts();
  const selectedBrand = elements.brand.value;
  const brandTitle = document.querySelector("#productGridTitle");
  brandTitle.textContent = selectedBrand ? `${selectedBrand} shoes` :
    activeCollection === "new" ? "New Arrivals" :
    activeCollection === "sale" ? "Shoes on Sale" :
    activeCollection === "wishlist" ? "My Wishlist" :
    "Featured Sneakers";
  document.querySelector("#showAllBrands").hidden = !selectedBrand;
  document.querySelectorAll("[data-brand-choice]").forEach(card => {
    const selected = card.dataset.brandChoice.toLowerCase() === selectedBrand.toLowerCase();
    card.classList.toggle("is-selected", selected);
    card.setAttribute("aria-pressed", String(selected));
  });
  document.querySelectorAll("[data-category-filter]").forEach(button => {
    const selected = button.dataset.categoryFilter === elements.category.value;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  elements.grid.replaceChildren(...visible.map(renderProductCard));
  elements.emptyState.hidden = visible.length > 0;
  elements.grid.hidden = visible.length === 0;
  elements.resultCount.textContent = `Showing ${visible.length} ${visible.length === 1 ? "pair" : "pairs"}`;
  const brandExists = selectedBrand && products.some(product => product.brand.toLowerCase() === selectedBrand.toLowerCase());
  elements.emptyState.querySelector("h3").textContent = selectedBrand && !brandExists ? "No pairs yet" : "No pairs found";
  elements.emptyState.querySelector("p").textContent = selectedBrand && !brandExists
    ? `There are no ${selectedBrand} shoes in the collection yet.`
    : "Try changing your search or clearing a filter.";
}

function chooseBrand(brandName) {
  const matchingOption = [...elements.brand.options].find(option => option.value.toLowerCase() === brandName.toLowerCase());
  elements.brand.value = matchingOption ? matchingOption.value : "";
  activeCollection = "all";
  document.querySelectorAll(".collection-tab").forEach(tab => {
    tab.classList.toggle("is-active", tab.dataset.quickFilter === "all");
  });
  renderProducts();
  document.querySelector("#shop").scrollIntoView({ behavior: "smooth", block: "start" });
}

function showAllBrands() {
  areAllBrandsShown = true;
  renderBrandCards();
  elements.brand.value = "";
  renderProducts();
  document.querySelector("#mainNav").classList.remove("is-open");
  document.querySelector("#menuToggle").setAttribute("aria-expanded", "false");
}

function updateWishlistCount() {
  elements.wishlistCount.textContent = wishlist.length;
  elements.wishlistTabCount.textContent = wishlist.length;
}

function toggleWishlist(productId) {
  wishlist = wishlist.includes(productId) ? wishlist.filter(id => id !== productId) : [...wishlist, productId];
  storage.write("kickverse-wishlist", wishlist);
  updateWishlistCount();
  renderProducts();
  if (activeCollection === "wishlist" && !wishlist.length) setCollection("all");
  showToast(wishlist.includes(productId) ? "Added to your wishlist" : "Removed from your wishlist");
}

function setCollection(collection) {
  activeCollection = collection;
  document.querySelectorAll(".collection-tab").forEach(tab => {
    tab.classList.toggle("is-active", tab.dataset.quickFilter === collection);
  });
  renderProducts();
  document.querySelector("#shop").scrollIntoView({ behavior: "smooth", block: "start" });
}

function findVariant(product, size, color) {
  return product.variants.find(variant =>
    variant.size === Number(size) && variant.color.toLowerCase() === String(color || "").toLowerCase()
  );
}

function openProduct(productId) {
  const product = products.find(item => item.id === productId);
  if (!product) return;
  selectedProductId = product.id;
  selectedVariant = null;
  selectedColorways = getProductColorways(product);
  selectedColorwayIndex = 0;
  const firstColorway = selectedColorways[0];
  elements.detail.innerHTML = `
    <div class="colorway-viewer" id="colorwayViewer" style="--viewer-glow: ${escapeHtml(getColorGlow(firstColorway?.color))}">
      <header class="colorway-viewer-heading">
        <p class="colorway-viewer-brand">${escapeHtml(product.brand)} · ${escapeHtml(product.category)}</p>
        <h2 id="dialogProductName">${escapeHtml(product.name)}</h2>
        <p>${escapeHtml(product.description || "")}</p>
      </header>
      <section class="colorway-stage" id="colorwayStage" role="region" aria-label="Available shoe colours" aria-roledescription="carousel">
        <div class="colorway-card-track">
          ${selectedColorways.map((colorway, index) => {
    const colorVariants = product.variants.filter(variant => variant.color.toLowerCase() === colorway.color.toLowerCase());
    const availableSizeCount = colorVariants.filter(variant => variant.stock > 0).length;
    const hasPhoto = Boolean(colorway.imageUrl);
    return `<button class="colorway-card" type="button" data-color-index="${index}" aria-label="${escapeHtml(colorway.color)}, colour ${index + 1} of ${selectedColorways.length}" aria-pressed="${index === 0}">
              <span class="colorway-card-photo${hasPhoto ? "" : " is-pending"}">
                <img src="${escapeHtml(safeImageUrl(colorway.imageUrl))}" alt="${escapeHtml(`${product.name} in ${colorway.color}`)}" draggable="false">
                ${hasPhoto ? "" : '<span>Real colour photo not added yet</span>'}
              </span>
              <span class="colorway-card-caption"><strong>${escapeHtml(colorway.color)}</strong><small>${availableSizeCount} ${availableSizeCount === 1 ? "size" : "sizes"} available</small></span>
            </button>`;
  }).join("")}
        </div>
        <button class="colorway-step colorway-previous" type="button" data-viewer-step="-1" aria-label="Previous colour">‹</button>
        <button class="colorway-step colorway-next" type="button" data-viewer-step="1" aria-label="Next colour">›</button>
        <p class="colorway-live" id="colorwayLive" aria-live="polite">${firstColorway ? `${escapeHtml(firstColorway.color)} · 1 of ${selectedColorways.length}` : "No colour options yet"}</p>
      </section>
      <section class="colorway-purchase" aria-label="Selected colour and size">
        <div class="colorway-current"><span class="colorway-eyebrow">Selected colour</span><h3 id="selectedColorLabel">${escapeHtml(firstColorway?.color || "Unavailable")}</h3>
          <div class="colorway-price">${formatPrice(productPrice(product))}${product.discountPrice && product.discountPrice < product.price ? `<del>${formatPrice(product.price)}</del>` : ""}</div></div>
        <div class="colorway-size-block"><div class="colorway-size-heading"><span>Choose your EU size</span><span id="selectedSizeLabel">Select a size</span></div>
          <div class="colorway-size-options" id="colorwaySizeOptions"></div>
          <p class="colorway-stock" id="stockMessage" aria-live="polite">Choose a size to check availability.</p></div>
        <button class="button button-blue detail-add" id="detailAdd" type="button" disabled>Add to bag</button>
      </section>
    </div>`;
  elements.detail.querySelectorAll(".colorway-card img").forEach(setImageFallback);
  elements.dialog.showModal();
  document.querySelector("#closeProductDialog").focus();
  document.body.classList.add("has-panel");
  updateColorwayViewer();
}

function getColorGlow(color) {
  const glows = {
    black: "rgba(57, 64, 77, .25)", white: "rgba(165, 184, 203, .26)",
    grey: "rgba(119, 144, 166, .28)", gray: "rgba(119, 144, 166, .28)",
    red: "rgba(234, 73, 73, .22)", blue: "rgba(0, 102, 255, .22)",
    navy: "rgba(34, 69, 139, .25)", green: "rgba(57, 167, 107, .22)",
    yellow: "rgba(238, 191, 55, .25)", orange: "rgba(237, 130, 45, .22)",
    brown: "rgba(148, 97, 60, .24)", wheat: "rgba(185, 143, 89, .25)",
    beige: "rgba(213, 192, 154, .27)", cream: "rgba(223, 208, 171, .26)",
    pink: "rgba(228, 129, 165, .23)", purple: "rgba(143, 101, 194, .24)",
    nude: "rgba(214, 159, 131, .24)", tan: "rgba(187, 142, 93, .24)",
    silver: "rgba(173, 184, 197, .25)", teal: "rgba(45, 161, 168, .23)",
    olive: "rgba(130, 143, 59, .24)", gold: "rgba(206, 164, 64, .25)",
    burgundy: "rgba(139, 43, 66, .25)", crimson: "rgba(198, 41, 61, .24)"
  };
  const normalized = String(color || "").toLowerCase().replace(/[^a-z]+/g, " ").trim();
  return glows[normalized]
    || Object.entries(glows).find(([name]) => normalized.includes(name))?.[1]
    || "rgba(0, 102, 255, .18)";
}

function updateColorwayCards(dragDelta) {
  const cards = elements.detail.querySelectorAll(".colorway-card");
  const isMobile = window.innerWidth < 700;
  const spacing = Math.min(window.innerWidth * (isMobile ? .59 : .38), isMobile ? 255 : 420);
  cards.forEach((card, index) => {
    const offset = index - selectedColorwayIndex;
    const tilt = offset < 0 ? 17 : offset > 0 ? -17 : 0;
    const delta = offset === 0 && viewerDrag ? dragDelta || 0 : 0;
    const scale = offset === 0 ? 1 : Math.max(.74, 1 - Math.abs(offset) * .12);
    card.style.transform = `translate3d(calc(-50% + ${offset * spacing + delta}px), -50%, 0) perspective(1000px) rotateY(${tilt}deg) scale(${scale})`;
    card.style.opacity = Math.abs(offset) > 2 ? "0" : String(1 - Math.max(0, Math.abs(offset) - 1) * .28);
    card.style.zIndex = String(10 - Math.abs(offset));
    card.style.pointerEvents = Math.abs(offset) > 2 ? "none" : "auto";
    card.tabIndex = Math.abs(offset) <= 1 ? 0 : -1;
    card.setAttribute("aria-hidden", String(Math.abs(offset) > 2));
    card.setAttribute("aria-pressed", String(offset === 0));
    card.setAttribute("aria-current", offset === 0 ? "true" : "false");
  });
  const previous = elements.detail.querySelector("[data-viewer-step='-1']");
  const next = elements.detail.querySelector("[data-viewer-step='1']");
  if (previous) previous.disabled = selectedColorwayIndex <= 0;
  if (next) next.disabled = selectedColorwayIndex >= selectedColorways.length - 1;
}

function updateColorwayViewer() {
  const product = products.find(item => item.id === selectedProductId);
  const colorway = selectedColorways[selectedColorwayIndex];
  if (!product || !colorway) return;
  const colors = selectedColorways.length;
  const sizeOptions = [...new Set(product.variants
    .filter(variant => variant.color.toLowerCase() === colorway.color.toLowerCase())
    .map(variant => variant.size))].sort((a, b) => a - b);
  const viewer = elements.detail.querySelector("#colorwayViewer");
  viewer.style.setProperty("--viewer-glow", getColorGlow(colorway.color));
  elements.detail.querySelector("#selectedColorLabel").textContent = colorway.color;
  elements.detail.querySelector("#colorwayLive").textContent = `${colorway.color} · ${selectedColorwayIndex + 1} of ${colors}`;
  elements.detail.querySelector("#colorwaySizeOptions").innerHTML = sizeOptions.map(size => {
    const variant = findVariant(product, size, colorway.color);
    const soldOut = !variant || variant.stock < 1;
    return `<button class="colorway-size${soldOut ? " is-sold-out" : ""}" type="button" data-size="${escapeHtml(size)}" ${soldOut ? "disabled" : ""} aria-label="Size ${escapeHtml(size)}${soldOut ? ", sold out" : ""}">${escapeHtml(size)}</button>`;
  }).join("");
  selectedVariant = null;
  elements.detail.querySelector("#selectedSizeLabel").textContent = "Select a size";
  elements.detail.querySelector("#stockMessage").textContent = sizeOptions.length ? "Choose a size to check availability." : "No sizes are listed for this colour yet.";
  const addButton = elements.detail.querySelector("#detailAdd");
  addButton.disabled = true;
  addButton.textContent = "Add to bag";
  updateColorwayCards();
}

function setColorwayIndex(index) {
  const nextIndex = Math.max(0, Math.min(selectedColorways.length - 1, index));
  if (nextIndex === selectedColorwayIndex) return;
  selectedColorwayIndex = nextIndex;
  selectedVariant = null;
  updateColorwayViewer();
}

function chooseSize(size) {
  const product = products.find(item => item.id === selectedProductId);
  const color = selectedColorways[selectedColorwayIndex]?.color;
  const variant = findVariant(product, size, color);
  if (!variant || variant.stock < 1) return;
  selectedVariant = { size: Number(size), color };
  elements.detail.querySelectorAll(".colorway-size").forEach(button => button.classList.toggle("is-selected", Number(button.dataset.size) === Number(size)));
  elements.detail.querySelector("#selectedSizeLabel").textContent = size;
  elements.detail.querySelector("#stockMessage").textContent = variant.stock === 1 ? "Only 1 left in this size and colour." : `${variant.stock} available in this size and colour.`;
  elements.detail.querySelector("#detailAdd").disabled = false;
  elements.detail.querySelector("#detailAdd").textContent = "Add to bag — " + formatPrice(productPrice(product));
}

function addToCart(productId, variantChoice) {
  const product = products.find(item => item.id === productId);
  if (!product || !variantChoice) return false;
  const variant = findVariant(product, variantChoice.size, variantChoice.color);
  if (!variant || variant.stock < 1) {
    showToast("That size and colour is sold out.");
    return false;
  }
  const key = `${productId}:${variant.size}:${variant.color}`;
  const existing = cart.find(item => item.key === key);
  if (existing) {
    if (existing.quantity >= variant.stock) {
      showToast(`Only ${variant.stock} available in this size and colour.`);
      return false;
    }
    existing.quantity += 1;
  } else {
    cart.push({ key, productId, size: variant.size, color: variant.color, quantity: 1 });
  }
  saveCart();
  showToast(`${product.name} added to your bag`);
  return true;
}

function saveCart() {
  storage.write("kickverse-cart", cart);
  renderCart();
}

function getCartLines() {
  return cart.map(item => {
    const product = products.find(entry => entry.id === item.productId);
    return product ? { ...item, product, variant: findVariant(product, item.size, item.color) } : null;
  }).filter(Boolean);
}

function renderCart() {
  const lines = getCartLines();
  const count = lines.reduce((total, item) => total + item.quantity, 0);
  const subtotal = lines.reduce((total, item) => total + productPrice(item.product) * item.quantity, 0);
  elements.cartCount.textContent = count;
  if (elements.navCartCount) elements.navCartCount.textContent = count;
  elements.drawerCount.textContent = `(${count})`;
  elements.cartSubtotal.textContent = formatPrice(subtotal);
  const cartDelivery = getCartDelivery();
  elements.cartDelivery.textContent = cartDelivery === null ? "Choose county" : formatPrice(cartDelivery);
  elements.cartTotal.textContent = formatPrice(subtotal + (cartDelivery || 0));
  elements.cartItems.replaceChildren(...lines.map(item => {
    const row = document.createElement("article");
    row.className = "cart-line";
    row.innerHTML = `
      <img src="${escapeHtml(safeImageUrl(getProductImage(item.product, item.color)))}" alt="${escapeHtml(`${item.product.name} in ${item.color}`)}" loading="lazy">
      <div><h3>${escapeHtml(item.product.name)}</h3><p>Size ${escapeHtml(item.size)} · ${escapeHtml(item.color)}</p><span class="cart-line-price">${formatPrice(productPrice(item.product))}</span>
      <div class="quantity-control"><button type="button" data-cart-action="decrease" data-key="${escapeHtml(item.key)}" aria-label="Decrease quantity">−</button><span>${escapeHtml(item.quantity)}</span><button type="button" data-cart-action="increase" data-key="${escapeHtml(item.key)}" aria-label="Increase quantity">+</button></div></div>
      <button type="button" class="remove-item" data-cart-action="remove" data-key="${escapeHtml(item.key)}">Remove</button>`;
    setImageFallback(row.querySelector("img"));
    return row;
  }));
  elements.cartEmpty.classList.toggle("is-visible", lines.length === 0);
  elements.drawerFooter.classList.toggle("is-empty", lines.length === 0);
  elements.cartItems.hidden = lines.length === 0;
  updateCheckoutTotals();
}

function getCartDelivery() {
  const zone = checkoutZones.find(item => item.county_name === elements.cartCounty.value);
  return zone ? Number(zone.fee) : null;
}

function updateCartItem(key, action) {
  const itemIndex = cart.findIndex(item => item.key === key);
  if (itemIndex < 0) return;
  const item = cart[itemIndex];
  if (action === "remove") {
    cart.splice(itemIndex, 1);
  } else if (action === "decrease") {
    item.quantity -= 1;
    if (item.quantity <= 0) cart.splice(itemIndex, 1);
  } else if (action === "increase") {
    const product = products.find(entry => entry.id === item.productId);
    const variant = product && findVariant(product, item.size, item.color);
    if (!variant || item.quantity >= variant.stock) {
      showToast(`Only ${variant?.stock || 0} available in this size and colour.`);
      return;
    }
    item.quantity += 1;
  }
  saveCart();
}

function openCart() {
  elements.drawer.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeCart() {
  document.querySelector("#shop").scrollIntoView({ behavior: "smooth", block: "start" });
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => elements.toast.classList.remove("is-visible"), 2400);
}

function updateShopStatus() {
  const nowParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(new Date());
  const hour = Number(nowParts.find(part => part.type === "hour").value);
  const minute = Number(nowParts.find(part => part.type === "minute").value);
  const totalMinutes = hour * 60 + minute;
  const parseTime = value => {
    const [rawHour, rawMinute] = String(value).split(":").map(Number);
    return (rawHour || 0) * 60 + (rawMinute || 0);
  };
  const opensAt = parseTime(checkoutOpensAt);
  const closesAt = parseTime(checkoutClosesAt);
  const formatHour = value => {
    const [rawHour, rawMinute] = String(value).split(":").map(Number);
    const hour = rawHour % 12 || 12;
    const minute = Number.isFinite(rawMinute) && rawMinute ? `:${String(rawMinute).padStart(2, "0")}` : "";
    return `${hour}${minute}${rawHour >= 12 ? "pm" : "am"}`;
  };
  const openLabel = `${formatHour(checkoutOpensAt)}–${formatHour(checkoutClosesAt)}`;
  const open = totalMinutes >= opensAt && totalMinutes < closesAt;
  const status = document.querySelector("#shopStatus");
  const dot = document.querySelector("#shopStatusDot");
  if (status) {
    status.textContent = open
      ? `We’re open · ${openLabel} EAT`
      : totalMinutes < opensAt
        ? `We open at ${openLabel.split("–")[0]} EAT`
        : `We’re closed · back at ${openLabel.split("–")[0]} EAT`;
  }
  if (dot) dot.classList.toggle("is-closed", !open);
  document.querySelector("#footerShopStatus").textContent = open ? `Open now · ${openLabel} EAT` : `Shop hours: ${openLabel} EAT`;
  document.querySelector("#contactHours").textContent = `${openLabel} EAT`;
}

function clearFilters() {
  elements.category.value = "";
  elements.gender.value = "";
  elements.brand.value = "";
  elements.size.value = "";
  elements.price.value = "30000";
  elements.priceLabel.textContent = formatPrice(30000);
  elements.search.value = "";
  elements.shopSearch.value = "";
  elements.sort.value = "featured";
  if (activeCollection === "wishlist" && wishlist.length === 0) activeCollection = "all";
  renderProducts();
}

function handleQuickFilter(event) {
  const link = event.target.closest("[data-quick-filter]");
  if (!link) return;
  event.preventDefault();
  setCollection(link.dataset.quickFilter);
  document.querySelector("#mainNav").classList.remove("is-open");
  document.querySelector("#menuToggle").setAttribute("aria-expanded", "false");
}

async function init() {
  try {
    await loadSupabaseProducts();
  } catch (error) {
    console.error("KICKVERSE could not load the Supabase catalog.", error);
    products = [];
    showCatalogNotice("The live catalog could not be loaded. Check config.js and verify schema.sql, colorways.sql, and seed.sql were run in Supabase. Open the browser console for details.", "error");
  }
  try {
    await loadCheckoutData();
  } catch (error) {
    console.error("KICKVERSE could not load checkout zones.", error);
  }
  populateFilters();
  renderCatalogHighlights();
  renderProducts();
  renderCart();
  updateWishlistCount();
  updateShopStatus();
  document.querySelector("#currentYear").textContent = new Date().getFullYear();

  [elements.category, elements.gender, elements.brand, elements.size, elements.sort].forEach(control => control.addEventListener("change", renderProducts));
  [elements.search, elements.shopSearch].forEach(input => input.addEventListener("input", event => {
    const otherSearch = event.currentTarget === elements.search ? elements.shopSearch : elements.search;
    otherSearch.value = event.currentTarget.value;
    renderProducts();
  }));
  elements.price.addEventListener("input", () => {
    elements.priceLabel.textContent = formatPrice(elements.price.value);
    renderProducts();
  });

  document.querySelector("#clearFilters").addEventListener("click", clearFilters);
  document.querySelector("#emptyClear").addEventListener("click", clearFilters);
  document.querySelectorAll("[data-quick-filter]").forEach(link => link.addEventListener("click", handleQuickFilter));
  document.querySelectorAll("[data-show-all-brands]").forEach(link => link.addEventListener("click", showAllBrands));
  document.querySelector("#wishlistShortcut").addEventListener("click", () => setCollection("wishlist"));
  document.querySelector("#brandCards").addEventListener("click", event => {
    const brandCard = event.target.closest("[data-brand-choice]");
    if (brandCard) chooseBrand(brandCard.dataset.brandChoice);
  });
  document.querySelector("#showAllBrands").addEventListener("click", () => {
    showAllBrands();
    document.querySelector("#shop").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  document.querySelector("#dismissDeliveryNotice").addEventListener("click", () => {
    document.querySelector("#deliveryNotice").hidden = true;
  });
  document.querySelector("#categoryCards").addEventListener("click", event => {
    const categoryCard = event.target.closest("[data-category-choice]");
    if (!categoryCard) return;
    elements.category.value = categoryCard.dataset.categoryChoice;
    activeCollection = "all";
    renderProducts();
    document.querySelector("#shop").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  document.querySelector("#categoryFilterPills").addEventListener("click", event => {
    const button = event.target.closest("[data-category-filter]");
    if (!button) return;
    elements.category.value = button.dataset.categoryFilter;
    activeCollection = "all";
    document.querySelectorAll(".collection-tab").forEach(tab => {
      tab.classList.toggle("is-active", tab.dataset.quickFilter === "all");
    });
    renderProducts();
  });
  document.querySelector("#navCategoryLinks").addEventListener("click", event => {
    const categoryLink = event.target.closest("[data-category-choice]");
    if (!categoryLink) return;
    elements.category.value = categoryLink.dataset.categoryChoice;
    activeCollection = "all";
    renderProducts();
    document.querySelector("#mainNav").classList.remove("is-open");
    document.querySelector("#menuToggle").setAttribute("aria-expanded", "false");
  });
  document.querySelector("#productGrid").addEventListener("click", event => {
    const wishButton = event.target.closest("[data-wishlist]");
    if (wishButton) {
      event.stopPropagation();
      toggleWishlist(wishButton.dataset.wishlist);
      return;
    }
    const productTrigger = event.target.closest("[data-product]");
    if (productTrigger) openProduct(productTrigger.dataset.product);
  });
  elements.detail.addEventListener("click", event => {
    const colorCard = event.target.closest("[data-color-index]");
    const viewerStep = event.target.closest("[data-viewer-step]");
    const sizeButton = event.target.closest("[data-size]");
    if (colorCard) setColorwayIndex(Number(colorCard.dataset.colorIndex));
    if (viewerStep) setColorwayIndex(selectedColorwayIndex + Number(viewerStep.dataset.viewerStep));
    if (sizeButton) chooseSize(sizeButton.dataset.size);
    if (event.target.closest("#detailAdd")) {
      if (addToCart(selectedProductId, selectedVariant)) elements.dialog.close();
    }
  });
  elements.detail.addEventListener("pointerdown", event => {
    const stage = event.target.closest("#colorwayStage");
    if (!stage || event.button > 0 || event.target.closest("[data-viewer-step]")) return;
    viewerDrag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      deltaX: 0,
      targetIndex: event.target.closest("[data-color-index]")
        ? Number(event.target.closest("[data-color-index]").dataset.colorIndex)
        : selectedColorwayIndex
    };
    stage.classList.add("is-dragging");
    stage.setPointerCapture(event.pointerId);
  });
  elements.detail.addEventListener("pointermove", event => {
    if (!viewerDrag || viewerDrag.pointerId !== event.pointerId) return;
    viewerDrag.deltaX = event.clientX - viewerDrag.startX;
    updateColorwayCards(viewerDrag.deltaX);
  });
  const finishViewerDrag = event => {
    if (!viewerDrag || viewerDrag.pointerId !== event.pointerId) return;
    const { deltaX, targetIndex } = viewerDrag;
    elements.detail.querySelector("#colorwayStage")?.classList.remove("is-dragging");
    viewerDrag = null;
    if (Math.abs(deltaX) > 48) {
      setColorwayIndex(selectedColorwayIndex + (deltaX < 0 ? 1 : -1));
    } else if (targetIndex !== selectedColorwayIndex) {
      setColorwayIndex(targetIndex);
    } else {
      updateColorwayCards();
    }
  };
  elements.detail.addEventListener("pointerup", finishViewerDrag);
  elements.detail.addEventListener("pointercancel", finishViewerDrag);
  document.querySelector("#closeProductDialog").addEventListener("click", () => elements.dialog.close());
  elements.dialog.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      setColorwayIndex(selectedColorwayIndex + (event.key === "ArrowRight" ? 1 : -1));
    }
  });
  elements.dialog.addEventListener("close", () => {
    document.body.classList.remove("has-panel");
    selectedProductId = null;
    selectedVariant = null;
    selectedColorways = [];
    selectedColorwayIndex = 0;
    viewerDrag = null;
  });
  window.addEventListener("resize", () => {
    if (elements.dialog.open) updateColorwayCards();
  });

  document.querySelector("#openCart").addEventListener("click", openCart);
  document.querySelector("#closeCart").addEventListener("click", closeCart);
  elements.overlay.addEventListener("click", closeCart);
  elements.cartItems.addEventListener("click", event => {
    const actionButton = event.target.closest("[data-cart-action]");
    if (actionButton) updateCartItem(actionButton.dataset.key, actionButton.dataset.cartAction);
  });
  document.querySelector("#clearCart").addEventListener("click", () => {
    cart = [];
    saveCart();
  });
  document.querySelector("#openCheckout").addEventListener("click", openCheckout);
  document.querySelector("#closeCheckout").addEventListener("click", closeCheckout);
  elements.checkoutCounty.addEventListener("change", () => {
    elements.cartCounty.value = elements.checkoutCounty.value;
    renderCart();
  });
  elements.cartCounty.addEventListener("change", () => {
    elements.checkoutCounty.value = elements.cartCounty.value;
    updateCheckoutTotals();
    renderCart();
  });
  elements.checkoutForm.addEventListener("submit", async event => {
    event.preventDefault();
    const client = getSupabaseClient();
    if (!client) {
      showToast("Configure Supabase before placing a live order.");
      return;
    }
    const lines = getCartLines();
    const items = lines.map(item => ({
      variant_id: item.variant?.id,
      quantity: item.quantity
    })).filter(item => item.variant_id);
    if (!items.length) {
      showToast("This cart contains unavailable demo items. Reload the live catalog.");
      return;
    }
    const name = document.querySelector("#checkoutName").value.trim();
    const phone = document.querySelector("#checkoutPhone").value.trim();
    const county = elements.checkoutCounty.value;
    const address = document.querySelector("#checkoutAddress").value.trim();
    const notes = document.querySelector("#checkoutNotes").value.trim();
    if (!county) {
      showToast("Choose a delivery county.");
      return;
    }
    elements.placeOrderButton.disabled = true;
    elements.placeOrderButton.textContent = "Saving order…";
    try {
      const { data: orderId, error } = await client.rpc("place_order", {
        p_customer_name: name,
        p_phone: phone,
        p_county: county,
        p_delivery_address: address,
        p_notes: notes,
        p_items: items
      });
      if (error) throw error;

      const subtotal = lines.reduce((total, item) => total + productPrice(item.product) * item.quantity, 0);
      const delivery = getCheckoutDelivery() || 0;
      const total = subtotal + delivery;
      const itemLines = lines.map(item =>
        `• ${item.product.name} — Colour: ${item.color} · Size: ${item.size} × ${item.quantity} — ${formatPrice(productPrice(item.product) * item.quantity)}`
      ).join("\n");
      const message = [
        "Hello KICKVERSE, I want to place an order.",
        `Order: #${String(orderId).slice(0, 8).toUpperCase()}`,
        `Name: ${name}`,
        `Phone: ${phone}`,
        `County: ${county}`,
        `Address: ${address}`,
        notes ? `Notes: ${notes}` : null,
        "",
        "Items:",
        itemLines,
        "",
        `Subtotal: ${formatPrice(subtotal)}`,
        `Delivery fee: ${formatPrice(delivery)}`,
        `Total: ${formatPrice(total)}`
      ].filter(part => part !== null).join("\n");

      cart = [];
      saveCart();
      closeCheckout();
      window.open(`https://wa.me/${checkoutWhatsApp}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
      showToast("Order saved. WhatsApp is opening.");
    } catch (error) {
      console.error("KICKVERSE checkout failed.", error);
      showToast(error.message || "The order could not be placed. Please try again.");
    } finally {
      elements.placeOrderButton.disabled = false;
      elements.placeOrderButton.textContent = "Place order & open WhatsApp";
    }
  });

  const menuToggle = document.querySelector("#menuToggle");
  menuToggle.addEventListener("click", () => {
    const menu = document.querySelector("#mainNav");
    const isOpen = menu.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  });
  document.querySelector("#mobileFilterOpen").addEventListener("click", () => document.querySelector(".filters").classList.add("is-open"));
  document.querySelector("#mobileFilterClose").addEventListener("click", () => document.querySelector(".filters").classList.remove("is-open"));
  document.querySelector("#applyFilters").addEventListener("click", () => document.querySelector(".filters").classList.remove("is-open"));

  document.querySelector("#newsletterForm").addEventListener("submit", event => {
    event.preventDefault();
    document.querySelector("#newsletterMessage").textContent = "Thanks for stopping by — newsletter signup comes in a later stage.";
    event.currentTarget.reset();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !elements.dialog.open) {
      closeCart();
      document.querySelector(".filters").classList.remove("is-open");
      document.querySelector("#mainNav").classList.remove("is-open");
      document.querySelector("#menuToggle").setAttribute("aria-expanded", "false");
    }
  });
}

init();
