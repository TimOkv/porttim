import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { projects } from "../data/projects";

const telegram = "https://t.me/opskeeper";
const max =
  "https://max.ru/u/f9LHodD0cOL3ZxdR2MdBHG-1wve5Qo86kG6e9FnepcXpbeAlAVVOr3iiv8o";
const cases = (page: Page) =>
  page.getByRole("button", { name: /^Открыть кейс:/ });

test("main route serves the approved portfolio in its HTML", async ({
  request,
}) => {
  const response = await request.get("/");
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toMatch(/<h1\b[^>]*>Тим Окунев<\/h1>/);
  expect(html).toContain("data-portfolio");
  expect(html).not.toContain("Matthew · Предпросмотр");
  expect(html).not.toMatch(/name="robots" content="[^"]*noindex/);
});

test("skip link bypasses header navigation", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Перейти к содержимому", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Листайте вниз", exact: true }),
  ).toBeFocused();
});

test("parallel visits share a ready-to-serve portrait", async ({ request }) => {
  test.skip(!!process.env.NEXT_PUBLIC_PORTRAIT_SRC, "Custom portrait");
  await Promise.all(
    Array.from({ length: 10 }, async () => {
      const page = await request.get("/");
      expect(page.status()).toBe(200);
      const html = await page.text();
      expect(html).toContain('id="bot-crm"');
      expect(html).toContain('src="/portfolio/tim-cutout.webp"');
      const portrait = await request.get("/portfolio/tim-cutout.webp");
      expect(portrait.status()).toBe(200);
      expect(portrait.headers()["content-type"]).toContain("image/webp");
      expect((await portrait.body()).byteLength).toBeGreaterThan(0);
    }),
  );
});

test("a missing JS bundle never leaves the intro over the page", async ({
  page,
}) => {
  await page.route("**/_next/static/**/*.js*", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("[data-intro]")).toBeHidden();
  await expect(page.locator("header")).toHaveCSS("opacity", "1");
  await expect(page.locator("#top img")).toBeVisible();
  await expect(page.locator('#contact a[href*="t.me"]')).toBeVisible();
});

test("approved design is the homepage without prototype controls", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Тим Окунев",
  );
  await expect(
    page.getByRole("img", { name: "Портрет — Тим Окунев" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Повторить анимации" }),
  ).toHaveCount(0);
  await expect(page.getByText("Matthew · Предпросмотр")).toHaveCount(0);
  await expect(
    page.locator('meta[name="robots"][content*="noindex"]'),
  ).toHaveCount(0);
  await expect(page).toHaveTitle("Тим Окунев — сайты, боты и автоматизация");
  expect(errors).toEqual([]);
});

test("former preview redirects to the main portfolio", async ({ request }) => {
  const response = await request.get("/prototype/matthew", { maxRedirects: 0 });
  expect([307, 308]).toContain(response.status());
  expect(response.headers().location).toBe("/");
});

test("filters retain the correct cases and can restore the entire list", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: /^О проекте ·/ })).toHaveCount(
    4,
  );
  await expect(cases(page)).toHaveCount(projects.length - 4);
  for (const [label, names] of [
    ["Боты и ИИ", ["ИИ-агент учебных карточек", "Бот сбора заявок"]],
    ["Автоматизация", ["Сайт → таблица", "Синхронизация сервисов"]],
  ] as const) {
    await page.getByRole("button", { name: new RegExp(`^${label}`) }).click();
    await expect(cases(page)).toHaveCount(names.length);
    for (const name of names)
      await expect(
        page.getByRole("button", {
          name: `Открыть кейс: ${name}`,
          exact: true,
        }),
      ).toBeVisible();
  }
  await page.getByRole("button", { name: /^Все/ }).click();
  await expect(cases(page)).toHaveCount(projects.length - 4);
});

test("case details preserve the result and project-specific Telegram draft", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Открыть кейс: Сайт → таблица", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading")).toHaveText("Сайт → таблица");
  await expect(dialog).toContainText("20+ заявок за минуты");
  const link = dialog.getByRole("link", {
    name: "Написать в Telegram",
    exact: true,
  });
  const url = new URL((await link.getAttribute("href"))!);
  expect(url.origin + url.pathname).toBe(telegram);
  expect(url.searchParams.get("text")).toBe(
    "Меня заинтересовал проект «Сайт → таблица», хочу сделать что-то подобное",
  );
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(
    dialog.getByRole("link", { name: "MAX", exact: true }),
  ).toHaveAttribute("href", max);
});

test("dialog keeps keyboard focus inside and restores the case on Escape", async ({
  page,
}) => {
  await page.goto("/");
  const trigger = page.getByRole("button", {
    name: "О проекте · Портал 1С-услуг",
    exact: true,
  });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  const close = dialog.getByRole("button", { name: "Закрыть", exact: true });
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(
    dialog.getByRole("link", { name: "MAX", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
});

test("dialog actions remain reachable on a short screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 360 });
  await page.goto("/");
  await page
    .getByRole("button", {
      name: "О проекте · Школьный бот-помощник",
      exact: true,
    })
    .click();
  const link = page
    .getByRole("dialog")
    .getByRole("link", { name: "Написать в Telegram", exact: true });
  await link.scrollIntoViewIfNeeded();
  await expect(link).toBeInViewport();
});

test("mobile menu closes on Escape and after choosing a section", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.getByRole("button", {
    name: "Открыть меню",
    exact: true,
  });
  await toggle.click();
  await expect(
    page.getByRole("navigation", { name: "Разделы", exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Кейсы", exact: true })
    .click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await page.locator('header a[href="#messengers"]').click();
  await expect(page).toHaveURL(/#messengers$/);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test("the project mark is part of the cursor and never follows it in the DOM", async ({
  page,
  request,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#etobaza");
  const articles = page.locator("article[id]");
  await expect(articles).toHaveCount(6);
  for (const article of await articles.all()) {
    const id = await article.getAttribute("id");
    const path = `/portfolio/cursors/${id}.svg`;
    const icon = await request.get(path);
    expect(icon.status()).toBe(200);
    expect(icon.headers()["content-type"]).toContain("image/svg+xml");
    const cursor = await article.evaluate((el) => getComputedStyle(el).cursor);
    if (isMobile) expect(cursor).not.toContain("url(");
    else {
      expect(cursor).toContain(path);
      expect(cursor).toMatch(/\) 2 2, auto$/);
    }
    await expect(article.locator("button:enabled").first()).toHaveCSS(
      "cursor",
      "pointer",
    );
  }
  await page.mouse.move(30, 240);
  await page.mouse.move(180, 300, { steps: 8 });
  await expect(page.locator("[data-portfolio] > [data-project]")).toHaveCount(
    0,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("#etobaza")).toHaveCSS("cursor", "auto");
});

test("the photo toggles in both directions while hovered or focused", async ({
  page,
}) => {
  await page.goto("/#about");
  const toggle = page.getByRole("button", { name: "Сравнить с исходником" });
  const cutout = page.locator("[data-reveal-photo]");
  await toggle.focus();
  await expect(cutout).toHaveCSS("opacity", "1");
  await toggle.click();
  await expect(cutout).toHaveCSS("opacity", "0");
  await toggle.click();
  await expect(cutout).toHaveCSS("opacity", "1");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  const preview = page.locator('#backstage [data-view="0"]');
  await preview.focus();
  await preview.press("ArrowDown");
  await expect
    .poll(() => preview.evaluate((el) => el.scrollTop))
    .toBeGreaterThan(0);
});

test("type hover follows the letter under the pointer and respects pause", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#lab");
  const lab = page.locator("#lab");
  await lab.getByRole("button", { name: "Типографика" }).click();
  const letters = lab.locator("span:has(> b):visible");
  const first = letters.first();
  await first.scrollIntoViewIfNeeded();
  const box = await first.boundingBox();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  const offsets = () =>
    letters.evaluateAll((els) =>
      els.map(
        (el) => parseFloat(getComputedStyle(el).translate.split(" ")[1]) || 0,
      ),
    );
  await expect
    .poll(async () => {
      const y = await offsets();
      return y[0] < 0 && y[0] === Math.min(...y);
    })
    .toBe(true);
  await lab.getByRole("button", { name: "Остановить", exact: true }).click();
  await first.hover();
  await expect
    .poll(async () => (await offsets()).every((y) => y === 0))
    .toBe(true);
});

test("name keeps moving when the page is stationary", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const marquee = page.locator("[data-name-marquee]");
  await expect(marquee).toBeVisible();
  const initial = await marquee.evaluate((e) => getComputedStyle(e).transform);
  await expect
    .poll(() => marquee.evaluate((e) => getComputedStyle(e).transform))
    .not.toBe(initial);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test("catalog keeps the chosen material and rounds up whole tiles", async ({
  page,
}) => {
  await page.goto("/#projects");
  await page.getByRole("button", { name: "Графит" }).click();
  await expect
    .poll(() =>
      page
        .locator("#materials-catalog canvas")
        .first()
        .evaluate((element) => {
          const canvas = element as HTMLCanvasElement;
          const ctx = canvas.getContext("2d")!;
          return ctx.getImageData(canvas.width / 2, canvas.height / 2, 1, 1)
            .data[3];
        }),
    )
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: "Увеличить площадь" }).click();
  await page.getByRole("button", { name: "Что увидит менеджер?" }).click();
  const result = page.locator("#materials-catalog [role=status]");
  for (const name of ["Графит", "13 м²", "37 шт."])
    await expect(result).toContainText(name);
  await page.getByRole("button", { name: "Вернуться в каталог" }).click();
  await expect(page.getByRole("button", { name: "Графит" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("featured websites have working local demos and public links", async ({
  page,
}) => {
  await page.goto("/");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const baza = page.locator("#etobaza");
  await expect(baza.getByRole("link")).toHaveAttribute(
    "href",
    "https://etobazaege.ru/",
  );
  await click("Телефон");
  await expect(baza.getByRole("img", { name: /на телефоне/ })).toBeVisible();
  await click("Задание");
  await click("20%");
  await expect(baza.getByRole("status")).toContainText("Посчитайте");
  await click("25%");
  await expect(baza.getByRole("status")).toContainText("Верно!");
  await expect(
    page
      .locator('[id="1c-portal"]')
      .getByRole("link", { name: "Открыть сайт" }),
  ).toHaveAttribute("href", "https://56tria.ru/");
  await click("Калькулятор");
  await click("Попробовать расчёт");
  await page.getByRole("combobox").selectOption("1");
  await click("Построить план");
  await click("Перейти к заявке");
  const draft = page.locator('[id="1c-portal"] [role=status]');
  await expect(draft).toContainText("3.0.210.8 → 3.0.211.21");
  await expect(draft).not.toContainText("3.0.205.17");
  await expect(draft).toContainText("никуда не отправлена");
  await click("Что на обед?");
  await expect(page.locator("#school-assistant")).toContainText("компот");
});

test("reduced motion stops the marquee and decorative movement", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("[data-name-marquee]")).toHaveCSS(
    "animation-name",
    "none",
  );
  await expect(page.locator("[data-intro]")).toHaveCount(0);
  await expect(page.locator("#process h2")).toBeVisible();
  await expect(page.locator("#materials-catalog h3")).toHaveCSS(
    "animation-name",
    "none",
  );
  await page.getByRole("button", { name: "Разобрать на слои" }).click();
  await expect(page.getByRole("slider")).toHaveValue("100");
  expect(errors).toEqual([]);
});

test("portfolio remains readable without JavaScript", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto(baseURL!);
  await expect(page.locator("[data-intro]")).not.toBeVisible();
  await expect(page.locator("#materials-catalog")).toContainText(
    "Менеджеру больше не нужно",
  );
  await expect(page.locator("#lab")).toBeHidden();
  await page.locator("#services summary").first().click();
  await expect(page.locator("#services [data-service]").first()).toBeVisible();
  await expect(
    page.getByText("Бот сортирует заявки и собирает данные с сайта."),
  ).toBeVisible();
  await expect(page.locator("#about h2")).toHaveCSS("transform", "none");
  await expect(
    page
      .locator("#contact")
      .getByRole("link", { name: "Telegram", exact: true }),
  ).toBeVisible();
  await context.close();
});

test("failed portrait does not leave a broken image", async ({ page }) => {
  await page.route("**/_next/image?**", (route) => route.abort());
  await page.route("**/portfolio/tim-cutout.webp", (route) => route.abort());
  await page.goto("/");
  await expect(
    page.getByRole("img", { name: "Портрет — Тим Окунев" }),
  ).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Тим Окунев",
  );
});

test("laboratory controls change their previews", async ({ page }) => {
  await page.goto("/");
  const lab = page.locator("#lab");
  const click = (name: string) =>
    lab.getByRole("button", { name, exact: true }).click();
  await click("Разобрать на слои");
  await expect(lab.getByRole("slider")).toHaveValue("100");
  await click("Собрать обратно");
  await expect(lab.getByRole("slider")).toHaveValue("0");
  await click("Типографика");
  await lab.getByRole("textbox").fill("Тест");
  await click("Прыжки");
  await expect(lab.getByRole("button", { name: "Прыжки" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await click("Конструктор");
  await lab.getByRole("textbox").fill("Школа");
  await click("Абрикос");
  await expect(lab.getByText("Школа", { exact: true })).toBeVisible();
  await click("ИИ-карточки");
  await click("Информатика");
  await click("Собрать карточку");
  await click("Проверить и передать");
  await click("Показать ответ");
  await expect(lab.getByRole("status")).toContainText("24 бита");
});

test("form validates a local request and shows it in the table", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Открыть кейс: Сайт → таблица" })
    .click();
  const dialog = page.getByRole("dialog");
  const submit = dialog.getByRole("button", { name: "Записать в таблицу" });
  await dialog.getByRole("textbox").fill("  ");
  await submit.click();
  await expect(dialog.getByRole("alert")).toBeVisible();
  await dialog.getByRole("textbox").fill("Нужен сайт");
  await submit.click();
  await expect(dialog.getByRole("table")).toContainText("Нужен сайт");
  await dialog.getByRole("button", { name: "Другая заявка" }).click();
  await expect(dialog.getByRole("textbox")).toBeVisible();
});

test("services include CRM and web panels without decorative numbering", async ({
  page,
}) => {
  await page.goto("/");
  const serviceTitles = page.locator("#services summary h3");
  await expect(serviceTitles).toHaveText([
    "Сайты",
    "Боты",
    "Связки и интеграции",
    "Системы под ключ",
    "CRM-системы",
    "Веб-панели",
  ]);
  for (const row of await cases(page).all())
    expect((await row.innerText()).trim()).not.toMatch(/^0\d\s/);
  await expect(page.locator("#process")).not.toContainText(/Шаг\s*0\d/i);
});

test("layout fits phone, tablet and desktop widths", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  for (const width of testInfo.project.name === "mobile"
    ? [320, 390]
    : [768, 1024, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const section of [
      "#top",
      "#projects",
      "#bot-crm",
      "#etobaza",
      "#support",
      "#archive",
      "#backstage",
      "#brief",
      "#lab",
      "#services",
      "#process",
      "#contact",
    ]) {
      await page.locator(section).scrollIntoViewIfNeeded();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(0);
    }
  }
});

test("page and dialog pass WCAG AA checks", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const audit = () =>
    new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
  expect((await audit()).violations).toEqual([]);
  await page
    .getByRole("button", { name: "Открыть кейс: Сайт → таблица", exact: true })
    .click();
  expect((await audit()).violations).toEqual([]);
});

test("contact links point to both personal chats and keep the Telegram draft", async ({
  page,
}) => {
  await page.goto("/");
  const contact = page.locator("#contact");
  await expect(contact).toContainText("Отвечу в Telegram и MAX");
  const link = contact.getByRole("link", { name: "Telegram", exact: true });
  const url = new URL((await link.getAttribute("href"))!);
  expect(url.origin + url.pathname).toBe(telegram);
  expect(url.searchParams.get("text")).toBe(
    "Здравствуйте! Есть задача, которую хочу обсудить.",
  );
  await expect(
    contact.getByRole("link", { name: "MAX", exact: true }),
  ).toHaveAttribute("href", max);
});

test("short Telegram routes preserve their drafts", async ({ request }) => {
  for (const [path, draft] of [
    ["/tg", "Здравствуйте! Пишу с вашего сайта. Хочу обсудить задачу."],
    [
      "/tg/no-such-case",
      "Здравствуйте! Пишу с вашего сайта. Хочу обсудить задачу.",
    ],
    [
      "/tg/web-to-sheets",
      "Меня заинтересовал проект «Сайт → таблица», хочу сделать что-то подобное",
    ],
  ]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    const url = new URL(response.headers().location);
    expect(url.origin + url.pathname).toBe(telegram);
    expect(url.searchParams.get("text")).toBe(draft);
  }
});

test("the CRM demo queues a single request, retries and sends one confirmation", async ({
  page,
}) => {
  await page.goto("/#bot-crm");
  const crm = page.locator("#bot-crm");
  const btn = (name: string) => crm.getByRole("button", { name, exact: true });
  await btn("Русский язык").click();
  const connection = crm.getByRole("switch");
  await connection.click();
  await btn("Отправить заявку").click();
  await btn("Отправить ещё раз").click();
  await expect(crm).toContainText(/В очереди\s*1\s*Сделок\s*0/);
  await connection.click();
  await expect(crm).toContainText(/В очереди\s*0\s*Сделок\s*1/);
  await expect(crm).toContainText("Максим");
  await btn("Подтвердить запись").click();
  await btn("Отправить ещё раз").click();
  await expect(crm).toContainText(/Сделок\s*1/);
  await expect(crm.getByText("Вы записаны на пробное занятие!")).toHaveCount(1);
  await btn("Как работает").click();
  await btn("Очередь").click();
  await expect(crm).toContainText("При обрыве связи");
  await btn("Как выглядит").click();
  await btn("Начать заново").click();
  await expect(crm).toContainText(/Сделок\s*0/);
});

test("inbox and reports use the same demo records", async ({ page }) => {
  await page.goto("/#support");
  const desk = page.locator("#support");
  await desk.getByRole("button", { name: /Нужен чек об оплате/ }).click();
  await expect(desk).toContainText("Бухгалтерия");
  await desk.getByText("Передать специалисту").click();
  await desk.getByText("Отметить решённым").click();
  await desk
    .getByRole("button", { name: "Показатели", exact: true })
    .first()
    .click();
  await expect(desk.getByRole("status")).toContainText(
    /Всего\s*3\s*Открыты\s*2\s*Решены\s*1/,
  );
  await desk.getByLabel("Период").selectOption("1");
  await desk.getByLabel("Фильтр по статусу").selectOption("3");
  await expect(desk.getByRole("status")).toContainText(
    /Всего\s*4\s*Открыты\s*0\s*Решены\s*4/,
  );
  await desk.getByRole("button", { name: /Нужен чек об оплате/ }).click();
  await expect(desk.getByText("Вернуть в работу")).toBeVisible();
});

test("the picker links to a matching demo and Telegram draft", async ({
  page,
}) => {
  await page.goto("/#brief");
  const picker = page.locator("#brief");
  const urls = new Set();
  for (const button of await picker.getByRole("button").all()) {
    await button.click();
    const draft = new URL(
      (await picker
        .getByRole("link", { name: /Обсудить в Telegram/ })
        .getAttribute("href"))!,
    );
    expect(draft.origin + draft.pathname).toBe(telegram);
    urls.add(draft.searchParams.get("text"));
    const anchor = await picker
      .getByRole("link", { name: /Посмотреть пример/ })
      .getAttribute("href");
    await expect(page.locator('[id="' + anchor?.slice(1) + '"]')).toHaveCount(
      1,
    );
  }
  expect(urls.size).toBe(6);
  await picker.getByText("Нужна своя CRM").click();
  await picker.getByText("Посмотреть пример").click();
  await expect(page.locator("#support").getByRole("combobox")).toHaveCount(2);
});

test("Orenburg time is independent of the visitor's time zone", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ timezoneId: "America/New_York" });
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date("2026-03-01T22:15:12Z"));
  await page.goto(baseURL!);
  await expect(page.locator("footer time")).toHaveText("03:15:12");
  await expect(page.locator("footer")).toHaveAttribute("data-night", "true");
  await context.close();
});

test("interactive previews include the gallery, notebook and downloadable poster", async ({
  page,
}) => {
  await page.goto("/#etobaza");
  const product = page.locator("#etobaza");
  await product.getByText("Преподаватель", { exact: true }).click();
  await expect(
    product.getByRole("img", { name: /Преподаватель/ }),
  ).toBeVisible();
  await product.getByText("Задание", { exact: true }).click();
  await product.getByText("25%", { exact: true }).click();
  await product.getByText("В тетрадь", { exact: false }).click();
  await expect(product).toContainText("Ваш ответ в демо");
  await page.getByText("Типографика", { exact: true }).click();
  const saved = page.waitForEvent("download");
  await page.getByText("Скачать постер").click();
  expect((await saved).suggestedFilename()).toBe("okunev-type.png");
});

test("the catalog title does not cover the diagram or details", async ({
  page,
}) => {
  await page.goto("/#materials-catalog");
  const item = page.locator("#materials-catalog");
  await item.getByRole("button", { name: "Как работает" }).click();
  await item.getByRole("button", { name: "Таблица", exact: true }).click();
  await expect(item.getByRole("status")).toContainText(
    "Менеджеру остаётся связаться",
  );
  await item.getByRole("button", { name: "Как выглядит" }).click();
  await item
    .getByRole("button", { name: "О проекте · Каталог стройматериалов" })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("the enlarged screenshot stays in its own gallery and restores the original tab", async ({
  page,
}) => {
  await page.goto("/#etobaza");
  const section = page.locator("#etobaza");
  const teacher = section.getByRole("button", {
    name: "Преподаватель",
    exact: true,
  });
  await teacher.click();
  const opener = section.getByRole("button", {
    name: "На весь экран · Преподаватель",
  });
  await opener.click();
  const dialog = page.getByRole("dialog", { name: "это база · На весь экран" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Закрыть" })).toBeFocused();
  await expect(dialog.getByRole("img")).toHaveAttribute(
    "src",
    "/portfolio/work/baza-teacher.png",
  );
  await dialog.getByRole("button", { name: "Увеличить", exact: true }).click();
  await expect(
    dialog.getByRole("button", { name: "Сбросить масштаб" }),
  ).toHaveText("150%");
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByRole("img")).toHaveAttribute(
    "src",
    "/portfolio/work/baza-plan.png",
  );
  await expect(
    dialog.getByRole("button", { name: "Сбросить масштаб" }),
  ).toHaveText("100%");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(teacher).toHaveAttribute("aria-pressed", "true");
  await expect(opener).toBeFocused();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
});

test("Tria and backstage enlarge their own previews", async ({ page }) => {
  await page.goto("/");
  for (const [id, title, next] of [
    ["1c-portal", "Главная", "Калькулятор"],
    ["backstage", "Ранний макет", "Логотип"],
  ]) {
    const opener = page
      .locator('[id="' + id + '"]')
      .getByRole("button", { name: "На весь экран · " + title });
    await opener.click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "Следующий экран" }).click();
    await expect(dialog.getByText(next, { exact: true })).toBeVisible();
    if (id === "1c-portal") {
      await expect(dialog.locator("iframe")).toHaveAttribute("sandbox", "");
      await expect(dialog.locator("iframe")).toHaveAttribute(
        "src",
        "/portfolio/work/calc.html",
      );
    } else
      await expect(dialog.getByRole("img")).toHaveAttribute(
        "src",
        "/portfolio/work/logos.webp",
      );
    await dialog.getByRole("button", { name: "Закрыть" }).click();
    await expect(opener).toBeFocused();
  }
});

test("all six demo returns keep the selected need and exactly the same draft", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#brief");
  const picker = page.locator("#brief");
  const choices = picker.getByRole("button");
  const link = picker.getByRole("link", { name: /Посмотреть пример/ });
  await expect(choices).toHaveCount(6);
  await expect(page.locator("[data-brief-return]")).toHaveCount(0);
  for (const choice of await choices.all()) {
    await choice.click();
    const expected = await picker
      .getByRole("link", { name: /Обсудить в Telegram/ })
      .getAttribute("href");
    const id = (await link.getAttribute("href"))!.slice(1);
    await link.click();
    const demo = page.locator('[id="' + id + '"]');
    const actions = demo.locator("[data-brief-return]");
    await expect(actions).toContainText((await choice.innerText()).trim());
    if (id === "support")
      await demo
        .getByRole("button", { name: "Показатели", exact: true })
        .first()
        .click();
    await expect(
      actions.getByRole("link", { name: /Обсудить в Telegram/ }),
    ).toHaveAttribute("href", expected!);
    await actions.getByRole("link", { name: "Вернуться к выбору" }).click();
    await expect(page).toHaveURL(/#brief$/);
    await expect(choice).toHaveAttribute("aria-pressed", "true");
    await expect(choice).toBeFocused();
    await expect(actions).toHaveCount(0);
  }
});

test("the receipt merges retries only after a deal exists", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#bot-crm");
  const demo = page.locator("#bot-crm");
  const merge = demo.locator("[data-deal-merge]");
  const send = (name: string) => demo.getByRole("button", { name }).click();
  await demo.getByRole("switch").click();
  await send("Отправить заявку");
  await send("Отправить ещё раз");
  await expect(merge).toHaveCount(0);
  await demo.getByRole("switch").click();
  await expect(merge).toContainText("1 сделка");
  await expect(merge).toContainText("Без дублей");
  await send("Начать заново");
  await expect(merge).toHaveCount(0);
  await send("Отправить заявку");
  await expect(merge).toHaveCount(0);
  await send("Отправить ещё раз");
  await expect(merge).toBeVisible();
  await expect(merge).toHaveCount(0);
  await expect(demo).toContainText(/Отправок\s*2\s*В очереди\s*0\s*Сделок\s*1/);
});

test("the bridge lights up only on its first appearance", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const scene = page.locator("#contact [data-wave]");
  await expect(scene).toHaveAttribute("data-wave", "waiting");
  await scene.scrollIntoViewIfNeeded();
  await expect(scene).toHaveAttribute("data-wave", "running");
  await expect(scene).toHaveAttribute("data-wave", "lit");
  await page.locator("#top").scrollIntoViewIfNeeded();
  await scene.scrollIntoViewIfNeeded();
  await expect(scene).toHaveAttribute("data-wave", "lit");
});

test("reduced motion keeps the receipt, bridge and viewer static", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#bot-crm");
  const demo = page.locator("#bot-crm");
  await demo.getByRole("button", { name: "Отправить заявку" }).click();
  await demo.getByRole("button", { name: "Отправить ещё раз" }).click();
  await expect(demo.locator("[data-deal-merge]")).toHaveCount(0);
  await expect(demo).toContainText("Без дублей");
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await expect(page.locator("#contact [data-wave]")).toHaveCount(0);
  const opener = page.getByRole("button", {
    name: "На весь экран · Компьютер",
  });
  await opener.click();
  const dialog = page.getByRole("dialog");
  expect(
    await dialog.evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBe(0);
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
});

test("resetting a tall screen returns to the top without moving the thumbnail", async ({
  page,
}) => {
  await page.goto("/#backstage");
  const thumb = page.getByRole("region", { name: "Ранний макет" });
  await thumb.scrollIntoViewIfNeeded();
  await thumb.evaluate((el) => {
    el.scrollTop = 90;
  });
  const before = await thumb.evaluate((el) => el.scrollTop);
  expect(before).toBeGreaterThan(0);
  await thumb.getByRole("button").press("Enter");
  const dialog = page.getByRole("dialog");
  const viewport = dialog.getByRole("region");
  await expect
    .poll(() => viewport.evaluate((el) => el.scrollTop))
    .toBeGreaterThan(0);
  await page.keyboard.press("=");
  await page.keyboard.press("0");
  await expect.poll(() => viewport.evaluate((el) => el.scrollTop)).toBe(0);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  expect(await thumb.evaluate((el) => el.scrollTop)).toBe(before);
});
