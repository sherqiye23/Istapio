import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";

const server = await preview({
  preview: { host: "127.0.0.1", port: 0, open: false },
});
const url = server.resolvedUrls.local[0];
let browser;
try {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
  });
  const page = await browser.newPage({
    deviceScaleFactor: process.env.ISTAPIO_SCREENSHOTS ? 0.58 : 1,
    viewport: { width: 375, height: 780 },
  });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const account = {
    userId: "u",
    roles: ["Admin"],
    firstName: "Test",
    accessToken: "old",
    refreshToken: "test",
  };
  let skills = [],
    renewals = 0,
    profiles = 0,
    views = 0;
  let editedJob;
  const deadline = "2099-08-05T10:45:30Z";
  const categories = [
    { id: "c", name: "Design" },
    { id: "c1", name: "Web", parentId: "c" },
    { id: "c2", name: "UX", parentId: "c1" },
    { id: "c3", name: "Science" },
  ];
  const job = {
    id: "j",
    title: "Designer",
    isActive: true,
    companyName: "Example",
    categoryName: "Creative",
  };
  await page.route("**/*", async (route) => {
    const req = route.request();
    const target = new URL(req.url());
    if (
      target.origin === new URL(url).origin &&
      !target.pathname.startsWith("/api/")
    )
      return route.continue();
    const path = target.pathname.split("/api/")[1];
    let data = [];
    if (path === "jobposts")
      data = [
        job,
        {
          ...job,
          id: "second",
          title: "Engineer",
          categoryName: "Tech",
          companyName: "Other",
          lastDate: "2099-10-12",
        },
      ];

    if (path === "jobposts/j/view" && req.method() === "POST") {
      views++;
      return route.fulfill({ status: 204 });
    }
    if (path === "categories") data = categories;
    if (path === "categories/c") data = categories[0];
    if (path === "vacationtypes") data = [{ id: "v", name: "Full time" }];
    if (path === "settings") data = [];
    if (path === "jobposts/j") {
      if (req.method() === "PUT") editedJob = req.postDataJSON();
      data = {
        ...job,
        categoryId: "c",
        vacationTypeId: "v",
        description: "Existing job",
        lastDate: deadline,
        viewCount: 7,
      };
    }
    if (path === "companies")
      return route.fulfill({ status: 400, json: { detail: "Unavailable" } });
    if (path === "auth/login") data = account;
    if (path === "auth/me") {
      if (req.headers().authorization !== "Bearer new")
        return route.fulfill({ status: 401, json: {} });
      profiles++;
      if (profiles === 1) return route.fulfill({ status: 503, json: {} });
      data =
        profiles === 2
          ? {
              ...account,
              created: "2025-01-02T12:00:00Z",
              skills: [{ id: "s", name: "Illustration" }],
              companies: [{ id: "org", name: "Demo studio" }],
            }
          : account;
    }
    if (path === "auth/refresh-token") {
      renewals++;
      data = { ...account, accessToken: "new" };
    }
    if (path === "skills" || path === "skills/1") {
      if (["POST", "PUT"].includes(req.method()))
        skills = [{ ...req.postDataJSON(), id: "1" }];
      if (req.method() === "DELETE") skills = [];
      data =
        path === "skills"
          ? skills
          : {
              ...skills[0],
              users: [{ id: "u", userName: "Example member" }],
              jobPosts: [{ id: "r", jobPostTitle: "Example role" }],
            };
    }
    return route.fulfill({ json: { success: true, data } });
  });
  const see = (text) => page.getByText(text, { exact: true }).first().waitFor();
  const click = (text) => page.getByText(text, { exact: true }).first().click();
  const fits = async () =>
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      page.url() +
        (await page.evaluate(() =>
          [...document.querySelectorAll("*")]
            .filter((el) => el.getBoundingClientRect().right > innerWidth)
            .slice(0, 6)
            .map((el) => el.tagName + el.className),
        )),
    );
  async function audit(name) {
    const original = page.viewportSize();
    for (const width of [375, 820, 1366]) {
      await page.setViewportSize({ width, height: 850 });
      await fits();
      if (process.env.ISTAPIO_SCREENSHOTS)
        await page.screenshot({
          path: "dist/audit/" + name + "-" + width + ".png",
          animations: "disabled",
          fullPage: true,
        });
    }
    await page.setViewportSize(original);
  }
  await page.goto(url);
  await see("Designer");
  await audit("home");
  await page.getByPlaceholder("Job or company").waitFor();
  await page.getByLabel("Search jobs").fill("Design");
  await click("Search");
  await see("1 result");
  await audit("jobs");
  await click("Clear filters");
  await see("2 results");
  await page.getByLabel("Sort jobs").selectOption("deadline");
  await page.locator("h3").first().filter({ hasText: "Engineer" }).waitFor();
  assert.equal(await page.locator("h3").first().innerText(), "Engineer");
  await page.getByLabel("Employer").selectOption("Example");
  await page.getByLabel("Category", { exact: true }).selectOption("Creative");
  await page.reload();
  await see("1 result");
  await fits();
  await click("Designer");
  await audit("detail");
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async () => {
          throw Error("denied");
        },
      },
      configurable: true,
    }),
  );
  await click("Copy link");
  assert.equal(await page.getByLabel("Listing link").inputValue(), page.url());
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (link) => {
          if (link !== location.href) throw Error("incorrect link");
        },
      },
      configurable: true,
    }),
  );
  await click("Copy link");
  await see("Link copied");
  await click("Save on this device");
  await see("Saved on this device");
  await see("8 views");
  assert.equal(await page.title(), "Designer | Istapio");
  await click("← Back to results");
  await see("1 result");
  assert.equal(await page.getByLabel("Employer").inputValue(), "Example");
  await click("Saved jobs");
  await page
    .getByRole("button", { name: "Remove from saved jobs: Designer" })
    .click();
  await see("No saved jobs yet. Use the bookmark on a job to save it here.");
  await click("Show all jobs");
  await page
    .getByRole("button", { name: "Save on this device: Designer" })
    .click();
  await page.reload();
  await page
    .getByRole("button", { name: "Remove from saved jobs: Designer" })
    .waitFor();
  await page.goto(url + "not-found");
  await click("Back to Home");
  await see("Designer");
  await page.goto(url + "companies");
  await see("Try again");
  await page.goto(url + "signup");
  for (const [name, value] of Object.entries({
    firstName: "Test",
    lastName: "Person",
    email: "test@example.org",
    password: "Test1234!",
    confirmPassword: "Test1234!",
  })) {
    await page.locator("[name=" + name + "]").fill(value);
  }
  await page.locator("button[type=submit]").click();
  await page.locator("[name=otpCode]").fill("123456");
  await page.locator("button[type=submit]").click();
  await page.waitForURL("**/login");
  await click("Forgot your password?");
  await page.locator("[name=email]").fill("test@example.org");
  await click("Send instructions");
  await see("Check your inbox for reset instructions.");
  await click("Enter reset code");
  await page.locator("[name=email]").fill("test@example.org");
  await page.locator("[name=token]").fill("test-code");
  await page.locator("[name=newPassword]").fill("Changed1!");
  await page.getByLabel("Confirm new password").fill("Mismatch1!");
  await click("Update password");
  await see("Passwords do not match");
  await page.getByLabel("Confirm new password").fill("Changed1!");
  await click("Update password");
  await see("Password updated.");
  await page.goto(url + "admin");
  await page.waitForURL("**/login");
  await page.locator("[name=emailOrUsername]").waitFor();
  await audit("login");
  await page.locator("[name=emailOrUsername]").fill("example");
  await page.locator("[name=password]").fill("test-only");
  await page
    .getByRole("button", { name: "Show password", exact: true })
    .click();
  assert.equal(
    await page.locator("[name=password]").getAttribute("type"),
    "text",
  );
  await page
    .getByRole("button", { name: "Hide password", exact: true })
    .click();
  assert.equal(
    await page.locator("[name=password]").getAttribute("type"),
    "password",
  );
  await click("Sign In");
  await see("Admin dashboard");
  await click("Try again");
  await see("Illustration");
  await audit("profile");
  await page.getByText(/Member since/).waitFor();
  assert.equal(
    await page.getByRole("link", { name: "Demo studio" }).getAttribute("href"),
    "/companies/org",
  );
  await fits();
  assert.equal(renewals, 1);
  await click("Admin dashboard");
  const adminButton = (name) => page.getByRole("button", { name, exact: true });
  await see("Upcoming deadlines");
  await see("Engineer");
  await see("12 Oct 2099");
  await see("Expired");
  await audit("dashboard");
  await adminButton("Dark mode").click();
  await audit("night");
  await page.reload();
  await adminButton("Light mode").click();
  await fits();
  await adminButton("Admin menu").click();
  await page.getByRole("link", { name: "Settings", exact: true }).waitFor();
  await fits();
  await page.locator('nav a[href="/admin/skills"]').click();
  await adminButton("Admin menu")
    .and(page.locator("[aria-expanded=false]"))
    .waitFor();
  await fits();
  await click("+ Add record");
  await page.locator("[name=name]").fill("React");
  await click("Save");
  await see("React");
  await click("Details");
  await see("Example member");
  await see("Example role");
  await fits();
  await click("Close");
  await page.setViewportSize({ width: 1280, height: 800 });
  await adminButton("Collapse sidebar").click();
  await adminButton("Expand sidebar").click();
  await click("Edit");
  await page.locator("[name=name]").fill("TypeScript");
  await click("Save");
  await see("TypeScript");
  await click("Delete");
  await page.getByRole("dialog").getByText("TypeScript").waitFor();
  await page.keyboard.press("Escape");
  assert.equal(skills.length, 1);
  await click("Delete");
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  assert.equal(skills.length, 1);
  await click("Delete");
  await click("Confirm deletion");
  await see("No records found.");
  await page.locator('nav a[href="/admin/categories"]').click();
  await see("Design / Web");
  await audit("categories");
  await page.getByLabel("Parent filter").selectOption("root");
  await page.getByLabel("Sort records").selectOption("desc");
  await page.getByLabel("Rows per page").selectOption("24");
  await see("1 / 1 · 2 total");
  await click("Reset filters");
  await see("1 / 1 · 4 total");
  assert.equal(await page.getByLabel("Rows per page").inputValue(), "24");
  await page.getByLabel("Sort records").selectOption("asc");
  await page.getByRole("button", { name: "Edit" }).first().click();
  await page
    .locator("[name=parentId] option[value=c3]")
    .waitFor({ state: "attached" });
  assert.deepEqual(
    await page.locator("[name=parentId] option").allTextContents(),
    ["No parent", "Science"],
  );
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await page.locator('nav a[href="/admin/jobs"]').click();
  await page.getByLabel("Job status").selectOption("Inactive");
  await see("No records found.");
  await page.getByLabel("Job status").selectOption("Open");
  await adminButton("Details").first().click();
  await see("Existing job");
  await click("Close");
  await page.getByRole("button", { name: "Edit" }).first().click();
  await page
    .locator("[name=vacationTypeId] option[value=v]")
    .waitFor({ state: "attached" });
  await page
    .locator("[name=categoryId] option[value=c]")
    .waitFor({ state: "attached" });
  await audit("editor");
  await page.locator("[name=title]").fill("  Updated job  ");
  await click("Save");
  await see("+ Add record");
  assert.equal(editedJob.lastDate, deadline);
  assert.equal(editedJob.title, "Updated job");
  assert.equal(editedJob.categoryId, "c");
  assert.equal(editedJob.vacationTypeId, "v");
  assert.equal(editedJob.isActive, true);
  await page.locator('nav a[href="/admin/settings"]').click();
  await click("+ Add record");
  await page.locator("[name=key]").fill("   ");
  await page.locator("[name=value]").fill("Test");
  await click("Save");
  await see("Required fields cannot contain only spaces.");
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await page.locator('nav a[href="/admin/vacation-types"]').click();
  await see("Full time");
  await page.locator('nav a[href="/admin/companies"]').click();
  await see("Retry");
  await click("+ Add record");
  await page.locator("[type=file]").setInputFiles({
    name: "logo.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><circle cx="5" cy="5" r="5"/></svg>',
    ),
  });
  await page.getByAltText("Logo preview").waitFor();
  await page.getByAltText("Logo preview").evaluate((image) => image.decode());
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await fits();
  await page.goto(url);
  await see("Designer");
  await fits();
  await page.goto(url + "profile");
  await see("No companies linked yet.");
  await see("No skills listed yet.");
  await click("Admin dashboard");
  await click("Log out");
  await page.waitForURL("**/login");
  // Leave the initial catalog requests unanswered. Retries use the normal fixtures.
  const stalled = new Set(["categories", "jobposts"]);
  await page.route(/\/api\/(categories|jobposts)$/, async (route) => {
    const key = route.request().url().split("/").pop();
    if (!stalled.delete(key)) await route.fallback();
  });
  await page.goto(url);
  const timeoutAlerts = page
    .getByRole("alert")
    .filter({ hasText: "The server did not respond within 10 seconds." });
  await timeoutAlerts.nth(1).waitFor({ timeout: 14000 });
  assert.equal(stalled.size, 0);
  await click("Try again");
  await click("Try again");
  await see("Designer");
  await see("Science");
  assert.equal(await timeoutAlerts.count(), 0);
  assert.equal(views, 1);
  assert.deepEqual(errors, []);
  console.log("Mobile and desktop smoke checks passed");
} finally {
  await browser?.close();
  server.httpServer.close();
}
