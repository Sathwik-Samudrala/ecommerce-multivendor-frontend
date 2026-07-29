import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { SELLER_NAV } from "@/components/layout/sellerNav";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createProduct } from "@/services/api/product.service";
import { toErrorMessage } from "@/services/api/client";
import { QK } from "@/constants";

export const Route = createFileRoute("/seller/products/new")({
  head: () => ({
    meta: [
      { title: "Add a product — ApnaMart Seller" },
      {
        name: "description",
        content: "List a new product with pricing, stock, images and category details.",
      },
      { property: "og:title", content: "Add a product — ApnaMart Seller" },
      { property: "og:description", content: "List a new product in minutes." },
    ],
  }),
  component: () => (
    <ProtectedRoute roles={["ROLE_SELLER"]} loginPath="/seller/login">
      <NewProductPage />
    </ProtectedRoute>
  ),
});

const schema = z
  .object({
    title: z.string().min(3, "Enter a product title"),
    description: z.string().min(10, "Describe the product in at least 10 characters"),
    mrpPrice: z.coerce.number().positive("Enter the MRP"),
    sellingPrice: z.coerce.number().positive("Enter the selling price"),
    quantity: z.coerce.number().int().nonnegative("Enter available stock"),
    color: z.string().min(2, "Enter a colour"),
    sizes: z.string().min(1, "Enter comma-separated sizes, e.g. S,M,L"),
    category: z.string().min(2, "Top-level category is required"),
    category2: z.string().min(2, "Second-level category is required"),
    category3: z.string().min(2, "Third-level category is required"),
    images: z.string().min(5, "Add at least one image URL"),
  })
  .refine((v) => Number(v.sellingPrice) <= Number(v.mrpPrice), {
    message: "Selling price cannot exceed MRP",
    path: ["sellingPrice"],
  });
type Values = z.input<typeof schema>;

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4 border-b border-border pb-6 last:border-0 last:pb-0">
      <div>
        <h2 className="text-sm font-semibold">{title}</h2>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function Field({
  form,
  field,
  label,
  ...rest
}: {
  form: ReturnType<typeof useForm<Values>>;
  field: keyof Values;
  label: string;
} & Omit<React.ComponentProps<typeof Input>, "form" | "id">) {
  const error = form.formState.errors[field];
  return (
    <div className="space-y-1.5">
      <Label htmlFor={field}>{label}</Label>
      <Input id={field} aria-invalid={!!error} {...form.register(field)} {...rest} />
      {error && <p className="text-sm text-destructive">{error.message as string}</p>}
    </div>
  );
}

function NewProductPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      description: "",
      mrpPrice: "" as unknown as number,
      sellingPrice: "" as unknown as number,
      quantity: "" as unknown as number,
      color: "",
      sizes: "",
      category: "",
      category2: "",
      category3: "",
      images: "",
    },
  });

  const create = useMutation({
    mutationFn: (values: Values) => {
      const parsed = schema.parse(values);
      return createProduct({
        title: parsed.title,
        description: parsed.description,
        mrpPrice: parsed.mrpPrice,
        sellingPrice: parsed.sellingPrice,
        quantity: parsed.quantity,
        color: parsed.color,
        sizes: parsed.sizes,
        category: parsed.category,
        category2: parsed.category2,
        category3: parsed.category3,
        images: parsed.images
          .split(/[\n,]/)
          .map((url) => url.trim())
          .filter(Boolean),
      });
    },
    onSuccess: () => {
      toast.success("Product listed");
      qc.invalidateQueries({ queryKey: QK.sellerProducts });
      navigate({ to: "/seller/products" });
    },
    onError: (error) => toast.error(toErrorMessage(error)),
  });

  return (
    <DashboardLayout title="Add product" items={SELLER_NAV}>
      <form
        className="card-surface max-w-3xl space-y-6 p-6"
        onSubmit={form.handleSubmit((values) => create.mutate(values))}
        noValidate
      >
        <Section title="Basic details" description="Tell customers what you're selling.">
          <div className="space-y-1.5">
            <Label htmlFor="title">Product title</Label>
            <Input
              id="title"
              aria-invalid={!!form.formState.errors.title}
              {...form.register("title")}
            />
            {form.formState.errors.title && (
              <p className="text-sm text-destructive">{form.formState.errors.title.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              rows={5}
              aria-invalid={!!form.formState.errors.description}
              {...form.register("description")}
            />
            {form.formState.errors.description && (
              <p className="text-sm text-destructive">
                {form.formState.errors.description.message}
              </p>
            )}
          </div>
        </Section>

        <Section title="Pricing & inventory" description="Set your margins and available stock.">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field form={form} field="mrpPrice" label="MRP (₹)" type="number" min={0} step="0.01" />
            <Field
              form={form}
              field="sellingPrice"
              label="Selling price (₹)"
              type="number"
              min={0}
              step="0.01"
            />
            <Field form={form} field="quantity" label="Stock quantity" type="number" min={0} />
          </div>
        </Section>

        <Section
          title="Variants & categorisation"
          description="Helps customers find your product via search and filters."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field form={form} field="color" label="Colour" />
            <Field
              form={form}
              field="sizes"
              label="Sizes (comma separated)"
              placeholder="S, M, L"
            />
            <Field form={form} field="category" label="Category level 1" />
            <Field form={form} field="category2" label="Category level 2" />
            <Field form={form} field="category3" label="Category level 3" />
          </div>
        </Section>

        <Section
          title="Media"
          description="Add image URLs — the first one is used as the cover image."
        >
          <div className="space-y-1.5">
            <Label htmlFor="images">Image URLs (one per line or comma separated)</Label>
            <Textarea
              id="images"
              rows={3}
              aria-invalid={!!form.formState.errors.images}
              {...form.register("images")}
            />
            {form.formState.errors.images && (
              <p className="text-sm text-destructive">{form.formState.errors.images.message}</p>
            )}
          </div>
        </Section>

        <Button type="submit" size="lg" disabled={create.isPending} className="w-full sm:w-auto">
          {create.isPending ? "Publishing…" : "Publish product"}
        </Button>
      </form>
    </DashboardLayout>
  );
}
