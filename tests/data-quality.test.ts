import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { EXAM_GRADES, calculateMockScore, examCatalog } from "../lib/examCatalog.ts";
import {
  GRADE2_QUESTION_CATEGORIES,
  GRADE3_QUESTION_CATEGORIES,
} from "../lib/questions.ts";

const categoriesByGrade = {
  "2": GRADE2_QUESTION_CATEGORIES,
  "3": GRADE3_QUESTION_CATEGORIES,
} as const;

test("2級・3級とも7領域×10問の有効なオリジナル4択を収録する", () => {
  const allIds: string[] = [];

  for (const grade of EXAM_GRADES) {
    const dataset = examCatalog[grade];
    const categoryIds = categoriesByGrade[grade];
    assert.equal(dataset.questions.length, 70, `${grade}級は70問であること`);
    assert.equal(new Set(dataset.questions.map((question) => question.id)).size, 70);

    for (const category of categoryIds) {
      assert.equal(
        dataset.questions.filter((question) => question.category === category).length,
        10,
        `${grade}級 ${category} は10問であること`,
      );
    }

    for (const question of dataset.questions) {
      allIds.push(question.id);
      assert.equal(question.options.length, 4);
      assert.equal(new Set(question.options).size, 4);
      assert.ok(question.correctIndex >= 0 && question.correctIndex <= 3);
      assert.ok(question.explanation.length >= 25, question.id + " の解説が十分であること");
      assert.ok(question.keyPoint.length >= 8, question.id + " の要点が十分であること");
    }
  }

  assert.equal(new Set(allIds).size, allIds.length, "級をまたいで問題IDが重複しないこと");
});

test("級別教材・公式試験仕様・模試blueprintが整合する", () => {
  for (const grade of EXAM_GRADES) {
    const { examInfo, quickReferences, questions, studyCategories, studyPlans } = examCatalog[grade];
    assert.equal(studyCategories.length, 7);
    assert.equal(studyCategories.reduce((sum, category) => sum + category.weight, 0), 100);
    assert.ok(studyCategories.every((category) => category.topics.length >= 5));
    assert.ok(studyCategories.every((category) => category.checklist.length === 5));
    assert.ok(quickReferences.length >= 20);
    assert.deepEqual(studyPlans.map((plan) => plan.days), [7, 14, 30]);

    assert.equal(
      examInfo.mockBlueprint.reduce((sum, section) => sum + section.questionCount, 0),
      examInfo.questionCount,
    );
    assert.equal(
      examInfo.mockBlueprint.reduce((sum, section) => sum + section.maxPoints, 0),
      examInfo.totalPoints,
    );
    for (const section of examInfo.mockBlueprint) {
      assert.ok(
        questions.filter((question) => question.category === section.categoryId).length >=
          section.questionCount,
      );
      assert.equal(
        studyCategories.find((category) => category.id === section.categoryId)?.weight,
        section.maxPoints,
      );
    }
  }

  assert.equal(examCatalog["2"].examInfo.durationMinutes, 60);
  assert.equal(examCatalog["2"].examInfo.passingPoints, 65);
  assert.equal(examCatalog["2"].examInfo.questionCount, 50);
  assert.equal(examCatalog["3"].examInfo.durationMinutes, 40);
  assert.equal(examCatalog["3"].examInfo.passingPoints, 70);
  assert.equal(examCatalog["3"].examInfo.questionCount, 46);
});

test("級ごとの領域配点で模試を0〜100点に換算する", () => {
  for (const grade of EXAM_GRADES) {
    const dataset = examCatalog[grade];
    const perfect = Object.fromEntries(
      dataset.examInfo.mockBlueprint.map((section) => [
        section.categoryId,
        { correct: section.questionCount, total: section.questionCount },
      ]),
    );
    const zero = Object.fromEntries(
      dataset.examInfo.mockBlueprint.map((section) => [
        section.categoryId,
        { correct: 0, total: section.questionCount },
      ]),
    );

    assert.equal(calculateMockScore(perfect, dataset), 100);
    assert.equal(calculateMockScore(zero, dataset), 0);
  }

  const grade3 = examCatalog["3"];
  const oneCorrectPerSection = Object.fromEntries(
    grade3.examInfo.mockBlueprint.map((section) => [
      section.categoryId,
      { correct: 1, total: section.questionCount },
    ]),
  );
  assert.equal(calculateMockScore(oneCorrectPerSection, grade3), 14);
});

test("GitHub Pages用の静的成果物が2級・3級対応で生成される", async () => {
  const html = await readFile(new URL("../dist/index.html", import.meta.url), "utf8");
  assert.match(html, /<html lang="ja">/);
  assert.match(html, /J-PASS｜情報検定（J検）2級・3級/);
  assert.match(html, /<div id="root"><\/div>/);
  assert.match(html, /assets\/index-[^"]+\.js/);
  assert.match(html, /assets\/index-[^"]+\.css/);
});
