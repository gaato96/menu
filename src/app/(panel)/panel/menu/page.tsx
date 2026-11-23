import { ChevronDown, ChevronUp, ExternalLink, FileUp, ImageOff, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";

import { AsyncToggle } from "@/components/panel/async-toggle";
import { ConfirmSubmitButton } from "@/components/panel/confirm-submit-button";
import { Button, buttonVariants } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Field, Input } from "@/components/ui/field";
import { EmptyState, PageFrame, PageHeader } from "@/components/ui/page-header";
import { requireStaff } from "@/lib/auth/context";
import { canConfigure } from "@/lib/auth/roles";
import { formatMoney } from "@/lib/money";
import { fetchStaffMenu } from "@/lib/menu/staff-queries";
import { createClient } from "@/lib/supabase/server";

import {
  createCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  moveCategory,
  moveProduct,
  toggleCategoryActive,
  toggleProductAvailable,
  updateCategoryName,
} from "./actions";

export const metadata = { title: "Menú" };
export const dynamic = "force-dynamic";

export default async function MenuPage() {
  const staff = await requireStaff();
  const supabase = await createClient();
  const categories = await fetchStaffMenu(supabase, staff.business.id);

  const productCount = categories.reduce((t, c) => t + c.products.length, 0);
  const tracksStock = staff.modules.has("inventory");

  return (
    <PageFrame className="max-w-[1440px]">
      <PageHeader
        eyebrow={`${categories.length} categorías · ${productCount} productos`}
        title="Tu carta"
        description="Lo que cambies acá aparece en la carta al instante."
        actions={
          <>
            <Link
              href={`/m/${staff.business.slug}`}
              target="_blank"
              className={buttonVariants({ variant: "ghost", size: "md" })}
            >
              <ExternalLink className="size-4" aria-hidden />
              Ver la carta
            </Link>
            {canConfigure(staff.role) && (
              <Link href="/panel/menu/importar" className={buttonVariants({ variant: "outline", size: "md" })}>
                <FileUp className="size-4" aria-hidden />
                Importar carta
              </Link>
            )}
          </>
        }
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-[13rem_minmax(0,1fr)] 2xl:grid-cols-[13rem_minmax(0,1fr)_24rem]">
        {/* Category index: jumps, and the counts at a glance. */}
        <nav aria-label="Categorías" className="hidden lg:block">
          <div className="sticky top-6 space-y-1">
            <p className="eyebrow px-2 pb-1">Categorías</p>
            {categories.map((c) => (
              <a
                key={c.id}
                href={`#cat-${c.id}`}
                className="flex min-h-10 items-center justify-between gap-2 rounded-lg px-2 text-sm text-ink-700 hover:bg-ink-100 hover:text-ink-900"
              >
                <span className={c.is_active ? "truncate" : "truncate text-ink-400 line-through"}>{c.name}</span>
                <span className="num text-xs text-ink-500">{c.products.length}</span>
              </a>
            ))}
            <form action={createCategory} className="mt-3 space-y-2 border-t border-ink-200 pt-3">
              <Input name="name" placeholder="Nueva categoría" required aria-label="Nueva categoría" />
              <Button type="submit" variant="outline" block>
                <Plus className="size-4" aria-hidden />
                Agregar
              </Button>
            </form>
          </div>
        </nav>

        <div className="min-w-0 space-y-10">
          <form action={createCategory} className="flex items-end gap-2 lg:hidden">
            <div className="flex-1">
              <Field label="Nueva categoría">
                <Input name="name" placeholder="Ej: Postres" required />
              </Field>
            </div>
            <Button type="submit">
              <Plus className="size-4" aria-hidden />
              Agregar
            </Button>
          </form>

          {categories.length === 0 && (
            <EmptyState
              title="Tu carta está vacía"
              description="Creá la primera categoría o importá la carta entera desde una foto o un PDF."
              action={
                <Link href="/panel/menu/importar" className={buttonVariants({ size: "md" })}>
                  <FileUp className="size-4" aria-hidden />
                  Importar desde una foto
                </Link>
              }
            />
          )}

          {categories.map((category, categoryIndex) => (
            <section key={category.id} id={`cat-${category.id}`} className="scroll-mt-20">
              <div className="flex flex-wrap items-center gap-2 border-b border-ink-200 pb-3">
                <div className="flex shrink-0 flex-col">
                  <form action={moveCategory.bind(null, category.id, "up")}>
                    <button
                      type="submit"
                      disabled={categoryIndex === 0}
                      className="flex size-6 items-center justify-center text-ink-400 hover:text-ink-900 disabled:opacity-30"
                      aria-label="Subir categoría"
                    >
                      <ChevronUp className="size-4" />
                    </button>
                  </form>
                  <form action={moveCategory.bind(null, category.id, "down")}>
                    <button
                      type="submit"
                      disabled={categoryIndex === categories.length - 1}
                      className="flex size-6 items-center justify-center text-ink-400 hover:text-ink-900 disabled:opacity-30"
                      aria-label="Bajar categoría"
                    >
                      <ChevronDown className="size-4" />
                    </button>
                  </form>
                </div>

                <form
                  action={updateCategoryName.bind(null, category.id)}
                  className="flex min-w-0 flex-1 basis-[15rem] items-center gap-2"
                >
                  <input
                    name="name"
                    defaultValue={category.name}
                    aria-label="Nombre de la categoría"
                    className="display min-w-0 flex-1 rounded-md bg-transparent px-1 text-3xl text-ink-900 outline-none hover:bg-ink-100 focus:bg-surface focus:ring-2 focus:ring-brand"
                  />
                  <Button type="submit" variant="ghost" size="sm">
                    Guardar
                  </Button>
                </form>

                <span className="num text-sm text-ink-500">{category.products.length}</span>
                <AsyncToggle
                  checked={category.is_active}
                  action={toggleCategoryActive.bind(null, category.id)}
                  label="Visible"
                />
                <form action={deleteCategory.bind(null, category.id)}>
                  <ConfirmSubmitButton
                    variant="ghost"
                    size="icon"
                    confirmMessage={`Eliminar "${category.name}" y todos sus productos. No se puede deshacer. ¿Seguro?`}
                    aria-label="Eliminar categoría"
                  >
                    <Trash2 className="size-4 text-danger" aria-hidden />
                  </ConfirmSubmitButton>
                </form>
              </div>

              {category.products.length === 0 && (
                <p className="py-6 text-sm text-ink-500">
                  Esta categoría está vacía. Sumá un producto abajo o importá la carta desde una foto.
                </p>
              )}

              <ul className="divide-y divide-ink-200">
                {category.products.map((product, productIndex) => {
                  const lowStock =
                    tracksStock &&
                    product.stock_quantity !== null &&
                    product.stock_quantity <= product.low_stock_threshold;
                  return (
                    <li key={product.id} className="flex items-center gap-2 py-3 sm:gap-3">
                      <div className="flex shrink-0 flex-col">
                        <form action={moveProduct.bind(null, product.id, category.id, "up")}>
                          <button
                            type="submit"
                            disabled={productIndex === 0}
                            className="flex size-6 items-center justify-center text-ink-400 hover:text-ink-900 disabled:opacity-30"
                            aria-label="Subir producto"
                          >
                            <ChevronUp className="size-3.5" />
                          </button>
                        </form>
                        <form action={moveProduct.bind(null, product.id, category.id, "down")}>
                          <button
                            type="submit"
                            disabled={productIndex === category.products.length - 1}
                            className="flex size-6 items-center justify-center text-ink-400 hover:text-ink-900 disabled:opacity-30"
                            aria-label="Bajar producto"
                          >
                            <ChevronDown className="size-3.5" />
                          </button>
                        </form>
                      </div>

                      <Link
                        href={`/panel/menu/producto/${product.id}`}
                        className="flex min-w-0 flex-1 items-center gap-3 overflow-hidden rounded-lg"
                      >
                        <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-ink-100 sm:size-16">
                          {product.image_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={product.image_url} alt="" className="size-full object-cover" loading="lazy" />
                          ) : (
                            <span className="flex size-full items-center justify-center text-ink-400">
                              <ImageOff className="size-5" aria-hidden />
                            </span>
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-1.5">
                            <span className={product.is_available ? "font-semibold text-ink-900" : "font-semibold text-ink-400"}>
                              {product.name}
                            </span>
                            {product.video_url && <Chip tone="neutral">Video</Chip>}
                            {!product.is_available && product.restore_at && (
                              <Chip tone="danger">Agotado hasta mañana</Chip>
                            )}
                            {lowStock && (
                              <Chip tone={product.stock_quantity === 0 ? "danger" : "warning"} mono>
                                {product.stock_quantity === 0 ? "Sin stock" : `Quedan ${product.stock_quantity}`}
                              </Chip>
                            )}
                          </span>
                          {product.description && (
                            <span className="mt-0.5 line-clamp-1 text-sm break-words text-ink-500">
                              {product.description}
                            </span>
                          )}
                          {/* On a phone the price sits under the name: as its own
                              column it squeezed the text to one word per line. */}
                          <span className="num mt-1 block text-base font-semibold text-ink-900 sm:hidden">
                            {formatMoney(product.base_price_cents, { currency: staff.business.currency })}
                          </span>
                        </span>
                        <span className="num hidden shrink-0 text-base font-semibold text-ink-900 sm:block">
                          {formatMoney(product.base_price_cents, { currency: staff.business.currency })}
                        </span>
                      </Link>

                      <AsyncToggle
                        checked={product.is_available}
                        action={toggleProductAvailable.bind(null, product.id)}
                      />

                      <Link
                        href={`/panel/menu/producto/${product.id}`}
                        className="hidden size-touch items-center justify-center rounded-lg text-ink-500 hover:bg-ink-100 sm:flex"
                        aria-label={`Editar ${product.name}`}
                      >
                        <Pencil className="size-4" aria-hidden />
                      </Link>

                      <form action={deleteProduct.bind(null, product.id)}>
                        <ConfirmSubmitButton
                          variant="ghost"
                          size="icon"
                          confirmMessage={`Eliminar "${product.name}". No se puede deshacer. ¿Seguro?`}
                          aria-label={`Eliminar ${product.name}`}
                        >
                          <Trash2 className="size-4 text-danger" aria-hidden />
                        </ConfirmSubmitButton>
                      </form>
                    </li>
                  );
                })}
              </ul>

              <form
                action={createProduct.bind(null, category.id)}
                className="mt-2 flex flex-wrap items-end gap-2 rounded-xl border border-dashed border-ink-300 p-3"
              >
                <div className="min-w-[10rem] flex-1">
                  <Field label="Producto nuevo">
                    <Input name="name" placeholder="Nombre" required />
                  </Field>
                </div>
                <div className="w-32">
                  <Field label="Precio">
                    <Input name="price" placeholder="0" inputMode="decimal" required className="num" />
                  </Field>
                </div>
                <Button type="submit">
                  <Plus className="size-4" aria-hidden />
                  Agregar
                </Button>
              </form>
            </section>
          ))}
        </div>

        {/* Live preview of the public carta, as the diner sees it. */}
        <aside className="hidden 2xl:block">
          <div className="sticky top-6">
            <p className="eyebrow mb-2">Así la ve tu cliente</p>
            <div className="overflow-hidden rounded-[2.25rem] border-[10px] border-[#241b14] bg-[#241b14] shadow-ticket">
              <iframe
                src={`/m/${staff.business.slug}`}
                title="Vista previa de la carta"
                className="h-[44rem] w-full rounded-[1.6rem] bg-paper"
                loading="lazy"
              />
            </div>
          </div>
        </aside>
      </div>
    </PageFrame>
  );
}
