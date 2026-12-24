import { expect, test, type Page } from "@playwright/test";

const MESSAGE = "Merry Christmas!\nSave me some chin chin.";

async function send(page: Page) {
  await page.goto("/write");
  await page.getByLabel("Who’s writing?").fill("Tobi");
  await page.getByRole("radio", { name: "Penguin" }).check({ force: true });
  await page.getByRole("button", { name: "Pick up the pen" }).click();
  await page.getByLabel("Dear").fill("Ada");
  await page.getByLabel("Your message").fill(MESSAGE);
  await page.getByRole("button", { name: "Fold it up" }).click();
  await page.getByRole("button", { name: "Suggest one" }).click();
  const request = page.waitForRequest("**/api/letters");
  await page.getByRole("button", { name: "Seal and send" }).click();
  expect((await request).postData()).not.toMatch(/Ada|Tobi|chin/);
  await expect(page.getByRole("heading", { name: "Sealed. Now send it." })).toBeVisible();
  return {
    link: (await page.getByTestId("link").textContent())!,
    passcode: (await page.getByTestId("passcode").textContent())!,
  };
}

test("write, seal, share and open a letter", async ({ page, browser, contextOptions }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  const { link, passcode } = await send(page);

  // The sender's own browser remembers who it was for.
  await page.goto(link);
  await expect(page.getByText("For Ada")).toBeVisible();

  const visitor = await browser.newContext(contextOptions);
  const reader = await visitor.newPage();
  reader.on("pageerror", (error) => problems.push(error.message));
  await reader.goto(link);
  // The loading envelope says "For xxx" too, so wait for the real one to replace it.
  await expect(reader.getByRole("button", { name: "Open the letter" })).toBeVisible();
  await expect(reader.getByText("For xxx")).toBeVisible();
  expect(await reader.content()).not.toMatch(/Ada|Tobi|chin chin/);

  await reader.getByRole("button", { name: "Open the letter" }).click();
  await reader.getByLabel("What’s the passcode?").fill("wrong-guess-10");
  await reader.getByRole("button", { name: "Break the seal" }).click();
  await expect(reader.getByText("Incorrect passcode. 4 tries left.")).toBeVisible();

  await reader.getByLabel("What’s the passcode?").fill(passcode.toUpperCase());
  await reader.getByRole("button", { name: "Break the seal" }).click();
  await expect(reader.getByRole("heading", { name: "Dear Ada," })).toBeVisible();
  await expect(reader.getByText("Save me some chin chin.")).toBeVisible();
  await expect(reader.getByText("Tobi")).toBeVisible();

  // Leaving seals it again, even with the page kept alive in the background.
  await reader.getByRole("link", { name: "Write one back" }).click();
  await expect(reader).toHaveURL(/\/write$/);
  await expect.poll(() => reader.content()).not.toContain("chin chin");
  await reader.goBack();
  await expect(reader.getByRole("dialog")).toBeHidden();
  await reader.getByRole("button", { name: "Open the letter" }).click();
  await expect(reader.getByLabel("What’s the passcode?")).toHaveValue("");
  await visitor.close();
  expect(problems).toEqual([]);
});

test("five wrong passcodes freeze the seal", async ({ page }) => {
  const { link, passcode } = await send(page);
  await page.goto(link);
  await page.getByRole("button", { name: "Open the letter" }).click();
  const guess = async (text: string) => {
    await page.getByLabel("What’s the passcode?").fill(text);
    await page.getByRole("button", { name: "Break the seal" }).click();
  };
  for (const left of ["4 tries", "3 tries", "2 tries", "1 try"]) {
    await guess("wrong-guess-10");
    await expect(page.getByText(`${left} left`)).toBeVisible();
  }
  await guess("wrong-guess-10");
  await expect(page.getByText("frozen for 15 minutes")).toBeVisible();
  await guess(passcode);
  await expect(page.getByText("frozen for 15 minutes")).toBeVisible();
});

test("music starts on the first tap and can be muted", async ({ page }) => {
  await page.goto("/");
  const music = page.getByRole("button", { name: "Christmas music" });
  await expect(music).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "Say hello to Mr Frost" }).click();
  await expect(music).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: /Now playing Jingle Bells/ }).click();
  await expect(page.getByRole("button", { name: /Now playing Silent Night/ })).toBeVisible();
  await page.getByRole("link", { name: "Write a letter" }).click();
  await expect(page).toHaveURL(/\/write$/);
  await expect(music).toHaveAttribute("aria-pressed", "true");
  await music.click();
  await page.reload();
  await page.getByLabel("Who’s writing?").click();
  await expect(music).toHaveAttribute("aria-pressed", "false");
});

test("nothing scrolls sideways, and unknown letters are lost", async ({ page }) => {
  for (const path of ["/", "/write", "/l/not-a-letter"]) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
  await expect(page.getByRole("heading", { name: "Lost in the snow" })).toBeVisible();
});
