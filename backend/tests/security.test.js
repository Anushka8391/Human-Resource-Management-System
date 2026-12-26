const { test, before, after } = require("node:test");
const assert = require("node:assert");

process.env.CLIENT_URL = "https://hrms.example.com";
process.env.NODE_ENV = "test";

const app = require("../src/app");
const User = require("../src/models/User");
const { seedAdmin } = require("../src/controllers/authController");
const { escapeRegex } = require("../src/utils/escapeRegex");

let server;
let base;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

const corsHeaderFor = async (origin) =>
  (await fetch(`${base}/api/health`, { headers: { Origin: origin } })).headers.get(
    "access-control-allow-origin"
  );

test("CORS allows only configured origins", async () => {
  assert.strictEqual(await corsHeaderFor("https://hrms.example.com"), "https://hrms.example.com");
  assert.strictEqual(await corsHeaderFor("https://attacker.vercel.app"), null);
});

test("login rejects non-string credentials", async () => {
  const response = await fetch(`${base}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: ["a@b.com"], password: { $ne: null } }),
  });
  assert.strictEqual(response.status, 400);
});

test("search text is matched literally", () => {
  const pattern = new RegExp(escapeRegex("(a+)+$"));
  assert.ok(pattern.test("x(a+)+$x"));
  assert.ok(!pattern.test("aaaa"));
});

test("no admin is seeded with a weak password", async (t) => {
  t.mock.method(User, "findOne", async () => null);
  const create = t.mock.method(User, "create", async () => ({}));
  t.mock.method(console, "warn", () => {});
  process.env.ADMIN_EMAIL = "admin@example.com";

  process.env.ADMIN_PASSWORD = "admin123";
  await seedAdmin();
  assert.strictEqual(create.mock.callCount(), 0);

  process.env.ADMIN_PASSWORD = "a-long-unique-test-value";
  await seedAdmin();
  assert.strictEqual(create.mock.callCount(), 1);
});
