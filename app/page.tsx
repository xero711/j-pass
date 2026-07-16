"use client";

import {
  createContext,
  type CSSProperties,
  useCallback,
  useEffect,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  EXAM_GRADES,
  calculateMockScore,
  examCatalog,
  isExamGrade,
  type ExamDataset,
  type ExamGrade,
} from "@/lib/examCatalog";
import type { Question, QuestionCategory } from "@/lib/questions";
import type { StudyCategory, StudyPlan } from "@/lib/studyContent";

type TabId = "home" | "learn" | "practice" | "weak" | "mock";

const ExamDataContext = createContext<ExamDataset>(examCatalog["2"]);

function useExamData() {
  return useContext(ExamDataContext);
}

type AnswerRecord = {
  attempts: number;
  correct: number;
  lastAnsweredAt: string;
};

type MockResult = {
  id: string;
  completedAt: string;
  score: number;
  correctCount: number;
  categoryScores: Record<string, { correct: number; total: number }>;
};

type ActiveMockSession = {
  id: string;
  questionIds: string[];
  answers: Record<string, number>;
  current: number;
  deadline: number;
  startedAt: string;
};

type ProgressState = {
  version: 1;
  answers: Record<string, AnswerRecord>;
  weakIds: string[];
  checklistIds: string[];
  dailyActivity: Record<string, number>;
  lastStudyDate: string | null;
  streak: number;
  mockHistory: MockResult[];
  activeMock: ActiveMockSession | null;
  settings: {
    examDate: string;
    dailyGoal: number;
  };
};

type AppProgressState = {
  version: 2;
  selectedGrade: ExamGrade;
  progressByGrade: Record<ExamGrade, ProgressState>;
};

type AnswerOutcome = {
  questionId: string;
  correct: boolean;
  selectedIndex: number | null;
};

const STORAGE_KEY = "jpass-progress-v2";
const LEGACY_STORAGE_KEY = "jpass-progress-v1";
const EMPTY_MOCK_ANSWERS: Record<string, number> = {};
const NAV_ITEMS: Array<{ id: TabId; label: string; icon: string }> = [
  { id: "home", label: "ホーム", icon: "⌂" },
  { id: "learn", label: "要点学習", icon: "▤" },
  { id: "practice", label: "問題演習", icon: "✎" },
  { id: "weak", label: "苦手復習", icon: "↺" },
  { id: "mock", label: "模擬試験", icon: "◇" },
];

function createEmptyProgress(): ProgressState {
  return {
    version: 1,
    answers: {},
    weakIds: [],
    checklistIds: [],
    dailyActivity: {},
    lastStudyDate: null,
    streak: 0,
    mockHistory: [],
    activeMock: null,
    settings: {
      examDate: "",
      dailyGoal: 10,
    },
  };
}

function createEmptyAppState(): AppProgressState {
  return {
    version: 2,
    selectedGrade: "2",
    progressByGrade: {
      "2": createEmptyProgress(),
      "3": createEmptyProgress(),
    },
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseStoredJson(value: string | null) {
  if (!value) return null;
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return null;
  }
}

function normalizeProgress(value: unknown, dataset: ExamDataset): ProgressState {
  const { examInfo, questions, studyCategories } = dataset;
  const validQuestionIds = new Set(questions.map((question) => question.id));
  const validChecklistIds = new Set(
    studyCategories.flatMap((category) =>
      category.checklist.map((_, index) => category.id + ":" + index),
    ),
  );
  const emptyProgress = createEmptyProgress();
  if (!isObject(value) || value.version !== 1) {
    return emptyProgress;
  }

  const answers: Record<string, AnswerRecord> = {};
  if (isObject(value.answers)) {
    Object.entries(value.answers).forEach(([id, rawRecord]) => {
      if (!validQuestionIds.has(id) || !isObject(rawRecord)) return;
      const attempts = Number(rawRecord.attempts);
      const correct = Number(rawRecord.correct);
      const lastAnsweredAt = rawRecord.lastAnsweredAt;
      if (
        !Number.isInteger(attempts) ||
        attempts < 0 ||
        !Number.isInteger(correct) ||
        correct < 0 ||
        correct > attempts ||
        typeof lastAnsweredAt !== "string" ||
        Number.isNaN(Date.parse(lastAnsweredAt))
      ) {
        return;
      }
      answers[id] = { attempts, correct, lastAnsweredAt };
    });
  }

  const weakIds = Array.isArray(value.weakIds)
    ? value.weakIds.filter(
        (id): id is string => typeof id === "string" && validQuestionIds.has(id),
      )
    : [];
  const checklistIds = Array.isArray(value.checklistIds)
    ? value.checklistIds.filter(
        (id): id is string => typeof id === "string" && validChecklistIds.has(id),
      )
    : [];

  const dailyActivity: Record<string, number> = {};
  if (isObject(value.dailyActivity)) {
    Object.entries(value.dailyActivity).forEach(([date, count]) => {
      const numericCount = Number(count);
      if (/^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isInteger(numericCount) && numericCount >= 0) {
        dailyActivity[date] = numericCount;
      }
    });
  }

  const mockHistory: MockResult[] = Array.isArray(value.mockHistory)
    ? value.mockHistory
        .filter((item): item is Record<string, unknown> => isObject(item))
        .filter(
          (item) =>
            typeof item.id === "string" &&
            typeof item.completedAt === "string" &&
            Number.isFinite(Number(item.score)) &&
            Number.isFinite(Number(item.correctCount)),
        )
        .slice(0, 10)
        .map((item) => ({
          id: String(item.id),
          completedAt: String(item.completedAt),
          score: Number(item.score),
          correctCount: Number(item.correctCount),
          categoryScores: isObject(item.categoryScores)
            ? (item.categoryScores as Record<string, { correct: number; total: number }>)
            : {},
        }))
    : [];

  let activeMock: ActiveMockSession | null = null;
  if (isObject(value.activeMock)) {
    const questionIds = Array.isArray(value.activeMock.questionIds)
      ? value.activeMock.questionIds.filter(
          (id): id is string => typeof id === "string" && validQuestionIds.has(id),
        )
      : [];
    const deadline = Number(value.activeMock.deadline);
    const hasValidDistribution = examInfo.mockBlueprint.every(
      (blueprint) =>
        questionIds.filter(
          (id) => questions.find((question) => question.id === id)?.category === blueprint.categoryId,
        ).length === blueprint.questionCount,
    );
    if (
      typeof value.activeMock.id === "string" &&
      typeof value.activeMock.startedAt === "string" &&
      questionIds.length === examInfo.questionCount &&
      new Set(questionIds).size === questionIds.length &&
      hasValidDistribution &&
      Number.isFinite(deadline)
    ) {
      const storedAnswers: Record<string, number> = {};
      if (isObject(value.activeMock.answers)) {
        Object.entries(value.activeMock.answers).forEach(([id, selected]) => {
          const option = Number(selected);
          if (questionIds.includes(id) && Number.isInteger(option) && option >= 0 && option <= 3) {
            storedAnswers[id] = option;
          }
        });
      }
      activeMock = {
        id: value.activeMock.id,
        questionIds,
        answers: storedAnswers,
        current: Math.max(
          0,
          Math.min(questionIds.length - 1, Math.trunc(Number(value.activeMock.current) || 0)),
        ),
        deadline,
        startedAt: value.activeMock.startedAt,
      };
    }
  }

  const settings = isObject(value.settings) ? value.settings : {};
  const examDate =
    typeof settings.examDate === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(settings.examDate) &&
    !Number.isNaN(Date.parse(settings.examDate + "T00:00:00"))
      ? settings.examDate
      : "";
  const dailyGoal = [5, 10, 20, 30].includes(Number(settings.dailyGoal))
    ? Number(settings.dailyGoal)
    : emptyProgress.settings.dailyGoal;

  return {
    version: 1,
    answers,
    weakIds: Array.from(new Set(weakIds)),
    checklistIds: Array.from(new Set(checklistIds)),
    dailyActivity,
    lastStudyDate: typeof value.lastStudyDate === "string" ? value.lastStudyDate : null,
    streak: Number.isInteger(Number(value.streak)) ? Math.max(0, Number(value.streak)) : 0,
    mockHistory,
    activeMock,
    settings: { examDate, dailyGoal },
  };
}

function normalizeAppState(value: unknown, legacyValue: unknown): AppProgressState {
  if (isObject(value) && value.version === 2 && isObject(value.progressByGrade)) {
    return {
      version: 2,
      selectedGrade: isExamGrade(value.selectedGrade) ? value.selectedGrade : "2",
      progressByGrade: {
        "2": normalizeProgress(value.progressByGrade["2"], examCatalog["2"]),
        "3": normalizeProgress(value.progressByGrade["3"], examCatalog["3"]),
      },
    };
  }

  const emptyState = createEmptyAppState();
  return {
    ...emptyState,
    progressByGrade: {
      ...emptyState.progressByGrade,
      "2": normalizeProgress(legacyValue, examCatalog["2"]),
    },
  };
}

const CATEGORY_ICONS: Record<QuestionCategory, string> = {
  strategy: "戦",
  management: "管",
  data: "数",
  algorithm: "解",
  computer: "機",
  internet: "網",
  application: "活",
  expression: "表",
  pcBasics: "基",
  internetBasics: "接",
  internetUse: "利",
  deviceOperation: "操",
  society: "社",
  morals: "倫",
};

function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

function nextStreak(previousDate: string | null, currentStreak: number) {
  const today = localDateKey();
  if (previousDate === today) return currentStreak;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return previousDate === localDateKey(yesterday) ? currentStreak + 1 : 1;
}

function shuffle<T>(items: T[]) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

function createMockQuestions(dataset: ExamDataset) {
  return dataset.examInfo.mockBlueprint.flatMap((blueprint) =>
    shuffle(
      dataset.questions.filter((question) => question.category === blueprint.categoryId),
    ).slice(0, blueprint.questionCount),
  );
}

function recommendedPlan(daysUntil: number | null, studyPlans: StudyPlan[]) {
  if (daysUntil !== null && daysUntil < 0) return null;
  if (daysUntil === null || daysUntil >= 30) return studyPlans.find((plan) => plan.days === 30) ?? null;
  if (daysUntil >= 14) return studyPlans.find((plan) => plan.days === 14) ?? null;
  return studyPlans.find((plan) => plan.days === 7) ?? null;
}

function accentStyle(category: StudyCategory): CSSProperties {
  return {
    "--category-color": category.color,
    "--category-soft": category.accent,
  } as CSSProperties;
}

function formatPercent(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

function getDaysUntil(dateString: string) {
  if (!dateString) return null;
  const target = new Date(dateString + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / 86_400_000);
}

function Logo() {
  const { examInfo } = useExamData();
  return (
    <div className="brand" aria-label={`J-PASS ${examInfo.level}`}>
      <span className="brand-mark" aria-hidden="true">
        J
      </span>
      <span className="brand-copy">
        <strong>J-PASS</strong>
        <small>J検{examInfo.level} 合格トレーニング</small>
      </span>
    </div>
  );
}

function Navigation({
  activeTab,
  onChange,
  mobile = false,
}: {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
  mobile?: boolean;
}) {
  return (
    <nav className={mobile ? "mobile-nav" : "side-nav"} aria-label="メインメニュー">
      {NAV_ITEMS.map((item) => (
        <button
          className={activeTab === item.id ? "nav-item is-active" : "nav-item"}
          key={item.id}
          onClick={() => onChange(item.id)}
          type="button"
          aria-current={activeTab === item.id ? "page" : undefined}
        >
          <span className="nav-icon" aria-hidden="true">
            {item.icon}
          </span>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [appState, setAppState] = useState<AppProgressState>(createEmptyAppState);
  const [hydrated, setHydrated] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsDialogRef = useRef<HTMLElement>(null);
  const settingsTriggerRef = useRef<HTMLElement | null>(null);
  const selectedGrade = appState.selectedGrade;
  const examData = examCatalog[selectedGrade];
  const progress = appState.progressByGrade[selectedGrade];

  const updateCurrentProgress = useCallback(
    (updater: (previous: ProgressState) => ProgressState) => {
      setAppState((previous) => {
        const grade = previous.selectedGrade;
        return {
          ...previous,
          progressByGrade: {
            ...previous.progressByGrade,
            [grade]: updater(previous.progressByGrade[grade]),
          },
        };
      });
    },
    [],
  );

  const navigateTo = useCallback((tab: TabId) => {
    setActiveTab(tab);
    window.requestAnimationFrame(() => {
      const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
      document.getElementById("main-content")?.focus({ preventScroll: true });
    });
  }, []);

  const openSettings = useCallback(() => {
    settingsTriggerRef.current = document.activeElement as HTMLElement | null;
    setSettingsOpen(true);
  }, []);

  const closeSettings = useCallback(() => {
    setSettingsOpen(false);
    window.setTimeout(() => settingsTriggerRef.current?.focus(), 0);
  }, []);

  const selectGrade = useCallback((grade: ExamGrade) => {
    setAppState((previous) => ({ ...previous, selectedGrade: grade }));
    setActiveTab("home");
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      document.getElementById("main-content")?.focus({ preventScroll: true });
    });
  }, []);

  useEffect(() => {
    const loadTimer = window.setTimeout(() => {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        const legacyStored = window.localStorage.getItem(LEGACY_STORAGE_KEY);
        setAppState(
          normalizeAppState(
            parseStoredJson(stored),
            parseStoredJson(legacyStored),
          ),
        );
      } catch {
        setAppState(createEmptyAppState());
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(loadTimer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch (error) {
      console.warn("学習記録を端末に保存できませんでした。", error);
    }
  }, [appState, hydrated]);

  useEffect(() => {
    document.title = `J-PASS｜情報検定（J検）${examData.examInfo.level} 合格トレーニング`;
  }, [examData.examInfo.level]);

  useEffect(() => {
    if (!settingsOpen) return;
    const dialog = settingsDialogRef.current;
    if (!dialog) return;
    const backgroundItems = Array.from(
      document.querySelectorAll<HTMLElement>(".sidebar, .main-column, .mobile-nav"),
    );
    const previousOverflow = document.body.style.overflow;
    backgroundItems.forEach((item) => {
      item.inert = true;
    });
    document.body.style.overflow = "hidden";
    const focusable = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href]',
      ),
    );
    focusable[0]?.focus();

    const handleDialogKeys = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeSettings();
        return;
      }
      if (event.key !== "Tab" || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleDialogKeys);
    return () => {
      document.removeEventListener("keydown", handleDialogKeys);
      backgroundItems.forEach((item) => {
        item.inert = false;
      });
      document.body.style.overflow = previousOverflow;
    };
  }, [closeSettings, settingsOpen]);

  const recordAnswers = useCallback(
    (outcomes: AnswerOutcome[], mockResult?: Omit<MockResult, "id" | "completedAt">) => {
      if (!outcomes.length && !mockResult) return;
      updateCurrentProgress((previous) => {
        const now = new Date().toISOString();
        const today = localDateKey();
        const answers = { ...previous.answers };
        const weakIds = new Set(previous.weakIds);

        outcomes.forEach((outcome) => {
          const current = answers[outcome.questionId] ?? {
            attempts: 0,
            correct: 0,
            lastAnsweredAt: now,
          };
          answers[outcome.questionId] = {
            attempts: current.attempts + 1,
            correct: current.correct + (outcome.correct ? 1 : 0),
            lastAnsweredAt: now,
          };
          if (!outcome.correct) weakIds.add(outcome.questionId);
        });

        const nextMockHistory = mockResult
          ? [
              {
                ...mockResult,
                id: String(Date.now()),
                completedAt: now,
              },
              ...previous.mockHistory,
            ].slice(0, 10)
          : previous.mockHistory;

        return {
          ...previous,
          answers,
          weakIds: Array.from(weakIds),
          dailyActivity: {
            ...previous.dailyActivity,
            [today]: (previous.dailyActivity[today] ?? 0) + outcomes.length,
          },
          lastStudyDate: outcomes.length ? today : previous.lastStudyDate,
          streak: outcomes.length
            ? nextStreak(previous.lastStudyDate, previous.streak)
            : previous.streak,
          mockHistory: nextMockHistory,
        };
      });
    },
    [updateCurrentProgress],
  );

  const toggleWeak = useCallback((questionId: string) => {
    updateCurrentProgress((previous) => {
      const weakIds = new Set(previous.weakIds);
      if (weakIds.has(questionId)) weakIds.delete(questionId);
      else weakIds.add(questionId);
      return { ...previous, weakIds: Array.from(weakIds) };
    });
  }, [updateCurrentProgress]);

  const toggleChecklist = useCallback((checkId: string) => {
    updateCurrentProgress((previous) => {
      const checklistIds = new Set(previous.checklistIds);
      if (checklistIds.has(checkId)) checklistIds.delete(checkId);
      else checklistIds.add(checkId);
      return { ...previous, checklistIds: Array.from(checklistIds) };
    });
  }, [updateCurrentProgress]);

  const updateSettings = useCallback((settings: ProgressState["settings"]) => {
    updateCurrentProgress((previous) => ({ ...previous, settings }));
  }, [updateCurrentProgress]);

  const saveActiveMock = useCallback((activeMock: ActiveMockSession | null) => {
    updateCurrentProgress((previous) => ({ ...previous, activeMock }));
  }, [updateCurrentProgress]);

  const clearProgress = useCallback(() => {
    if (!window.confirm(`${examData.examInfo.level}の学習記録・苦手リスト・模試履歴を削除しますか？`)) return;
    updateCurrentProgress(() => createEmptyProgress());
    closeSettings();
  }, [closeSettings, examData.examInfo.level, updateCurrentProgress]);

  const exportProgress = useCallback(() => {
    const blob = new Blob([JSON.stringify(appState, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "jpass-progress-all-" + localDateKey() + ".json";
    anchor.click();
    URL.revokeObjectURL(url);
  }, [appState]);

  return (
    <ExamDataContext.Provider value={examData}>
    <div className="app-shell" data-grade={selectedGrade}>
      <aside className="sidebar">
        <Logo />
        <Navigation activeTab={activeTab} onChange={navigateTo} />
        <div className="sidebar-exam">
          <span className="eyebrow">合格ライン</span>
          <strong>{examData.examInfo.passingPoints} / {examData.examInfo.totalPoints}点</strong>
          <p>{examData.examInfo.durationMinutes}分。公開PBTの配点を目安に、{examData.examInfo.targetPoints}点を目指そう。</p>
        </div>
        <button className="settings-button" type="button" onClick={openSettings}>
          <span aria-hidden="true">⚙</span> 学習設定
        </button>
      </aside>

      <div className="main-column">
        <header className="mobile-header">
          <Logo />
          <div className="mobile-header-actions">
            <span className="mobile-streak" aria-label={"連続学習 " + progress.streak + "日"}>
              <span aria-hidden="true">◇</span>{progress.streak}日
            </span>
            <button
              className="icon-button"
              type="button"
              onClick={openSettings}
              aria-label="学習設定を開く"
            >
              ⚙
            </button>
          </div>
        </header>
        {progress.activeMock && activeTab !== "mock" && (
          <div className="active-mock-banner" role="status">
            <span><i aria-hidden="true" /> {examData.examInfo.level}の模擬試験は進行中です。別画面でも制限時間は進みます。</span>
            <button type="button" onClick={() => navigateTo("mock")}>模試を再開 →</button>
          </div>
        )}
        <main id="main-content" className="main-content" tabIndex={-1}>
          {activeTab === "home" && (
            <Dashboard
              progress={progress}
              selectedGrade={selectedGrade}
              onSelectGrade={selectGrade}
              onNavigate={navigateTo}
              onOpenSettings={openSettings}
            />
          )}
          {activeTab === "learn" && (
            <LearnView
              key={selectedGrade}
              progress={progress}
              onToggleChecklist={toggleChecklist}
              initialPlanDays={
                recommendedPlan(
                  getDaysUntil(progress.settings.examDate),
                  examData.studyPlans,
                )?.days ?? 30
              }
            />
          )}
          {activeTab === "practice" && (
            <PracticeView
              key={selectedGrade}
              progress={progress}
              onRecord={recordAnswers}
              onToggleWeak={toggleWeak}
            />
          )}
          {activeTab === "weak" && (
            <WeakView
              key={selectedGrade}
              progress={progress}
              onRecord={recordAnswers}
              onToggleWeak={toggleWeak}
            />
          )}
          {activeTab === "mock" && (
            <MockView
              key={selectedGrade}
              progress={progress}
              onRecord={recordAnswers}
              onNavigate={navigateTo}
              onSaveActiveMock={saveActiveMock}
            />
          )}
        </main>
      </div>

      <Navigation activeTab={activeTab} onChange={navigateTo} mobile />

      {settingsOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={closeSettings}>
          <section
            ref={settingsDialogRef}
            className="settings-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <span className="eyebrow">SETTINGS</span>
                <h2 id="settings-title">{examData.examInfo.level}の学習設定</h2>
              </div>
              <button
                className="icon-button"
                type="button"
                onClick={closeSettings}
                aria-label="閉じる"
              >
                ×
              </button>
            </div>
            <label className="field-label">
              試験予定日
              <input
                type="date"
                value={progress.settings.examDate}
                onChange={(event) =>
                  updateSettings({ ...progress.settings, examDate: event.target.value })
                }
              />
            </label>
            <label className="field-label">
              1日の目標問題数
              <select
                value={progress.settings.dailyGoal}
                onChange={(event) =>
                  updateSettings({
                    ...progress.settings,
                    dailyGoal: Number(event.target.value),
                  })
                }
              >
                <option value={5}>5問</option>
                <option value={10}>10問</option>
                <option value={20}>20問</option>
                <option value={30}>30問</option>
              </select>
            </label>
            <div className="privacy-note">
              <span aria-hidden="true">✓</span>
              <p>
                学習記録は級ごとに端末内ストレージへ保存します。外部サーバーには送信しません。
              </p>
            </div>
            <div className="modal-actions">
              <button className="button secondary" type="button" onClick={exportProgress}>
                記録を書き出す
              </button>
              <button className="button danger-ghost" type="button" onClick={clearProgress}>
                {examData.examInfo.level}の記録をリセット
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
    </ExamDataContext.Provider>
  );
}

function Dashboard({
  progress,
  selectedGrade,
  onSelectGrade,
  onNavigate,
  onOpenSettings,
}: {
  progress: ProgressState;
  selectedGrade: ExamGrade;
  onSelectGrade: (grade: ExamGrade) => void;
  onNavigate: (tab: TabId) => void;
  onOpenSettings: () => void;
}) {
  const { examInfo, questions, studyCategories, studyPlans } = useExamData();
  const totals = useMemo(() => {
    const records = Object.values(progress.answers);
    const attempts = records.reduce((sum, record) => sum + record.attempts, 0);
    const correct = records.reduce((sum, record) => sum + record.correct, 0);
    return { attempts, correct, accuracy: attempts ? (correct / attempts) * 100 : 0 };
  }, [progress.answers]);

  const categoryStats = useMemo(
    () =>
      studyCategories.map((category) => {
        const categoryQuestions = questions.filter((question) => question.category === category.id);
        const records = categoryQuestions
          .map((question) => progress.answers[question.id])
          .filter(Boolean);
        const attempts = records.reduce((sum, record) => sum + record.attempts, 0);
        const correct = records.reduce((sum, record) => sum + record.correct, 0);
        const coverage = (records.length / categoryQuestions.length) * 100;
        const accuracy = attempts ? (correct / attempts) * 100 : 0;
        const checklist =
          (category.checklist.filter((_, index) =>
            progress.checklistIds.includes(category.id + ":" + index),
          ).length /
            category.checklist.length) *
          100;
        return {
          category,
          coverage,
          accuracy,
          mastery: attempts
            ? accuracy * 0.62 + coverage * 0.23 + checklist * 0.15
            : checklist * 0.25,
        };
      }),
    [progress.answers, progress.checklistIds, questions, studyCategories],
  );

  const today = localDateKey();
  const answeredToday = progress.dailyActivity[today] ?? 0;
  const dailyPercent = Math.min(100, (answeredToday / progress.settings.dailyGoal) * 100);
  const daysUntil = getDaysUntil(progress.settings.examDate);
  const uniqueAnswered = Object.keys(progress.answers).length;
  const coveredCategories = categoryStats.filter((stat) => stat.coverage > 0).length;
  const forecast =
    uniqueAnswered >= 10 && coveredCategories >= 3
      ? Math.round(
          categoryStats.reduce((sum, stat) => {
            const confidence = Math.min(1, stat.coverage / 50);
            const estimated = 50 + (stat.accuracy - 50) * confidence;
            return sum + estimated * (stat.category.weight / 100);
          }, 0),
        )
      : null;
  const weakest = [...categoryStats].sort((a, b) => a.mastery - b.mastery)[0];
  const latestMock = progress.mockHistory[0];
  const plan = recommendedPlan(daysUntil, studyPlans);

  return (
    <div className="view-stack">
      <section className="grade-switcher" aria-labelledby="grade-switcher-title">
        <div className="grade-switcher-copy">
          <span className="eyebrow">SELECT YOUR EXAM</span>
          <div>
            <h2 id="grade-switcher-title">受験する級を選択</h2>
            <p>教材・問題・苦手・模試記録は級ごとに分けて保存されます。</p>
          </div>
        </div>
        <div className="grade-options" aria-label="受験級">
          {EXAM_GRADES.map((grade) => {
            const option = examCatalog[grade].examInfo;
            return (
              <button
                key={grade}
                className={selectedGrade === grade ? "grade-option is-active" : "grade-option"}
                type="button"
                aria-pressed={selectedGrade === grade}
                onClick={() => onSelectGrade(grade)}
              >
                <span>{grade}<small>級</small></span>
                <strong>{option.durationMinutes}分 / 合格{option.passingPoints}点</strong>
                <small>{grade === "3" ? "ITリテラシーの基礎" : "情報活用力を実践へ"}</small>
              </button>
            );
          })}
        </div>
      </section>
      <section className="hero-panel">
        <div className="hero-copy">
          <span className="pill pill-light">情報活用試験 {examInfo.level}</span>
          <h1>
            合格点{examInfo.passingPoints}を、
            <br />
            <em>偶然ではなく実力で。</em>
          </h1>
          <p>
            {studyCategories.length}領域を「理解する → 解く → 苦手だけ戻る」の順で反復。
            今日の{progress.settings.dailyGoal}問から、合格できる状態をつくろう。
          </p>
          <div className="hero-actions">
            <button className="button primary warm" type="button" onClick={() => onNavigate("practice")}>
              今日の演習を始める <span aria-hidden="true">→</span>
            </button>
            <button className="text-button light" type="button" onClick={() => onNavigate("learn")}>
              まず要点を学ぶ
            </button>
          </div>
        </div>
        <div className="hero-score">
          <div
            className="score-ring"
            style={{ "--score": (forecast ?? 0) + "%" } as CSSProperties}
            aria-label={forecast === null ? "演習目安は3領域10問回答後に表示" : "演習スコア目安 " + forecast + "点"}
          >
            <div>
              <span>演習スコア目安</span>
              <strong>{forecast === null ? "—" : forecast}</strong>
              <small>/ 100</small>
            </div>
          </div>
          <p>
            {forecast === null
              ? "3領域以上・10問解くと目安を表示します"
              : forecast >= examInfo.targetPoints
                ? "好調。模試で本番の得点を確かめよう"
                : forecast >= examInfo.passingPoints
                  ? `${examInfo.passingPoints}点相当の目安。模試で再確認しよう`
                  : "演習結果の目安。苦手から整えよう"}
          </p>
        </div>
      </section>

      <section className="metric-grid" aria-label="学習サマリー">
        <article className="metric-card">
          <span className="metric-icon coral" aria-hidden="true">
            ↗
          </span>
          <div>
            <span>総回答数</span>
            <strong>{totals.attempts}<small> 問</small></strong>
          </div>
          <small className="metric-note">正答 {totals.correct}問</small>
        </article>
        <article className="metric-card">
          <span className="metric-icon mint" aria-hidden="true">
            ◎
          </span>
          <div>
            <span>正答率</span>
            <strong>{totals.attempts ? formatPercent(totals.accuracy) : "—"}<small> %</small></strong>
          </div>
          <small className="metric-note">目標 {examInfo.targetPoints}%以上</small>
        </article>
        <article className="metric-card">
          <span className="metric-icon yellow" aria-hidden="true">
            ↺
          </span>
          <div>
            <span>苦手問題</span>
            <strong>{progress.weakIds.length}<small> 問</small></strong>
          </div>
          <button className="mini-link" type="button" onClick={() => onNavigate("weak")}>
            復習する
          </button>
        </article>
        <article className="metric-card">
          <span className="metric-icon navy" aria-hidden="true">
            ◇
          </span>
          <div>
            <span>連続学習</span>
            <strong>{progress.streak}<small> 日</small></strong>
          </div>
          <small className="metric-note">{progress.streak ? "その調子！" : "今日から開始"}</small>
        </article>
      </section>

      <div className="dashboard-grid">
        <section className="content-card daily-card">
          <div className="section-heading compact">
            <div>
              <span className="eyebrow">TODAY</span>
              <h2>今日のミッション</h2>
            </div>
            <span className="fraction">
              {answeredToday} / {progress.settings.dailyGoal}問
            </span>
          </div>
          <div className="progress-track" aria-hidden="true">
            <span style={{ width: dailyPercent + "%" }} />
          </div>
          <div className="mission-row">
            <div className="mission-badge">{progress.settings.dailyGoal}</div>
            <div>
              <strong>ランダム演習で知識を定着</strong>
              <p>全{studyCategories.length}領域からバランスよく出題します。</p>
            </div>
            <button className="button primary small" type="button" onClick={() => onNavigate("practice")}>
              始める
            </button>
          </div>
          {progress.weakIds.length > 0 && (
            <div className="mission-row secondary-mission">
              <div className="mission-badge weak">↺</div>
              <div>
                <strong>苦手を3問だけ解き直す</strong>
                <p>間違えた直後の復習が最も効果的です。</p>
              </div>
              <button className="button ghost small" type="button" onClick={() => onNavigate("weak")}>
                復習
              </button>
            </div>
          )}
        </section>

        <section className="content-card countdown-card">
          <span className="eyebrow">EXAM DAY</span>
          {daysUntil === null ? (
            <>
              <h2>試験日を決めよう</h2>
              <p>日付を入れると、残り日数に合う学習プランを表示します。</p>
              <button className="button secondary full" type="button" onClick={onOpenSettings}>
                試験日を設定
              </button>
            </>
          ) : (
            <>
              <div className="countdown-number">
                <span>あと</span>
                <strong>{Math.max(0, daysUntil)}</strong>
                <span>日</span>
              </div>
              <p>
                {daysUntil < 0
                  ? "設定した試験日を更新してください。"
                  : daysUntil <= 7
                    ? "直前期。新しい範囲より苦手復習を優先。"
                    : daysUntil <= 14
                      ? "全領域を一周し、模試を2回実施しよう。"
                      : "基礎から積み上げる十分な時間があります。"}
              </p>
              <button className="text-button" type="button" onClick={onOpenSettings}>
                日付を変更
              </button>
            </>
          )}
        </section>
      </div>

      <section className="content-card">
        <div className="section-heading">
          <div>
            <span className="eyebrow">{studyCategories.length} DOMAINS</span>
            <h2>領域別の仕上がり</h2>
          </div>
          <button className="text-button" type="button" onClick={() => onNavigate("learn")}>
            要点一覧を見る →
          </button>
        </div>
        <div className="category-progress-grid">
          {categoryStats.map(({ category, mastery, accuracy, coverage }) => (
            <article className="category-progress-card" key={category.id} style={accentStyle(category)}>
              <div className="category-card-top">
                <span className="category-symbol">{CATEGORY_ICONS[category.id]}</span>
                <span className="weight-badge">{category.weight}点目安</span>
              </div>
              <h3>{category.shortTitle}</h3>
              <div className="mini-progress">
                <span style={{ width: formatPercent(mastery) + "%" }} />
              </div>
              <div className="category-card-meta">
                <span>仕上がり {formatPercent(mastery)}%</span>
                <span>{coverage ? "正答 " + formatPercent(accuracy) + "%" : "未着手"}</span>
              </div>
            </article>
          ))}
        </div>
        {totals.attempts > 0 && weakest && (
          <div className="insight-strip">
            <span className="insight-mark" aria-hidden="true">!</span>
            <p>
              今は<strong>{weakest.category.title}</strong>を優先すると、総合点を伸ばしやすい状態です。
            </p>
            <button className="text-button" type="button" onClick={() => onNavigate("practice")}>
              この領域を演習
            </button>
          </div>
        )}
      </section>

      <div className="dashboard-grid lower">
        <section className="content-card">
          <div className="section-heading compact">
            <div>
              <span className="eyebrow">MOCK EXAM</span>
              <h2>模擬試験</h2>
            </div>
            <span className="status-dot">公開PBT配分</span>
          </div>
          <div className="mock-summary">
            <div>
              <strong>{progress.activeMock ? Object.keys(progress.activeMock.answers).length : latestMock ? latestMock.score : "—"}</strong>
              <span>{progress.activeMock ? ` / ${examInfo.questionCount}問 回答済み` : `/ ${examInfo.totalPoints}点`}</span>
            </div>
            <p>{progress.activeMock ? "模試は端末内に保存されています" : latestMock ? "前回スコア" : "まだ受験していません"}</p>
          </div>
          <button className="button secondary full" type="button" onClick={() => onNavigate("mock")}>
            {progress.activeMock
              ? "模擬試験を再開"
              : `${examInfo.questionCount}問・${examInfo.durationMinutes}分に挑戦`}
          </button>
        </section>
        <section className="content-card plan-card">
          <span className="eyebrow">STUDY PLAN</span>
          {plan ? (
            <>
              <h2>{plan.title}</h2>
              <p>{plan.description}</p>
              <div className="plan-meta">
                <span>目安 {plan.minutesPerDay}分 / 日</span>
                <button className="text-button" type="button" onClick={() => onNavigate("learn")}>
                  詳細プランを見る →
                </button>
              </div>
            </>
          ) : (
            <>
              <h2>試験日を更新してください</h2>
              <p>設定した試験日を過ぎています。新しい受験予定日に合わせて学習計画を組み直しましょう。</p>
              <div className="plan-meta">
                <span>計画を再設定</span>
                <button className="text-button" type="button" onClick={onOpenSettings}>試験日を変更 →</button>
              </div>
            </>
          )}
        </section>
      </div>

      <SiteFooter />
    </div>
  );
}

function LearnView({
  progress,
  onToggleChecklist,
  initialPlanDays,
}: {
  progress: ProgressState;
  onToggleChecklist: (checkId: string) => void;
  initialPlanDays: 7 | 14 | 30;
}) {
  const { quickReferences, studyCategories, studyPlans } = useExamData();
  const [selectedId, setSelectedId] = useState<QuestionCategory>(() => studyCategories[0].id);
  const [search, setSearch] = useState("");
  const [selectedPlanDays, setSelectedPlanDays] = useState<7 | 14 | 30>(initialPlanDays);
  const category = studyCategories.find((item) => item.id === selectedId) ?? studyCategories[0];
  const selectedPlan = studyPlans.find((plan) => plan.days === selectedPlanDays) ?? studyPlans[2];
  const filteredReferences = quickReferences.filter((item) => {
    const needle = search.trim().toLowerCase();
    if (!needle) return true;
    return (item.term + item.meaning + item.examCue).toLowerCase().includes(needle);
  });

  return (
    <div className="view-stack">
      <PageHeading
        eyebrow="LEARN"
        title="要点を理解する"
        description="暗記だけでなく「何に使うか」までつなげて、選択肢を見抜ける知識にします。"
      />
      <nav className="mobile-section-nav" aria-label="学習ページ内メニュー">
        <a href="#lesson-content"><span aria-hidden="true">▤</span>教材</a>
        <a href="#study-plan"><span aria-hidden="true">◎</span>学習プラン</a>
        <a href="#quick-reference"><span aria-hidden="true">⌕</span>用語辞典</a>
      </nav>
      <div className="category-tab-list" aria-label="学習領域">
        {studyCategories.map((item) => (
          <button
            key={item.id}
            className={selectedId === item.id ? "category-tab is-active" : "category-tab"}
            style={accentStyle(item)}
            type="button"
            aria-pressed={selectedId === item.id}
            onClick={() => setSelectedId(item.id)}
          >
            <span>{CATEGORY_ICONS[item.id]}</span>
            <strong>{item.shortTitle}</strong>
            <small>{item.weight}点目安</small>
          </button>
        ))}
      </div>

      <section className="lesson-hero" style={accentStyle(category)}>
        <div>
          <span className="lesson-number">{studyCategories.findIndex((item) => item.id === category.id) + 1}</span>
          <span className="eyebrow">DOMAIN / {category.weight} POINTS</span>
          <h2>{category.title}</h2>
          <p>{category.summary}</p>
        </div>
        <div className="lesson-check-count">
          <strong>
            {
              category.checklist.filter((_, index) =>
                progress.checklistIds.includes(category.id + ":" + index),
              ).length
            }
          </strong>
          <span>/ {category.checklist.length} 達成</span>
        </div>
      </section>

      <div className="lesson-layout" id="lesson-content">
        <section className="lesson-topics">
          <div className="section-heading compact">
            <div>
              <span className="eyebrow">KEY TOPICS</span>
              <h2>ここを押さえる</h2>
            </div>
          </div>
          {category.topics.map((topic, index) => (
            <details className="topic-card" key={topic.name} open={index === 0}>
              <summary>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{topic.name}</strong>
                <i aria-hidden="true">＋</i>
              </summary>
              <div className="topic-content">
                <p>{topic.explanation}</p>
                <div className="example-box">
                  <strong>具体例</strong>
                  <p>{topic.example}</p>
                </div>
                <div className="tip-box">
                  <strong>試験での見抜き方</strong>
                  <p>{topic.examTip}</p>
                </div>
              </div>
            </details>
          ))}
        </section>

        <aside className="checklist-card">
          <span className="eyebrow">SELF CHECK</span>
          <h2>理解度チェック</h2>
          <p>説明できる項目にチェック。あとで進捗に反映されます。</p>
          <div className="check-list">
            {category.checklist.map((item, index) => {
              const checkId = category.id + ":" + index;
              const checked = progress.checklistIds.includes(checkId);
              return (
                <label key={item} className={checked ? "check-item is-checked" : "check-item"}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleChecklist(checkId)}
                  />
                  <span aria-hidden="true">{checked ? "✓" : ""}</span>
                  <strong>{item}</strong>
                </label>
              );
            })}
          </div>
        </aside>
      </div>

      <section className="content-card study-plan-section" id="study-plan">
        <div className="section-heading">
          <div>
            <span className="eyebrow">STUDY ROADMAP</span>
            <h2>合格までの学習プラン</h2>
          </div>
          <div className="segmented plan-switch" aria-label="学習期間">
            {([7, 14, 30] as const).map((days) => (
              <button
                key={days}
                className={selectedPlanDays === days ? "is-active" : ""}
                type="button"
                aria-pressed={selectedPlanDays === days}
                onClick={() => setSelectedPlanDays(days)}
              >
                {days}日
              </button>
            ))}
          </div>
        </div>
        <div className="plan-overview">
          <div>
            <span>{selectedPlan.intensity}強度</span>
            <strong>{selectedPlan.title}</strong>
            <p>{selectedPlan.description}</p>
          </div>
          <div><strong>{selectedPlan.minutesPerDay}</strong><span>分 / 日</span></div>
        </div>
        <ol className="plan-timeline">
          {selectedPlan.schedule.map((step) => (
            <li key={step.dayRange + step.focus}>
              <span>{step.dayRange}</span>
              <div>
                <strong>{step.focus}</strong>
                <ul>{step.tasks.map((task) => <li key={task}>{task}</li>)}</ul>
                <small>到達目標：{step.goal}</small>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="content-card reference-section" id="quick-reference">
        <div className="section-heading">
          <div>
            <span className="eyebrow">QUICK REFERENCE</span>
            <h2>頻出用語クイック辞典</h2>
          </div>
          <label className="search-field">
            <span aria-hidden="true">⌕</span>
            <span className="sr-only">用語を検索</span>
            <input
              type="search"
              placeholder="用語・キーワードで検索"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>
        <p className="reference-count" aria-live="polite">{filteredReferences.length}件の用語</p>
        <div className="reference-grid">
          {filteredReferences.map((item) => {
            const itemCategory = studyCategories.find((entry) => entry.id === item.categoryId);
            return (
              <article className="reference-card" key={item.id}>
                <div>
                  <strong>{item.term}</strong>
                  <span>{itemCategory?.shortTitle}</span>
                </div>
                <p>{item.meaning}</p>
                <small>{item.examCue}</small>
              </article>
            );
          })}
        </div>
        {!filteredReferences.length && <p className="empty-inline">該当する用語がありません。</p>}
      </section>
      <SiteFooter />
    </div>
  );
}

function PracticeView({
  progress,
  onRecord,
  onToggleWeak,
}: {
  progress: ProgressState;
  onRecord: (outcomes: AnswerOutcome[]) => void;
  onToggleWeak: (questionId: string) => void;
}) {
  const { questions, studyCategories } = useExamData();
  const [categoryId, setCategoryId] = useState<"all" | QuestionCategory>("all");
  const [difficulty, setDifficulty] = useState<"all" | "1" | "2" | "3">("all");
  const [count, setCount] = useState(progress.settings.dailyGoal);
  const [session, setSession] = useState<Question[] | null>(null);
  const [sessionKey, setSessionKey] = useState(0);

  const available = questions.filter(
    (question) =>
      (categoryId === "all" || question.category === categoryId) &&
      (difficulty === "all" || question.difficulty === Number(difficulty)),
  );

  const start = () => {
    setSession(shuffle(available).slice(0, Math.min(count, available.length)));
    setSessionKey((value) => value + 1);
  };

  if (session) {
    return (
      <QuizRunner
        key={sessionKey}
        title="問題演習"
        questionList={session}
        progress={progress}
        onRecord={onRecord}
        onToggleWeak={onToggleWeak}
        onExit={() => setSession(null)}
        onRestart={start}
      />
    );
  }

  return (
    <div className="view-stack">
      <PageHeading
        eyebrow="PRACTICE"
        title="問題演習"
        description="解いた直後に解説を確認。間違いは自動で苦手リストに入り、何度でも解き直せます。"
      />
      <section className="practice-intro">
        <div className="practice-copy">
          <span className="pill">完全オリジナル {questions.length}問</span>
          <h2>今日の一問が、<br />本番の得点につながる。</h2>
          <p>全問に「なぜそうなるか」の解説と、覚えるべき一行ポイントを用意しました。</p>
          <div className="practice-facts">
            <span><strong>{studyCategories.length}</strong> 領域</span>
            <span><strong>4</strong> 択</span>
            <span><strong>3</strong> 難易度</span>
          </div>
        </div>
        <div className="practice-config">
          <div className="config-group">
            <label htmlFor="category-select">出題領域</label>
            <select
              id="category-select"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value as typeof categoryId)}
            >
              <option value="all">全領域から出題</option>
              {studyCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.title}
                </option>
              ))}
            </select>
          </div>
          <div className="config-group">
            <span>難易度</span>
            <div className="segmented">
              {[
                ["all", "すべて"],
                ["1", "基礎"],
                ["2", "標準"],
                ["3", "応用"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  className={difficulty === value ? "is-active" : ""}
                  type="button"
                  aria-pressed={difficulty === value}
                  onClick={() => setDifficulty(value as typeof difficulty)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="config-group">
            <span>問題数</span>
            <div className="segmented">
              {[5, 10, 20, 30].map((value) => (
                <button
                  key={value}
                  className={count === value ? "is-active" : ""}
                  type="button"
                  aria-pressed={count === value}
                  onClick={() => setCount(value)}
                >
                  {value}問
                </button>
              ))}
            </div>
          </div>
          <button className="button primary large full" type="button" onClick={start} disabled={!available.length}>
            {Math.min(count, available.length)}問の演習を始める <span aria-hidden="true">→</span>
          </button>
          <p className="config-note">該当する問題：{available.length}問</p>
        </div>
      </section>

      <section className="content-card">
        <div className="section-heading compact">
          <div>
            <span className="eyebrow">HOW IT WORKS</span>
            <h2>点につながる3ステップ</h2>
          </div>
        </div>
        <div className="steps-grid">
          <article><span>01</span><strong>まず自力で選ぶ</strong><p>迷っても必ず一つ選び、判断の根拠を言葉にします。</p></article>
          <article><span>02</span><strong>解説で差を確認</strong><p>正解だけでなく、他の選択肢が違う理由まで確認します。</p></article>
          <article><span>03</span><strong>苦手だけ再挑戦</strong><p>不安な問題は印を付け、あとでまとめて解き直します。</p></article>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}

function QuizRunner({
  title,
  questionList,
  progress,
  onRecord,
  onToggleWeak,
  onExit,
  onRestart,
}: {
  title: string;
  questionList: Question[];
  progress: ProgressState;
  onRecord: (outcomes: AnswerOutcome[]) => void;
  onToggleWeak: (questionId: string) => void;
  onExit: () => void;
  onRestart?: () => void;
}) {
  const { examInfo, studyCategories } = useExamData();
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [results, setResults] = useState<AnswerOutcome[]>([]);
  const [complete, setComplete] = useState(false);
  const answerLock = useRef(false);
  const explanationRef = useRef<HTMLElement>(null);
  const question = questionList[index];
  const category = studyCategories.find((item) => item.id === question?.category);

  const choose = (optionIndex: number) => {
    if (!revealed) setSelected(optionIndex);
  };

  const submit = () => {
    if (selected === null || revealed || answerLock.current) return;
    answerLock.current = true;
    const outcome = {
      questionId: question.id,
      correct: selected === question.correctIndex,
      selectedIndex: selected,
    };
    setResults((previous) => [...previous, outcome]);
    onRecord([outcome]);
    setRevealed(true);
    window.setTimeout(() => explanationRef.current?.focus(), 0);
  };

  const next = () => {
    if (index === questionList.length - 1) {
      setComplete(true);
      return;
    }
    setIndex((value) => value + 1);
    setSelected(null);
    setRevealed(false);
    answerLock.current = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (complete) {
    const correctCount = results.filter((result) => result.correct).length;
    const percent = Math.round((correctCount / questionList.length) * 100);
    return (
      <div className="view-stack result-page">
        <button className="back-button" type="button" onClick={onExit}>← 条件設定へ戻る</button>
        <section className="result-hero">
          <span className={percent >= examInfo.targetPoints ? "result-seal pass" : "result-seal"} aria-hidden="true">
            {percent >= examInfo.targetPoints ? "GOOD" : "RETRY"}
          </span>
          <span className="eyebrow">SESSION COMPLETE</span>
          <h1>{percent >= examInfo.targetPoints ? "よくできました！" : "伸びしろが見つかりました"}</h1>
          <div className="result-score">
            <strong>{percent}</strong><span>%</span>
          </div>
          <p>{questionList.length}問中 {correctCount}問正解。間違えた問題は苦手リストに保存済みです。</p>
          <div className="result-actions">
            {onRestart && <button className="button primary" type="button" onClick={onRestart}>もう一度挑戦</button>}
            <button className="button secondary" type="button" onClick={onExit}>条件を変える</button>
          </div>
        </section>
        <section className="content-card">
          <div className="section-heading compact"><div><span className="eyebrow">REVIEW</span><h2>今回の結果</h2></div></div>
          <div className="answer-review-list">
            {questionList.map((item, itemIndex) => {
              const result = results[itemIndex];
              return (
                <article key={item.id} className={result?.correct ? "review-row correct" : "review-row wrong"}>
                  <span>{result?.correct ? "✓" : "!"}</span>
                  <div><small>Q{itemIndex + 1}・{item.subtopic}</small><strong>{item.question}</strong></div>
                  <em>{result?.correct ? "正解" : "要復習"}</em>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="view-stack quiz-page">
      <div className="quiz-toolbar">
        <button className="back-button" type="button" onClick={onExit}>← 終了する</button>
        <strong>{title}</strong>
        <span>{index + 1} / {questionList.length}</span>
      </div>
      <div className="quiz-progress" aria-label={"進捗 " + (index + 1) + "/" + questionList.length}>
        <span style={{ width: ((index + 1) / questionList.length) * 100 + "%" }} />
      </div>
      <article className="question-card">
        <div className="question-meta">
          <span className="category-chip" style={category ? accentStyle(category) : undefined}>
            {category?.shortTitle}
          </span>
          <span>難易度 {"★".repeat(question.difficulty)}{"☆".repeat(3 - question.difficulty)}</span>
          <button
            className={progress.weakIds.includes(question.id) ? "weak-toggle is-active" : "weak-toggle"}
            type="button"
            onClick={() => onToggleWeak(question.id)}
            aria-pressed={progress.weakIds.includes(question.id)}
          >
            {progress.weakIds.includes(question.id) ? "★ 苦手に登録済み" : "☆ 苦手に追加"}
          </button>
        </div>
        <div className="question-number">QUESTION {String(index + 1).padStart(2, "0")}</div>
        <h1>{question.question}</h1>
        <div className="option-list" aria-label="選択肢">
          {question.options.map((option, optionIndex) => {
            const isSelected = selected === optionIndex;
            const isCorrect = revealed && optionIndex === question.correctIndex;
            const isWrong = revealed && isSelected && optionIndex !== question.correctIndex;
            const className = [
              "option-button",
              isSelected ? "is-selected" : "",
              isCorrect ? "is-correct" : "",
              isWrong ? "is-wrong" : "",
            ].filter(Boolean).join(" ");
            return (
              <button
                className={className}
                key={option}
                type="button"
                aria-pressed={isSelected}
                onClick={() => choose(optionIndex)}
                disabled={revealed}
              >
                <span>{String.fromCharCode(65 + optionIndex)}</span>
                <strong>{option}</strong>
                {revealed && isCorrect && <em>正解</em>}
              </button>
            );
          })}
        </div>

        {revealed && (
          <section
            ref={explanationRef}
            className={selected === question.correctIndex ? "explanation correct" : "explanation wrong"}
            role="status"
            aria-live="polite"
            tabIndex={-1}
          >
            <div className="explanation-title">
              <span>{selected === question.correctIndex ? "✓" : "!"}</span>
              <div>
                <small>{selected === question.correctIndex ? "CORRECT" : "INCORRECT"}</small>
                <strong>{selected === question.correctIndex ? "正解です" : "正解を確認しよう"}</strong>
              </div>
            </div>
            <p>{question.explanation}</p>
            <div className="key-point"><strong>ここだけは覚える</strong><span>{question.keyPoint}</span></div>
          </section>
        )}

        <div className="question-actions">
          {!revealed ? (
            <button className="button primary" type="button" onClick={submit} disabled={selected === null}>
              解答する
            </button>
          ) : (
            <button className="button primary" type="button" onClick={next}>
              {index === questionList.length - 1 ? "結果を見る" : "次の問題へ"} →
            </button>
          )}
        </div>
      </article>
    </div>
  );
}

function WeakView({
  progress,
  onRecord,
  onToggleWeak,
}: {
  progress: ProgressState;
  onRecord: (outcomes: AnswerOutcome[]) => void;
  onToggleWeak: (questionId: string) => void;
}) {
  const { questions, studyCategories } = useExamData();
  const [filter, setFilter] = useState<"all" | QuestionCategory>("all");
  const [session, setSession] = useState<Question[] | null>(null);
  const [sessionKey, setSessionKey] = useState(0);
  const weakQuestions = questions.filter(
    (question) =>
      progress.weakIds.includes(question.id) &&
      (filter === "all" || question.category === filter),
  );

  const startWeakSession = () => {
    if (!weakQuestions.length) {
      setSession(null);
      return;
    }
    setSession(shuffle(weakQuestions));
    setSessionKey((value) => value + 1);
  };

  if (session) {
    return (
      <QuizRunner
        key={sessionKey}
        title="苦手復習"
        questionList={session}
        progress={progress}
        onRecord={onRecord}
        onToggleWeak={onToggleWeak}
        onExit={() => setSession(null)}
        onRestart={weakQuestions.length ? startWeakSession : undefined}
      />
    );
  }

  return (
    <div className="view-stack">
      <PageHeading
        eyebrow="WEAK POINTS"
        title="苦手だけ、まとめて復習"
        description="不安だと選んだ問題と、間違えた問題をここに集約。できるまで何度でも振り返れます。"
      />
      {progress.weakIds.length === 0 ? (
        <section className="empty-state">
          <div className="empty-symbol" aria-hidden="true">☆</div>
          <span className="eyebrow">NO WEAK POINTS YET</span>
          <h2>苦手問題はまだありません</h2>
          <p>演習中に「苦手に追加」を押すか、問題を間違えると自動でここに保存されます。</p>
        </section>
      ) : (
        <>
          <section className="weak-summary">
            <div>
              <span className="eyebrow">SAVED QUESTIONS</span>
              <strong>{progress.weakIds.length}</strong>
              <span>問を復習待ち</span>
            </div>
            <button
              className="button primary warm"
              type="button"
              onClick={startWeakSession}
              disabled={!weakQuestions.length}
            >
              表示中の{weakQuestions.length}問をまとめて復習 →
            </button>
          </section>
          <div className="filter-row">
            <label htmlFor="weak-category-filter">領域で絞る</label>
            <select
              id="weak-category-filter"
              value={filter}
              onChange={(event) => setFilter(event.target.value as typeof filter)}
            >
              <option value="all">すべての領域</option>
              {studyCategories.map((category) => (
                <option key={category.id} value={category.id}>{category.title}</option>
              ))}
            </select>
          </div>
          <section className="weak-list">
            {weakQuestions.map((question) => {
              const category = studyCategories.find((item) => item.id === question.category);
              const record = progress.answers[question.id];
              return (
                <article className="weak-question-row" key={question.id}>
                  <span className="category-symbol" style={category ? accentStyle(category) : undefined}>
                    {CATEGORY_ICONS[question.category]}
                  </span>
                  <div>
                    <small>{category?.shortTitle} / {question.subtopic}</small>
                    <strong>{question.question}</strong>
                    <span>{record ? record.attempts + "回挑戦・正答 " + record.correct + "回" : "自分で苦手に登録"}</span>
                  </div>
                  <button className="remove-button" type="button" onClick={() => onToggleWeak(question.id)}>
                    苦手から外す
                  </button>
                </article>
              );
            })}
          </section>
        </>
      )}
      <SiteFooter />
    </div>
  );
}

function MockView({
  progress,
  onRecord,
  onNavigate,
  onSaveActiveMock,
}: {
  progress: ProgressState;
  onRecord: (
    outcomes: AnswerOutcome[],
    mockResult?: Omit<MockResult, "id" | "completedAt">,
  ) => void;
  onNavigate: (tab: TabId) => void;
  onSaveActiveMock: (session: ActiveMockSession | null) => void;
}) {
  const dataset = useExamData();
  const { examInfo, questions, studyCategories } = dataset;
  const [stage, setStage] = useState<"intro" | "result">("intro");
  const [remaining, setRemaining] = useState(() =>
    progress.activeMock
      ? Math.max(0, Math.ceil((progress.activeMock.deadline - Date.now()) / 1000))
      : examInfo.durationMinutes * 60,
  );
  const [result, setResult] = useState<MockResult | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const finishingRef = useRef(false);
  const mockQuestionRef = useRef<HTMLElement>(null);
  const mockHeadingRef = useRef<HTMLHeadingElement>(null);
  const activeMock = progress.activeMock;
  const mockQuestions = useMemo(
    () =>
      activeMock
        ? activeMock.questionIds
            .map((id) => questions.find((question) => question.id === id))
            .filter((question): question is Question => Boolean(question))
        : [],
    [activeMock, questions],
  );
  const answers = activeMock?.answers ?? EMPTY_MOCK_ANSWERS;
  const current = activeMock?.current ?? 0;

  const finish = useCallback(() => {
    if (finishingRef.current || !activeMock || !mockQuestions.length) return;
    finishingRef.current = true;
    const outcomes = mockQuestions.map((question) => {
      const selectedIndex = answers[question.id] ?? null;
      return {
        questionId: question.id,
        selectedIndex,
        correct: selectedIndex === question.correctIndex,
      };
    });
    const correctCount = outcomes.filter((outcome) => outcome.correct).length;
    const categoryScores: Record<string, { correct: number; total: number }> = {};
    mockQuestions.forEach((question, index) => {
      const currentScore = categoryScores[question.category] ?? { correct: 0, total: 0 };
      categoryScores[question.category] = {
        correct: currentScore.correct + (outcomes[index].correct ? 1 : 0),
        total: currentScore.total + 1,
      };
    });
    const mockResult = {
      score: calculateMockScore(categoryScores, dataset),
      correctCount,
      categoryScores,
    };
    const storedResult: MockResult = {
      ...mockResult,
      id: String(Date.now()),
      completedAt: new Date().toISOString(),
    };
    setResult(storedResult);
    setPaletteOpen(false);
    onRecord(
      outcomes.filter((outcome) => outcome.selectedIndex !== null),
      mockResult,
    );
    onSaveActiveMock(null);
    setStage("result");
  }, [activeMock, answers, dataset, mockQuestions, onRecord, onSaveActiveMock]);

  useEffect(() => {
    if (!activeMock) return;
    const tick = () => {
      const nextRemaining = Math.max(0, Math.ceil((activeMock.deadline - Date.now()) / 1000));
      setRemaining(nextRemaining);
      if (nextRemaining === 0) finish();
    };
    const initialTimer = window.setTimeout(tick, 0);
    const interval = window.setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [activeMock, finish]);

  const start = () => {
    const selectedQuestions = createMockQuestions(dataset);
    const now = Date.now();
    finishingRef.current = false;
    onSaveActiveMock({
      id: String(now),
      questionIds: selectedQuestions.map((question) => question.id),
      answers: {},
      current: 0,
      deadline: now + examInfo.durationMinutes * 60 * 1000,
      startedAt: new Date(now).toISOString(),
    });
    setRemaining(examInfo.durationMinutes * 60);
    setResult(null);
    setPaletteOpen(false);
    setStage("intro");
  };

  const goToQuestion = (nextIndex: number) => {
    if (!activeMock) return;
    onSaveActiveMock({
      ...activeMock,
      current: Math.max(0, Math.min(activeMock.questionIds.length - 1, nextIndex)),
    });
    setPaletteOpen(false);
    window.requestAnimationFrame(() => {
      const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      mockQuestionRef.current?.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
      mockHeadingRef.current?.focus({ preventScroll: true });
    });
  };

  const selectAnswer = (questionId: string, optionIndex: number) => {
    if (!activeMock) return;
    onSaveActiveMock({
      ...activeMock,
      answers: { ...activeMock.answers, [questionId]: optionIndex },
    });
  };

  if (!activeMock && stage === "intro") {
    return (
      <div className="view-stack">
        <PageHeading
          eyebrow="MOCK EXAM"
          title="公開PBT配分の模擬試験"
          description={`${examInfo.questionCountScope}を目安に、${studyCategories.length}領域を${examInfo.mockDistributionLabel}で出題します。`}
        />
        <section className="mock-intro">
          <div className="mock-intro-copy">
            <span className="pill pill-light">PBT DISTRIBUTION MODE</span>
            <h2>{examInfo.durationMinutes}分後、<br />合格できる自分か確かめる。</h2>
            <p>演習中は正解を表示しません。時間配分と「迷ったら先へ進む」判断まで練習できます。</p>
            <button className="button primary warm large" type="button" onClick={start}>
              模擬試験を開始する →
            </button>
          </div>
          <div className="exam-ticket">
            <span>J-PASS / MOCK TEST</span>
            <div><strong>{examInfo.questionCount}</strong><small>QUESTIONS</small></div>
            <div><strong>{examInfo.durationMinutes}</strong><small>MINUTES</small></div>
            <div><strong>{examInfo.passingPoints}</strong><small>PASS LINE</small></div>
            <p>目標スコア：{examInfo.targetPoints}点以上</p>
          </div>
        </section>
        <section className="content-card rules-card">
          <div className="section-heading compact"><div><span className="eyebrow">BEFORE START</span><h2>受験前の確認</h2></div></div>
          <div className="rules-grid">
            <article><span>01</span><strong>静かな{examInfo.durationMinutes}分を確保</strong><p>回答と期限は端末内に自動保存。通知を切り、机上を本番に近づけます。</p></article>
            <article><span>02</span><strong>1問{examInfo.recommendedPaceSeconds}秒が目安</strong><p>迷う問題は保留し、一周してから戻ると安定します。</p></article>
            <article><span>03</span><strong>終了後すぐ復習</strong><p>誤答は自動で苦手リストへ。理由を説明できるまで戻ります。</p></article>
          </div>
          <p className="official-note">{examInfo.note}（情報確認日：{examInfo.verifiedOn}）</p>
        </section>
        {progress.mockHistory.length > 0 && (
          <section className="content-card">
            <div className="section-heading compact"><div><span className="eyebrow">HISTORY</span><h2>過去の結果</h2></div></div>
            <div className="history-list">
              {progress.mockHistory.slice(0, 5).map((item) => (
                <div key={item.id}>
                  <time>{new Date(item.completedAt).toLocaleDateString("ja-JP")}</time>
                  <strong>{item.score}点</strong>
                  <span className={item.score >= examInfo.passingPoints ? "pass-text" : "retry-text"}>
                    {item.score >= examInfo.passingPoints ? "合格圏" : "再挑戦"}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
        <SiteFooter />
      </div>
    );
  }

  if (stage === "result" && result) {
    const passed = result.score >= examInfo.passingPoints;
    return (
      <div className="view-stack result-page">
        <section className={passed ? "result-hero mock-result pass" : "result-hero mock-result"}>
          <span className="eyebrow">MOCK EXAM RESULT</span>
          <span className={passed ? "result-seal pass" : "result-seal"}>{passed ? "PASS" : "RETRY"}</span>
          <h1>{passed ? "合格圏に到達しました" : "合格まで、あと少し"}</h1>
          <div className="result-score"><strong>{result.score}</strong><span>/ 100点</span></div>
          <p>{examInfo.questionCount}問中 {result.correctCount}問正解。合格基準は{examInfo.passingPoints}点です。</p>
          <div className="result-actions">
            <button className="button primary" type="button" onClick={() => setStage("intro")}>もう一度挑戦</button>
            <button className="button secondary" type="button" onClick={() => onNavigate("weak")}>誤答を復習</button>
          </div>
        </section>
        <section className="content-card">
          <div className="section-heading compact"><div><span className="eyebrow">BREAKDOWN</span><h2>領域別スコア</h2></div></div>
          <div className="breakdown-list">
            {studyCategories.map((category) => {
              const score = result.categoryScores[category.id] ?? { correct: 0, total: 0 };
              const percent = score.total ? (score.correct / score.total) * 100 : 0;
              return (
                <div key={category.id} className="breakdown-row" style={accentStyle(category)}>
                  <span className="category-symbol">{CATEGORY_ICONS[category.id]}</span>
                  <strong>{category.shortTitle}</strong>
                  <div className="mini-progress"><span style={{ width: percent + "%" }} /></div>
                  <em>{score.correct} / {score.total}</em>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  const question = mockQuestions[current];
  const answeredCount = Object.keys(answers).length;
  return (
    <div className="mock-running">
      <header className="mock-toolbar">
        <div><span className="eyebrow">MOCK EXAM</span><strong>情報活用試験 {examInfo.level}</strong></div>
        <div className={remaining < 600 ? "timer is-warning" : "timer"}>
          <small>残り時間</small><strong>{formatTime(remaining)}</strong>
        </div>
        <button
          className="button danger-ghost small"
          type="button"
          onClick={() => {
            if (window.confirm("未回答があっても採点します。模擬試験を終了しますか？")) finish();
          }}
        >
          採点する
        </button>
      </header>
      <div className="mock-layout">
        <article className="question-card mock-question" ref={mockQuestionRef}>
          <div className="question-meta">
            <span className="category-chip">{studyCategories.find((item) => item.id === question.category)?.shortTitle}</span>
            <span>Q {current + 1} / {mockQuestions.length}</span>
          </div>
          <h1 ref={mockHeadingRef} tabIndex={-1}>{question.question}</h1>
          <div className="option-list" aria-label="選択肢">
            {question.options.map((option, optionIndex) => (
              <button
                className={answers[question.id] === optionIndex ? "option-button is-selected" : "option-button"}
                key={option}
                type="button"
                aria-pressed={answers[question.id] === optionIndex}
                onClick={() => selectAnswer(question.id, optionIndex)}
              >
                <span>{String.fromCharCode(65 + optionIndex)}</span><strong>{option}</strong>
              </button>
            ))}
          </div>
          <div className="question-actions">
            <button className="button ghost" type="button" onClick={() => goToQuestion(current - 1)} disabled={current === 0}>
              ← 前へ
            </button>
            <small>{answeredCount} / {mockQuestions.length}問 回答済み</small>
            <button className="button primary" type="button" onClick={() => goToQuestion(current + 1)} disabled={current === mockQuestions.length - 1}>
              次へ →
            </button>
          </div>
        </article>
        <aside className={paletteOpen ? "question-palette is-open" : "question-palette"} aria-label="模試の問題一覧">
          <button
            className="palette-toggle"
            type="button"
            aria-expanded={paletteOpen}
            aria-controls="mock-question-map"
            onClick={() => setPaletteOpen((value) => !value)}
          >
            <span><small>QUESTION MAP</small><strong>問題一覧</strong></span>
            <span className="palette-toggle-meta">{answeredCount}/{mockQuestions.length}<i aria-hidden="true">⌄</i></span>
          </button>
          <div className="palette-heading"><span className="eyebrow">QUESTION MAP</span><strong>問題一覧</strong></div>
          <div className="palette-body" id="mock-question-map">
            <div className="palette-grid">
              {mockQuestions.map((item, itemIndex) => (
                <button
                  key={item.id}
                  className={[
                    itemIndex === current ? "is-current" : "",
                    answers[item.id] !== undefined ? "is-answered" : "",
                  ].filter(Boolean).join(" ")}
                  type="button"
                  onClick={() => goToQuestion(itemIndex)}
                  aria-label={"問題" + (itemIndex + 1) + (answers[item.id] !== undefined ? " 回答済み" : " 未回答")}
                >
                  {itemIndex + 1}
                </button>
              ))}
            </div>
            <div className="palette-legend"><span><i className="answered" />回答済み</span><span><i />未回答</span></div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function PageHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <header className="page-heading">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
  );
}

function SiteFooter() {
  const { examInfo } = useExamData();
  return (
    <footer className="site-footer">
      <div><Logo /><p>合格点を、実力に変える。</p></div>
      <div className="footer-links">
        <a href={examInfo.guideUrl} target="_blank" rel="noreferrer">J検 公式受験要領 ↗</a>
        <a href={examInfo.scopeUrl} target="_blank" rel="noreferrer">公式出題範囲 ↗</a>
        <a href="https://jken.sgec.or.jp/docs/past_test.html" target="_blank" rel="noreferrer">公式過去問題 ↗</a>
      </div>
      <p className="disclaimer">
        J-PASSはJ検（情報検定）の公式サイトではありません。掲載問題・解説は出題範囲を参考に独自作成しています。
        試験の最新情報は公式サイトで確認してください。
      </p>
      <p className="exam-scope-note">
        {examInfo.note} 情報確認日：{examInfo.verifiedOn}
      </p>
    </footer>
  );
}
