export const GRADE2_QUESTION_CATEGORIES = [
  "strategy",
  "management",
  "data",
  "algorithm",
  "computer",
  "internet",
  "application",
] as const;

export const GRADE3_QUESTION_CATEGORIES = [
  "expression",
  "pcBasics",
  "internetBasics",
  "internetUse",
  "deviceOperation",
  "society",
  "morals",
] as const;

/** @deprecated 2級の既存利用向け。新規コードでは級別定数を使用する。 */
export const QUESTION_CATEGORIES = GRADE2_QUESTION_CATEGORIES;

export type QuestionCategory =
  | (typeof GRADE2_QUESTION_CATEGORIES)[number]
  | (typeof GRADE3_QUESTION_CATEGORIES)[number];
export type Difficulty = 1 | 2 | 3;
export type CorrectIndex = 0 | 1 | 2 | 3;

export type Question = {
  id: string;
  category: QuestionCategory;
  subtopic: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: CorrectIndex;
  explanation: string;
  keyPoint: string;
  difficulty: Difficulty;
};

/**
 * J検「情報活用試験 2級」の7大項目に沿った完全オリジナル問題集。
 * correctIndex は options の0始まりの添字。
 */
export const questions: Question[] = [
  // 経営戦略とシステム戦略
  {
    id: "strategy-01",
    category: "strategy",
    subtopic: "損益分岐点",
    question:
      "ある商品の販売価格は1個5,000円、変動費は1個3,000円、固定費は月600,000円である。月間の損益分岐点販売数量はいくつか。",
    options: ["120個", "200個", "300個", "750個"],
    correctIndex: 2,
    explanation:
      "1個当たりの限界利益は5,000－3,000＝2,000円です。固定費600,000円を限界利益2,000円で割ると、損益分岐点販売数量は300個になります。",
    keyPoint: "損益分岐点数量＝固定費÷（販売単価－単位当たり変動費）",
    difficulty: 2,
  },
  {
    id: "strategy-02",
    category: "strategy",
    subtopic: "SWOT分析",
    question:
      "SWOT分析で、自社が長年蓄積した独自の加工技術はどの要素に分類するのが最も適切か。",
    options: ["Strength（強み）", "Weakness（弱み）", "Opportunity（機会）", "Threat（脅威）"],
    correctIndex: 0,
    explanation:
      "自社が保有し競争に有利に働く内部要因なのでStrength（強み）です。機会と脅威は市場や法制度などの外部要因を表します。",
    keyPoint: "強み・弱みは内部要因、機会・脅威は外部要因",
    difficulty: 1,
  },
  {
    id: "strategy-03",
    category: "strategy",
    subtopic: "PPM",
    question:
      "PPM（プロダクトポートフォリオマネジメント）で、市場成長率も相対的市場占有率も高い事業は何と呼ばれるか。",
    options: ["問題児", "花形", "金のなる木", "負け犬"],
    correctIndex: 1,
    explanation:
      "成長市場で高い市場占有率を持つ事業は「花形」です。成長に伴う資金需要は大きいものの、将来の収益源として期待されます。",
    keyPoint: "花形＝高成長・高シェア、金のなる木＝低成長・高シェア",
    difficulty: 1,
  },
  {
    id: "strategy-04",
    category: "strategy",
    subtopic: "BSC",
    question:
      "バランススコアカード（BSC）の四つの視点に含まれないものはどれか。",
    options: ["財務の視点", "顧客の視点", "内部ビジネスプロセスの視点", "競合企業の視点"],
    correctIndex: 3,
    explanation:
      "BSCは「財務」「顧客」「内部ビジネスプロセス」「学習と成長」の四つの視点で戦略を評価します。「競合企業」は独立した視点ではありません。",
    keyPoint: "BSCの4視点は財務・顧客・業務プロセス・学習と成長",
    difficulty: 1,
  },
  {
    id: "strategy-05",
    category: "strategy",
    subtopic: "CRM",
    question:
      "購入履歴や問い合わせ履歴を一元管理し、顧客ごとに適した提案や継続的な関係づくりを行う仕組みはどれか。",
    options: ["ERP", "CRM", "SCM", "CAD"],
    correctIndex: 1,
    explanation:
      "CRMはCustomer Relationship Managementの略で、顧客との関係を管理・強化する考え方やシステムです。",
    keyPoint: "CRMは顧客情報を活用して顧客との関係を強化する",
    difficulty: 1,
  },
  {
    id: "strategy-06",
    category: "strategy",
    subtopic: "ERP",
    question:
      "販売・購買・在庫・会計・人事など、企業内の基幹業務データを統合して経営資源を全体最適化する仕組みはどれか。",
    options: ["ERP", "SFA", "DSS", "POS"],
    correctIndex: 0,
    explanation:
      "ERPはEnterprise Resource Planningの略で、企業の人・物・金・情報などを統合的に管理する仕組みです。",
    keyPoint: "ERPは複数の基幹業務を統合して経営資源を管理する",
    difficulty: 1,
  },
  {
    id: "strategy-07",
    category: "strategy",
    subtopic: "SFA",
    question:
      "商談の進捗、訪問履歴、案件ごとの受注見込みなどを共有し、営業活動を支援するシステムはどれか。",
    options: ["KM", "SFA", "DSS", "EDI"],
    correctIndex: 1,
    explanation:
      "SFAはSales Force Automationの略で、案件管理や営業日報などを通じて営業活動を効率化します。",
    keyPoint: "SFAは営業活動、CRMは顧客関係を主に支援する",
    difficulty: 1,
  },
  {
    id: "strategy-08",
    category: "strategy",
    subtopic: "POSシステム",
    question:
      "POSシステムを導入する主な利点として最も適切なものはどれか。",
    options: [
      "商品の設計図を自動作成できる",
      "販売時点の商品別・時間帯別データを在庫管理や仕入れに活用できる",
      "従業員の給与を必ず自動決定できる",
      "インターネット障害を完全に防止できる",
    ],
    correctIndex: 1,
    explanation:
      "POSは販売時点情報管理を意味し、いつ・どの商品が・いくつ売れたかを記録します。このデータは品ぞろえ、発注、在庫管理などに役立ちます。",
    keyPoint: "POSは販売時点の情報を収集・分析する",
    difficulty: 1,
  },
  {
    id: "strategy-09",
    category: "strategy",
    subtopic: "コアコンピタンス",
    question:
      "競合他社が簡単には模倣できず、複数の製品や市場で顧客価値を生み出す企業独自の中核的能力を何というか。",
    options: ["ベンチマーキング", "コアコンピタンス", "アウトソーシング", "ダウンサイジング"],
    correctIndex: 1,
    explanation:
      "コアコンピタンスは、競争優位の源泉となる企業固有の中核的な技術・能力です。単なる一製品の特徴より広い概念です。",
    keyPoint: "コアコンピタンスは模倣困難な中核能力",
    difficulty: 2,
  },
  {
    id: "strategy-10",
    category: "strategy",
    subtopic: "PDCA",
    question:
      "業務改善で、目標を定めて実行し、結果を測定した後、原因に基づいて手順を見直した。この最後の「手順を見直す」はPDCAのどれに当たるか。",
    options: ["Plan", "Do", "Check", "Act"],
    correctIndex: 3,
    explanation:
      "測定結果を踏まえて改善措置を行う段階はActです。その後、改善内容を次のPlanにつなげて循環させます。",
    keyPoint: "Plan→Do→Check→Actを繰り返して改善する",
    difficulty: 1,
  },

  // プロジェクトマネジメント
  {
    id: "management-01",
    category: "management",
    subtopic: "WBS",
    question:
      "Webサイト制作プロジェクトで、成果物をページ設計、素材作成、実装、試験などの管理可能な作業単位へ階層的に分解する手法はどれか。",
    options: ["WBS", "SWOT", "PPM", "SLA"],
    correctIndex: 0,
    explanation:
      "WBS（Work Breakdown Structure）は、プロジェクトの成果物や作業を階層的に分解し、担当・期間・費用などを計画しやすくする手法です。",
    keyPoint: "WBSはプロジェクトの作業を漏れなく階層分解する",
    difficulty: 1,
  },
  {
    id: "management-02",
    category: "management",
    subtopic: "PERT",
    question:
      "作業A（3日）の後にB（4日）とC（6日）を並行して行い、両方の完了後にD（2日）を行う。全作業を最短で完了できるのは何日後か。",
    options: ["9日", "10日", "11日", "15日"],
    correctIndex: 2,
    explanation:
      "Aの3日後にBとCを並行実施します。遅い方のCが6日かかり、その後Dが2日なので、3＋6＋2＝11日です。クリティカルパスはA→C→Dです。",
    keyPoint: "並行作業の合流点では最も遅い経路の完了を待つ",
    difficulty: 2,
  },
  {
    id: "management-03",
    category: "management",
    subtopic: "ステークホルダ",
    question:
      "プロジェクトのステークホルダとして最も適切な説明はどれか。",
    options: [
      "プロジェクトマネージャだけを指す",
      "開発作業をする社内メンバーだけを指す",
      "プロジェクトに影響を与える、または影響を受ける個人・組織を指す",
      "製品を購入した顧客だけを指す",
    ],
    correctIndex: 2,
    explanation:
      "ステークホルダには、顧客、利用者、経営者、プロジェクトチーム、取引先、規制機関など、プロジェクトに関係する幅広い個人・組織が含まれます。",
    keyPoint: "利害関係者を洗い出し、期待や影響度を管理する",
    difficulty: 1,
  },
  {
    id: "management-04",
    category: "management",
    subtopic: "SLA",
    question:
      "クラウドサービスの契約で「月間稼働率99.9％以上」「問い合わせへの一次回答は4時間以内」などを定める文書はどれか。",
    options: ["SLA", "WBS", "RFP", "ER図"],
    correctIndex: 0,
    explanation:
      "SLA（Service Level Agreement）は、提供者と利用者の間で合意するサービス品質の水準です。稼働率や応答時間など、測定可能な指標を定めます。",
    keyPoint: "SLAは提供するサービス品質についての合意",
    difficulty: 1,
  },
  {
    id: "management-05",
    category: "management",
    subtopic: "インシデント管理",
    question:
      "社内システムに障害が発生したとき、インシデント管理が最初に重視する目標はどれか。",
    options: [
      "障害原因を学術的に完全解明すること",
      "正常なサービスをできるだけ早く復旧し、業務への影響を小さくすること",
      "次期システムの予算を増額すること",
      "全ての機器を新品へ交換すること",
    ],
    correctIndex: 1,
    explanation:
      "インシデント管理は、停止・品質低下したサービスの早期復旧を主目的とします。根本原因を特定して再発を防ぐ活動は主に問題管理の役割です。",
    keyPoint: "インシデント管理は早期復旧、問題管理は根本原因と再発防止",
    difficulty: 2,
  },
  {
    id: "management-06",
    category: "management",
    subtopic: "BCP",
    question:
      "大規模災害で本社が利用できなくなっても重要業務を継続し、目標時間内に復旧するため、代替拠点や連絡手順を定めておく計画はどれか。",
    options: ["BCP", "BSC", "CRM", "CAD"],
    correctIndex: 0,
    explanation:
      "BCP（Business Continuity Plan）は事業継続計画です。災害や事故の際に重要業務を継続・早期復旧するための方針や手順を事前に定めます。",
    keyPoint: "BCPは緊急時にも重要事業を継続・復旧する計画",
    difficulty: 1,
  },
  {
    id: "management-07",
    category: "management",
    subtopic: "開発手法",
    question:
      "短い期間ごとに動作するソフトウェアを作り、利用者の反応を得ながら要求や優先順位を調整する開発の進め方はどれか。",
    options: ["ウォーターフォール開発", "アジャイル開発", "一括移行", "ブラックボックステスト"],
    correctIndex: 1,
    explanation:
      "アジャイル開発は短い反復を繰り返し、動く成果物とフィードバックを基に変化へ対応します。ウォーターフォールは工程を順番に進める考え方です。",
    keyPoint: "アジャイルは短い反復と継続的なフィードバックを重視する",
    difficulty: 1,
  },
  {
    id: "management-08",
    category: "management",
    subtopic: "ファンクションポイント法",
    question:
      "ファンクションポイント法でソフトウェア規模を見積もる際に、主に評価するものはどれか。",
    options: [
      "プログラマが入力したソースコードの行数",
      "利用者から見た入力・出力・照会・内部データなどの機能量",
      "開発用パソコンの処理速度",
      "プロジェクト会議の開催回数",
    ],
    correctIndex: 1,
    explanation:
      "ファンクションポイント法は、利用者から見える機能を種類や複雑さで数え、規模を見積もります。実装言語に依存しにくい点が特徴です。",
    keyPoint: "FP法は利用者視点の機能数から規模を見積もる",
    difficulty: 2,
  },
  {
    id: "management-09",
    category: "management",
    subtopic: "テスト技法",
    question:
      "入力できる年齢が0歳以上120歳以下の画面を境界値分析でテストする。境界付近の値の組合せとして最も適切なものはどれか。",
    options: ["0、60、120", "-1、0、1、119、120、121", "1、2、3、4", "-120、0、120、240"],
    correctIndex: 1,
    explanation:
      "境界値分析では、有効範囲の最小値・最大値と、その直前・直後を重点的に確認します。この場合は-1、0、1と119、120、121が適切です。",
    keyPoint: "境界値では境界そのものと両隣を試す",
    difficulty: 2,
  },
  {
    id: "management-10",
    category: "management",
    subtopic: "モジュール分割",
    question:
      "保守しやすいモジュール構造を設計する一般的な方針として最も適切なものはどれか。",
    options: [
      "モジュール内の関連性を低くし、モジュール間の依存を強くする",
      "全機能を一つの巨大なモジュールにまとめる",
      "モジュール内の関連性を高くし、モジュール間の依存を弱くする",
      "同じ処理を各モジュールへ重複して記述する",
    ],
    correctIndex: 2,
    explanation:
      "モジュール内部の機能がよくまとまり（高凝集）、他モジュールへの依存が少ない（低結合）ほど、修正の影響範囲を限定しやすくなります。",
    keyPoint: "望ましい設計は高凝集・低結合",
    difficulty: 3,
  },

  // データ構造と情報表現
  {
    id: "data-01",
    category: "data",
    subtopic: "2進数",
    question: "10進数の45を2進数で表したものはどれか。",
    options: ["101011", "101101", "110011", "110101"],
    correctIndex: 1,
    explanation:
      "45＝32＋8＋4＋1なので、32、16、8、4、2、1の各桁は1、0、1、1、0、1となり、101101₂です。",
    keyPoint: "2進数の各桁は右から1、2、4、8、16、32…を表す",
    difficulty: 1,
  },
  {
    id: "data-02",
    category: "data",
    subtopic: "情報量",
    question:
      "32種類の状態をすべて区別して表すために必要な最小のビット数はいくつか。",
    options: ["4ビット", "5ビット", "8ビット", "32ビット"],
    correctIndex: 1,
    explanation:
      "nビットでは2ⁿ通りを表せます。2⁴＝16では不足し、2⁵＝32でちょうど32種類を表せるため、最小は5ビットです。",
    keyPoint: "nビットで表現できる状態数は2のn乗",
    difficulty: 1,
  },
  {
    id: "data-03",
    category: "data",
    subtopic: "画像のデータ量",
    question:
      "横800画素、縦600画素、1画素当たり24ビットの無圧縮画像のデータ量は何バイトか。ヘッダ情報は無視する。",
    options: ["480,000バイト", "1,440,000バイト", "11,520,000バイト", "14,400,000バイト"],
    correctIndex: 1,
    explanation:
      "800×600×24＝11,520,000ビットです。8ビット＝1バイトなので、8で割ると1,440,000バイトになります。",
    keyPoint: "画像量＝横画素×縦画素×色深度、最後にビットをバイトへ換算",
    difficulty: 2,
  },
  {
    id: "data-04",
    category: "data",
    subtopic: "2の補数",
    question:
      "8ビットの2の補数表現で、10進数の－5を表すものはどれか。",
    options: ["00000101", "10000101", "11111010", "11111011"],
    correctIndex: 3,
    explanation:
      "+5は00000101です。全ビットを反転して11111010とし、1を加えると11111011になるため、これが－5の2の補数表現です。",
    keyPoint: "負数の2の補数は、正数のビットを反転して1を加える",
    difficulty: 3,
  },
  {
    id: "data-05",
    category: "data",
    subtopic: "論理演算",
    question:
      "論理式「A AND (NOT B)」の結果が真になるAとBの組合せはどれか。",
    options: ["A＝偽、B＝偽", "A＝偽、B＝真", "A＝真、B＝偽", "A＝真、B＝真"],
    correctIndex: 2,
    explanation:
      "ANDの結果が真になるには両方が真である必要があります。Aが真、かつNOT Bが真、つまりBが偽のときだけ成立します。",
    keyPoint: "ANDは両方が真、NOTは真偽を反転する",
    difficulty: 2,
  },
  {
    id: "data-06",
    category: "data",
    subtopic: "文字コード",
    question:
      "Unicodeが広く利用される主な目的として最も適切なものはどれか。",
    options: [
      "画像を必ず可逆圧縮するため",
      "世界の多様な文字を共通の文字集合として扱うため",
      "通信内容を自動的に暗号化するため",
      "数値計算の誤差をなくすため",
    ],
    correctIndex: 1,
    explanation:
      "Unicodeは各種言語の文字に符号位置を割り当て、異なる環境でも共通に文字を扱いやすくするための文字集合です。暗号化方式ではありません。",
    keyPoint: "Unicodeは多言語の文字を統一的に扱うための文字集合",
    difficulty: 1,
  },
  {
    id: "data-07",
    category: "data",
    subtopic: "スタック",
    question:
      "空のスタックにA、B、Cの順でデータをpushし、その後2回popした。取り出される順序はどれか。",
    options: ["A、B", "A、C", "B、C", "C、B"],
    correctIndex: 3,
    explanation:
      "スタックは後入れ先出し（LIFO）です。最後に入れたCが最初に、その次にBが取り出されます。",
    keyPoint: "スタックはLIFO（後入れ先出し）",
    difficulty: 1,
  },
  {
    id: "data-08",
    category: "data",
    subtopic: "キュー",
    question:
      "印刷要求を受け付けた順に処理する待ち行列に最も適したデータ構造はどれか。",
    options: ["スタック", "キュー", "木構造", "ハッシュ表"],
    correctIndex: 1,
    explanation:
      "キューは先入れ先出し（FIFO）なので、到着順に処理する印刷待ちなどに適します。",
    keyPoint: "キューはFIFO（先入れ先出し）",
    difficulty: 1,
  },
  {
    id: "data-09",
    category: "data",
    subtopic: "木構造",
    question:
      "フォルダの中にサブフォルダがあり、さらにその下にファイルがあるような階層関係を表すのに適したデータ構造はどれか。",
    options: ["配列", "キュー", "木構造", "単純な直線リスト"],
    correctIndex: 2,
    explanation:
      "一つの親が複数の子を持つ階層は木構造で自然に表せます。ファイルシステムのディレクトリや組織図などが代表例です。",
    keyPoint: "親子関係を持つ階層データには木構造が適する",
    difficulty: 1,
  },
  {
    id: "data-10",
    category: "data",
    subtopic: "データ圧縮",
    question:
      "「AAAAABBBBCC」のように同じ記号が連続するデータに対して、記号と連続回数の組で表す圧縮方式はどれか。",
    options: ["ランレングス圧縮", "公開鍵暗号", "パリティチェック", "標本化"],
    correctIndex: 0,
    explanation:
      "ランレングス圧縮は連続する同一データを「Aが5個」のように値と回数で表します。同じ値が長く続くデータほど効果的です。",
    keyPoint: "ランレングス圧縮は連続する同一データを値と回数で表す",
    difficulty: 2,
  },

  // 問題解決処理手順
  {
    id: "algorithm-01",
    category: "algorithm",
    subtopic: "二分探索",
    question:
      "二分探索を使って目的の値を探す前提条件として必要なものはどれか。",
    options: [
      "データが探索キーの順に整列されている",
      "データ件数が必ず偶数である",
      "同じ値が一つも含まれていない",
      "データが文字列だけで構成されている",
    ],
    correctIndex: 0,
    explanation:
      "二分探索は中央の値との大小比較で探索範囲を半分ずつ絞るため、対象データが探索キー順に整列済みである必要があります。",
    keyPoint: "二分探索は整列済みデータを半分ずつ絞り込む",
    difficulty: 1,
  },
  {
    id: "algorithm-02",
    category: "algorithm",
    subtopic: "線形探索",
    question:
      "20件のデータを先頭から順に調べる線形探索で、目的の値が存在しない場合の比較回数は最大何回か。",
    options: ["1回", "5回", "10回", "20回"],
    correctIndex: 3,
    explanation:
      "目的の値がないことを確認するには全20件を調べる必要があるため、比較回数は20回です。",
    keyPoint: "線形探索は最悪の場合、全要素を一つずつ調べる",
    difficulty: 1,
  },
  {
    id: "algorithm-03",
    category: "algorithm",
    subtopic: "繰返し処理",
    question:
      "変数sumを0で初期化し、iを1から5まで1ずつ増やしながら「sum ← sum＋i」を実行した。終了時のsumはいくつか。",
    options: ["5", "10", "15", "25"],
    correctIndex: 2,
    explanation:
      "sumには1＋2＋3＋4＋5が順に加算されるため、終了時は15です。",
    keyPoint: "ループは各回の変数の変化を表にして追跡する",
    difficulty: 1,
  },
  {
    id: "algorithm-04",
    category: "algorithm",
    subtopic: "条件分岐",
    question:
      "x＝7、y＝4とする。「x＞5 AND y＜3」ならAを、そうでなければBを実行する処理では、どちらが実行されるか。",
    options: ["Aだけ", "Bだけ", "AとBの両方", "どちらも実行されない"],
    correctIndex: 1,
    explanation:
      "x＞5は真ですが、y＜3は偽です。AND条件は両方が真のときだけ真になるため、条件全体は偽となりBが実行されます。",
    keyPoint: "複合条件は各条件を別々に評価してから論理演算する",
    difficulty: 1,
  },
  {
    id: "algorithm-05",
    category: "algorithm",
    subtopic: "入れ子の繰返し",
    question:
      "外側のループを3回実行し、その1回ごとに内側の処理を4回実行する。内側の処理の総実行回数はいくつか。",
    options: ["4回", "7回", "12回", "64回"],
    correctIndex: 2,
    explanation:
      "外側1回につき内側が4回動き、それが3回繰り返されるので、4×3＝12回です。",
    keyPoint: "独立した入れ子ループの回数は各ループ回数の積",
    difficulty: 1,
  },
  {
    id: "algorithm-06",
    category: "algorithm",
    subtopic: "選択ソート",
    question:
      "データ［7, 3, 5, 2］を昇順の選択ソートで並べる。最初の走査で最小値を先頭要素と交換した直後の並びはどれか。",
    options: ["［2, 3, 5, 7］", "［3, 7, 5, 2］", "［7, 3, 2, 5］", "［3, 5, 2, 7］"],
    correctIndex: 0,
    explanation:
      "全体の最小値は2なので先頭の7と交換し、［2, 3, 5, 7］になります。この例では残りも偶然すでに昇順です。",
    keyPoint: "選択ソートは未整列部分の最小値を選び、先頭と交換する",
    difficulty: 2,
  },
  {
    id: "algorithm-07",
    category: "algorithm",
    subtopic: "フローチャート",
    question:
      "一般的なフローチャートで、条件によって処理の流れを分岐させる判断を表す図形はどれか。",
    options: ["長方形", "ひし形", "平行四辺形", "円または角丸長方形"],
    correctIndex: 1,
    explanation:
      "条件判定による分岐にはひし形を使います。長方形は処理、平行四辺形は入出力、円や角丸長方形は端子に用いられます。",
    keyPoint: "フローチャートの判断はひし形、処理は長方形",
    difficulty: 1,
  },
  {
    id: "algorithm-08",
    category: "algorithm",
    subtopic: "デスクチェック",
    question:
      "作成したアルゴリズムに対するデスクチェックの説明として最も適切なものはどれか。",
    options: [
      "実際の机の耐久性を測る",
      "変数の値や分岐を入力例ごとに手作業で追跡し、論理誤りを確認する",
      "プログラムを必ず本番環境で実行する",
      "画面の配色だけを評価する",
    ],
    correctIndex: 1,
    explanation:
      "デスクチェックは、テストデータを用いて処理を机上で追跡し、アルゴリズムの流れや変数の変化が正しいか確かめる方法です。",
    keyPoint: "デスクチェックではトレース表を使うと誤りを発見しやすい",
    difficulty: 1,
  },
  {
    id: "algorithm-09",
    category: "algorithm",
    subtopic: "パレート図",
    question:
      "不良原因を件数の多い順に並べた棒グラフと、その累積比率の折れ線を組み合わせ、重点的に改善すべき原因を見つける図はどれか。",
    options: ["散布図", "パレート図", "ガントチャート", "組織図"],
    correctIndex: 1,
    explanation:
      "パレート図は項目を大きい順に並べ、累積比率を合わせて示します。少数の重要原因へ改善資源を集中する判断に役立ちます。",
    keyPoint: "パレート図は重要な少数の原因を見つける",
    difficulty: 1,
  },
  {
    id: "algorithm-10",
    category: "algorithm",
    subtopic: "モデル化",
    question:
      "現実の対象をモデル化する際の「抽象化」の説明として最も適切なものはどれか。",
    options: [
      "現実の全情報を一切省略せず複製すること",
      "目的に関係する特徴を残し、不要な詳細を省いて表現すること",
      "数値をすべて文字列に置き換えること",
      "必ず立体模型を作ること",
    ],
    correctIndex: 1,
    explanation:
      "モデルは目的に応じて現実を単純化した表現です。抽象化では重要な性質に注目し、目的に不要な細部を省きます。",
    keyPoint: "よいモデルは目的に必要な特徴を残して現実を単純化する",
    difficulty: 2,
  },

  // パソコンの基礎
  {
    id: "computer-01",
    category: "computer",
    subtopic: "CPU",
    question:
      "CPUの構成要素のうち、加算や比較などの演算を主に行うものはどれか。",
    options: ["演算装置", "入力装置", "補助記憶装置", "通信回線"],
    correctIndex: 0,
    explanation:
      "CPU内の演算装置は算術演算や論理演算を行います。制御装置は命令を解読し、各装置の動作を制御します。",
    keyPoint: "CPUは主に制御装置・演算装置・レジスタで構成される",
    difficulty: 1,
  },
  {
    id: "computer-02",
    category: "computer",
    subtopic: "主記憶装置",
    question:
      "一般的なパソコンのRAMについて正しい説明はどれか。",
    options: [
      "電源を切っても内容が必ず保持される",
      "実行中のプログラムや処理中のデータを一時的に保持する",
      "紙へ文字を印刷する",
      "インターネット上の名前をIPアドレスへ変換する",
    ],
    correctIndex: 1,
    explanation:
      "RAMはCPUが使用するプログラムやデータを一時的に置く主記憶装置です。一般的なRAMは揮発性で、電源を切ると内容が失われます。",
    keyPoint: "RAMは高速な一時記憶で、一般に揮発性",
    difficulty: 1,
  },
  {
    id: "computer-03",
    category: "computer",
    subtopic: "補助記憶装置",
    question:
      "SSDをHDDと比較した一般的な特徴として最も適切なものはどれか。",
    options: [
      "機械的な回転部品を使うため衝撃に必ず弱い",
      "半導体メモリを使い、機械的な可動部分がない",
      "電源を切ると保存データがすべて消える",
      "データの書換えが一切できない",
    ],
    correctIndex: 1,
    explanation:
      "SSDは半導体メモリにデータを保存し、HDDの磁気ディスクやヘッドのような可動部分がありません。一般に高速で衝撃に強い一方、容量単価などは製品により異なります。",
    keyPoint: "SSDは半導体、HDDは回転する磁気ディスクを利用する",
    difficulty: 1,
  },
  {
    id: "computer-04",
    category: "computer",
    subtopic: "オペレーティングシステム",
    question:
      "オペレーティングシステム（OS）の役割として最も適切なものはどれか。",
    options: [
      "CPU、メモリ、ファイル、周辺機器などの資源を管理し、アプリに共通機能を提供する",
      "表計算の売上合計だけを計算する",
      "通信データを必ず匿名化する",
      "故障した部品を物理的に修理する",
    ],
    correctIndex: 0,
    explanation:
      "OSはハードウェア資源を管理し、ファイル操作や画面表示など、アプリケーションが利用する共通の実行環境を提供します。",
    keyPoint: "OSはハードウェアとアプリケーションの橋渡しをする",
    difficulty: 1,
  },
  {
    id: "computer-05",
    category: "computer",
    subtopic: "インタフェース",
    question:
      "1本のケーブルでデジタル映像と音声をディスプレイへ送る用途で広く使われるインタフェースはどれか。",
    options: ["HDMI", "PS/2", "RJ-11", "SATA"],
    correctIndex: 0,
    explanation:
      "HDMIはデジタル映像と音声を伝送するインタフェースです。SATAは主に内蔵ストレージの接続に使われます。",
    keyPoint: "HDMIは映像・音声、SATAは主にストレージ接続",
    difficulty: 1,
  },
  {
    id: "computer-06",
    category: "computer",
    subtopic: "マルチメディア",
    question:
      "同じ解像度・色数の画像について、可逆圧縮と非可逆圧縮を比べた説明として正しいものはどれか。",
    options: [
      "可逆圧縮は展開しても元のデータへ完全には戻せない",
      "非可逆圧縮は情報を一切失わない",
      "可逆圧縮は展開すると圧縮前と同じデータに戻せる",
      "どちらも圧縮率は常に同じである",
    ],
    correctIndex: 2,
    explanation:
      "可逆圧縮は展開後に元のデータを完全復元できます。非可逆圧縮は人が気付きにくい情報などを一部捨てることで、高い圧縮率を得やすい方式です。",
    keyPoint: "可逆は完全復元可能、非可逆は一部情報を失う",
    difficulty: 1,
  },
  {
    id: "computer-07",
    category: "computer",
    subtopic: "データベース・主キー",
    question:
      "会員表で各会員を一意に識別する主キーとして最も適切な項目はどれか。",
    options: ["氏名", "都道府県", "生年月日", "重複しない会員番号"],
    correctIndex: 3,
    explanation:
      "主キーは各行を一意に識別でき、原則として値が欠けない項目を選びます。氏名や生年月日は複数人で一致する可能性があります。",
    keyPoint: "主キーの値は各行で一意であり、行を識別できる",
    difficulty: 1,
  },
  {
    id: "computer-08",
    category: "computer",
    subtopic: "データベース・結合",
    question:
      "顧客表（顧客ID、氏名）と注文表（注文ID、顧客ID、金額）を関連付け、注文者の氏名を得るときに使う項目はどれか。",
    options: ["両表にある顧客ID", "注文表だけにある注文ID", "顧客表だけにある氏名", "金額"],
    correctIndex: 0,
    explanation:
      "両表で対応する顧客IDを結合条件にします。注文表の顧客IDは顧客表の主キーを参照する外部キーとして働きます。",
    keyPoint: "表同士は主キーと、それを参照する外部キーで関連付ける",
    difficulty: 2,
  },
  {
    id: "computer-09",
    category: "computer",
    subtopic: "SQL",
    question:
      "商品表Productsから、価格priceが1,000以上の商品の名称nameだけを取得するSQLはどれか。",
    options: [
      "SELECT name FROM Products WHERE price >= 1000;",
      "DELETE name FROM Products WHERE price >= 1000;",
      "UPDATE Products SET name WHERE price >= 1000;",
      "INSERT INTO Products name >= 1000;",
    ],
    correctIndex: 0,
    explanation:
      "データの取得にはSELECTを使い、FROMで表、WHEREで条件を指定します。DELETEは削除、UPDATEは更新、INSERTは追加です。",
    keyPoint: "SELECT 列 FROM 表 WHERE 条件",
    difficulty: 2,
  },
  {
    id: "computer-10",
    category: "computer",
    subtopic: "データベース・正規化",
    question:
      "注文表に顧客の住所を注文のたびに重複保存しているため、住所変更時に複数行の更新が必要になった。改善策として最も適切なものはどれか。",
    options: [
      "住所を全て削除する",
      "顧客情報を顧客表へ分離し、顧客IDで注文表と関連付ける",
      "同じ注文をさらに複製する",
      "住所欄へ注文金額も保存する",
    ],
    correctIndex: 1,
    explanation:
      "顧客固有の情報を顧客表へ分け、注文表から顧客IDで参照すれば、重複を減らして更新時の不整合を防ぎやすくなります。",
    keyPoint: "正規化はデータの重複を減らし、更新時の矛盾を防ぐ",
    difficulty: 2,
  },

  // インターネットの基礎
  {
    id: "internet-01",
    category: "internet",
    subtopic: "DNS",
    question:
      "Webブラウザで指定したドメイン名を、通信先を示すIPアドレスへ対応付ける仕組みはどれか。",
    options: ["DNS", "FTP", "HTML", "USB"],
    correctIndex: 0,
    explanation:
      "DNS（Domain Name System）は、ドメイン名とIPアドレスなどの情報を対応付ける分散型の仕組みです。",
    keyPoint: "DNSはドメイン名をIPアドレスなどに対応付ける",
    difficulty: 1,
  },
  {
    id: "internet-02",
    category: "internet",
    subtopic: "IPアドレス",
    question:
      "次のIPv4アドレスのうち、プライベートIPアドレスはどれか。",
    options: ["8.8.8.8", "172.20.5.10", "203.0.113.5", "224.0.0.1"],
    correctIndex: 1,
    explanation:
      "172.16.0.0～172.31.255.255はプライベートアドレス範囲です。ほかに10.0.0.0/8と192.168.0.0/16があります。",
    keyPoint: "プライベートIPv4は10/8、172.16/12、192.168/16",
    difficulty: 2,
  },
  {
    id: "internet-03",
    category: "internet",
    subtopic: "ルータ",
    question:
      "家庭内LANとインターネットなど、異なるネットワーク間でIPパケットの転送先を選ぶ機器はどれか。",
    options: ["ルータ", "キーボード", "プリンタ", "スキャナ"],
    correctIndex: 0,
    explanation:
      "ルータは宛先IPアドレスと経路表を基に、異なるネットワーク間でパケットを中継します。",
    keyPoint: "ルータはIPアドレスを基にネットワーク間を中継する",
    difficulty: 1,
  },
  {
    id: "internet-04",
    category: "internet",
    subtopic: "TCPとUDP",
    question:
      "TCPの特徴として最も適切なものはどれか。",
    options: [
      "到達確認や順序制御を行い、信頼性のある通信を提供する",
      "必ず暗号化され、盗聴が不可能になる",
      "IPアドレスをドメイン名へ変換する",
      "通信相手との接続を確立せず、再送制御も一切行わない",
    ],
    correctIndex: 0,
    explanation:
      "TCPはコネクションを確立し、順序制御や確認応答、再送制御を行います。暗号化はTCPそのものの機能ではありません。",
    keyPoint: "TCPは信頼性重視、UDPは低遅延・軽量さを重視する用途に向く",
    difficulty: 2,
  },
  {
    id: "internet-05",
    category: "internet",
    subtopic: "電子メール",
    question:
      "メールをサーバへ送信するときと、サーバ上のメールを端末と同期しながら閲覧するときに使われるプロトコルの組合せはどれか。",
    options: ["送信：SMTP、閲覧：IMAP", "送信：IMAP、閲覧：SMTP", "送信：DNS、閲覧：DHCP", "送信：HTTP、閲覧：ARP"],
    correctIndex: 0,
    explanation:
      "メール送信にはSMTPを使います。IMAPはメールをサーバ側で管理し、複数端末から状態を同期しながら閲覧するのに適します。",
    keyPoint: "送信はSMTP、受信・同期はIMAP（または受信にPOP）",
    difficulty: 2,
  },
  {
    id: "internet-06",
    category: "internet",
    subtopic: "HTTPS",
    question:
      "HTTPSでWebサイトへ接続することで主に得られるものはどれか。",
    options: [
      "通信相手の認証、通信内容の暗号化、改ざんの検知",
      "Webサイト上の情報がすべて正しいという保証",
      "端末内のマルウェアをすべて削除する機能",
      "通信料金が必ず無料になる仕組み",
    ],
    correctIndex: 0,
    explanation:
      "HTTPSはHTTPをTLSで保護し、サーバ証明書による相手確認、通信の暗号化、完全性の保護を行います。ただし掲載内容の正しさまでは保証しません。",
    keyPoint: "HTTPSは通信経路を守るが、掲載内容の真実性までは保証しない",
    difficulty: 2,
  },
  {
    id: "internet-07",
    category: "internet",
    subtopic: "フィッシング",
    question:
      "金融機関を装ったメールに「至急、口座を確認」と書き、偽サイトへ誘導してIDとパスワードを入力させる攻撃はどれか。",
    options: ["フィッシング", "デフラグ", "負荷分散", "バックアップ"],
    correctIndex: 0,
    explanation:
      "実在組織を装って偽サイトへ誘導し、認証情報などを盗む手口はフィッシングです。リンクを不用意に開かず、公式アプリや登録済みURLから確認します。",
    keyPoint: "緊急性をあおる連絡ほど、別経路で送信元とURLを確認する",
    difficulty: 1,
  },
  {
    id: "internet-08",
    category: "internet",
    subtopic: "ランサムウェア",
    question:
      "ファイルを暗号化して利用不能にし、復元と引換えに金銭を要求するマルウェアはどれか。",
    options: ["ランサムウェア", "アドウェア", "コンパイラ", "Cookie"],
    correctIndex: 0,
    explanation:
      "ランサムウェアはデータを暗号化するなどして業務を妨害し、身代金を要求します。更新、権限管理、分離したバックアップなどが重要です。",
    keyPoint: "ランサムウェア対策には更新・最小権限・オフライン等のバックアップ",
    difficulty: 1,
  },
  {
    id: "internet-09",
    category: "internet",
    subtopic: "公開鍵暗号",
    question:
      "公開鍵暗号方式で、受信者だけが読めるようにメッセージを暗号化して送るとき、送信者が暗号化に使う鍵はどれか。",
    options: ["送信者の公開鍵", "送信者の秘密鍵", "受信者の公開鍵", "受信者の秘密鍵"],
    correctIndex: 2,
    explanation:
      "機密性を確保する場合、送信者は受信者の公開鍵で暗号化し、対応する受信者の秘密鍵でだけ復号できるようにします。",
    keyPoint: "秘密に送りたいときは受信者の公開鍵で暗号化する",
    difficulty: 2,
  },
  {
    id: "internet-10",
    category: "internet",
    subtopic: "認証とアクセス制御",
    question:
      "不正ログインの被害を減らす対策として最も適切なものはどれか。",
    options: [
      "複数サービスで同じ短いパスワードを共有する",
      "パスワードに加え、認証アプリなど異なる要素を使う多要素認証を有効にする",
      "パスワードを付箋に書いて共用パソコンへ貼る",
      "全利用者へ管理者権限を与える",
    ],
    correctIndex: 1,
    explanation:
      "多要素認証は知識情報、所持情報、生体情報など異なる種類の要素を組み合わせます。パスワードが漏れても、それだけでログインされにくくなります。",
    keyPoint: "異なる認証要素を組み合わせ、権限は必要最小限にする",
    difficulty: 1,
  },

  // アプリケーションソフトの利用
  {
    id: "application-01",
    category: "application",
    subtopic: "相対参照",
    question:
      "セルD2に式「=B2*C2」を入力し、その式をD3へコピーした。D3に入る式はどれか。",
    options: ["=B2*C2", "=B3*C3", "=$B$2*$C$2", "=C2*D2"],
    correctIndex: 1,
    explanation:
      "B2とC2は相対参照です。式を1行下へコピーすると参照先も1行下へ移動するため、D3では=B3*C3になります。",
    keyPoint: "相対参照は式のコピー方向・距離に合わせて変化する",
    difficulty: 1,
  },
  {
    id: "application-02",
    category: "application",
    subtopic: "絶対参照",
    question:
      "セルF1に消費税率があり、B2の金額に税率を掛ける式をC2へ入力して下方向へコピーしたい。税率のセルを固定する式はどれか。",
    options: ["=B2*F1", "=$B$2*F1", "=B2*$F$1", "=$B2*F$1"],
    correctIndex: 2,
    explanation:
      "コピーしても列F・行1の両方を変えたくないので、F1を絶対参照の$F$1とします。B2は各行の金額を参照するため相対参照のままにします。",
    keyPoint: "$F$1は列と行の両方を固定する絶対参照",
    difficulty: 1,
  },
  {
    id: "application-03",
    category: "application",
    subtopic: "複合参照",
    question:
      "セルB2の式「=$A2*B$1」を、1列右かつ1行下のセルC3へコピーした。コピー後の式はどれか。",
    options: ["=$A2*B$1", "=$A3*C$1", "=B$3*$C1", "=$B$3*$C$1"],
    correctIndex: 1,
    explanation:
      "$A2は列Aが固定され行だけ2から3へ変化します。B$1は行1が固定され列だけBからCへ変化するため、=$A3*C$1です。",
    keyPoint: "$が列記号の前なら列固定、行番号の前なら行固定",
    difficulty: 2,
  },
  {
    id: "application-04",
    category: "application",
    subtopic: "IF関数",
    question:
      "セルA1の値が75のとき、式「=IF(A1>=70,\"合格\",\"再学習\")」の結果はどれか。",
    options: ["合格", "再学習", "TRUE", "75"],
    correctIndex: 0,
    explanation:
      "75>=70は真なので、IF関数は第2引数の「合格」を返します。条件が偽なら第3引数の「再学習」を返します。",
    keyPoint: "IF(条件, 真のときの値, 偽のときの値)",
    difficulty: 1,
  },
  {
    id: "application-05",
    category: "application",
    subtopic: "COUNTIF関数",
    question:
      "A1:A5に順に80、65、70、90、60が入力されている。式「=COUNTIF(A1:A5,\">=70\")」の結果はいくつか。",
    options: ["2", "3", "4", "365"],
    correctIndex: 1,
    explanation:
      "70以上に該当する値は80、70、90の3個です。COUNTIFは指定した条件を満たすセルの個数を数えます。",
    keyPoint: "COUNTIF(範囲, 条件)は条件に合うセル数を返す",
    difficulty: 1,
  },
  {
    id: "application-06",
    category: "application",
    subtopic: "SUMIF関数",
    question:
      "A2:A5に順に「文具、飲料、文具、飲料」、B2:B5に順に「100、150、200、250」がある。式「=SUMIF(A2:A5,\"文具\",B2:B5)」の結果はいくつか。",
    options: ["2", "250", "300", "700"],
    correctIndex: 2,
    explanation:
      "A列が「文具」の行に対応するB列の値は100と200なので、合計は300です。",
    keyPoint: "SUMIF(条件範囲, 条件, 合計範囲)",
    difficulty: 2,
  },
  {
    id: "application-07",
    category: "application",
    subtopic: "VLOOKUP関数",
    question:
      "式「=VLOOKUP(E2,A2:C20,3,FALSE)」の第4引数FALSEが表すものはどれか。",
    options: [
      "近似一致で検索する",
      "検索値と完全に一致する値を探す",
      "検索範囲を3行に限定する",
      "見つかった行を削除する",
    ],
    correctIndex: 1,
    explanation:
      "VLOOKUPの第4引数にFALSEを指定すると完全一致で検索します。TRUEまたは省略では近似一致となり、並べ方にも注意が必要です。",
    keyPoint: "VLOOKUPのFALSEは完全一致検索",
    difficulty: 2,
  },
  {
    id: "application-08",
    category: "application",
    subtopic: "ROUND関数",
    question:
      "セルA1の値が123.456のとき、式「=ROUND(A1,1)」の結果はどれか。",
    options: ["123", "123.4", "123.5", "124"],
    correctIndex: 2,
    explanation:
      "ROUNDの第2引数が1なので、小数第1位まで残すように小数第2位を四捨五入します。123.456は123.5になります。",
    keyPoint: "ROUND(数値, 桁数)で指定した桁に四捨五入する",
    difficulty: 1,
  },
  {
    id: "application-09",
    category: "application",
    subtopic: "グラフ",
    question:
      "過去12か月のWebサイト訪問者数の推移を、時間の流れに沿って示すのに最も適したグラフはどれか。",
    options: ["折れ線グラフ", "散布図", "レーダーチャート", "組織図"],
    correctIndex: 0,
    explanation:
      "折れ線グラフは時系列の変化や傾向を示すのに適します。散布図は主に二つの数値項目の関係を見るときに使います。",
    keyPoint: "時系列の推移は折れ線、項目間比較は棒、構成比は円が基本",
    difficulty: 1,
  },
  {
    id: "application-10",
    category: "application",
    subtopic: "プレゼンテーション",
    question:
      "プレゼンテーション資料を分かりやすくする工夫として最も適切なものはどれか。",
    options: [
      "1枚にできるだけ多くの文章を小さい文字で詰め込む",
      "背景と文字を似た色にして統一感を出す",
      "1枚の主張を明確にし、読みやすい文字サイズと十分なコントラストを確保する",
      "出典や単位は情報量が増えるので全て省く",
    ],
    correctIndex: 2,
    explanation:
      "スライドは要点を絞り、視認性を確保することが重要です。数値には単位を付け、引用したデータには出典を明示します。",
    keyPoint: "一目で主張が伝わる構成、視認性、単位・出典を意識する",
    difficulty: 1,
  },
];
