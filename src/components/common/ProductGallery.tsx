import { useRef, useState } from "react";
import { productImage } from "@/utils/format";
import { cn } from "@/lib/utils";

export function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const frameRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const frame = frameRef.current;
    if (!frame || e.pointerType === "touch") return;
    const rect = frame.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin(`${x}% ${y}%`);
  };

  const gallery = images?.length ? images : [productImage(undefined)];

  return (
    <div>
      <div
        ref={frameRef}
        className="card-surface relative overflow-hidden"
        onPointerEnter={() => setZoom(true)}
        onPointerLeave={() => setZoom(false)}
        onPointerMove={handleMove}
      >
        <img
          src={productImage(gallery, active)}
          alt={title}
          width={800}
          height={800}
          className="aspect-square w-full select-none object-cover transition-transform duration-200 ease-out"
          style={{
            transformOrigin: origin,
            transform: zoom ? "scale(1.9)" : "scale(1)",
          }}
        />
      </div>

      {gallery.length > 1 && (
        <div
          className="mt-3 flex gap-2 overflow-x-auto pb-1"
          role="listbox"
          aria-label="Product images"
        >
          {gallery.map((image, index) => (
            <button
              key={image + index}
              type="button"
              role="option"
              aria-selected={index === active}
              onClick={() => setActive(index)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") setActive((i) => Math.min(i + 1, gallery.length - 1));
                if (e.key === "ArrowLeft") setActive((i) => Math.max(i - 1, 0));
              }}
              aria-label={`View image ${index + 1}`}
              className={cn(
                "h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-colors sm:h-20 sm:w-20",
                index === active ? "border-primary" : "border-border hover:border-primary/50",
              )}
            >
              <img src={image} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
