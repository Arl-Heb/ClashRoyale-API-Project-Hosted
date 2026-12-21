import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import handler from "../api/royale.js";

let calls;
let upstream;

beforeEach(() => {
  calls = [];
  upstream = { status: 200, body: '{"name":"Test"}' };
  globalThis.fetch = async (url) => {
    calls.push(url);
    return { ok: upstream.status < 400, status: upstream.status, text: async () => upstream.body };
  };
  console.log = () => {};
  console.error = () => {};
});

function call(query) {
  const res = { statusCode: 0, headers: {}, body: undefined };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (data) => { res.body = data; return res; };
  res.send = (data) => { res.body = data; return res; };
  res.setHeader = (name, value) => { res.headers[name] = value; };
  return handler({ query }, res).then(() => res);
}

test("looks up a player and lets the CDN cache it", async () => {
  const res = await call({ path: "players", tag: "#9q2yj0u" });
  assert.equal(res.statusCode, 200);
  assert.equal(calls[0], "https://proxy.royaleapi.dev/v1/players/%239Q2YJ0U");
  assert.match(res.headers["Cache-Control"], /s-maxage=60/);
});

test("refuses paths the app doesn't use", async () => {
  const res = await call({ path: "cards" });
  assert.equal(res.statusCode, 400);
  assert.equal(calls.length, 0);
});

test("refuses bad tags without calling the API", async () => {
  const res = await call({ path: "players", tag: "ABC/../x" });
  assert.equal(res.statusCode, 404);
  assert.equal(calls.length, 0);
});

test("clan names must be 3 to 50 characters", async () => {
  assert.equal((await call({ path: "clans", name: "ab" })).statusCode, 400);
  assert.equal((await call({ path: "clans", name: "x".repeat(51) })).statusCode, 400);
  assert.equal(calls.length, 0);
  assert.equal((await call({ path: "clans", name: "Best Clan" })).statusCode, 200);
  assert.equal(calls[0], "https://proxy.royaleapi.dev/v1/clans?name=Best%20Clan");
});

test("location ids must be numbers", async () => {
  assert.equal((await call({ path: "clans", name: "Best", locationId: "57&limit=1" })).statusCode, 400);
  assert.equal(calls.length, 0);
});

test("upstream error details are not sent to the browser", async () => {
  upstream = { status: 403, body: '{"reason":"accessDenied","message":"Invalid authorization: API key does not allow access from IP 1.2.3.4"}' };
  const res = await call({ path: "players", tag: "9Q2YJ0U" });
  assert.equal(res.statusCode, 502);
  assert.doesNotMatch(JSON.stringify(res.body), /IP|accessDenied/);
  assert.equal(res.headers["Cache-Control"], undefined);
});

test("not found and rate limited answers keep their status", async () => {
  upstream = { status: 404, body: "{}" };
  assert.equal((await call({ path: "players", tag: "9Q2YJ0U" })).statusCode, 404);
  upstream = { status: 429, body: "{}" };
  assert.equal((await call({ path: "players", tag: "9Q2YJ0U" })).statusCode, 429);
});
