import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import { JSDOM } from "jsdom";

const storageKey = "jpass-progress-v2";
const legacyStorageKey = "jpass-progress-v1";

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

async function waitFor(predicate, message, timeoutMs = 3500) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const value = predicate();
    if (value) return value;
    await new Promise((resolve) => setTimeout(resolve, 15));
  }
  assert.fail(message);
}

async function loadBuiltApp(savedProgress, savedKey = storageKey, extraStorage = {}) {
  const dom = new JSDOM('<!doctype html><html lang="ja"><body><div id="root"></div></body></html>', {
    url: "http://localhost/",
    runScripts: "outside-only",
    pretendToBeVisual: true,
  });
  dom.window.scrollTo = () => {};
  dom.window.confirm = () => true;
  if (savedProgress) dom.window.localStorage.setItem(savedKey, savedProgress);
  for (const [key, value] of Object.entries(extraStorage)) {
    dom.window.localStorage.setItem(key, value);
  }

  const assetNames = await readdir(new URL("../dist/assets/", import.meta.url));
  const bundleName = assetNames.find((name) => /^index-.*\.js$/.test(name));
  assert.ok(bundleName, "本番用JavaScript bundleが存在すること");
  const bundle = await readFile(new URL("../dist/assets/" + bundleName, import.meta.url), "utf8");
  dom.window.eval(bundle);
  await waitFor(
    () => normalizedText(dom.window.document).includes("受験する級を選択"),
    "級選択を含むホーム画面が表示されること",
  );
  await new Promise((resolve) => setTimeout(resolve, 40));
  return dom;
}

function selectGrade(dom, document, grade) {
  const switcher = document.querySelector(".grade-options");
  assert.ok(switcher);
  click(dom, findButton(switcher, grade + "級"));
}

function gradeProgress(parsed, grade) {
  return parsed.progressByGrade?.[grade];
}

test("メインページで3級へ切り替え、級別進捗を分離して再読み込み後も保持する", async (t) => {
  const dom = await loadBuiltApp();
  t.after(() => dom.window.close());
  const document = dom.window.document;
  const sideNav = document.querySelector(".side-nav");
  assert.ok(sideNav);

  selectGrade(dom, document, "3");
  await waitFor(() => normalizedText(document).includes("合格点70を"), "3級ホームへ切り替わること");
  assert.match(document.title, /3級/);

  click(dom, findButton(sideNav, "問題演習"));
  await waitFor(
    () => normalizedText(document).includes("完全オリジナル 70問"),
    "3級の問題演習へ移動できること",
  );
  click(dom, findButton(document, "問の演習を始める"));
  await waitFor(() => document.querySelector(".question-card > h1"), "3級問題が表示されること");
  click(dom, findButton(document, "苦手に追加"));

  const savedThree = await waitFor(() => {
    const value = dom.window.localStorage.getItem(storageKey);
    if (!value) return null;
    const parsed = JSON.parse(value);
    return gradeProgress(parsed, "3")?.weakIds?.length === 1 ? value : null;
  }, "3級の苦手が級別領域へ保存されること");

  click(dom, findButton(sideNav, "ホーム"));
  await waitFor(() => document.querySelector(".grade-options"), "ホームへ戻ること");
  selectGrade(dom, document, "2");
  await waitFor(() => normalizedText(document).includes("合格点65を"), "2級ホームへ切り替わること");
  click(dom, findButton(sideNav, "苦手復習"));
  await waitFor(
    () => normalizedText(document).includes("苦手問題はまだありません"),
    "3級の苦手が2級へ混ざらないこと",
  );

  click(dom, findButton(sideNav, "ホーム"));
  await waitFor(() => document.querySelector(".grade-options"), "ホームへ戻れること");
  selectGrade(dom, document, "3");
  const savedSelectedThree = await waitFor(() => {
    const value = dom.window.localStorage.getItem(storageKey);
    return value && JSON.parse(value).selectedGrade === "3" ? value : null;
  }, "選択級が保存されること");
  dom.window.close();
  const restoredDom = await loadBuiltApp(savedSelectedThree);
  t.after(() => restoredDom.window.close());
  const restoredDocument = restoredDom.window.document;
  await waitFor(
    () => normalizedText(restoredDocument).includes("合格点70を"),
    "再読み込み後も3級が選択されること",
  );
  const restoredNav = restoredDocument.querySelector(".side-nav");
  assert.ok(restoredNav);
  click(restoredDom, findButton(restoredNav, "苦手復習"));
  await waitFor(
    () => normalizedText(restoredDocument).includes("1問を復習待ち"),
    "3級の苦手が復元されること",
  );
});

test("既存v1の2級記録を失わずv2へ移行する", async (t) => {
  const legacy = JSON.stringify({
    version: 1,
    answers: {},
    weakIds: ["strategy-01"],
    checklistIds: ["strategy:0"],
    dailyActivity: {},
    lastStudyDate: null,
    streak: 0,
    mockHistory: [],
    activeMock: null,
    settings: { examDate: "", dailyGoal: 10 },
  });
  const dom = await loadBuiltApp(legacy, legacyStorageKey);
  t.after(() => dom.window.close());
  const document = dom.window.document;
  const migrated = await waitFor(() => {
    const value = dom.window.localStorage.getItem(storageKey);
    if (!value) return null;
    const parsed = JSON.parse(value);
    return gradeProgress(parsed, "2")?.weakIds?.[0] === "strategy-01" ? parsed : null;
  }, "v1記録が2級へ移行されること");
  assert.equal(migrated.selectedGrade, "2");
  assert.deepEqual(gradeProgress(migrated, "3").weakIds, []);

  const sideNav = document.querySelector(".side-nav");
  assert.ok(sideNav);
  click(dom, findButton(sideNav, "苦手復習"));
  await waitFor(
    () => normalizedText(document).includes("1問を復習待ち"),
    "移行した苦手を画面で確認できること",
  );
});

test("v2記録が壊れていても既存v1の2級記録を復元する", async (t) => {
  const legacy = JSON.stringify({
    version: 1,
    answers: {},
    weakIds: ["strategy-01"],
    checklistIds: [],
    dailyActivity: {},
    lastStudyDate: null,
    streak: 0,
    mockHistory: [],
    activeMock: null,
    settings: { examDate: "", dailyGoal: 10 },
  });
  const dom = await loadBuiltApp(legacy, legacyStorageKey, { [storageKey]: "{broken-json" });
  t.after(() => dom.window.close());

  const migrated = await waitFor(() => {
    const value = dom.window.localStorage.getItem(storageKey);
    if (!value || value === "{broken-json") return null;
    const parsed = JSON.parse(value);
    return gradeProgress(parsed, "2")?.weakIds?.includes("strategy-01") ? parsed : null;
  }, "壊れたv2よりv1記録を優先して復元すること");

  assert.equal(migrated.selectedGrade, "2");
});

async function verifyMockPersistence({ grade, expectedCount, expectedMinutes, distribution }, t) {
  const dom = await loadBuiltApp();
  t.after(() => dom.window.close());
  const document = dom.window.document;
  const sideNav = document.querySelector(".side-nav");
  assert.ok(sideNav);
  if (grade === "3") {
    selectGrade(dom, document, "3");
    await waitFor(() => normalizedText(document).includes("合格点70を"), "3級へ切り替わること");
  }

  click(dom, findButton(sideNav, "模擬試験"));
  await waitFor(
    () => normalizedText(document).includes("公開PBT配分の模擬試験"),
    `${grade}級模試の説明画面へ移動できること`,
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

  const activeState = await waitFor(() => {
    const value = dom.window.localStorage.getItem(storageKey);
    if (!value) return null;
    const parsed = JSON.parse(value);
    const progress = gradeProgress(parsed, grade);
    return progress?.activeMock?.questionIds?.length === expectedCount ? { parsed, progress } : null;
  }, `${expectedCount}問の模試セッションが保存されること`);

  const ids = activeState.progress.activeMock.questionIds;
  const prefix = grade === "3" ? "g3-" : "";
  const actualDistribution = Object.fromEntries(
    Object.keys(distribution).map((category) => [
      category,
      ids.filter((id) => id.startsWith(prefix + category + "-")).length,
    ]),
  );
  assert.deepEqual(actualDistribution, distribution);
  assert.ok(activeState.progress.activeMock.deadline >= startedAt + expectedMinutes * 60_000 - 10_000);
  assert.ok(activeState.progress.activeMock.deadline <= startedAt + expectedMinutes * 60_000 + 10_000);

  const firstOption = document.querySelector(".mock-question .option-button");
  assert.ok(firstOption);
  click(dom, firstOption);
  const saved = await waitFor(() => {
    const value = dom.window.localStorage.getItem(storageKey);
    if (!value) return null;
    const parsed = JSON.parse(value);
    return Object.keys(gradeProgress(parsed, grade)?.activeMock?.answers ?? {}).length === 1
      ? value
      : null;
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
  assert.ok(normalizedText(restoredDocument).includes(`1 / ${expectedCount}問 回答済み`));
}

test("2級模試は50問・60分・公開PBT配分で保存と再開ができる", async (t) => {
  await verifyMockPersistence(
    {
      grade: "2",
      expectedCount: 50,
      expectedMinutes: 60,
      distribution: {
        strategy: 6,
        management: 6,
        data: 8,
        algorithm: 8,
        computer: 8,
        internet: 8,
        application: 6,
      },
    },
    t,
  );
});

test("3級模試は46問・40分・公開PBT配分で保存と再開ができる", async (t) => {
  await verifyMockPersistence(
    {
      grade: "3",
      expectedCount: 46,
      expectedMinutes: 40,
      distribution: {
        expression: 6,
        pcBasics: 7,
        internetBasics: 6,
        internetUse: 7,
        deviceOperation: 8,
        society: 6,
        morals: 6,
      },
    },
    t,
  );
});
