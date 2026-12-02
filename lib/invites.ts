import type { Metadata } from "next";
import { absoluteUrl, siteConfig } from "@/lib/site";

// Enlaces de invitación que comparte la app: /c/CODIGO para unirse a un club y
// /a/CC-… para añadir a un amigo. Con la app instalada, iOS los abre en ella
// (Universal Links); si no, se muestra la página con la App Store.

export type InviteKind = "club" | "friend";

export const appleAppId = "XZ6LPBUVT4.com.colorclub.app";
export const invitePaths = ["/c/*", "/a/*"] as const;

/** Código de club: 8 o 12 letras o números, en mayúsculas. */
export function normalizeClubCode(value: string) {
  const code = decodeURIComponent(value).toUpperCase().replace(/[^0-9A-Z]/g, "");
  return code.length === 8 || code.length === 12 ? code : null;
}

/** Código de amigo: CC- seguido de letras o números. */
export function normalizeFriendCode(value: string) {
  const code = decodeURIComponent(value).trim().toUpperCase();
  return /^CC-[0-9A-Z]{6,24}$/.test(code) ? code : null;
}

export function normalizeInviteCode(kind: InviteKind, value: string) {
  try {
    return kind === "club" ? normalizeClubCode(value) : normalizeFriendCode(value);
  } catch {
    return null;
  }
}

export function invitePath(kind: InviteKind, code: string) {
  return `/${kind === "club" ? "c" : "a"}/${code}`;
}

export function inviteUrl(kind: InviteKind, code: string) {
  return new URL(invitePath(kind, code), siteConfig.siteUrl).toString();
}

/** Enlace con el esquema de la app, para el botón «Abrir en Color Club». */
export function appInviteLink(kind: InviteKind, code: string) {
  return `colorclub://${kind === "club" ? "c" : "a"}/${code}`;
}

/** Código agrupado de 4 en 4 para leerlo mejor. */
export function groupCode(code: string) {
  const [prefix, rest] = code.startsWith("CC-") ? ["CC-", code.slice(3)] : ["", code];
  return prefix + (rest.match(/.{1,4}/g) ?? [rest]).join(" ");
}

export function appleAppSiteAssociation() {
  return {
    applinks: {
      apps: [],
      details: [
        {
          appIDs: [appleAppId],
          components: invitePaths.map((path) => ({ "/": path })),
          appID: appleAppId,
          paths: [...invitePaths],
        },
      ],
    },
  };
}

const inviteCopy = {
  club: { title: "Te han invitado a un club", description: "Únete en Color Club con este código: retos de color para fotografiar con tus amigos." },
  friend: { title: "Te han invitado a Color Club", description: "Añade a tu amigo en Color Club y compartid retos de color." },
} as const;

/** Metadatos de la invitación: vista previa al compartir, sin indexar y con el banner de la App Store. */
export function inviteMetadata(kind: InviteKind, code: string): Metadata {
  const { title, description } = inviteCopy[kind];
  const url = inviteUrl(kind, code);
  const image = absoluteUrl(`/api/og?${new URLSearchParams({ title, description }).toString()}`);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: siteConfig.name, locale: "es_ES", type: "website", images: [{ url: image, width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    robots: { index: false, follow: false, nocache: true },
    itunes: { appId: siteConfig.appStoreId, appArgument: url },
  };
}
