"use server";

import { randomUUID } from "node:crypto";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { enhanceDishPhoto } from "@/lib/ai/gemini";
import { AI_IMAGES_MONTHLY_QUOTA } from "@/lib/ai/quota";
import { requireStaff } from "@/lib/auth/context";
import { canConfigure } from "@/lib/auth/roles";
import { parseMoneyToCents } from "@/lib/money";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/**
 * Every mutation here runs through the session-scoped client, not admin —
 * RLS (`*_staff_write`, owner/manager only) is the real authority. The one
 * exception is the image upload, which needs the service role to reach
 * Storage; see uploadProductImage below for why that's still safe.
 */

async function swapSortOrder(
  supabase: Awaited<ReturnType<typeof createClient>>,
  table: "categories" | "products" | "option_groups" | "options",
  siblingFilter: Record<string, string>,
  currentId: string,
  direction: "up" | "down",
) {
  let query = supabase.from(table).select("id, sort_order").order("sort_order");
  for (const [key, value] of Object.entries(siblingFilter)) query = query.eq(key, value);
  const { data: siblings } = await query;
  if (!siblings) return;

  const index = siblings.findIndex((s) => s.id === currentId);
  const targetIndex = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || targetIndex < 0 || targetIndex >= siblings.length) return;

  const current = siblings[index];
  const target = siblings[targetIndex];

  await Promise.all([
    supabase.from(table).update({ sort_order: target.sort_order }).eq("id", current.id),
    supabase.from(table).update({ sort_order: current.sort_order }).eq("id", target.id),
  ]);
}

/**
 * The media actions below reach Storage (and Gemini) through the ADMIN
 * client, so RLS on `products` cannot stop them on its own: a mozo can READ
 * products, the update would silently no-op, and the old file would still be
 * deleted — leaving the public menu pointing at nothing, or spending the AI
 * quota. Role is checked here, up front, to match the owner/manager-only
 * `products_staff_write` policy (audit 2026-11-18).
 */
async function requireMediaEditor() {
  const staff = await requireStaff();
  return canConfigure(staff.role) ? staff : null;
}

// --- Categories --------------------------------------------------------

export async function createCategory(formData: FormData) {
  const staff = await requireStaff();
  const supabase = await createClient();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;

  const { count } = await supabase
    .from("categories")
    .select("id", { count: "exact", head: true })
    .eq("business_id", staff.business.id);

  await supabase
    .from("categories")
    .insert({ business_id: staff.business.id, name, sort_order: count ?? 0 });

  revalidatePath("/panel/menu");
}

export async function updateCategoryName(categoryId: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  const supabase = await createClient();
  await supabase.from("categories").update({ name }).eq("id", categoryId);
  revalidatePath("/panel/menu");
}

export async function toggleCategoryActive(categoryId: string, isActive: boolean) {
  const supabase = await createClient();
  await supabase.from("categories").update({ is_active: isActive }).eq("id", categoryId);
  revalidatePath("/panel/menu");
}

export async function moveCategory(categoryId: string, direction: "up" | "down") {
  const staff = await requireStaff();
  const supabase = await createClient();
  await swapSortOrder(supabase, "categories", { business_id: staff.business.id }, categoryId, direction);
  revalidatePath("/panel/menu");
}

export async function deleteCategory(categoryId: string) {
  const staff = await requireStaff();
  const supabase = await createClient();

  // Storage objects have no FK to ride the cascade, so their product ids are
  // captured before the delete removes the row that would have told us.
  const { data: products } = await supabase.from("products").select("id").eq("category_id", categoryId);

  // FK is ON DELETE CASCADE (products -> option_groups -> options), so this
  // removes the whole subtree. The confirm() before this call is the only
  // guard — there is no undo.
  await supabase.from("categories").delete().eq("id", categoryId);

  await Promise.all((products ?? []).map((p) => removeProductImages(staff.business.id, p.id)));

  revalidatePath("/panel/menu");
}

// --- Products ------------------------------------------------------------

export async function createProduct(categoryId: string, formData: FormData) {
  const staff = await requireStaff();
  const supabase = await createClient();

  const name = String(formData.get("name") ?? "").trim();
  const priceCents = parseMoneyToCents(String(formData.get("price") ?? ""));
  if (!name || priceCents === null) return;

  const { count } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("category_id", categoryId);

  await supabase.from("products").insert({
    business_id: staff.business.id,
    category_id: categoryId,
    name,
    base_price_cents: priceCents,
    sort_order: count ?? 0,
  });

  revalidatePath("/panel/menu");
}

export async function updateProduct(productId: string, formData: FormData) {
  const supabase = await createClient();

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const priceCents = parseMoneyToCents(String(formData.get("price") ?? ""));
  const categoryId = String(formData.get("categoryId") ?? "");
  if (!name || priceCents === null || !categoryId) return;

  await supabase
    .from("products")
    .update({
      name,
      description: description || null,
      base_price_cents: priceCents,
      category_id: categoryId,
    })
    .eq("id", productId);

  revalidatePath("/panel/menu");
  revalidatePath(`/panel/menu/producto/${productId}`);
}

export async function toggleProductAvailable(productId: string, isAvailable: boolean) {
  const supabase = await createClient();
  // A manual toggle wins over a board pause: clearing restore_at means a
  // product the owner turned off on purpose never comes back on its own.
  await supabase.from("products").update({ is_available: isAvailable, restore_at: null }).eq("id", productId);
  revalidatePath("/panel/menu");
  revalidatePath(`/panel/menu/producto/${productId}`);
}

export async function moveProduct(productId: string, categoryId: string, direction: "up" | "down") {
  const supabase = await createClient();
  await swapSortOrder(supabase, "products", { category_id: categoryId }, productId, direction);
  revalidatePath("/panel/menu");
}

/**
 * Storage has no FK to `products` — a table-level delete (direct or via the
 * category cascade below) never touches it on its own, so every deleted
 * product would otherwise leak its photo in the bucket forever.
 */
async function removeProductImages(businessId: string, productId: string) {
  const admin = createAdminClient();
  const folder = `${businessId}/${productId}`;
  const { data: files } = await admin.storage.from("product-images").list(folder);
  if (files && files.length > 0) {
    await admin.storage.from("product-images").remove(files.map((f) => `${folder}/${f.name}`));
  }
}

export async function deleteProduct(productId: string) {
  const staff = await requireStaff();
  const supabase = await createClient();
  await supabase.from("products").delete().eq("id", productId);
  await removeProductImages(staff.business.id, productId);
  revalidatePath("/panel/menu");
  redirect("/panel/menu");
}

// --- Product image ---------------------------------------------------------

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

/**
 * Uploads through the ADMIN client rather than the session one. Storage RLS
 * on `storage.objects` is a second policy system on top of the table RLS
 * already covering `products`, and half-configuring it under time pressure
 * is worse than not having it. Safety instead comes from checking the
 * session's own staff/business membership HERE, before ever touching Storage
 * — the same shape of trust boundary as the order endpoint (see
 * src/lib/supabase/admin.ts) and the push subscribe route.
 */
export async function uploadProductImage(
  productId: string,
  formData: FormData,
): Promise<{ ok?: true; error?: string }> {
  const staff = await requireMediaEditor();
  if (!staff) return { error: "Solo el dueño o el encargado pueden cambiar fotos y videos." };
  const session = await createClient();

  // Confirms the product actually belongs to the caller's business —
  // RLS on `products` already guarantees this select returns nothing
  // otherwise, so this doubles as the authorization check.
  const { data: product } = await session
    .from("products")
    .select("id, image_url")
    .eq("id", productId)
    .maybeSingle();
  if (!product) return { error: "Producto no encontrado." };

  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) return { error: "Elegí una imagen." };
  if (file.size > MAX_IMAGE_BYTES) return { error: "La imagen pesa más de 5MB." };
  if (!ALLOWED_TYPES.has(file.type)) return { error: "Formato no soportado. Usá JPG, PNG o WebP." };

  const admin = createAdminClient();
  const extension = file.type.split("/")[1];
  const path = `${staff.business.id}/${productId}/${randomUUID()}.${extension}`;

  const { error: uploadError } = await admin.storage
    .from("product-images")
    .upload(path, file, { contentType: file.type, upsert: false });
  if (uploadError) return { error: "No pudimos subir la imagen." };

  const { data: publicUrl } = admin.storage.from("product-images").getPublicUrl(path);

  const { data: updated } = await session
    .from("products")
    .update({ image_url: publicUrl.publicUrl })
    .eq("id", productId)
    .select("id");
  if (!updated?.length) {
    await admin.storage.from("product-images").remove([path]);
    return { error: "No pudimos guardar la imagen." };
  }

  // Best-effort cleanup of the previous file — a failure here just leaves an
  // orphaned object in the bucket, never a broken product.
  if (product.image_url?.includes("/product-images/")) {
    const oldPath = product.image_url.split("/product-images/")[1];
    if (oldPath) await admin.storage.from("product-images").remove([oldPath]);
  }

  revalidatePath(`/panel/menu/producto/${productId}`);
  revalidatePath("/panel/menu");
  return { ok: true };
}

// --- AI dish photos --------------------------------------------------------

/**
 * Generates an appetising version of a real photo of the dish.
 *
 * Three-step by design (generate -> preview -> accept or discard) rather than
 * one call that swaps the photo. The model can drift the plating even with
 * the prompt in prompts.ts holding it down, so a human confirms every swap.
 *
 * The candidate is uploaded to Storage immediately and only `image_url` waits
 * for the accept, which keeps megabytes of base64 off the round trip to the
 * browser and gives the preview a real URL to render.
 */
export async function generateProductImage(
  productId: string,
  formData: FormData,
): Promise<
  { ok: true; previewUrl: string; generationId: string; remaining: number } | { error: string }
> {
  const staff = await requireMediaEditor();
  if (!staff) return { error: "Solo el dueño o el encargado pueden cambiar fotos y videos." };
  const session = await createClient();

  // Same authorization shape as uploadProductImage: RLS on `products` makes
  // this select the membership check.
  const { data: product } = await session
    .from("products")
    .select("id")
    .eq("id", productId)
    .maybeSingle();
  if (!product) return { error: "Producto no encontrado." };

  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) return { error: "Elegí una foto del plato." };
  if (file.size > MAX_IMAGE_BYTES) return { error: "La foto pesa más de 5MB." };
  if (!ALLOWED_TYPES.has(file.type)) return { error: "Formato no soportado. Usá JPG, PNG o WebP." };

  // Checked BEFORE calling Gemini: past the quota this must cost nothing.
  const used = await usedThisMonth(session, staff.business.id);
  if (used >= AI_IMAGES_MONTHLY_QUOTA) {
    return {
      error: `Llegaste a las ${AI_IMAGES_MONTHLY_QUOTA} fotos de este mes. Se renueva el 1°.`,
    };
  }

  // Deliberately does not pass the product name or description: the photo is
  // the only source of truth for what the dish is. See prompts.ts.
  const result = await enhanceDishPhoto({
    bytes: Buffer.from(await file.arrayBuffer()),
    mimeType: file.type,
  });
  if (!result.ok) return { error: result.error };

  const admin = createAdminClient();
  const extension = result.image.mimeType === "image/png" ? "png" : "jpg";
  const path = `${staff.business.id}/${productId}/${randomUUID()}.${extension}`;

  const { error: uploadError } = await admin.storage
    .from("product-images")
    .upload(path, result.image.bytes, { contentType: result.image.mimeType, upsert: false });
  if (uploadError) return { error: "No pudimos guardar la imagen generada." };

  // Recorded only now, once the spend actually produced something. A network
  // failure earlier costs the owner nothing.
  const { data: generation, error: logError } = await admin
    .from("ai_image_generations")
    .insert({
      business_id: staff.business.id,
      product_id: productId,
      prompt_variant: result.image.promptVariant,
      model: result.image.model,
      cost_usd_millis: result.image.costUsdMillis,
      storage_path: path,
    })
    .select("id")
    .single();

  if (logError || !generation) {
    // Without a row there is no way to accept or clean this up later, so the
    // orphan gets removed now rather than left in the bucket forever.
    await admin.storage.from("product-images").remove([path]);
    return { error: "No pudimos registrar la generación. Probá de nuevo." };
  }

  const { data: publicUrl } = admin.storage.from("product-images").getPublicUrl(path);

  return {
    ok: true,
    previewUrl: publicUrl.publicUrl,
    generationId: generation.id,
    remaining: Math.max(0, AI_IMAGES_MONTHLY_QUOTA - (used + 1)),
  };
}

/** Promotes a previewed candidate to the product's real photo. */
export async function acceptGeneratedImage(
  productId: string,
  generationId: string,
): Promise<{ ok?: true; error?: string }> {
  const staff = await requireMediaEditor();
  if (!staff) return { error: "Solo el dueño o el encargado pueden cambiar fotos y videos." };
  const session = await createClient();

  const { data: product } = await session
    .from("products")
    .select("id, image_url")
    .eq("id", productId)
    .maybeSingle();
  if (!product) return { error: "Producto no encontrado." };

  const admin = createAdminClient();

  // business_id and product_id are both matched here, so a generation id
  // guessed from another tenant (or another product) resolves to nothing.
  const { data: generation } = await admin
    .from("ai_image_generations")
    .select("id, storage_path")
    .eq("id", generationId)
    .eq("business_id", staff.business.id)
    .eq("product_id", productId)
    .maybeSingle();
  if (!generation?.storage_path) return { error: "Esa imagen ya no está disponible." };

  const { data: publicUrl } = admin.storage
    .from("product-images")
    .getPublicUrl(generation.storage_path);

  const { data: updated } = await session
    .from("products")
    .update({ image_url: publicUrl.publicUrl })
    .eq("id", productId)
    .select("id");
  if (!updated?.length) return { error: "No pudimos guardar la imagen." };
  await admin.from("ai_image_generations").update({ accepted: true }).eq("id", generationId);

  // Same best-effort cleanup as uploadProductImage: an orphan in the bucket
  // is survivable, a product pointing at a deleted file is not.
  if (product.image_url?.includes("/product-images/")) {
    const oldPath = product.image_url.split("/product-images/")[1];
    if (oldPath && oldPath !== generation.storage_path) {
      await admin.storage.from("product-images").remove([oldPath]);
    }
  }

  revalidatePath(`/panel/menu/producto/${productId}`);
  revalidatePath("/panel/menu");
  return { ok: true };
}

/**
 * Drops a candidate the owner rejected. The generation row survives with
 * accepted=false — it was paid for, and the quota must reflect that.
 */
export async function discardGeneratedImage(
  generationId: string,
): Promise<{ ok?: true; error?: string }> {
  const staff = await requireMediaEditor();
  if (!staff) return { error: "Solo el dueño o el encargado pueden cambiar fotos y videos." };
  const admin = createAdminClient();

  const { data: generation } = await admin
    .from("ai_image_generations")
    .select("id, storage_path, accepted")
    .eq("id", generationId)
    .eq("business_id", staff.business.id)
    .maybeSingle();
  if (!generation) return { error: "Esa imagen ya no está disponible." };

  // An accepted row's file is the product's live photo — deleting it here
  // would blank the menu.
  if (generation.accepted) return { ok: true };

  if (generation.storage_path) {
    await admin.storage.from("product-images").remove([generation.storage_path]);
    await admin.from("ai_image_generations").update({ storage_path: null }).eq("id", generationId);
  }

  return { ok: true };
}

async function usedThisMonth(
  session: Awaited<ReturnType<typeof createClient>>,
  businessId: string,
): Promise<number> {
  const { data, error } = await session.rpc("ai_images_used_this_month", {
    p_business_id: businessId,
  });
  // Fails closed: an unreadable counter must not read as "quota available".
  if (error) return AI_IMAGES_MONTHLY_QUOTA;
  return data ?? 0;
}

// --- Option groups ---------------------------------------------------------

export async function createOptionGroup(productId: string, formData: FormData) {
  const staff = await requireStaff();
  const supabase = await createClient();

  const name = String(formData.get("name") ?? "").trim();
  const selectionType = formData.get("selectionType") === "multiple" ? "multiple" : "single";
  const isRequired = formData.get("isRequired") === "on";
  const minSelect = isRequired ? Math.max(1, Number(formData.get("minSelect") ?? 1)) : 0;
  const maxSelectRaw = String(formData.get("maxSelect") ?? "").trim();
  const maxSelect = selectionType === "single" ? 1 : maxSelectRaw ? Number(maxSelectRaw) : null;
  if (!name) return;

  const { count } = await supabase
    .from("option_groups")
    .select("id", { count: "exact", head: true })
    .eq("product_id", productId);

  await supabase.from("option_groups").insert({
    business_id: staff.business.id,
    product_id: productId,
    name,
    selection_type: selectionType,
    is_required: isRequired,
    min_select: minSelect,
    max_select: maxSelect,
    sort_order: count ?? 0,
  });

  revalidatePath(`/panel/menu/producto/${productId}`);
}

export async function deleteOptionGroup(groupId: string, productId: string) {
  const supabase = await createClient();
  await supabase.from("option_groups").delete().eq("id", groupId);
  revalidatePath(`/panel/menu/producto/${productId}`);
}

// --- Options -----------------------------------------------------------

export async function createOption(groupId: string, productId: string, formData: FormData) {
  const staff = await requireStaff();
  const supabase = await createClient();

  const name = String(formData.get("name") ?? "").trim();
  const deltaInput = String(formData.get("priceDelta") ?? "0").trim();
  const priceDeltaCents = deltaInput ? (parseMoneyToCents(deltaInput.replace("-", "")) ?? 0) : 0;
  const isNegative = deltaInput.trim().startsWith("-");
  if (!name) return;

  const { count } = await supabase
    .from("options")
    .select("id", { count: "exact", head: true })
    .eq("option_group_id", groupId);

  await supabase.from("options").insert({
    business_id: staff.business.id,
    option_group_id: groupId,
    name,
    price_delta_cents: isNegative ? -priceDeltaCents : priceDeltaCents,
    sort_order: count ?? 0,
  });

  revalidatePath(`/panel/menu/producto/${productId}`);
}

export async function toggleOptionAvailable(optionId: string, productId: string, isAvailable: boolean) {
  const supabase = await createClient();
  await supabase.from("options").update({ is_available: isAvailable }).eq("id", optionId);
  revalidatePath(`/panel/menu/producto/${productId}`);
}

export async function deleteOption(optionId: string, productId: string) {
  const supabase = await createClient();
  await supabase.from("options").delete().eq("id", optionId);
  revalidatePath(`/panel/menu/producto/${productId}`);
}

// --- Dish video ------------------------------------------------------------

const MAX_VIDEO_BYTES = 8 * 1024 * 1024;
// Deliberately no video/quicktime: an iPhone records .mov/HEVC, which Safari
// plays and Chrome on Android does not. Accepting it would produce menus that
// look right on the owner's phone and render black on the customer's — the
// only one that matters. Without server-side transcoding, a clear rejection
// beats a silent failure. See the migration header.
const ALLOWED_VIDEO_TYPES = new Set(["video/mp4", "video/webm"]);

/**
 * Uploads the looping clip shown behind the product in the vertical view.
 *
 * Same trust boundary as uploadProductImage: the ADMIN client touches
 * Storage, and the authorization is the RLS-scoped `products` select above it
 * — if the product is not this business's, the select returns nothing and we
 * never reach the bucket.
 *
 * Duration is NOT enforced here. The browser is the only place that can read
 * it without decoding the file server-side, so video-upload-form checks it
 * before sending and this holds the size line. A 30-second clip under 8MB
 * gets through; that is a worse menu, not a broken one.
 */
export async function uploadProductVideo(
  productId: string,
  formData: FormData,
): Promise<{ ok?: true; error?: string }> {
  const staff = await requireMediaEditor();
  if (!staff) return { error: "Solo el dueño o el encargado pueden cambiar fotos y videos." };
  const session = await createClient();

  const { data: product } = await session
    .from("products")
    .select("id, video_url")
    .eq("id", productId)
    .maybeSingle();
  if (!product) return { error: "Producto no encontrado." };

  const file = formData.get("video");
  if (!(file instanceof File) || file.size === 0) return { error: "Elegí un video." };
  if (file.size > MAX_VIDEO_BYTES) return { error: "El video pesa más de 8MB. Recortalo o bajale la calidad." };
  if (!ALLOWED_VIDEO_TYPES.has(file.type)) {
    return { error: "Formato no soportado. Usá MP4 o WebM (un .mov de iPhone no se ve en Android)." };
  }

  const admin = createAdminClient();
  const extension = file.type === "video/webm" ? "webm" : "mp4";
  const path = `${staff.business.id}/${productId}/${randomUUID()}.${extension}`;

  const { error: uploadError } = await admin.storage
    .from("product-videos")
    .upload(path, file, { contentType: file.type, upsert: false });
  if (uploadError) return { error: "No pudimos subir el video." };

  const { data: publicUrl } = admin.storage.from("product-videos").getPublicUrl(path);

  const { data: updated } = await session
    .from("products")
    .update({ video_url: publicUrl.publicUrl })
    .eq("id", productId)
    .select("id");
  if (!updated?.length) {
    await admin.storage.from("product-videos").remove([path]);
    return { error: "No pudimos guardar el video." };
  }

  // Best-effort cleanup, same as the photo: an orphaned object in the bucket
  // is a cost, a broken product is an outage.
  if (product.video_url?.includes("/product-videos/")) {
    const oldPath = product.video_url.split("/product-videos/")[1];
    if (oldPath) await admin.storage.from("product-videos").remove([oldPath]);
  }

  revalidatePath(`/panel/menu/producto/${productId}`);
  revalidatePath("/panel/menu");
  return { ok: true };
}

export async function removeProductVideo(productId: string) {
  if (!(await requireMediaEditor())) return;
  const session = await createClient();
  const { data: product } = await session
    .from("products")
    .select("id, video_url")
    .eq("id", productId)
    .maybeSingle();
  if (!product) return;

  const { data: updated } = await session
    .from("products")
    .update({ video_url: null })
    .eq("id", productId)
    .select("id");
  if (!updated?.length) return;

  if (product.video_url?.includes("/product-videos/")) {
    const admin = createAdminClient();
    const oldPath = product.video_url.split("/product-videos/")[1];
    if (oldPath) await admin.storage.from("product-videos").remove([oldPath]);
  }

  revalidatePath(`/panel/menu/producto/${productId}`);
  revalidatePath("/panel/menu");
}
