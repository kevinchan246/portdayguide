import type { ReactNode } from "react";
import Link from "next/link";
import { LocalPhotoImage } from "@/components/LocalPhotoImage";
import photos from "@/lib/guide-photo-tips.json";
import credits from "@/lib/guide-photo-credits.json";
import type { PortProfile } from "@/lib/shorepath";
import styles from "./GuidePhotoTips.module.css";

type PhotoKey = keyof typeof photos;

function Photo({ id }: { id: PhotoKey }) {
  const { width, height, alt } = photos[id];
  const ratio = width / height;
  const compact = id === "petritxol" || id === "barcelona";
  return <div className={styles.frame} style={compact ? undefined : {
    // Keep the full landmark in view, including spires and the base of each tower.
    aspectRatio: width + " / " + height,
    maxWidth: Math.round(ratio * 380),
  }}>
    <LocalPhotoImage src={`/media/tips/${id}.webp`} alt={alt} width={width} height={height}
      sizes="(max-width: 680px) calc(100vw - 36px), (max-width: 1000px) 43vw, 460px"
      style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />
    <Link className={styles.credit} href={`/photo-credits#tip-${id}`} prefetch={false}
      aria-label={`Photo credit and license for ${credits[id].author}`}>{credits[id].author}</Link>
  </div>;
}

export function GuidePhotoTip({ id, children }: { id: PhotoKey; children?: ReactNode }) {
  const photo = photos[id];
  return <figure className={styles.feature} data-guide-photo={id} data-photo-source="Wikimedia Commons">
    <Photo id={id} />
    {"title" in photo && <figcaption>
      <h3>{photo.title}</h3>
      <p>{photo.tip}</p>
      {children}
    </figcaption>}
  </figure>;
}

const practicalNotes: Partial<Record<PortProfile["slug"], string[]>> = {
  cozumel: [
    "Save your terminal entrance, pickup instructions and admission tickets offline. Check current opening hours and prices.",
    "Confirm the fare currency before paying. Pack water, sun protection and a dry bag for the beach.",
  ],
  juneau: [
    "Bring a waterproof shell, warm layers and shoes for wet paths. Check opening hours for your downtown backup.",
    "Save ship time and pickup details offline. Ask about boat facilities and boarding assistance before booking.",
  ],
  nassau: [
    "Pack walking shoes even on a beach day. Bring water, sun protection and dry storage for valuables.",
    "Save a map of the port entrance. Check opening hours and ask about admission and service fees in advance.",
  ],
  "george-town-grand-cayman": [
    "Keep the landing name, last tender time, ship time and operator contact details handy, with a paper backup.",
    "Confirm fare currency, beach access and sea conditions. Ask about boarding assistance and swimming requirements.",
  ],
};

export function GuideTips({ profile }: { profile: PortProfile }) {
  const { slug, region, name } = profile;
  const port = slug === "george-town-grand-cayman" ? "Grand Cayman" : name;
  const notes = practicalNotes[slug] ?? (region === "Asia" ? [
    "Save your terminal name and address in the local language before leaving Wi-Fi.",
    "Use the designated pickup zone and match the vehicle plate to your booking.",
  ] : [
    "Check the fare and currency at the taxi stand before setting off.",
    "Save your tickets and terminal address offline for the return trip.",
  ]);
  const checklist = <ul className={styles.notes}>{notes.map(note => <li key={note}>{note}</li>)}</ul>;
  return <section className={`section ${styles.section}`} id="local-tips">
    <h2>{slug === "cozumel" ? "Cozumel cruise port tips before you go" : `${port} cruise port tips`}</h2>
    {slug === "barcelona" ? <>
      <div className={styles.pair}>
        <GuidePhotoTip id="petritxol" />
        <GuidePhotoTip id="barcelona" />
      </div>
      <p className={styles.reminder}><strong>Back to Moll Adossat</strong> Photograph the Cruise Bus return stop when you get off and keep your terminal letter handy.</p>
    </> : Object.hasOwn(photos, slug) ? <GuidePhotoTip id={slug as PhotoKey}>{checklist}</GuidePhotoTip> : checklist}
  </section>;
}
