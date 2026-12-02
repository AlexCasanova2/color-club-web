import { IoArrowForward, IoLogoApple } from "react-icons/io5";
import { CopyCodeButton } from "@/components/CopyCodeButton";
import { HeroTrebol } from "@/components/HeroTrebol";
import { appInviteLink, groupCode, type InviteKind } from "@/lib/invites";
import { siteConfig } from "@/lib/site";

const copy = {
  club: {
    kicker: "Invitación a un club",
    title: "Te esperan en Color Club",
    lede: "Un club de amigos que sale a cazar colores. Entra con este código y únete al próximo reto.",
    ticketLabel: "Código del club",
    open: "Unirme en la app",
  },
  friend: {
    kicker: "Invitación de amistad",
    title: "Alguien quiere jugar contigo",
    lede: "Añade a esta persona en Color Club con su código y empezad a compartir retos de color.",
    ticketLabel: "Código de amigo",
    open: "Añadir en la app",
  },
} as const;

export function InviteLanding({ kind, code }: { kind: InviteKind; code: string }) {
  const text = copy[kind];
  return (
    <section className="home-hero invite-hero" aria-labelledby="invite-title">
      <div className="home-hero__ink">
        <div className="home-hero__inner shell">
          <HeroTrebol />
          <div className="home-hero__copy">
            <p className="kicker download-hero__kicker">{text.kicker}</p>
            <h1 id="invite-title">{text.title}</h1>
            <p className="home-hero__lede">{text.lede}</p>

            <div className="invite-ticket">
              <p className="invite-ticket__label">{text.ticketLabel}</p>
              <p className="invite-ticket__code" aria-label={`Código ${code.split("").join(" ")}`}>{groupCode(code)}</p>
              <div className="invite-ticket__perforation" aria-hidden="true" />
              <CopyCodeButton code={code} />
            </div>

            <div className="invite-actions">
              <a className="button button--primary invite-actions__open" href={appInviteLink(kind, code)}>
                {text.open}
                <IoArrowForward aria-hidden="true" />
              </a>
              <a className="button download-hero__store" href={siteConfig.appStoreUrl} rel="noreferrer">
                <IoLogoApple aria-hidden="true" />
                <span>
                  <small>¿No la tienes? Descárgala en la</small>
                  App Store
                </span>
              </a>
            </div>
            <p className="download-hero__note">
              Tras instalarla y crear tu cuenta, vuelve a tocar el enlace o pega el código en la app.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
