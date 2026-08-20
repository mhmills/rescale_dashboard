import { expect, test } from "@playwright/test";

function uniqueJobName() {
  return `Playwright Job ${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

test("homepage displays the jobs dashboard", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#root")).toBeVisible();

  await expect(page.getByRole("heading", { name: "Jobs List" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Job Status Filter/ })).toBeVisible();
  await page.getByText("Create a New Job").click();
  await expect(page.getByRole("button", { name: "Create Job" })).toBeVisible();
});

test("user can create a job and update its status", async ({ page, request }) => {
  const jobName = uniqueJobName();

  try {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.getByText("Create a New Job").click();
    await page.getByLabel("Job Name").fill(jobName);
    await page.getByRole("button", { name: "Create Job" }).click();

    const row = page.locator("tr", { hasText: jobName });
    await expect(row).toBeVisible();
    await expect(row.locator("td").nth(2)).toHaveText("PENDING");

    await row.locator("select").selectOption("RUNNING");
    await row.getByRole("button", { name: "Save" }).click();
    await expect(row.locator("td").nth(2)).toHaveText("RUNNING");
  } finally {
    const response = await request.get("http://localhost:5173/api/jobs/");
    const data = await response.json();
    const job = data.results.find((item: { name: string }) => item.name === jobName);
    if (job) {
      await request.delete(`http://localhost:5173/api/jobs/${job.id}/`);
    }
  }
});

test("user can create a job with an explicit initial status", async ({ page, request }) => {
  const jobName = uniqueJobName();
  let jobId: number | undefined;

  try {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.getByText("Create a New Job").click();
    await page.getByLabel("Job Name").fill(jobName);
    await page.getByLabel("Initial Status").selectOption("RUNNING");
    await page.getByRole("button", { name: "Create Job" }).click();

    const row = page.locator("tr", { hasText: jobName });
    await expect(row).toBeVisible();
    await expect(row.locator("td").nth(2)).toHaveText("RUNNING");

    const response = await request.get("http://localhost:5173/api/jobs/");
    const data = await response.json();
    const job = data.results.find((item: { name: string }) => item.name === jobName);
    jobId = job?.id;
  } finally {
    if (jobId !== undefined) {
      await request.delete(`http://localhost:5173/api/jobs/${jobId}/`);
    }
  }
});

test("user can submit the job's current status again", async ({ page, request }) => {
  const jobName = uniqueJobName();
  let jobId: number | undefined;

  try {
    const createResponse = await request.post("http://localhost:5173/api/jobs/", {
      data: { name: jobName, status_type: "PENDING" },
    });
    expect(createResponse.ok()).toBeTruthy();
    const createdJob = await createResponse.json();
    jobId = createdJob.id;
    const initialUpdatedAt = createdJob.updated_at;

    await page.goto(`/jobs/${jobId}`, { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: jobName })).toBeVisible();

    await page.locator("summary").filter({ hasText: "Update Status" }).click();
    await page.getByLabel("New Status").selectOption("PENDING");
    const updateResponsePromise = page.waitForResponse(
      (response) => response.url().includes(`/api/jobs/${jobId}/`) && response.request().method() === "PATCH",
    );
    await page.getByRole("button", { name: "Update Status", exact: true }).click();
    const updateResponse = await updateResponsePromise;
    expect(updateResponse.ok()).toBeTruthy();
    const responseJob = await updateResponse.json();
    expect(responseJob.statuses).toHaveLength(1);
    expect(responseJob.updated_at).toBe(initialUpdatedAt);

    await expect(page.locator(".status-history-table tbody tr")).toHaveCount(1);
    await expect(page.locator(".status-history-table tbody tr").first()).toContainText("PENDING");

    const detailResponse = await request.get(`http://localhost:5173/api/jobs/${jobId}/`);
    const updatedJob = await detailResponse.json();
    expect(updatedJob.updated_at).toBe(initialUpdatedAt);
  } finally {
    if (jobId !== undefined) {
      await request.delete(`http://localhost:5173/api/jobs/${jobId}/`);
    }
  }
});

test("user cannot create a job without a name", async ({ page }) => {
  const jobsResponsePromise = page.waitForResponse(
    (response) => response.url().includes("/api/jobs/") && response.request().method() === "GET",
  );
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const jobsResponse = await jobsResponsePromise;
  const jobsData = await jobsResponse.json() as { results: unknown[] };
  await expect(page.locator("tbody tr")).toHaveCount(jobsData.results.length);
  const jobsBeforeSubmit = await page.locator("tbody tr").allTextContents();

  await page.getByText("Create a New Job").click();
  await page.getByRole("button", { name: "Create Job" }).click();

  await expect(page.getByRole("alert")).toHaveText("A job name is required.");
  await expect(page.locator("tbody tr")).toHaveText(jobsBeforeSubmit);
});

test("user cannot create a job with a duplicate name", async ({ page, request }) => {
  const jobName = uniqueJobName();
  let jobId: number | undefined;

  try {
    const createResponse = await request.post("http://localhost:5173/api/jobs/", {
      data: { name: jobName },
    });
    expect(createResponse.ok()).toBeTruthy();
    jobId = (await createResponse.json()).id;

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.getByText("Create a New Job").click();
    await page.getByLabel("Job Name").fill(jobName);
    await page.getByRole("button", { name: "Create Job" }).click();

    await expect(page.getByRole("alert")).toHaveText(
      "A job with this name already exists.",
    );
  } finally {
    if (jobId !== undefined) {
      await request.delete(`http://localhost:5173/api/jobs/${jobId}/`);
    }
  }
});
