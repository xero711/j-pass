import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { QUESTION_CATEGORIES, questions } from "../lib/questions.ts";
import { examInfo, quickReferences, studyCategories } from "../lib/studyContent.ts";

test("70問が7領域に均等収録され、4択データが有効", () => {
  assert.equal(questions.length, 70);
  assert.equal(new Set(questions.map((question) => question.id)).size, questions.length);

  for (const category of QUESTION_CATEGORIES) {
    assert.equal(
      questions.filter((question) => question.category === category).length,
      10,
      category + " は10問であること",
    );
  }

  for (const question of questions) {
    assert.equal(question.options.length, 4);
    assert.equal(new Set(question.options).size, 4);
    assert.ok(question.correctIndex >= 0 && question.correctIndex <= 3);
    assert.ok(question.explanation.length >= 25);
    assert.ok(question.keyPoint.length >= 8);
  }
});

test("教材データと試験仕様が矛盾しない", () => {
  assert.equal(studyCategories.length, 7);
  assert.equal(studyCategories.reduce((sum, category) => sum + category.weight, 0), 100);
  assert.ok(studyCategories.every((category) => category.topics.length >= 5));
  assert.ok(studyCategories.every((category) => category.checklist.length === 5));
  assert.ok(quickReferences.length >= 20);
  assert.equal(examInfo.durationMinutes, 60);
  assert.equal(examInfo.passingPoints, 65);
  assert.equal(examInfo.totalPoints, 100);
  assert.equal(examInfo.questionCount, 50);
});

test("GitHub Pages用の静的成果物が生成される", async () => {
  const html = await readFile(new URL("../dist/index.html", import.meta.url), "utf8");
  assert.match(html, /<html lang="ja">/);
  assert.match(html, /J-PASS｜情報検定（J検）2級/);
  assert.match(html, /<div id="root"><\/div>/);
  assert.match(html, /assets\/index-[^"]+\.js/);
  assert.match(html, /assets\/index-[^"]+\.css/);
});
