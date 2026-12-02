import Image from "next/image";
import { notFound } from "next/navigation";
import { IoArrowForward, IoLogoApple } from "react-icons/io5";
import { HeroTrebol } from "@/components/HeroTrebol";
import { JsonLd } from "@/components/JsonLd";
import { LearnMoreLink } from "@/components/DownloadCta";
import { getPageContent } from "@/lib/cms";
import { breadcrumbJsonLd, pageMetadata, siteConfig, webPageJsonLd } from "@/lib/site";

const route = "/descargar";

const appFacts = ["Gratis", "Para iPhone", "iOS 15.1 o posterior"] as const;

const firstSteps = [
  {
    number: "01",
    title: "Instálala y crea tu cuenta.",
    text: "Solo hace falta un minuto para empezar.",
  },
  {
    number: "02",
    title: "Crea un club o únete a uno.",
    text: "Invita a tu gente o entra con el código que te hayan compartido.",
  },
  {
    number: "03",
    title: "Salid a por el primer color.",
    text: "Lanzad un reto, fotografiad lo que encontréis y votad los collages.",
  },
] as const;

export async function generateMetadata() {
  const content = await getPageContent(route);
  if (!content) notFound();
  return {
    ...pageMetadata(content.seo_title, content.seo_description, route),
    itunes: { appId: siteConfig.appStoreId },
  };
}

export default async function DownloadPage() {
  const content = await getPageContent(route);
  if (!content) notFound();
  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "MobileApplication",
    name: siteConfig.name,
    operatingSystem: "iOS 15.1",
    applicationCategory: "GameApplication",
    description: siteConfig.description,
    installUrl: siteConfig.appStoreUrl,
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
  };

  return (
    <>
      <JsonLd data={[breadcrumbJsonLd(route), webPageJsonLd(route, content.seo_title, content.seo_description), appJsonLd]} />
      <section className="home-hero download-hero" aria-labelledby="download-hero-title">
        <div className="home-hero__ink">
          <div className="home-hero__inner shell">
            <HeroTrebol />
            <div className="home-hero__copy">
              <p className="kicker download-hero__kicker">{content.hero_kicker}</p>
              <h1 id="download-hero-title">{content.hero_title}</h1>
              <p className="home-hero__lede">{content.hero_body}</p>
              <a className="button download-hero__store" href={siteConfig.appStoreUrl} rel="noreferrer">
                <IoLogoApple aria-hidden="true" />
                <span>
                  <small>Descárgala en la</small>
                  App Store
                </span>
              </a>
              <ul className="download-hero__facts" role="list">
                {appFacts.map((fact) => <li key={fact}>{fact}</li>)}
              </ul>
              <p className="download-hero__note">La versión para Android todavía no está disponible.</p>
            </div>
            <figure className="download-qr">
              <Image src="/qr-app-store.svg" alt="Código QR que abre Color Club en la App Store" width={176} height={176} unoptimized />
              <figcaption>
                <strong>¿Estás en el ordenador?</strong>
                Escanéalo con la cámara del iPhone.
              </figcaption>
            </figure>
          </div>
        </div>
        <svg className="home-hero__wave" aria-hidden="true" viewBox="0 0 100 30" preserveAspectRatio="none">
          <path d="M0 0 H100 V10 C88 24 74 4 58 16 C44 27 26 6 12 18 C7 22 3 20 0 16 Z" />
        </svg>
      </section>

      <section className="first-steps shell" aria-labelledby="first-steps-title">
        <header>
          <p className="kicker">Después de instalarla</p>
          <h2 id="first-steps-title">Tu primer reto, en tres pasos.</h2>
        </header>
        <ol className="first-steps__list" role="list">
          {firstSteps.map((step) => (
            <li key={step.number}>
              <span className="first-steps__number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="first-steps__actions">
          <a className="button button--primary" href={siteConfig.appStoreUrl} rel="noreferrer">
            <IoLogoApple aria-hidden="true" /> Descargar para iPhone <IoArrowForward aria-hidden="true" />
          </a>
          <LearnMoreLink />
        </div>
      </section>
    </>
  );
}
