import type { EditorialImage } from "@/content/school";
import {
  EDITORIAL_IMAGE_VARIANTS,
  HERO_MEDIA_VARIANTS,
} from "@/lib/media/variants";
import { withBasePath } from "@/lib/site/paths";

function prefixSrcSet(rawSrcSet: string): string {
  return rawSrcSet
    .split(",")
    .map((part) => {
      const trimmed = part.trim();
      const spaceIdx = trimmed.lastIndexOf(" ");
      if (spaceIdx === -1) return withBasePath(trimmed);
      const url = trimmed.slice(0, spaceIdx);
      const descriptor = trimmed.slice(spaceIdx + 1);
      return `${withBasePath(url)} ${descriptor}`;
    })
    .join(", ");
}

export function EditorialPicture({
  image,
  sizes = "(min-width: 1024px) 420px, (min-width: 640px) 600px, 100vw",
  variant = "card",
  priority = false,
  className = "",
}: {
  readonly image: EditorialImage;
  readonly sizes?: string;
  readonly variant?: "hero" | "card";
  readonly priority?: boolean;
  readonly className?: string;
}) {
  if (variant === "hero") {
    const hero = HERO_MEDIA_VARIANTS[image.src];
    if (hero) {
      return (
        <picture>
          <source
            media="(max-width: 639px)"
            srcSet={withBasePath(hero.mobileAvif)}
            type="image/avif"
          />
          <source
            media="(max-width: 639px)"
            srcSet={withBasePath(hero.mobileWebp)}
            type="image/webp"
          />
          {hero.tabletAvif && hero.tabletWebp && (
            <>
              <source
                media="(min-width: 640px) and (max-width: 1023px)"
                srcSet={withBasePath(hero.tabletAvif)}
                type="image/avif"
              />
              <source
                media="(min-width: 640px) and (max-width: 1023px)"
                srcSet={withBasePath(hero.tabletWebp)}
                type="image/webp"
              />
            </>
          )}
          <source
            srcSet={withBasePath(hero.desktopAvif)}
            type="image/avif"
          />
          <source
            srcSet={withBasePath(hero.desktopWebp)}
            type="image/webp"
          />
          <img
            src={withBasePath(image.src)}
            alt={image.alt}
            width={image.width}
            height={image.height}
            fetchPriority={priority ? "high" : undefined}
            decoding="async"
            className={className}
          />
        </picture>
      );
    }
  }

  const cardVariant = EDITORIAL_IMAGE_VARIANTS[image.src];

  return (
    <picture>
      {cardVariant && (
        <>
          <source
            srcSet={prefixSrcSet(cardVariant.avifSrcSet)}
            sizes={sizes}
            type="image/avif"
          />
          <source
            srcSet={prefixSrcSet(cardVariant.webpSrcSet)}
            sizes={sizes}
            type="image/webp"
          />
        </>
      )}
      <img
        src={withBasePath(image.src)}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading={priority ? undefined : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className={className}
      />
    </picture>
  );
}
