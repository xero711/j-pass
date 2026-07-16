import { grade3Questions } from "./grade3Questions.ts";
import {
  grade3ExamInfo,
  grade3QuickReferences,
  grade3StudyCategories,
  grade3StudyPlans,
} from "./grade3StudyContent.ts";
import { questions as grade2Questions, type Question } from "./questions.ts";
import {
  examInfo as grade2ExamInfo,
  quickReferences as grade2QuickReferences,
  studyCategories as grade2StudyCategories,
  studyPlans as grade2StudyPlans,
  type ExamInfo,
  type QuickReference,
  type StudyCategory,
  type StudyPlan,
} from "./studyContent.ts";

export const EXAM_GRADES = ["2", "3"] as const;

export type ExamGrade = (typeof EXAM_GRADES)[number];

export interface ExamDataset {
  grade: ExamGrade;
  questions: Question[];
  studyCategories: StudyCategory[];
  studyPlans: StudyPlan[];
  quickReferences: QuickReference[];
  examInfo: ExamInfo;
}

export const examCatalog: Record<ExamGrade, ExamDataset> = {
  "2": {
    grade: "2",
    questions: grade2Questions,
    studyCategories: grade2StudyCategories,
    studyPlans: grade2StudyPlans,
    quickReferences: grade2QuickReferences,
    examInfo: grade2ExamInfo,
  },
  "3": {
    grade: "3",
    questions: grade3Questions,
    studyCategories: grade3StudyCategories,
    studyPlans: grade3StudyPlans,
    quickReferences: grade3QuickReferences,
    examInfo: grade3ExamInfo,
  },
};

export function isExamGrade(value: unknown): value is ExamGrade {
  return value === "2" || value === "3";
}

export function calculateMockScore(
  categoryScores: Record<string, { correct: number; total: number }>,
  dataset: ExamDataset,
) {
  return dataset.examInfo.mockBlueprint.reduce((total, section) => {
    const categoryScore = categoryScores[section.categoryId];
    if (!categoryScore?.total) return total;

    const correct = Math.max(0, Math.min(categoryScore.correct, categoryScore.total));
    return total + Math.round((correct / categoryScore.total) * section.maxPoints);
  }, 0);
}
