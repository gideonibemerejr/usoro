export async function staticStories(page) {
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== "localhost") return route.abort();
    const f = "storybook-static" + url.pathname;
    try {
      await route.fulfill({ path: f });
    } catch {
      await route.fulfill({ status: 404, body: "" });
    }
  });

  return async (id) => {
    await page.goto(
      "http://localhost" +
        "/iframe.html?viewMode=story&id=" +
        encodeURIComponent(id),
    );
  };
}
