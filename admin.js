"use strict";

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const state = {
  client: null,
  user: null,
  brands: [],
  categories: [],
  products: [],
  orders: [],
  counties: [],
  settings: {},
  editingPhotos: [],
  removedPhotos: [],
  pendingPhotoFiles: [],
  pendingCsvGroups: [],
  toastTimeout: null
};

const csvColumns = [
  "product_id", "name", "brand", "category", "gender", "price", "discount_price",
  "description", "is_new", "is_active", "photos", "size", "color", "stock", "sku"
];
const validGenders = new Set(["men", "women", "kids", "unisex"]);

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function formatPrice(value) {
  return `KSh ${Number(value || 0).toLocaleString("en-KE")}`;
}

function slugify(value) {
  return String(value).trim().toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function safeImageUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

function showToast(message, isError) {
  const toast = $("#adminToast");
  toast.textContent = message;
  toast.classList.toggle("is-error", Boolean(isError));
  toast.classList.add("is-visible");
  window.clearTimeout(state.toastTimeout);
  state.toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 3600);
}

function setFormMessage(selector, message, isError) {
  const element = $(selector);
  element.textContent = message || "";
  element.classList.toggle("is-success", Boolean(message) && !isError);
}

function reportError(context, error) {
  console.error(`KICKVERSE admin: ${context}`, error);
  showToast(`${context}: ${error.message || "Unexpected error."}`, true);
}

function hasUsableConfig() {
  const config = window.KICKVERSE_CONFIG;
  return Boolean(
    config
    && typeof config.supabaseUrl === "string"
    && /^https?:\/\//i.test(config.supabaseUrl)
    && !config.supabaseUrl.includes("YOUR_")
    && typeof config.supabaseAnonKey === "string"
    && config.supabaseAnonKey.length > 20
    && !config.supabaseAnonKey.includes("YOUR_")
  );
}

function getClient() {
  if (!hasUsableConfig()) throw new Error("Set the Supabase project URL and public anon/publishable key in config.js first.");
  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    throw new Error("Supabase client did not load. Check your internet connection and reload.");
  }
  if (!state.client) {
    const config = window.KICKVERSE_CONFIG;
    state.client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey);
  }
  return state.client;
}

function showLogin(message) {
  $("#loginView").hidden = false;
  $("#dashboardView").hidden = true;
  $("#adminAccount").hidden = true;
  if (message) setFormMessage("#loginMessage", message, true);
}

function showDashboard(user) {
  state.user = user;
  $("#loginView").hidden = true;
  $("#dashboardView").hidden = false;
  $("#adminAccount").hidden = false;
  $("#adminEmail").textContent = user.email || "Authorised admin";
}

async function verifyAdminUser(user) {
  const client = getClient();
  const { data, error } = await client
    .from("admin_users")
    .select("user_id,is_active")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (error) throw error;
  if (!data) {
    await client.auth.signOut();
    throw new Error("This account is not authorised for KICKVERSE admin.");
  }
  showDashboard(user);
  try {
    await loadCatalog();
  } catch (loadError) {
    reportError("Signed in, but catalog data could not be loaded", loadError);
  }
}

async function loadMetaData() {
  const client = getClient();
  const [brandResult, categoryResult] = await Promise.all([
    client.from("brands").select("id,name,slug,is_active").order("name"),
    client.from("categories").select("id,name,slug,is_active").order("name")
  ]);
  if (brandResult.error) throw brandResult.error;
  if (categoryResult.error) throw categoryResult.error;
  state.brands = brandResult.data || [];
  state.categories = categoryResult.data || [];
}

async function loadCatalog() {
  const client = getClient();
  const [brandResult, categoryResult, productResult] = await Promise.all([
    client.from("brands").select("id,name,slug,is_active").order("name"),
    client.from("categories").select("id,name,slug,is_active").order("name"),
    client.from("products")
      .select("id,name,brand_id,category_id,gender,price,discount_price,description,is_new,is_active,sort_order,created_at,brand:brands(name),category:categories(name),photos:product_photos(id,image_url,alt_text,sort_order),colorways:product_colorways(id,color,image_url,sort_order),variants:product_variants(id,size,color,stock,sku)")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
  ]);
  if (brandResult.error) throw brandResult.error;
  if (categoryResult.error) throw categoryResult.error;
  if (productResult.error) throw productResult.error;
  state.brands = brandResult.data || [];
  state.categories = categoryResult.data || [];
  state.products = (productResult.data || []).map(product => ({
    ...product,
    brand_name: product.brand?.name || "—",
    category_name: product.category?.name || "—",
    photos: (product.photos || []).slice().sort((a, b) => a.sort_order - b.sort_order),
    colorways: (product.colorways || []).slice().sort((a, b) => a.sort_order - b.sort_order),
    variants: product.variants || []
  }));
  renderCatalog();
}

function productStock(product) {
  return product.variants.reduce((total, variant) => total + Number(variant.stock || 0), 0);
}

function renderCatalog() {
  const search = $("#catalogSearch").value.trim().toLowerCase();
  const products = state.products.filter(product =>
    [product.name, product.brand_name, product.category_name, product.gender]
      .join(" ").toLowerCase().includes(search)
  );
  $("#catalogCount").textContent = `${products.length} ${products.length === 1 ? "product" : "products"}`;
  if (!products.length) {
    $("#catalogRows").innerHTML = `<tr><td colspan="6" class="table-empty">${state.products.length ? "No products match your search." : "No products yet. Add one or import a CSV."}</td></tr>`;
    return;
  }
  $("#catalogRows").innerHTML = products.map(product => {
    const image = safeImageUrl(product.colorways.find(colorway => colorway.image_url)?.image_url || product.photos[0]?.image_url);
    const stock = productStock(product);
    const colorCount = new Set(product.variants.map(variant => variant.color.toLowerCase())).size;
    const visibilityClass = !product.is_active ? "is-hidden" : stock === 0 ? "is-sold-out" : "";
    const visibility = !product.is_active ? "Hidden" : stock === 0 ? "Sold out" : "Live";
    return `<tr>
      <td><div class="admin-product-cell">${image ? `<img src="${escapeHtml(image)}" alt="">` : '<span class="admin-no-image">K.</span>'}<div><strong>${escapeHtml(product.name)}</strong><small>${escapeHtml(product.brand_name)} · ${colorCount} colours</small></div></div></td>
      <td>${escapeHtml(product.category_name)}<br><span class="admin-muted">${escapeHtml(product.gender)}</span></td>
      <td class="admin-price">${formatPrice(product.discount_price || product.price)}${product.discount_price ? `<del>${formatPrice(product.price)}</del>` : ""}</td>
      <td class="stock-summary">${product.variants.length} variants<br><span class="admin-muted">${stock} total in stock</span></td>
      <td><span class="visibility-tag ${visibilityClass}">${visibility}</span></td>
      <td><div class="row-actions"><button class="row-action" type="button" data-product-action="edit" data-product-id="${escapeHtml(product.id)}">Edit</button><button class="row-action is-danger" type="button" data-product-action="delete" data-product-id="${escapeHtml(product.id)}">Delete</button></div></td>
    </tr>`;
  }).join("");
}

function updateProductSelects(product) {
  const activeBrands = state.brands.filter(brand => brand.is_active);
  const activeCategories = state.categories.filter(category => category.is_active);
  $("#productBrand").innerHTML = `<option value="">Choose brand</option>${activeBrands.map(brand => `<option value="${escapeHtml(brand.id)}">${escapeHtml(brand.name)}</option>`).join("")}`;
  $("#productCategory").innerHTML = `<option value="">Choose category</option>${activeCategories.map(category => `<option value="${escapeHtml(category.id)}">${escapeHtml(category.name)}</option>`).join("")}`;
  if (product) {
    $("#productBrand").value = product.brand_id;
    $("#productCategory").value = product.category_id;
  }
}

function newVariantRow(variant) {
  const row = document.createElement("div");
  row.className = "variant-row";
  row.dataset.variantRow = "";
  row.dataset.variantId = variant?.id || "";
  row.innerHTML = `
    <label>EU size<input type="number" min="10" max="60" step="0.5" data-variant-field="size" value="${escapeHtml(variant?.size ?? "")}" required></label>
    <label>Stock<input type="number" min="0" step="1" data-variant-field="stock" value="${escapeHtml(variant?.stock ?? 0)}" required></label>
    <label>SKU<input type="text" maxlength="120" data-variant-field="sku" value="${escapeHtml(variant?.sku ?? "")}"></label>
    <button class="variant-remove" type="button" data-colorway-action="remove-size" aria-label="Remove size variant">×</button>`;
  return row;
}

function newColorwayRow(colorway, variants) {
  const row = document.createElement("section");
  const imageUrl = colorway?.image_url || colorway?.imageUrl || "";
  const photoId = `colorway-photo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  row.className = "colorway-edit-row";
  row.dataset.colorwayRow = "";
  row.dataset.colorwayId = colorway?.id || "";
  row.dataset.imageUrl = imageUrl;
  row.innerHTML = `
    <div class="colorway-edit-heading">
      <label>Colour name<input type="text" maxlength="60" data-colorway-name value="${escapeHtml(colorway?.color || "")}" placeholder="e.g. Black" required></label>
      <div class="colorway-photo-control">
        <label class="button button-soft upload-button" for="${photoId}">＋ ${imageUrl ? "Replace colour photo" : "Upload real colour photo"}<input id="${photoId}" type="file" accept="image/jpeg,image/png,image/webp" data-colorway-photo></label>
        <div class="colorway-photo-preview" data-colorway-photo-preview>${safeImageUrl(imageUrl) ? `<img src="${escapeHtml(safeImageUrl(imageUrl))}" alt="Colour photo preview">` : '<span>Photo required</span>'}</div>
      </div>
      <button class="variant-remove colorway-remove" type="button" data-colorway-action="remove-color" aria-label="Remove this colour">×</button>
    </div>
    <div class="variant-editor" data-colorway-variants></div>
    <button class="button button-soft colorway-add-size" type="button" data-colorway-action="add-size">＋ Add size</button>`;
  const variantList = row.querySelector("[data-colorway-variants]");
  variantList.replaceChildren(...variants.map(newVariantRow));
  if (!variants.length) variantList.append(newVariantRow());
  return row;
}

function renderPhotoDraft() {
  const list = $("#photoPreviewList");
  const keptPhotos = state.editingPhotos.filter(photo => !state.removedPhotos.some(removed => removed.id === photo.id));
  const currentMarkup = keptPhotos.map(photo => {
    const url = safeImageUrl(photo.image_url);
    return `<div class="photo-preview">${url ? `<img src="${escapeHtml(url)}" alt="${escapeHtml(photo.alt_text || "Product photo")}">` : '<span class="admin-no-image">K.</span>'}<button type="button" class="photo-remove" data-remove-photo="${escapeHtml(photo.id)}" aria-label="Remove photo">×</button></div>`;
  }).join("");
  const pendingMarkup = state.pendingPhotoFiles.map((item, index) =>
    `<div class="photo-preview"><img src="${escapeHtml(item.preview)}" alt="Photo to upload"><button type="button" class="photo-remove" data-remove-pending-photo="${index}" aria-label="Remove photo">×</button></div>`
  ).join("");
  list.innerHTML = currentMarkup + pendingMarkup || '<p class="muted-copy">No photos attached yet.</p>';
}

function openProductEditor(product) {
  $("#productForm").reset();
  $("#productId").value = product?.id || "";
  $("#productDialogTitle").textContent = product ? "Edit product" : "Add a product";
  $("#productName").value = product?.name || "";
  $("#productGender").value = product?.gender || "unisex";
  $("#productPrice").value = product?.price ?? "";
  $("#productDiscount").value = product?.discount_price ?? "";
  $("#productSort").value = product?.sort_order ?? 0;
  $("#productDescription").value = product?.description || "";
  $("#productIsNew").checked = Boolean(product?.is_new);
  $("#productIsActive").checked = product ? Boolean(product.is_active) : true;
  updateProductSelects(product);
  state.editingPhotos = product ? product.photos.slice() : [];
  state.removedPhotos = [];
  state.pendingPhotoFiles.forEach(file => URL.revokeObjectURL(file.preview));
  state.pendingPhotoFiles = [];
  $("#productPhotos").value = "";
  const existingColorways = new Map((product?.colorways || []).map(colorway => [colorway.color.toLowerCase(), colorway]));
  const variantGroups = new Map();
  (product?.variants || []).forEach(variant => {
    const key = variant.color.toLowerCase();
    if (!variantGroups.has(key)) variantGroups.set(key, { color: variant.color, variants: [] });
    variantGroups.get(key).variants.push(variant);
  });
  const groups = [...variantGroups.values()].map((group, index) => {
    const colorway = existingColorways.get(group.color.toLowerCase()) || { color: group.color };
    if (!colorway.image_url && variantGroups.size === 1 && product?.photos?.[0]?.image_url) {
      colorway.image_url = product.photos[0].image_url;
    }
    return { colorway, variants: group.variants, order: colorway.sort_order ?? index };
  }).sort((a, b) => a.order - b.order)
    .map(group => newColorwayRow(group.colorway, group.variants));
  if (!groups.length) groups.push(newColorwayRow(null, []));
  $("#colorwayEditor").replaceChildren(...groups);
  renderPhotoDraft();
  setFormMessage("#productMessage", "");
  $("#productDialog").showModal();
}

function collectColorwayRows() {
  const rows = $$("#colorwayEditor [data-colorway-row]").map((row, sortOrder) => ({
    id: row.dataset.colorwayId || null,
    element: row,
    color: row.querySelector("[data-colorway-name]").value.trim(),
    imageUrl: row.dataset.imageUrl || "",
    file: row.querySelector("[data-colorway-photo]").files[0] || null,
    sortOrder,
    variants: [...row.querySelectorAll("[data-variant-row]")].map(variantRow => ({
      id: variantRow.dataset.variantId || null,
      size: Number(variantRow.querySelector('[data-variant-field="size"]').value),
      stock: Number(variantRow.querySelector('[data-variant-field="stock"]').value),
      sku: variantRow.querySelector('[data-variant-field="sku"]').value.trim() || null,
      element: variantRow
    }))
  }));
  if (!rows.length) throw new Error("Add at least one colour.");
  const unique = new Set();
  const allVariants = [];
  for (const row of rows) {
    if (!row.color) throw new Error("Every colour needs a name.");
    const colorKey = row.color.toLowerCase();
    if (unique.has(`color:${colorKey}`)) throw new Error("Colour names must be unique for each product.");
    unique.add(`color:${colorKey}`);
    if (!row.variants.length) throw new Error(`Add at least one size for ${row.color}.`);
    if (!row.imageUrl && !row.file) throw new Error(`Upload a real, unfiltered photo for ${row.color}.`);
    for (const variant of row.variants) {
      if (!Number.isFinite(variant.size) || variant.size < 10 || variant.size > 60) throw new Error("Variant size must be from 10 to 60.");
      if (!Number.isInteger(variant.stock) || variant.stock < 0) throw new Error("Variant stock must be a whole number of zero or more.");
      const key = `size:${variant.size}:${colorKey}`;
      if (unique.has(key)) throw new Error("A size and colour combination can only be listed once per product.");
      unique.add(key);
      allVariants.push({ ...variant, color: row.color });
    }
  }
  return { colorways: rows, variants: allVariants };
}

async function saveVariants(productId, variants) {
  const client = getClient();
  const product = state.products.find(item => item.id === productId);
  const existing = product?.variants || [];
  const originalIds = existing.map(variant => variant.id);
  const retainedIds = new Set(variants.filter(variant => variant.id).map(variant => variant.id));
  for (const variant of variants.filter(item => item.id)) {
    const { error } = await client.from("product_variants").update({
      size: variant.size, color: variant.color, stock: variant.stock, sku: variant.sku
    }).eq("id", variant.id).eq("product_id", productId);
    if (error) throw error;
    const savedVariant = existing.find(item => item.id === variant.id);
    if (savedVariant) Object.assign(savedVariant, {
      size: variant.size, color: variant.color, stock: variant.stock, sku: variant.sku
    });
  }
  const newVariants = variants.filter(item => !item.id);
  if (newVariants.length) {
    const { data, error } = await client.from("product_variants").insert(newVariants.map(variant => ({
      product_id: productId, size: variant.size, color: variant.color, stock: variant.stock, sku: variant.sku
    }))).select("id,size,color,stock,sku");
    if (error) throw error;
    data.forEach((saved, index) => {
      newVariants[index].element.dataset.variantId = saved.id;
      if (product) product.variants.push(saved);
    });
  }
  const removedIds = originalIds.filter(id => !retainedIds.has(id));
  if (removedIds.length) {
    const { error } = await client.from("product_variants").delete().in("id", removedIds).eq("product_id", productId);
    if (error) throw error;
    if (product) product.variants = product.variants.filter(variant => !removedIds.includes(variant.id));
  }
}

async function saveColorways(productId, colorways) {
  const client = getClient();
  const product = state.products.find(item => item.id === productId);
  const existing = product?.colorways || [];
  const retainedIds = new Set(colorways.filter(colorway => colorway.id).map(colorway => colorway.id));
  const oldPathsToRemove = [];
  const savedColorways = [];

  for (const colorway of colorways) {
    let imageUrl = colorway.imageUrl;
    let uploadedPath = null;
    if (colorway.file) {
      const file = colorway.file;
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error(`${file.name}: use JPG, PNG or WebP for a colour photo.`);
      if (file.size > 8 * 1024 * 1024) throw new Error(`${file.name}: colour photo must be 8 MB or smaller.`);
      const id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${colorway.sortOrder}`;
      const safeName = file.name.replace(/[^\w.-]+/g, "-").slice(-100) || "colorway-photo";
      uploadedPath = `${productId}/colorways/${id}-${safeName}`;
      const { error: uploadError } = await client.storage.from("kickverse-product-images").upload(uploadedPath, file, {
        contentType: file.type,
        upsert: false
      });
      if (uploadError) throw uploadError;
      imageUrl = client.storage.from("kickverse-product-images").getPublicUrl(uploadedPath).data.publicUrl;
    }

    const payload = {
      product_id: productId,
      color: colorway.color,
      image_url: imageUrl,
      sort_order: colorway.sortOrder
    };
    const result = colorway.id
      ? await client.from("product_colorways").update(payload).eq("id", colorway.id).eq("product_id", productId).select("id,color,image_url,sort_order").single()
      : await client.from("product_colorways").insert(payload).select("id,color,image_url,sort_order").single();
    if (result.error) {
      if (uploadedPath) {
        const { error: cleanupError } = await client.storage.from("kickverse-product-images").remove([uploadedPath]);
        if (cleanupError) console.error("Could not remove uploaded colour photo after its record failed.", cleanupError);
      }
      throw result.error;
    }
    colorway.element.dataset.colorwayId = result.data.id;
    colorway.element.dataset.imageUrl = result.data.image_url || "";
    const photoInput = colorway.element.querySelector("[data-colorway-photo]");
    if (photoInput) photoInput.value = "";
    const previous = existing.find(item => item.id === colorway.id);
    if (previous?.image_url && previous.image_url !== imageUrl) {
      const oldPath = managedStoragePath(previous.image_url);
      if (oldPath) oldPathsToRemove.push(oldPath);
    }
    savedColorways.push(result.data);
  }

  const removed = existing.filter(colorway => !retainedIds.has(colorway.id));
  if (removed.length) {
    const { error } = await client.from("product_colorways").delete()
      .in("id", removed.map(colorway => colorway.id))
      .eq("product_id", productId);
    if (error) throw error;
    removed.forEach(colorway => {
      const path = managedStoragePath(colorway.image_url);
      if (path) oldPathsToRemove.push(path);
    });
  }

  if (product) product.colorways = savedColorways;
  if (oldPathsToRemove.length) {
    const { error } = await client.storage.from("kickverse-product-images").remove([...new Set(oldPathsToRemove)]);
    if (error) throw new Error(`Colour data was saved, but old colour photos could not be removed from Storage: ${error.message}`);
  }
}

function managedStoragePath(imageUrl) {
  const marker = "/storage/v1/object/public/kickverse-product-images/";
  const location = String(imageUrl).indexOf(marker);
  if (location < 0) return null;
  try {
    return decodeURIComponent(imageUrl.slice(location + marker.length));
  } catch {
    return null;
  }
}

async function removePhotoRows(photos) {
  const client = getClient();
  for (const photo of photos) {
    const { error } = await client.from("product_photos").delete().eq("id", photo.id);
    if (error) throw error;
    const path = managedStoragePath(photo.image_url);
    if (path) {
      const { error: storageError } = await client.storage.from("kickverse-product-images").remove([path]);
      if (storageError) throw storageError;
    }
  }
}

async function savePhotoFiles(productId, productName) {
  const client = getClient();
  while (state.pendingPhotoFiles.length) {
    const pendingPhoto = state.pendingPhotoFiles[0];
    const file = pendingPhoto.file;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error(`${file.name}: use JPG, PNG or WebP.`);
    if (file.size > 8 * 1024 * 1024) throw new Error(`${file.name}: image must be 8 MB or smaller.`);
    const id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${state.pendingPhotoFiles.length}`;
    const safeName = file.name.replace(/[^\w.-]+/g, "-").slice(-100) || "product-image";
    const path = `${productId}/${id}-${safeName}`;
    const { error: uploadError } = await client.storage.from("kickverse-product-images").upload(path, file, {
      contentType: file.type,
      upsert: false
    });
    if (uploadError) throw uploadError;
    const { data } = client.storage.from("kickverse-product-images").getPublicUrl(path);
    const photoOrder = state.editingPhotos.reduce((max, photo) => Math.max(max, Number(photo.sort_order)), -1) + 1;
    const { data: photo, error: insertError } = await client.from("product_photos").insert({
      product_id: productId,
      image_url: data.publicUrl,
      alt_text: productName,
      sort_order: photoOrder
    }).select("id,image_url,alt_text,sort_order").single();
    if (insertError) {
      const { error: cleanupError } = await client.storage.from("kickverse-product-images").remove([path]);
      if (cleanupError) console.error("Could not remove uploaded image after its photo record failed.", cleanupError);
      throw insertError;
    }
    state.editingPhotos.push(photo);
    const product = state.products.find(item => item.id === productId);
    if (product) product.photos.push(photo);
    state.pendingPhotoFiles.shift();
    URL.revokeObjectURL(pendingPhoto.preview);
  }
}

async function saveProduct(event) {
  event.preventDefault();
  const saveButton = $("#saveProductButton");
  saveButton.disabled = true;
  setFormMessage("#productMessage", "");
  try {
    const { colorways, variants } = collectColorwayRows();
    const name = $("#productName").value.trim();
    const price = Number($("#productPrice").value);
    const discountValue = $("#productDiscount").value.trim();
    const discount = discountValue ? Number(discountValue) : null;
    if (name.length < 2) throw new Error("Product name must contain at least 2 characters.");
    if (!Number.isFinite(price) || price <= 0) throw new Error("Enter a valid product price.");
    if (discount !== null && (!Number.isFinite(discount) || discount <= 0 || discount >= price)) throw new Error("Discount price must be greater than zero and lower than the regular price.");
    if (!$("#productBrand").value || !$("#productCategory").value) throw new Error("Choose an active brand and category. Add one in Brands & categories if needed.");

    const productId = $("#productId").value || null;
    const payload = {
      name,
      brand_id: $("#productBrand").value,
      category_id: $("#productCategory").value,
      gender: $("#productGender").value,
      price,
      discount_price: discount,
      description: $("#productDescription").value.trim(),
      is_new: $("#productIsNew").checked,
      is_active: $("#productIsActive").checked,
      sort_order: Number($("#productSort").value) || 0
    };
    const client = getClient();
    let savedProductId = productId;
    if (productId) {
      const { data, error } = await client.from("products").update(payload).eq("id", productId).select("id").single();
      if (error) throw error;
      savedProductId = data.id;
    } else {
      const { data, error } = await client.from("products").insert(payload).select("id").single();
      if (error) throw error;
      savedProductId = data.id;
    }

    $("#productId").value = savedProductId;
    await loadCatalog();
    await saveVariants(savedProductId, variants);
    await saveColorways(savedProductId, colorways);
    await loadCatalog();
    state.editingPhotos = state.products.find(item => item.id === savedProductId)?.photos.slice() || [];
    await removePhotoRows(state.removedPhotos);
    state.removedPhotos = [];
    await loadCatalog();
    state.editingPhotos = state.products.find(item => item.id === savedProductId)?.photos.slice() || [];
    await savePhotoFiles(savedProductId, name);
    await loadCatalog();
    state.pendingPhotoFiles.forEach(photo => URL.revokeObjectURL(photo.preview));
    state.pendingPhotoFiles = [];
    $("#productDialog").close();
    showToast(productId ? "Product updated." : "Product added.");
  } catch (error) {
    console.error("KICKVERSE admin could not save the product.", error);
    setFormMessage("#productMessage", error.message || "Product could not be saved.", true);
    renderPhotoDraft();
  } finally {
    saveButton.disabled = false;
  }
}

async function deleteProduct(productId) {
  const product = state.products.find(item => item.id === productId);
  if (!product || !window.confirm(`Delete “${product.name}”? Products referenced by past orders cannot be deleted; hide them instead.`)) return;
  try {
    const { error } = await getClient().from("products").delete().eq("id", productId);
    if (error) throw error;
    await loadCatalog();
    showToast("Product deleted.");
  } catch (error) {
    reportError("Could not delete product", error);
  }
}

async function loadOrders() {
  const { data, error } = await getClient()
    .from("orders")
    .select("id,customer_name,customer_phone,county_name,delivery_address,customer_notes,subtotal,delivery_fee,total,status,created_at,items:order_items(id,product_name,brand_name,eu_size,colour,quantity,unit_price,line_total)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  state.orders = data || [];
  renderOrders();
}

function possibleNextStatuses(status) {
  const transitions = {
    pending: ["confirmed", "cancelled"],
    confirmed: ["processing", "cancelled"],
    processing: ["shipped", "cancelled"],
    shipped: ["delivered"],
    delivered: [],
    cancelled: []
  };
  return transitions[status] || [];
}

function renderOrders() {
  const filter = $("#orderStatusFilter").value;
  const orders = state.orders.filter(order => !filter || order.status === filter);
  $("#ordersCount").textContent = `${orders.length} ${orders.length === 1 ? "order" : "orders"}`;
  if (!orders.length) {
    $("#orderRows").innerHTML = `<tr><td colspan="5" class="table-empty">${state.orders.length ? "No orders with this status." : "No customer orders yet. Orders will appear here after checkout is connected."}</td></tr>`;
    return;
  }
  $("#orderRows").innerHTML = orders.map(order => {
    const nextStatuses = possibleNextStatuses(order.status);
    const itemList = (order.items || []).map(item =>
      `<li>${escapeHtml(item.product_name)} · ${escapeHtml(item.eu_size)} / ${escapeHtml(item.colour)} × ${escapeHtml(item.quantity)}</li>`
    ).join("");
    const date = new Date(order.created_at).toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Nairobi" });
    return `<tr>
      <td><span class="order-reference">#${escapeHtml(order.id.slice(0, 8).toUpperCase())}</span><span class="order-date">${escapeHtml(date)} EAT</span></td>
      <td><div class="order-customer"><strong>${escapeHtml(order.customer_name)}</strong><span>${escapeHtml(order.customer_phone)}</span><small>${escapeHtml(order.county_name)} · ${escapeHtml(order.delivery_address)}${order.customer_notes ? `<br>Note: ${escapeHtml(order.customer_notes)}` : ""}</small></div></td>
      <td><ul class="order-lines">${itemList || "<li>Order details unavailable</li>"}</ul></td>
      <td><span class="order-total">${formatPrice(order.total)}</span><small class="order-date">Items ${formatPrice(order.subtotal)} + delivery ${formatPrice(order.delivery_fee)}</small></td>
      <td><span class="status-tag status-${escapeHtml(order.status)}">${escapeHtml(order.status)}</span>${nextStatuses.length ? `<select class="status-select" data-order-status="${escapeHtml(order.id)}" aria-label="Update status for order ${escapeHtml(order.id.slice(0, 8))}"><option value="">Update status</option>${nextStatuses.map(status => `<option value="${status}">${status}</option>`).join("")}</select>` : ""}</td>
    </tr>`;
  }).join("");
}

async function updateOrderStatus(orderId, status) {
  if (!status) return;
  try {
    const { error } = await getClient().rpc("admin_update_order_status", {
      p_order_id: orderId,
      p_new_status: status
    });
    if (error) throw error;
    await Promise.all([loadOrders(), loadCatalog()]);
    showToast(`Order status set to ${status}.`);
  } catch (error) {
    reportError("Order status update failed", error);
    renderOrders();
  }
}

async function loadDeliverySettings() {
  const client = getClient();
  const [countyResult, settingsResult] = await Promise.all([
    client.from("delivery_zones").select("county_name,fee,is_available").order("county_name"),
    client.from("site_settings").select("setting_key,setting_value").in("setting_key", ["whatsapp_number", "opening_hours"])
  ]);
  if (countyResult.error) throw countyResult.error;
  if (settingsResult.error) throw settingsResult.error;
  state.counties = countyResult.data || [];
  state.settings = Object.fromEntries((settingsResult.data || []).map(row => [row.setting_key, row.setting_value]));
  renderCounties();
  const whatsapp = state.settings.whatsapp_number;
  $("#whatsappNumber").value = typeof whatsapp === "string" ? whatsapp : "254142914469";
  const hours = state.settings.opening_hours || {};
  $("#openingTime").value = hours.open || "09:00";
  $("#closingTime").value = hours.close || "21:00";
}

function renderCounties() {
  if (!state.counties.length) {
    $("#countyRows").innerHTML = '<tr><td colspan="4" class="table-empty">No county fees found. Run the starter seed file first.</td></tr>';
    return;
  }
  $("#countyRows").innerHTML = state.counties.map(county => `<tr data-county-row="${escapeHtml(county.county_name)}">
    <td><strong>${escapeHtml(county.county_name)}</strong></td>
    <td><label class="visually-hidden" for="fee-${escapeHtml(slugify(county.county_name))}">Delivery fee for ${escapeHtml(county.county_name)}</label><input id="fee-${escapeHtml(slugify(county.county_name))}" type="number" min="0" step="0.01" value="${escapeHtml(county.fee)}" data-county-fee></td>
    <td><label class="visually-hidden" for="available-${escapeHtml(slugify(county.county_name))}">Delivery available to ${escapeHtml(county.county_name)}</label><input id="available-${escapeHtml(slugify(county.county_name))}" type="checkbox" data-county-available ${county.is_available ? "checked" : ""}></td>
    <td><button class="county-save" type="button" data-save-county="${escapeHtml(county.county_name)}">Save</button></td>
  </tr>`).join("");
}

async function saveCounty(countyName, button) {
  const row = button.closest("[data-county-row]");
  const fee = Number(row.querySelector("[data-county-fee]").value);
  if (!Number.isFinite(fee) || fee < 0) {
    showToast("Delivery fee must be zero or more.", true);
    return;
  }
  button.disabled = true;
  try {
    const { error } = await getClient().from("delivery_zones").update({
      fee,
      is_available: row.querySelector("[data-county-available]").checked
    }).eq("county_name", countyName);
    if (error) throw error;
    await loadDeliverySettings();
    showToast(`${countyName} delivery settings saved.`);
  } catch (error) {
    reportError(`Could not save ${countyName}`, error);
  } finally {
    button.disabled = false;
  }
}

async function saveSetting(key, value) {
  const { error } = await getClient().from("site_settings").upsert({
    setting_key: key,
    setting_value: value
  }, { onConflict: "setting_key" });
  if (error) throw error;
}

async function addMetaRecord(type, name) {
  const table = type === "brand" ? "brands" : "categories";
  const cleanName = name.trim();
  const slug = slugify(cleanName);
  if (!cleanName || !slug) throw new Error("Enter a name using letters or numbers.");
  const { error } = await getClient().from(table).insert({ name: cleanName, slug, is_active: true });
  if (error) throw error;
  await loadCatalog();
  renderMetaRows();
}

function renderMetaRows() {
  const render = (items, type) => items.map(item => `<div class="meta-row" data-meta-row="${type}" data-meta-id="${escapeHtml(item.id)}">
    <input type="text" maxlength="100" value="${escapeHtml(item.name)}" aria-label="Edit ${type} name">
    <label class="meta-active"><input type="checkbox" data-meta-active ${item.is_active ? "checked" : ""}>Active</label>
    <button type="button" data-meta-action="save">Save</button>
    <button type="button" class="meta-delete" data-meta-action="delete">Delete</button>
  </div>`).join("");
  $("#brandRows").innerHTML = render(state.brands, "brand") || '<p class="muted-copy">No brands yet.</p>';
  $("#categoryRows").innerHTML = render(state.categories, "category") || '<p class="muted-copy">No categories yet.</p>';
}

async function saveMetaRow(row) {
  const type = row.dataset.metaRow;
  const table = type === "brand" ? "brands" : "categories";
  const name = row.querySelector("input[type=text]").value.trim();
  const slug = slugify(name);
  if (!name || !slug) throw new Error(`Enter a valid ${type} name.`);
  const { error } = await getClient().from(table).update({
    name,
    slug,
    is_active: row.querySelector("[data-meta-active]").checked
  }).eq("id", row.dataset.metaId);
  if (error) throw error;
  await loadCatalog();
  renderMetaRows();
  showToast(`${type === "brand" ? "Brand" : "Category"} saved.`);
}

async function deleteMetaRow(row) {
  const type = row.dataset.metaRow;
  const table = type === "brand" ? "brands" : "categories";
  const name = row.querySelector("input[type=text]").value;
  if (!window.confirm(`Delete ${type} “${name}”? Options used by products cannot be deleted.`)) return;
  const { error } = await getClient().from(table).delete().eq("id", row.dataset.metaId);
  if (error) throw error;
  await loadCatalog();
  renderMetaRows();
  showToast(`${type === "brand" ? "Brand" : "Category"} deleted.`);
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let value = "";
  let quoted = false;
  const source = text.replace(/^\uFEFF/, "");
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (quoted) {
      if (char === '"' && source[index + 1] === '"') {
        value += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        value += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(value);
      value = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[index + 1] === "\n") index += 1;
      row.push(value);
      value = "";
      if (row.some(cell => cell.trim() !== "")) rows.push(row);
      row = [];
    } else {
      value += char;
    }
  }
  if (quoted) throw new Error("CSV contains an unclosed quoted field.");
  row.push(value);
  if (row.some(cell => cell.trim() !== "")) rows.push(row);
  return rows;
}

function parseBoolean(value, fallback) {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return fallback;
  if (["true", "1", "yes"].includes(normalized)) return true;
  if (["false", "0", "no"].includes(normalized)) return false;
  return null;
}

function previewCsvRows(rows) {
  if (rows.length < 2) throw new Error("The CSV must include a header and at least one product variant row.");
  const headers = rows[0].map(header => header.trim().toLowerCase());
  const required = ["name", "brand", "category", "gender", "price", "size", "color", "stock"];
  const missing = required.filter(header => !headers.includes(header));
  if (missing.length) throw new Error(`Missing required columns: ${missing.join(", ")}.`);
  const records = [];
  const errors = [];
  rows.slice(1).forEach((cells, rowIndex) => {
    const line = rowIndex + 2;
    const row = Object.fromEntries(headers.map((header, index) => [header, (cells[index] || "").trim()]));
    const price = Number(row.price);
    const discount = row.discount_price ? Number(row.discount_price) : null;
    const size = Number(row.size);
    const stock = Number(row.stock);
    const isNew = parseBoolean(row.is_new || "", false);
    const isActive = parseBoolean(row.is_active || "", true);
    const photoUrls = (row.photos || "").split("|").map(url => url.trim()).filter(Boolean);

    if (!row.name || !row.brand || !row.category) errors.push(`Row ${line}: name, brand, and category are required.`);
    if (!validGenders.has((row.gender || "").toLowerCase())) errors.push(`Row ${line}: gender must be men, women, kids, or unisex.`);
    if (!Number.isFinite(price) || price <= 0) errors.push(`Row ${line}: price must be greater than zero.`);
    if (discount !== null && (!Number.isFinite(discount) || discount <= 0 || discount >= price)) errors.push(`Row ${line}: discount_price must be lower than price.`);
    if (!Number.isFinite(size) || size < 10 || size > 60) errors.push(`Row ${line}: size must be from 10 to 60.`);
    if (!row.stock || !Number.isInteger(stock) || stock < 0) errors.push(`Row ${line}: stock must be a whole number of zero or more.`);
    if (!row.color) errors.push(`Row ${line}: colour is required.`);
    if (isNew === null || isActive === null) errors.push(`Row ${line}: is_new and is_active must be true/false, yes/no, or 1/0.`);
    if (photoUrls.some(url => !/^https:\/\//i.test(url))) errors.push(`Row ${line}: photo URLs must use HTTPS.`);
    records.push({
      line,
      productId: row.product_id || "",
      name: row.name,
      brand: row.brand,
      category: row.category,
      gender: (row.gender || "").toLowerCase(),
      price,
      discountPrice: discount,
      description: row.description || "",
      isNew: isNew === null ? false : isNew,
      isActive: isActive === null ? true : isActive,
      photos: photoUrls,
      variant: { size, color: row.color, stock, sku: row.sku || null }
    });
  });

  const groups = new Map();
  records.forEach(record => {
    const key = record.productId || `${record.name.toLowerCase()}|${record.brand.toLowerCase()}`;
    if (!groups.has(key)) groups.set(key, { ...record, variants: [], variantKeys: new Set() });
    const group = groups.get(key);
    if (
      group.name !== record.name || group.brand !== record.brand || group.category !== record.category
      || group.gender !== record.gender || group.price !== record.price || group.discountPrice !== record.discountPrice
      || group.description !== record.description || group.isNew !== record.isNew || group.isActive !== record.isActive
    ) errors.push(`Row ${record.line}: fields for one product must match on every variant row.`);
    const variantKey = `${record.variant.size}:${record.variant.color.toLowerCase()}`;
    if (group.variantKeys.has(variantKey)) errors.push(`Row ${record.line}: duplicate size and colour combination for ${record.name}.`);
    group.variantKeys.add(variantKey);
    group.variants.push(record.variant);
    if (record.photos.length) group.photos = record.photos;
  });
  return { records, groups: [...groups.values()], errors };
}

function renderCsvPreview(preview) {
  const container = $("#csvPreview");
  const firstRows = preview.records.slice(0, 15);
  const table = `<div class="csv-preview-summary">${preview.groups.length} products · ${preview.records.length} variant rows${preview.records.length > 15 ? " · showing first 15" : ""}</div>
    <table><thead><tr><th>Product</th><th>Brand</th><th>Category</th><th>Gender</th><th>Price</th><th>Size</th><th>Colour</th><th>Stock</th></tr></thead><tbody>
      ${firstRows.map(row => `<tr><td>${escapeHtml(row.name)}</td><td>${escapeHtml(row.brand)}</td><td>${escapeHtml(row.category)}</td><td>${escapeHtml(row.gender)}</td><td>${escapeHtml(row.price)}</td><td>${escapeHtml(row.variant.size)}</td><td>${escapeHtml(row.variant.color)}</td><td>${escapeHtml(row.variant.stock)}</td></tr>`).join("")}
    </tbody></table>
    ${preview.errors.length ? `<div class="csv-errors">${preview.errors.slice(0, 12).map(error => `<p class="csv-error">${escapeHtml(error)}</p>`).join("")}${preview.errors.length > 12 ? `<p class="csv-error">And ${preview.errors.length - 12} more issues.</p>` : ""}</div>` : '<p class="csv-success">Preview looks good. No database changes have been made yet.</p>'}`;
  container.innerHTML = table;
  $("#confirmImportButton").disabled = preview.errors.length > 0;
  setFormMessage("#importMessage", preview.errors.length ? `${preview.errors.length} issue(s) to fix before import.` : "");
}

async function readCsvPreview() {
  const file = $("#csvFile").files[0];
  if (!file) throw new Error("Choose a CSV file first.");
  if (file.size > 5 * 1024 * 1024) throw new Error("CSV must be 5 MB or smaller.");
  const content = await file.text();
  const parsed = previewCsvRows(parseCsv(content));
  state.pendingCsvGroups = parsed.errors.length ? [] : parsed.groups;
  renderCsvPreview(parsed);
}

function csvEscape(value) {
  const text = String(value ?? "");
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function downloadCsv(filename, rows) {
  const csv = rows.map(row => row.map(csvEscape).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function exportProducts() {
  const rows = [csvColumns];
  for (const product of state.products) {
    const photos = product.photos.map(photo => photo.image_url).join("|");
    const variants = product.variants.length ? product.variants : [{ size: "", color: "", stock: "", sku: "" }];
    variants.forEach(variant => rows.push([
      product.id, product.name, product.brand_name, product.category_name, product.gender,
      product.price, product.discount_price ?? "", product.description, product.is_new,
      product.is_active, photos, variant.size, variant.color, variant.stock, variant.sku || ""
    ]));
  }
  downloadCsv("kickverse-products.csv", rows);
  showToast("Product CSV exported.");
}

async function getOrCreateMeta(type, name) {
  const isBrand = type === "brand";
  const table = isBrand ? "brands" : "categories";
  const cache = isBrand ? state.brands : state.categories;
  let item = cache.find(record => record.name.toLowerCase() === name.toLowerCase());
  if (item) return item;
  const slug = slugify(name);
  if (!slug) throw new Error(`Cannot create a ${type} from “${name}”.`);
  const { data, error } = await getClient().from(table).insert({
    name, slug, is_active: true
  }).select("id,name,slug,is_active").single();
  if (error) throw error;
  cache.push(data);
  return data;
}

async function importGroups(groups) {
  const client = getClient();
  let completed = 0;
  for (const group of groups) {
    const [brand, category] = await Promise.all([
      getOrCreateMeta("brand", group.brand),
      getOrCreateMeta("category", group.category)
    ]);
    const productPayload = {
      name: group.name,
      brand_id: brand.id,
      category_id: category.id,
      gender: group.gender,
      price: group.price,
      discount_price: group.discountPrice,
      description: group.description,
      is_new: group.isNew,
      is_active: group.isActive
    };
    if (group.productId) productPayload.id = group.productId;
    const { data: product, error: productError } = await client
      .from("products")
      .upsert(productPayload, { onConflict: "id" })
      .select("id")
      .single();
    if (productError) throw productError;

    const { data: oldPhotos, error: photosReadError } = await client
      .from("product_photos").select("id,image_url").eq("product_id", product.id);
    if (photosReadError) throw photosReadError;
    await removePhotoRows(oldPhotos || []);
    if (group.photos.length) {
      const photos = group.photos.map((imageUrl, index) => ({
        product_id: product.id,
        image_url: imageUrl,
        alt_text: group.name,
        sort_order: index
      }));
      const { error } = await client.from("product_photos").insert(photos);
      if (error) throw error;
    }

    const { data: existingVariants, error: variantsReadError } = await client
      .from("product_variants").select("id,size,color").eq("product_id", product.id);
    if (variantsReadError) throw variantsReadError;
    const retainedIds = new Set();
    for (const variant of group.variants) {
      const existing = (existingVariants || []).find(item =>
        Number(item.size) === variant.size && item.color.toLowerCase() === variant.color.toLowerCase()
      );
      if (existing) {
        const { error } = await client.from("product_variants").update({
          color: variant.color, stock: variant.stock, sku: variant.sku
        }).eq("id", existing.id);
        if (error) throw error;
        retainedIds.add(existing.id);
      } else {
        const { data, error } = await client.from("product_variants").insert({
          product_id: product.id, ...variant
        }).select("id").single();
        if (error) throw error;
        retainedIds.add(data.id);
      }
    }
    const removedIds = (existingVariants || []).map(variant => variant.id).filter(id => !retainedIds.has(id));
    if (removedIds.length) {
      const { error } = await client.from("product_variants").delete().in("id", removedIds);
      if (error) throw error;
    }
    completed += 1;
  }
  return completed;
}

function downloadCsvTemplate() {
  const example = [
    csvColumns,
    ["", "Sample Runner", "KICKVERSE", "Sneakers", "unisex", "12000", "", "Everyday shoe.", "true", "true", "https://example.com/shoe.jpg", "42", "Black", "3", "KV-SAMPLE-42-BLK"]
  ];
  downloadCsv("kickverse-import-template.csv", example);
}

async function setAdminView(viewName) {
  $$(".admin-nav-button").forEach(button => button.classList.toggle("is-active", button.dataset.adminView === viewName));
  $$(".admin-view").forEach(view => {
    const active = view.dataset.view === viewName;
    view.classList.toggle("is-visible", active);
    view.hidden = !active;
  });
  try {
    if (viewName === "catalog") await loadCatalog();
    if (viewName === "orders") await loadOrders();
    if (viewName === "delivery") await loadDeliverySettings();
  } catch (error) {
    reportError(`Could not load ${viewName}`, error);
  }
}

function bindEvents() {
  $("#loginForm").addEventListener("submit", async event => {
    event.preventDefault();
    setFormMessage("#loginMessage", "");
    const button = $("#loginButton");
    button.disabled = true;
    try {
      const client = getClient();
      const { data, error } = await client.auth.signInWithPassword({
        email: $("#loginEmail").value.trim(),
        password: $("#loginPassword").value
      });
      if (error) throw error;
      await verifyAdminUser(data.user);
    } catch (error) {
      console.error("KICKVERSE admin sign-in was not completed.", error);
      setFormMessage("#loginMessage", error.message || "Sign-in failed.", true);
    } finally {
      button.disabled = false;
      $("#loginPassword").value = "";
    }
  });

  $("#logoutButton").addEventListener("click", async () => {
    try {
      const { error } = await getClient().auth.signOut();
      if (error) throw error;
      state.user = null;
      showLogin("You have signed out.");
    } catch (error) {
      reportError("Sign out failed", error);
    }
  });

  $("#adminAccount").addEventListener("click", event => event.stopPropagation());
  $$(".admin-nav-button").forEach(button => button.addEventListener("click", () => setAdminView(button.dataset.adminView)));
  $("#catalogSearch").addEventListener("input", renderCatalog);
  $("#addProductButton").addEventListener("click", () => openProductEditor(null));
  $("#catalogRows").addEventListener("click", event => {
    const button = event.target.closest("[data-product-action]");
    if (!button) return;
    const product = state.products.find(item => item.id === button.dataset.productId);
    if (button.dataset.productAction === "edit" && product) openProductEditor(product);
    if (button.dataset.productAction === "delete") deleteProduct(button.dataset.productId);
  });
  $("#productForm").addEventListener("submit", saveProduct);
  $("#addColorwayButton").addEventListener("click", () => {
    const row = newColorwayRow(null, []);
    $("#colorwayEditor").append(row);
    row.querySelector("[data-colorway-name]").focus();
  });
  $("#colorwayEditor").addEventListener("click", event => {
    const button = event.target.closest("[data-colorway-action]");
    if (!button) return;
    const colorwayRow = button.closest("[data-colorway-row]");
    if (button.dataset.colorwayAction === "add-size") colorwayRow.querySelector("[data-colorway-variants]").append(newVariantRow());
    if (button.dataset.colorwayAction === "remove-size") button.closest("[data-variant-row]").remove();
    if (button.dataset.colorwayAction === "remove-color") {
      if (colorwayRow.dataset.previewUrl) URL.revokeObjectURL(colorwayRow.dataset.previewUrl);
      colorwayRow.remove();
    }
  });
  $("#colorwayEditor").addEventListener("change", event => {
    const input = event.target.closest("[data-colorway-photo]");
    const file = input?.files[0];
    if (!input || !file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      input.value = "";
      setFormMessage("#productMessage", "Colour photos must be JPG, PNG or WebP.", true);
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      input.value = "";
      setFormMessage("#productMessage", "Colour photos must be 8 MB or smaller.", true);
      return;
    }
    const row = input.closest("[data-colorway-row]");
    if (row.dataset.previewUrl) URL.revokeObjectURL(row.dataset.previewUrl);
    row.dataset.previewUrl = URL.createObjectURL(file);
    row.querySelector("[data-colorway-photo-preview]").innerHTML = `<img src="${escapeHtml(row.dataset.previewUrl)}" alt="Selected colour photo preview">`;
    input.closest("label").firstChild.textContent = "＋ Replace colour photo";
    setFormMessage("#productMessage", "");
  });
  $("#productPhotos").addEventListener("change", event => {
    const files = [...event.target.files];
    files.forEach(file => state.pendingPhotoFiles.push({ file, preview: URL.createObjectURL(file) }));
    event.target.value = "";
    renderPhotoDraft();
  });
  $("#photoPreviewList").addEventListener("click", event => {
    const existingId = event.target.closest("[data-remove-photo]")?.dataset.removePhoto;
    const pendingIndex = event.target.closest("[data-remove-pending-photo]")?.dataset.removePendingPhoto;
    if (existingId) {
      const photo = state.editingPhotos.find(item => item.id === existingId);
      if (photo && !state.removedPhotos.some(item => item.id === existingId)) state.removedPhotos.push(photo);
      renderPhotoDraft();
    }
    if (pendingIndex !== undefined) {
      const [removed] = state.pendingPhotoFiles.splice(Number(pendingIndex), 1);
      if (removed) URL.revokeObjectURL(removed.preview);
      renderPhotoDraft();
    }
  });
  $("#productDialog").addEventListener("close", () => {
    $$("#colorwayEditor [data-preview-url]").forEach(row => {
      URL.revokeObjectURL(row.dataset.previewUrl);
      delete row.dataset.previewUrl;
    });
  });

  $$("[data-close-dialog]").forEach(button => button.addEventListener("click", () => {
    const dialog = $(`#${button.dataset.closeDialog}`);
    if (dialog.open) dialog.close();
  }));

  $("#manageMetaButton").addEventListener("click", async () => {
    try {
      await loadMetaData();
      renderMetaRows();
      setFormMessage("#metaMessage", "");
      $("#metaDialog").showModal();
    } catch (error) {
      reportError("Could not load brands and categories", error);
    }
  });
  $("#addBrandForm").addEventListener("submit", async event => {
    event.preventDefault();
    try {
      await addMetaRecord("brand", $("#newBrandName").value);
      $("#newBrandName").value = "";
      showToast("Brand added.");
    } catch (error) {
      setFormMessage("#metaMessage", error.message, true);
    }
  });
  $("#addCategoryForm").addEventListener("submit", async event => {
    event.preventDefault();
    try {
      await addMetaRecord("category", $("#newCategoryName").value);
      $("#newCategoryName").value = "";
      showToast("Category added.");
    } catch (error) {
      setFormMessage("#metaMessage", error.message, true);
    }
  });
  $("#metaDialog").addEventListener("click", async event => {
    const button = event.target.closest("[data-meta-action]");
    if (!button) return;
    const row = button.closest("[data-meta-row]");
    try {
      if (button.dataset.metaAction === "save") await saveMetaRow(row);
      if (button.dataset.metaAction === "delete") await deleteMetaRow(row);
      setFormMessage("#metaMessage", "");
    } catch (error) {
      setFormMessage("#metaMessage", error.message, true);
    }
  });

  $("#refreshOrdersButton").addEventListener("click", () => loadOrders().catch(error => reportError("Could not refresh orders", error)));
  $("#orderStatusFilter").addEventListener("change", renderOrders);
  $("#orderRows").addEventListener("change", event => {
    const select = event.target.closest("[data-order-status]");
    if (select) updateOrderStatus(select.dataset.orderStatus, select.value);
  });

  $("#refreshCountiesButton").addEventListener("click", () => loadDeliverySettings().catch(error => reportError("Could not refresh delivery settings", error)));
  $("#countyRows").addEventListener("click", event => {
    const button = event.target.closest("[data-save-county]");
    if (button) saveCounty(button.dataset.saveCounty, button);
  });
  $("#whatsappForm").addEventListener("submit", async event => {
    event.preventDefault();
    const number = $("#whatsappNumber").value.replace(/\D/g, "");
    if (number.length < 9 || number.length > 15) {
      showToast("Enter a valid WhatsApp number with country code.", true);
      return;
    }
    try {
      await saveSetting("whatsapp_number", number);
      state.settings.whatsapp_number = number;
      showToast("WhatsApp number saved.");
    } catch (error) {
      reportError("Could not save WhatsApp number", error);
    }
  });
  $("#hoursForm").addEventListener("submit", async event => {
    event.preventDefault();
    const open = $("#openingTime").value;
    const close = $("#closingTime").value;
    if (!open || !close || open === close) {
      showToast("Opening and closing times must be different.", true);
      return;
    }
    try {
      const hours = { timezone: "Africa/Nairobi", open, close };
      await saveSetting("opening_hours", hours);
      state.settings.opening_hours = hours;
      showToast("Opening hours saved.");
    } catch (error) {
      reportError("Could not save opening hours", error);
    }
  });

  $("#importCsvButton").addEventListener("click", () => {
    $("#csvFile").value = "";
    $("#csvPreview").innerHTML = '<p class="muted-copy">Choose a file and preview it before importing.</p>';
    $("#confirmImportButton").disabled = true;
    state.pendingCsvGroups = [];
    setFormMessage("#importMessage", "");
    $("#importDialog").showModal();
  });
  $("#previewCsvButton").addEventListener("click", async () => {
    setFormMessage("#importMessage", "");
    try {
      await readCsvPreview();
    } catch (error) {
      state.pendingCsvGroups = [];
      $("#confirmImportButton").disabled = true;
      $("#csvPreview").innerHTML = `<p class="csv-error">${escapeHtml(error.message)}</p>`;
      setFormMessage("#importMessage", error.message, true);
    }
  });
  $("#confirmImportButton").addEventListener("click", async event => {
    if (!state.pendingCsvGroups.length) return;
    const button = event.currentTarget;
    button.disabled = true;
    try {
      const completed = await importGroups(state.pendingCsvGroups);
      await loadCatalog();
      $("#importDialog").close();
      showToast(`${completed} product(s) imported.`);
    } catch (error) {
      reportError("CSV import stopped. Some earlier rows may already have been saved", error);
      setFormMessage("#importMessage", error.message || "Import failed.", true);
      button.disabled = false;
    }
  });
  $("#exportCsvButton").addEventListener("click", exportProducts);
  $("#downloadCsvTemplate").addEventListener("click", event => {
    event.preventDefault();
    downloadCsvTemplate();
  });
}

async function initialize() {
  bindEvents();
  if (!hasUsableConfig()) {
    setFormMessage("#loginMessage", "Supabase is not configured yet. Add the project URL and public key to config.js.", true);
    return;
  }
  try {
    const client = getClient();
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    if (data.session?.user) await verifyAdminUser(data.session.user);
  } catch (error) {
    showLogin(error.message || "Could not verify the current session.");
  }
}

initialize();
