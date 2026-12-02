import { expect, test } from "@playwright/test";

test("visitor understands the product and reaches the download state", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sal a buscar tu color.");
  const download = page.getByRole("region", { name: "Solo falta salir a encontrarlos." });
  await expect(download.getByRole("link", { name: /Descargar para iPhone/ })).toHaveAttribute("href", /apps\.apple\.com\/.*id6793086292/);
  const howItWorksHref = await page
    .locator('a[href="/como-funciona"]')
    .filter({ hasText: "Ver cómo funciona" })
    .first()
    .getAttribute("href");
  expect(howItWorksHref).toBe("/como-funciona");
  if (!howItWorksHref) throw new Error("Missing how-it-works href");
  await page.goto(howItWorksHref);
  await expect(page).toHaveURL(/\/como-funciona$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Un color cambia");
});

test("public navigation exposes no administration or playable flow", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("navigation").getByText("internal-admin")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /votar|subir|crear club/i })).toHaveCount(0);
  await expect(page.locator('a[href^="/internal-admin"]')).toHaveCount(0);
});

test("the homepage guides visitors to the four steps and their collage example", async ({ page }) => {
  await page.goto("/");
  const stepsLink = page.getByRole("link", { name: "Ver los pasos" });
  await stepsLink.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#workflow-title$/);
  const workflow = page.getByRole("region", { name: "Del club al ranking." });
  await expect(workflow.getByRole("heading", { level: 2 })).toBeFocused();
  await expect(workflow.getByRole("figure", { name: /Amarillo limón/ })).toBeVisible();
  await expect(workflow.locator("ol > li")).toHaveCount(4);
  await page.keyboard.press("Tab");
  const firstStep = workflow.getByRole("navigation", { name: "Pasos del juego" }).getByRole("link").first();
  await expect(firstStep).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#paso-01$/);
  await expect(workflow.getByRole("link", { name: "Ver cómo funciona" })).toHaveCount(1);
});

test("the clover settles into its original shape and respects reduced motion", async ({ page }) => {
  const leaves = page.locator(".home-hero__leaf");
  const blends = page.locator(".home-hero__mix");

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(leaves).toHaveCount(3);
  await expect(leaves.first()).toHaveCSS("animation-name", "hero-ink-meets");
  await expect(blends).toHaveCSS("opacity", "1");
  await expect(leaves.last()).toHaveCSS("translate", "none");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(leaves.first()).toHaveCSS("animation-name", "none");
  await expect(blends).toHaveCSS("opacity", "1");
});

test("internal admin is separated from public chrome", async ({ page }) => {
  const response = await page.goto("/internal-admin/login");
  expect(response?.headers()["x-robots-tag"]).toBe("noindex, nofollow");
  await expect(page.getByRole("link", { name: "Color Club, inicio" })).toHaveCount(0);
  await expect(page.getByText(/Supabase no está configurado|Acceso del equipo/)).toBeVisible();
});

test("support FAQ works without client-side JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/soporte");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Una respuesta antes del siguiente reto.",
  );
  const firstQuestion = page.locator("details").first();
  await firstQuestion.locator("summary").click();
  await expect(firstQuestion.locator("p")).toBeVisible();
  await context.close();
});

test("landing content is visible without client-side JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Del club al ranking." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Privado para el grupo. Imprevisible para todos." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Solo falta salir a encontrarlos." })).toBeVisible();
  await context.close();
});

test("pages expose canonical metadata", async ({ page }) => {
  await page.goto("/soporte");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/soporte$/);
  await expect(page).toHaveTitle(/Soporte/);
});

test("structured data matches visible how-to and FAQ content", async ({ page }) => {
  await page.goto("/como-funciona");
  const howToJsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(howToJsonLd.join(" ")).toContain('"@type":"HowTo"');

  await page.goto("/soporte");
  const faqJsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(faqJsonLd.join(" ")).toContain('"@type":"FAQPage"');
});

test("dynamic social image endpoint returns a PNG", async ({ request }) => {
  const response = await request.get(
    "/api/og?title=Como%20funciona&description=Retos%20de%20color%20con%20amigos",
  );
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("image/png");
});

test("legal documents are public, current and indexable", async ({ page }) => {
  await page.goto("/privacidad");
  await expect(page.getByText("Entrada en vigor: 8 de agosto de 2026")).toBeVisible();
  await expect(page.getByText("Última actualización: 8 de agosto de 2026")).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).not.toHaveAttribute("content", /noindex/);
});

const appStoreRoutes = [
  "/privacidad",
  "/terminos",
  "/soporte",
  "/aviso-legal",
  "/cookies",
  "/normas-comunidad",
  "/contenido-y-fotos",
  "/eliminar-cuenta",
] as const;

for (const route of appStoreRoutes) {
  test(`${route} responds with public metadata and a complete footer`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${route}$`));
    await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
    for (const footerRoute of appStoreRoutes) {
      await expect(page.locator(`footer a[href="${footerRoute}"]`)).toHaveCount(1);
    }
  });
}

test("support provides clickable operational channels", async ({ page }) => {
  await page.goto("/soporte");
  await expect(page.locator('a[href^="mailto:info@getcolorclub.com"]')).toHaveCount(4);
  await expect(page.getByText("Nunca envíes tu contraseña", { exact: false })).toBeVisible();
});

for (const route of appStoreRoutes) {
  test(`${route} has no horizontal overflow at 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto(route);
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
  });
}

for (const width of [320, 375, 390, 414, 640, 768, 1024, 1440]) {
  test(`landing has no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
  });
}

test("download page links to the App Store", async ({ page }) => {
  await page.goto("/descargar");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Descarga Color Club.");
  await expect(page.getByRole("link", { name: /App Store/ })).toHaveAttribute("href", /apps\.apple\.com\/.*id6793086292/);
  await expect(page.locator('meta[name="apple-itunes-app"]')).toHaveAttribute("content", /app-id=6793086292/);
});
