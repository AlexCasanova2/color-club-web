import { notFound } from "next/navigation";
import {
  IoArrowDown,
  IoChatbubbleEllipsesOutline,
  IoNotificationsOutline,
} from "react-icons/io5";
import { AnimatedWorkflow } from "@/components/AnimatedWorkflow";
import { AdminInviteRedirect } from "@/components/admin/AdminInviteRedirect";
import { DownloadCta } from "@/components/DownloadCta";
import { HeroTrebol } from "@/components/HeroTrebol";
import { JsonLd } from "@/components/JsonLd";
import { getPageContent } from "@/lib/cms";
import { breadcrumbJsonLd, getDownloadOptions, pageMetadata, siteConfig, webPageJsonLd } from "@/lib/site";

export const revalidate = 300;

export async function generateMetadata() {
  const content = await getPageContent("/");
  if (!content) notFound();
  return pageMetadata(content.seo_title, content.seo_description, "/");
}

export default async function HomePage() {
  const content = await getPageContent("/");
  if (!content) notFound();
  const downloadOptions = getDownloadOptions().filter((option) => option.store !== "waitlist");
  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Color Club",
    applicationCategory: "GameApplication",
    description: siteConfig.description,
    url: siteConfig.siteUrl,
    featureList: [
      "Clubs privados",
      "Retos de color compartidos o individuales",
      "Collages configurables",
      "Votación entre participantes",
      "Ranking por temporadas",
    ],
    ...(downloadOptions.length ? { installUrl: downloadOptions.map((option) => option.href) } : {}),
  };

  return (
    <>
      <AdminInviteRedirect />
      <JsonLd
        data={[
          breadcrumbJsonLd("/"),
          webPageJsonLd("/", content.seo_title, content.seo_description, content.updated_at),
          softwareJsonLd,
        ]}
      />
      <section className="home-hero">
        <div className="home-hero__ink">
          <div className="home-hero__inner shell">
            <HeroTrebol />
            <div className="home-hero__copy">
              <h1>{content.hero_title}</h1>
              <p className="home-hero__lede">{content.hero_body}</p>
              <a className="button button--light" href="#workflow-title">
                Ver los pasos <IoArrowDown aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
        <svg className="home-hero__wave" aria-hidden="true" viewBox="0 0 100 30" preserveAspectRatio="none">
          <path d="M0 0 H100 V10 C88 24 74 4 58 16 C44 27 26 6 12 18 C7 22 3 20 0 16 Z" />
        </svg>
      </section>

      <AnimatedWorkflow />

      <section className="modes shell" aria-labelledby="modes-title">
        <header className="modes__head">
          <p className="kicker">Cada reto cambia</p>
          <h2 id="modes-title">El mismo juego, muchas formas de salir a mirar.</h2>
        </header>
        <div className="modes__grid">
          <article className="mode-card">
            <div className="mode-card__visual mode-colors" aria-hidden="true">
              <div className="mode-colors__row">
                <span className="mode-colors__label">Compartido</span>
                <span className="mode-colors__dots mode-colors__dots--shared"><i /><i /><i /><i /></span>
              </div>
              <div className="mode-colors__row">
                <span className="mode-colors__label">Individual</span>
                <span className="mode-colors__dots mode-colors__dots--solo"><i /><i /><i /><i /></span>
              </div>
            </div>
            <h3>Un color para todos o uno para cada uno</h3>
            <p>El color lo elige el grupo o lo asigna la app al azar.</p>
          </article>
          <article className="mode-card">
            <div className="mode-card__visual mode-time" aria-hidden="true">
              <div className="mode-time__ruler"><span className="mode-time__marker" /></div>
              <div className="mode-time__labels"><span>30 min</span><span>1 semana</span></div>
            </div>
            <h3>De 30 minutos a una semana</h3>
            <p>Un reto rápido para una tarde o uno largo que dure toda la semana.</p>
          </article>
          <article className="mode-card">
            <div className="mode-card__visual mode-sizes" aria-hidden="true">
              {[2, 4, 6, 8, 10, 12].map((count) => (
                <span key={count} className={`mode-sizes__grid mode-sizes__grid--${count}`}>
                  {Array.from({ length: count }, (_, index) => <i key={index} style={{ "--i": index } as React.CSSProperties} />)}
                </span>
              ))}
            </div>
            <h3>2, 4, 6, 8, 10 o 12 fotos</h3>
            <p>Cada reto fija cuántas imágenes lleva el collage.</p>
          </article>
        </div>
      </section>

      <section className="social shell" aria-labelledby="social-title">
        <header className="social__head">
          <p className="kicker">Solo para tu grupo</p>
          <h2 id="social-title">Privado para el grupo. Imprevisible para todos.</h2>
        </header>
        <div className="social__stats">
          <article className="stat stat--members">
            <strong className="stat__figure" aria-hidden="true">12</strong>
            <h3>Hasta 12 personas</h3>
            <p>Los clubs son privados y cada invitación se comparte fuera de la web.</p>
            <ul className="stat__notes" role="list">
              <li><IoChatbubbleEllipsesOutline aria-hidden="true" /> Chat privado configurable</li>
              <li><IoNotificationsOutline aria-hidden="true" /> Avisos dentro de la app</li>
            </ul>
          </article>
          <article className="stat stat--hidden">
            <strong className="stat__figure" aria-hidden="true">0</strong>
            <h3>Sin copiar ideas</h3>
            <p>Los collages ajenos no se ven hasta que empieza la votación.</p>
          </article>
          <article className="stat stat--points">
            <strong className="stat__figure" aria-hidden="true">+1</strong>
            <h3>Temporadas con ranking</h3>
            <p>Cada voto suma un punto a la clasificación del club.</p>
          </article>
        </div>
      </section>

      <section className="final-cta" aria-labelledby="download-title">
        <svg className="final-cta__wave" aria-hidden="true" viewBox="0 0 100 30" preserveAspectRatio="none">
          <path d="M0 30V16C12 6 26 26 42 14C58 2 74 24 88 12C93 8 97 10 100 14V30Z" />
        </svg>
        <div className="shell final-cta__inner">
          <div>
            <p className="kicker">Color Club</p>
            <h2 id="download-title">Solo falta salir a encontrarlos.</h2>
            <p>Tu calle ya está llena de colores.</p>
          </div>
          <DownloadCta />
        </div>
      </section>
    </>
  );
}
