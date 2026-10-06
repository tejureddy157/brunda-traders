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
  return (
    <div className={`product-stage select-none overflow-hidden ${className}`}>
      <div className="relative z-10 h-full w-full flex items-center justify-center p-3">
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          width={700}
          height={900}
          draggable={false}
          className="product-bag h-full w-full object-contain"
        />
      </div>
    </div>

  );
}
