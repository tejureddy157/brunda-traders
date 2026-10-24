import { useState } from "react";
import { ImageOff } from "lucide-react";

/** Uniform, static framing for realistic transparent product photographs. */
export function ProductShot({
  src,
  alt,
  className = "relative h-full w-full",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`product-stage select-none overflow-hidden ${className}`}>
      <div className="relative z-10 h-full w-full flex items-center justify-center p-3">
        {failed ? (
          <div className="flex flex-col items-center gap-1 text-xs text-muted-foreground"><ImageOff className="h-6 w-6" />Image unavailable</div>
        ) : <img
          onError={() => setFailed(true)}
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          width={700}
          height={900}
          draggable={false}
          className="product-bag h-full w-full object-contain"
        />}
      </div>
    </div>

  );
}
