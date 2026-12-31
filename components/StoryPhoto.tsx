import Link from "next/link";
import photos from "@/lib/story-photos.json";
import styles from "./StoryPhoto.module.css";

export type StoryPhotoId = keyof typeof photos;

export function StoryPhoto({ id }: { id: StoryPhotoId }) {
  const photo = photos[id];
  if (!photo) throw new Error("Missing editorial photo " + id);
  const { width, height, alt, author, caption } = photo;
  const unsplash = photo.license === "Unsplash License";
  return (
    <figure className={styles.photo} data-article-photo={id} data-photo-source={unsplash ? "Unsplash" : undefined}
      data-orientation={height > width ? "portrait" : "landscape"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/media/stories/${id}.webp`} width={width} height={height} alt={alt} loading="lazy" decoding="async" />
      <figcaption>
        {caption && <span>{caption}</span>}
        {unsplash
          ? <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer">{author}</a>
          : <Link href={`/photo-credits#story-${id}`} prefetch={false} aria-label={`Photo credit and license for ${author} — ${alt}`}>{author}</Link>}
      </figcaption>
    </figure>
  );
}

// Markers are placed between complete blocks of trusted, repository-authored HTML.
export function IllustratedCopy({ html }: { html: string }) {
  return <>{html.split(/<!-- photo:([a-z0-9-]+) -->/g).map((part, index) => {
    if (index % 2) return <StoryPhoto key={index} id={part as StoryPhotoId} />;
    return part.trim() ? <div key={index} className={styles.copy} dangerouslySetInnerHTML={{ __html: part }} /> : null;
  })}</>;
}
