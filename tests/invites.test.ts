import { describe, expect, it } from "vitest";
import { appInviteLink, appleAppSiteAssociation, groupCode, inviteUrl, normalizeInviteCode } from "@/lib/invites";

describe("enlaces de invitación", () => {
  it("acepta códigos de club de 8 o 12 caracteres y los normaliza", () => {
    expect(normalizeInviteCode("club", "a3f90c2e")).toBe("A3F90C2E");
    expect(normalizeInviteCode("club", "XK7PQ2MZ9A1B")).toBe("XK7PQ2MZ9A1B");
    expect(normalizeInviteCode("club", "A3F9")).toBeNull();
    expect(normalizeInviteCode("club", "%E0%A4%A")).toBeNull();
  });

  it("acepta códigos de amigo con prefijo CC-", () => {
    expect(normalizeInviteCode("friend", "cc-60449b93b668")).toBe("CC-60449B93B668");
    expect(normalizeInviteCode("friend", "60449B93B668")).toBeNull();
  });

  it("construye las direcciones de la web y de la app", () => {
    expect(inviteUrl("club", "A3F90C2E")).toBe("https://getcolorclub.com/c/A3F90C2E");
    expect(appInviteLink("friend", "CC-60449B93B668")).toBe("colorclub://a/CC-60449B93B668");
    expect(groupCode("A3F90C2E")).toBe("A3F9 0C2E");
    expect(groupCode("CC-60449B93B668")).toBe("CC-6044 9B93 B668");
  });

  it("declara a iOS solo las rutas de invitación", () => {
    const detail = appleAppSiteAssociation().applinks.details[0]!;
    expect(detail.appIDs).toEqual(["XZ6LPBUVT4.com.colorclub.app"]);
    expect(detail.components).toEqual([{ "/": "/c/*" }, { "/": "/a/*" }]);
  });
});

describe("archivo apple-app-site-association", () => {
  it("coincide con el que genera la librería", async () => {
    const { readFileSync } = await import("node:fs");
    const file = JSON.parse(readFileSync("public/.well-known/apple-app-site-association", "utf8"));
    expect(file).toEqual(appleAppSiteAssociation());
  });
});
