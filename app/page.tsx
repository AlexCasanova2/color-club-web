import { notFound } from "next/navigation";
import {
  IoArrowDown,
  IoChatbubbleEllipsesOutline,
  IoImagesOutline,
  IoEyeOffOutline,
  IoNotificationsOutline,
  IoPeopleOutline,
  IoPodiumOutline,
  IoTimeOutline,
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

      <section className="modes-band shell" aria-labelledby="modes-title">
        <h2 id="modes-title">El mismo juego, muchas formas de salir a mirar.</h2>
        <div className="mode-ticket">
          <dl className="mode-ticket__main">
            <dt>Color del reto</dt>
            <dd>
              <strong>Compartido o individual</strong>
              <p>Elegido por el grupo o asignado al azar.</p>
            </dd>
          </dl>
          <dl className="mode-ticket__stub">
            <div>
              <dt><IoTimeOutline aria-hidden="true" /> Duración</dt>
              <dd>De 30 min a 1 semana</dd>
            </div>
            <div>
              <dt><IoImagesOutline aria-hidden="true" /> Tamaño del collage</dt>
              <dd>2, 4, 6, 8, 10 o 12 fotos</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="social shell" aria-labelledby="social-title">
        <h2 id="social-title">Privado para el grupo. Imprevisible para todos.</h2>
        <div className="social__mosaic">
          <article className="social-card social-card--members">
            <IoPeopleOutline aria-hidden="true" />
            <h3>Hasta 12 personas</h3>
            <p>Los clubs son privados y cada invitación se comparte fuera de la web.</p>
            <ul className="social-notes" role="list">
              <li><IoChatbubbleEllipsesOutline aria-hidden="true" /> Chat privado configurable</li>
              <li><IoNotificationsOutline aria-hidden="true" /> Avisos dentro de la app</li>
            </ul>
          </article>
          <article className="social-card">
            <IoEyeOffOutline aria-hidden="true" />
            <h3>Sin copiar ideas</h3>
            <p>Los collages ajenos aparecen cuando empieza la votación.</p>
          </article>
          <article className="social-card">
            <IoPodiumOutline aria-hidden="true" />
            <h3>Temporadas con ranking</h3>
            <p>Cada voto suma un punto a la clasificación del club.</p>
          </article>
        </div>
      </section>

      <section className="final-cta" aria-labelledby="download-title">
        <div className="shell final-cta__inner">
          <div>
            <h2 id="download-title">Solo falta salir a encontrarlos.</h2>
            <p>Tu calle ya está llena de colores.</p>
          </div>
          <DownloadCta />
        </div>
      </section>
    </>
  );
}
