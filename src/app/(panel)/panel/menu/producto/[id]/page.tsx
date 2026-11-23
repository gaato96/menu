import { ArrowLeft, Trash2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AiImageForm } from "@/components/panel/ai-image-form";
import { ConfirmSubmitButton } from "@/components/panel/confirm-submit-button";
import { ImageUploadForm } from "@/components/panel/image-upload-form";
import { VideoUploadForm } from "@/components/panel/video-upload-form";
import { AsyncToggle } from "@/components/panel/async-toggle";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { PageFrame, PageHeader, SectionTitle } from "@/components/ui/page-header";
import { AI_IMAGES_MONTHLY_QUOTA } from "@/lib/ai/quota";
import { requireStaff } from "@/lib/auth/context";
import { fetchStaffMenu, fetchStaffProduct } from "@/lib/menu/staff-queries";
import { createClient } from "@/lib/supabase/server";

import { updateProductStock } from "../../../stock/actions";
import {
  acceptGeneratedImage,
  createOption,
  createOptionGroup,
  deleteOption,
  deleteOptionGroup,
  discardGeneratedImage,
  generateProductImage,
  removeProductVideo,
  toggleOptionAvailable,
  updateProduct,
  uploadProductImage,
  uploadProductVideo,
} from "../../actions";

export const metadata = { title: "Editar producto" };
export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const staff = await requireStaff();
  const supabase = await createClient();

  const [product, categories, aiUsed] = await Promise.all([
    fetchStaffProduct(supabase, id),
    fetchStaffMenu(supabase, staff.business.id),
    supabase.rpc("ai_images_used_this_month", { p_business_id: staff.business.id }),
  ]);
  if (!product) notFound();

  // Fails closed, same as the Server Action. An unreadable counter is an
  // infrastructure problem (migration not applied yet), NOT a spent quota —
  // reporting it as "you used your 30" would send Gastón hunting the wrong bug.
  const aiRemaining = Math.max(0, AI_IMAGES_MONTHLY_QUOTA - (aiUsed.data ?? 0));

  return (
    <PageFrame>
      <Link href="/panel/menu" className="eyebrow inline-flex items-center gap-1 hover:text-ink-900">
        <ArrowLeft className="size-3.5" aria-hidden />
        Volver a la carta
      </Link>
      <PageHeader
        className="mt-3"
        title={product.name}
        description={product.is_available ? "Publicado en la carta." : "Apagado: no aparece en la carta."}
        actions={
          <Link
            href={`/m/${staff.business.slug}`}
            target="_blank"
            className="flex min-h-touch items-center gap-2 rounded-lg border border-ink-200 px-3 text-sm font-semibold text-ink-700 hover:bg-ink-100"
          >
            Ver en la carta
          </Link>
        }
      />

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="min-w-0 space-y-10">
          <section>
            <SectionTitle>Datos</SectionTitle>
            <div className="mt-4">
        <form action={updateProduct.bind(null, product.id)} className="mt-4 space-y-3">
              <Field label="Nombre" required>
                <Input name="name" defaultValue={product.name} required />
              </Field>
              <Field label="Descripción">
                <Textarea name="description" defaultValue={product.description ?? ""} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Precio" required>
                  <Input
                    name="price"
                    defaultValue={(product.base_price_cents / 100).toString()}
                    inputMode="decimal"
                    required
                  />
                </Field>
                <Field label="Categoría" required>
                  <Select name="categoryId" defaultValue={product.category_id}>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              <Button type="submit" size="lg">Guardar cambios</Button>
            </form>
    
            </div>
          </section>

          <section>
            <SectionTitle aside="tamaños, extras y lo que se puede sacar">Variantes y agregados</SectionTitle>
            <div className="mt-4">
        {product.groups.length === 0 && (
          <p className="text-sm text-ink-500">Sin grupos de opciones todavía.</p>
        )}

        <div className="space-y-4">
          {product.groups.map((group) => (
            <div key={group.id} className="rounded-xl border border-ink-200 bg-surface p-4">
              <div className="mb-2 flex items-center justify-between">
                <div>
                  <p className="font-medium text-ink-900">{group.name}</p>
                  <p className="text-xs text-ink-500">
                    {group.selection_type === "single" ? "Selección única" : "Selección múltiple"}
                    {group.is_required ? " · Obligatorio" : " · Opcional"}
                    {group.max_select ? ` · Hasta ${group.max_select}` : ""}
                  </p>
                </div>
                <form action={deleteOptionGroup.bind(null, group.id, product.id)}>
                  <ConfirmSubmitButton
                    variant="ghost"
                    size="icon"
                    confirmMessage={`Eliminar el grupo "${group.name}" y sus opciones. ¿Seguro?`}
                    aria-label="Eliminar grupo"
                  >
                    <Trash2 className="size-4 text-danger" aria-hidden />
                  </ConfirmSubmitButton>
                </form>
              </div>

              <ul className="divide-y divide-ink-100">
                {group.options.map((option) => (
                  <li key={option.id} className="flex items-center gap-2 py-1.5">
                    <span className="flex-1 text-sm text-ink-900">{option.name}</span>
                    <span className="font-mono text-xs text-ink-500">
                      {option.price_delta_cents === 0
                        ? "Sin cargo"
                        : `${option.price_delta_cents > 0 ? "+" : ""}${(option.price_delta_cents / 100).toLocaleString("es-AR")}`}
                    </span>
                    <AsyncToggle
                      checked={option.is_available}
                      action={toggleOptionAvailable.bind(null, option.id, product.id)}
                    />
                    <form action={deleteOption.bind(null, option.id, product.id)}>
                      <ConfirmSubmitButton
                        variant="ghost"
                        size="icon"
                        confirmMessage={`Eliminar "${option.name}"?`}
                        aria-label="Eliminar opción"
                      >
                        <Trash2 className="size-3.5 text-danger" aria-hidden />
                      </ConfirmSubmitButton>
                    </form>
                  </li>
                ))}
              </ul>

              <form
                action={createOption.bind(null, group.id, product.id)}
                className="mt-2 flex flex-wrap items-end gap-2 border-t border-ink-100 pt-2"
              >
                <Input name="name" placeholder="Nombre de la opción" required className="min-w-[8rem] flex-1" />
                <Input name="priceDelta" placeholder="+0 o -0" inputMode="decimal" className="w-24" />
                <Button type="submit" size="sm" variant="outline">
                  Agregar
                </Button>
              </form>
            </div>
          ))}
        </div>

        <form
          action={createOptionGroup.bind(null, product.id)}
          className="mt-4 space-y-2 border-t border-ink-100 pt-3"
        >
          <p className="text-sm font-medium text-ink-900">Nuevo grupo de opciones</p>
          <div className="grid grid-cols-2 gap-2">
            <Input name="name" placeholder="Ej: Tamaño" required />
            <Select name="selectionType" defaultValue="single">
              <option value="single">Selección única</option>
              <option value="multiple">Selección múltiple</option>
            </Select>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-1.5 text-sm text-ink-700">
              <input type="checkbox" name="isRequired" className="size-4" />
              Obligatorio
            </label>
            <label className="flex items-center gap-1.5 text-sm text-ink-700">
              Máximo (múltiple)
              <Input name="maxSelect" placeholder="sin límite" className="w-24" />
            </label>
          </div>
          <Button type="submit" size="sm">
            Crear grupo
          </Button>
        </form>
            </div>
          </section>

      {staff.modules.has("inventory") && (
        <section>
          <SectionTitle>Stock</SectionTitle>
          <div className="mt-4">
          <form action={updateProductStock.bind(null, product.id)} className="flex flex-wrap gap-3">
            <Field label="Cantidad" hint="Vacío = sin seguimiento">
              <Input
                name="stockQuantity"
                defaultValue={product.stock_quantity ?? ""}
                inputMode="numeric"
                className="w-28"
              />
            </Field>
            <Field label="Avisar por debajo de">
              <Input
                name="lowStockThreshold"
                defaultValue={product.low_stock_threshold}
                inputMode="numeric"
                className="w-28"
              />
            </Field>
            <Button type="submit" variant="outline" className="self-end">
              Guardar
            </Button>
          </form>
          </div>
        </section>
      )}

        </div>

        <aside className="space-y-8 lg:sticky lg:top-6 lg:self-start">
          <section>
            <SectionTitle>Foto</SectionTitle>
            <div className="mt-4">
        <ImageUploadForm
          currentUrl={product.image_url}
          action={uploadProductImage.bind(null, product.id)}
          aspect="tall"
        />

            </div>
          </section>
          <section className="rounded-2xl border border-ink-200 bg-surface p-5">
          <AiImageForm
            unavailable={Boolean(aiUsed.error)}
            remaining={aiRemaining}
            quota={AI_IMAGES_MONTHLY_QUOTA}
            generate={generateProductImage.bind(null, product.id)}
            accept={acceptGeneratedImage.bind(null, product.id)}
            discard={discardGeneratedImage}
          />
          </section>
          <section>
            <SectionTitle aside="9:16, para la vista vertical">Video corto</SectionTitle>
            <div className="mt-4">
          <VideoUploadForm
            currentUrl={product.video_url}
            posterUrl={product.image_url}
            action={uploadProductVideo.bind(null, product.id)}
            remove={removeProductVideo.bind(null, product.id)}
          />
            </div>
          </section>
        </aside>
      </div>
    </PageFrame>
  );
}
