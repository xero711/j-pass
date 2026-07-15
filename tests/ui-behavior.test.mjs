import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import { JSDOM } from "jsdom";

const storageKey = "jpass-progress-v1";

function normalizedText(element) {
  return (element?.textContent ?? element?.documentElement?.textContent ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

function findButton(scope, text) {
  const button = Array.from(scope.querySelectorAll("button")).find((candidate) =>
    normalizedText(candidate).includes(text),
  );
  assert.ok(button, "ボタン「" + text + "」が見つかること");
  return button;
}

function click(dom, element) {
  element.dispatchEvent(
    new dom.window.MouseEvent("click", { bubbles: true, cancelable: true }),
  );
}

async function waitFor(predicate, message, timeoutMs = 3000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const value = predicate();
    if (value) return value;
    await new Promise((resolve) => setTimeout(resolve, 15));
  }
  assert.fail(message);
}

async function loadBuiltApp(savedProgress) {
  const dom = new JSDOM('<!doctype html><html lang="ja"><body><div id="root"></div></body></html>', {
    url: "http://localhost/",
    runScripts: "outside-only",
    pretendToBeVisual: true,
  });
  dom.window.scrollTo = () => {};
  dom.window.confirm = () => true;
  if (savedProgress) dom.window.localStorage.setItem(storageKey, savedProgress);

  const assetNames = await readdir(new URL("../dist/assets/", import.meta.url));
  const bundleName = assetNames.find((name) => /^index-.*\.js$/.test(name));
  assert.ok(bundleName, "本番用JavaScript bundleが存在すること");
  const bundle = await readFile(
    new URL("../dist/assets/" + bundleName, import.meta.url),
    "utf8",
  );
  dom.window.eval(bundle);
  await waitFor(
    () => normalizedText(dom.window.document).includes("合格点65を"),
    "ホーム画面が表示されること",
  );
  await new Promise((resolve) => setTimeout(resolve, 30));
  return dom;
}

test("苦手を自分で登録し、まとめて復習し、再読み込み後も復元できる", async (t) => {
  const dom = await loadBuiltApp();
  t.after(() => dom.window.close());
  const document = dom.window.document;
  const sideNav = document.querySelector(".side-nav");
  assert.ok(sideNav);

  click(dom, findButton(sideNav, "問題演習"));
  await waitFor(
    () => normalizedText(document).includes("完全オリジナル 70問"),
    "問題演習の設定画面へ移動できること",
  );
  click(dom, findButton(document, "問の演習を始める"));
  const questionText = await waitFor(
    () => document.querySelector(".question-card > h1")?.textContent?.trim(),
    "問題が表示されること",
  );

  click(dom, findButton(document, "苦手に追加"));
  const saved = await waitFor(() => {
    const value = dom.window.localStorage.getItem(storageKey);
    if (!value) return null;
    const parsed = JSON.parse(value);
    return parsed.weakIds?.length === 1 ? value : null;
  }, "苦手IDが端末内へ保存されること");

  click(dom, findButton(sideNav, "苦手復習"));
  await waitFor(
    () => normalizedText(document).includes("1問を復習待ち"),
    "苦手復習画面に登録件数が表示されること",
  );
  assert.ok(normalizedText(document).includes(questionText));
  click(dom, findButton(document, "まとめて復習"));
  await waitFor(
    () => normalizedText(document).includes(questionText),
    "登録した問題だけの復習セッションを開始できること",
  );

  dom.window.close();
  const restoredDom = await loadBuiltApp(saved);
  t.after(() => restoredDom.window.close());
  const restoredDocument = restoredDom.window.document;
  const restoredNav = restoredDocument.querySelector(".side-nav");
  assert.ok(restoredNav);
  click(restoredDom, findButton(restoredNav, "苦手復習"));
  await waitFor(
    () => normalizedText(restoredDocument).includes("1問を復習待ち"),
    "再読み込み後も苦手問題が復元されること",
  );
  assert.ok(normalizedText(restoredDocument).includes(questionText));
});

test("模試は公開PBT配分の50問を作り、回答と締切を再読み込み後も保持する", async (t) => {
  const dom = await loadBuiltApp();
  t.after(() => dom.window.close());
  const document = dom.window.document;
  const sideNav = document.querySelector(".side-nav");
  assert.ok(sideNav);

  click(dom, findButton(sideNav, "模擬試験"));
  await waitFor(
    () => normalizedText(document).includes("公開PBT配分の模擬試験"),
    "模試の説明画面へ移動できること",
  );
  const startedAt = Date.now();
  click(dom, findButton(document, "模擬試験を開始する"));
  await waitFor(() => document.querySelector(".mock-running"), "模試が開始すること");

  const paletteToggle = findButton(document, "問題一覧");
  assert.equal(paletteToggle.getAttribute("aria-expanded"), "false");
  click(dom, paletteToggle);
  await waitFor(
    () => paletteToggle.getAttribute("aria-expanded") === "true",
    "スマホ用の問題一覧を展開できること",
  );

  const activeProgress = await waitFor(() => {
    const value = dom.window.localStorage.getItem(storageKey);
    if (!value) return null;
    const parsed = JSON.parse(value);
    return parsed.activeMock?.questionIds?.length === 50 ? parsed : null;
  }, "50問の模試セッションが保存されること");

  const distribution = Object.fromEntries(
    ["strategy", "management", "data", "algorithm", "computer", "internet", "application"].map(
      (category) => [
        category,
        activeProgress.activeMock.questionIds.filter((id) => id.startsWith(category + "-")).length,
      ],
    ),
  );
  assert.deepEqual(distribution, {
    strategy: 6,
    management: 6,
    data: 8,
    algorithm: 8,
    computer: 8,
    internet: 8,
    application: 6,
  });
  assert.ok(activeProgress.activeMock.deadline >= startedAt + 3_590_000);
  assert.ok(activeProgress.activeMock.deadline <= startedAt + 3_610_000);

  const firstOption = document.querySelector(".mock-question .option-button");
  assert.ok(firstOption);
  click(dom, firstOption);
  const saved = await waitFor(() => {
    const value = dom.window.localStorage.getItem(storageKey);
    if (!value) return null;
    const parsed = JSON.parse(value);
    return Object.keys(parsed.activeMock?.answers ?? {}).length === 1 ? value : null;
  }, "模試の回答が端末内へ保存されること");

  dom.window.close();
  const restoredDom = await loadBuiltApp(saved);
  t.after(() => restoredDom.window.close());
  const restoredDocument = restoredDom.window.document;
  const restoredNav = restoredDocument.querySelector(".side-nav");
  assert.ok(restoredNav);
  click(restoredDom, findButton(restoredNav, "模擬試験"));
  await waitFor(
    () => restoredDocument.querySelector(".mock-running"),
    "再読み込み後に進行中の模試を再開できること",
  );
  assert.equal(
    restoredDocument.querySelectorAll('.mock-question .option-button[aria-pressed="true"]').length,
    1,
  );
  assert.ok(normalizedText(restoredDocument).includes("1 / 50問 回答済み"));
});
