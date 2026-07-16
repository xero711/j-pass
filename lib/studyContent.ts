import type { QuestionCategory } from "./questions.ts";

export type StudyCategoryId = QuestionCategory;

export interface StudyTopic {
  name: string;
  explanation: string;
  example: string;
  examTip: string;
}

export interface StudyCategory {
  id: StudyCategoryId;
  title: string;
  shortTitle: string;
  color: string;
  accent: string;
  /** 最新公開PBT（令和8年度前期）の領域別配点。 */
  weight: number;
  summary: string;
  topics: StudyTopic[];
  checklist: string[];
}

export const studyCategories: StudyCategory[] = [
  {
    id: "strategy",
    title: "経営戦略とシステム戦略",
    shortTitle: "経営戦略",
    color: "#9F1239",
    accent: "#FFE4E6",
    weight: 12,
    summary:
      "企業が価値を生み、情報システムを経営目標につなげる考え方を学ぶ領域です。略語は名称だけでなく、どの課題を解決する仕組みかまで結び付けます。",
    topics: [
      {
        name: "企業活動とガバナンス",
        explanation:
          "企業は利益だけでなく、法令順守、説明責任、社会や環境への配慮を含めて運営されます。コーポレートガバナンスは経営を監督する仕組み、コンプライアンスは法令や規範を守る行動です。",
        example:
          "取締役の業務を社外取締役が監督するのはガバナンス、個人情報保護法に沿って顧客データを扱うのはコンプライアンスです。",
        examTip:
          "CSR・コンプライアンス・ガバナンスは混同しやすいため、『社会的責任・規範順守・経営監督』の三語で切り分けます。",
      },
      {
        name: "損益分岐点と在庫管理",
        explanation:
          "損益分岐点は売上高と総費用が等しく、利益が0になる点です。変動費率を使う場合、損益分岐点売上高は固定費÷（1－変動費率）で求めます。",
        example:
          "固定費300万円、変動費率60%なら、損益分岐点売上高は300÷0.4＝750万円です。",
        examTip:
          "変動費率は『変動費÷売上高』です。単位をそろえ、1から引いた限界利益率で固定費を割ります。",
      },
      {
        name: "経営分析のフレームワーク",
        explanation:
          "SWOTは内部の強み・弱みと外部の機会・脅威を整理します。PPMは市場成長率と相対的市場占有率で事業を分類し、経営資源の配分を考える手法です。",
        example:
          "高成長・高シェアの事業はPPMの『花形』、低成長・高シェアは安定した資金源となる『金のなる木』です。",
        examTip:
          "SWOTは内部／外部、PPMは成長率／シェアという軸を先に書くと、選択肢を整理しやすくなります。",
      },
      {
        name: "マーケティングと競争戦略",
        explanation:
          "市場を分け、狙う顧客を決め、自社の立ち位置を明確にする一連の流れをSTPと呼びます。競争力の源になる独自能力はコアコンピタンスです。",
        example:
          "初心者向け市場に絞り、『最も設定が簡単な製品』として訴求するのはターゲティングとポジショニングの組合せです。",
        examTip:
          "提携を表すアライアンス、他社に業務を委託するアウトソーシングとの違いも場面で判定します。",
      },
      {
        name: "経営を支える情報システム",
        explanation:
          "ERPは企業資源を統合管理し、CRMは顧客との関係、SFAは営業活動、KMは組織の知識を管理します。POSは販売時点のデータを集め、意思決定に役立てます。",
        example:
          "店舗ごとの売上を即時収集するのはPOS、全社の販売・会計・在庫を一体で扱うのはERPです。",
        examTip:
          "略語を『対象』で覚えます。ERP＝全社資源、CRM＝顧客、SFA＝営業、KM＝知識です。",
      },
    ],
    checklist: [
      "CSR・コンプライアンス・ガバナンスを説明できる",
      "損益分岐点売上高を式から計算できる",
      "SWOTとPPMの軸を正しく分類できる",
      "代表的な競争戦略・提携形態を場面から選べる",
      "ERP・CRM・SFA・KM・POSの役割を区別できる",
    ],
  },
  {
    id: "management",
    title: "プロジェクトマネジメント",
    shortTitle: "マネジメント",
    color: "#B45309",
    accent: "#FEF3C7",
    weight: 12,
    summary:
      "期限・費用・品質を管理して成果物を完成させる方法と、稼働後のサービスを安定運用する考え方を扱います。図や数値から状況を読み取る力が重要です。",
    topics: [
      {
        name: "WBSと進捗計画",
        explanation:
          "WBSはプロジェクトの成果物や作業を、管理できる大きさまで階層的に分解したものです。分解後の作業に担当・期間・順序を割り当てて計画を作ります。",
        example:
          "Webサイト制作を『要件整理・画面設計・実装・テスト』に分け、さらに画面単位まで細分化します。",
        examTip:
          "WBSは日程表そのものではなく作業の分解です。横棒で日程を表すガントチャートと区別します。",
      },
      {
        name: "PERTとクリティカルパス",
        explanation:
          "PERTでは作業の前後関係と所要時間を矢線図などで表します。開始から終了までの所要時間が最長になる経路がクリティカルパスです。",
        example:
          "経路Aが3＋5＝8日、経路Bが4＋6＝10日なら、全体を決めるクリティカルパスは経路Bです。",
        examTip:
          "『最短の経路』ではありません。遅れると全体の完了も遅れる、余裕時間0の最長経路を探します。",
      },
      {
        name: "EVMによる進捗・コスト管理",
        explanation:
          "EVMは計画価値PV、出来高EV、実コストACを同じ尺度で比較します。EV－PVが進捗差異、EV－ACがコスト差異です。",
        example:
          "PV400万円、EV300万円なら進捗差異は－100万円で計画より遅れています。SPIはEV÷PV＝0.75です。",
        examTip:
          "SV＝EV－PV、CV＝EV－ACを覚え、差異が負なら不利と判断します。",
      },
      {
        name: "サービスマネジメント",
        explanation:
          "SLAはサービス提供者と利用者が品質水準を合意する文書です。障害発生時はインシデント管理で早期復旧を図り、原因除去は問題管理で扱います。BCP（事業継続計画）は災害や大規模障害でも重要業務を継続・早期復旧するための計画です。",
        example:
          "月間稼働率99.9%、問い合わせへの初動30分以内などをSLAに定めます。代替拠点や復旧優先順位を事前に決めるのはBCPです。",
        examTip:
          "インシデント管理の第一目的は原因究明ではなく、利用可能な状態へ早く戻すことです。",
      },
      {
        name: "開発手法・テスト・見積り",
        explanation:
          "ウォーターフォールは工程を順に進め、アジャイルは短い反復で改善します。テストは単体・結合・システム・受入れへ進み、ファンクションポイント法は利用者から見た機能量で規模を見積もります。",
        example:
          "要求が変わりやすい新サービスを短い周期で試すなら、反復型のアジャイル開発が適します。",
        examTip:
          "テストの担当や対象を問われたら、『部品→部品間→全体→利用者確認』の順に並べます。",
      },
    ],
    checklist: [
      "WBSとガントチャートの役割を区別できる",
      "作業順序からクリティカルパスを求められる",
      "PV・EV・ACから差異と指数を計算できる",
      "SLA・インシデント管理・BCPを説明できる",
      "開発手法とテスト工程を適切な順序で選べる",
    ],
  },
  {
    id: "data",
    title: "データ構造と情報表現",
    shortTitle: "データ表現",
    color: "#6D28D9",
    accent: "#EDE9FE",
    weight: 16,
    summary:
      "数値・文字・図表をコンピュータでどう表し、目的に応じてどう整理するかを学びます。単位変換、データ構造、グラフ選択は得点源にしやすい分野です。",
    topics: [
      {
        name: "データと情報の違い",
        explanation:
          "データは観測・記録された事実や値で、情報はデータを目的に沿って整理・解釈し、判断に使える形にしたものです。正確性、完全性、最新性などが情報品質を左右します。",
        example:
          "日ごとの売上額はデータ、曜日別に集計して『金曜に需要が増える』と判断できる形にしたものは情報です。",
        examTip:
          "収集→整理→分析→判断という流れのうち、何が単なる値で何が意味付けされた内容かを見ます。",
      },
      {
        name: "2進数・16進数と容量",
        explanation:
          "コンピュータは0と1のビットで情報を表します。8ビットが1バイトで、2進数4桁は16進数1桁に対応します。容量の問題ではビットとバイトを混同しないことが重要です。",
        example:
          "2進数10110110は4桁ずつ区切ると1011と0110なので、16進数ではB6です。",
        examTip:
          "通信速度はbit/s、ファイル容量はBで示されることが多いため、最後に8で割る変換を確認します。",
      },
      {
        name: "文字・画像・音声のデジタル表現",
        explanation:
          "文字は文字コード、画像は画素と色深度、音声は標本化・量子化・符号化によってデジタル化します。解像度や色数、標本化周波数を上げると品質とデータ量が増えます。",
        example:
          "800×600画素、24ビットカラーの非圧縮画像は800×600×24÷8＝1,440,000バイトです。",
        examTip:
          "画像は『横×縦×1画素のビット数÷8』、音声は『標本化周波数×量子化ビット数×時間×チャネル数÷8』で整理します。",
      },
      {
        name: "基本データ構造",
        explanation:
          "スタックは後入れ先出し、キューは先入れ先出しです。木構造は階層、リストは要素のつながりを表し、用途に合う構造を選ぶことで処理を効率化できます。",
        example:
          "操作の『元に戻す』履歴にはスタック、印刷待ち文書を到着順に処理するにはキューが向きます。",
        examTip:
          "PUSH・POPはスタック、ENQUEUE・DEQUEUEはキューです。実際に値を小さく書いて追跡します。",
      },
      {
        name: "グラフと分析図",
        explanation:
          "推移は折れ線、項目比較は棒、構成比は円や帯、二変数の関係は散布図で表します。パレート図は重要項目の絞込み、特性要因図は結果と原因の整理に使います。",
        example:
          "月別売上の変化は折れ線グラフ、広告費と売上の関係は散布図で確認します。",
        examTip:
          "問題文の『推移・比較・割合・相関・原因』という目的語からグラフを先に選びます。",
      },
    ],
    checklist: [
      "データと情報の違いを具体例で説明できる",
      "2進数・10進数・16進数を相互変換できる",
      "画像・音声・通信量の基本計算ができる",
      "スタック・キュー・木構造の用途を選べる",
      "分析目的に合うグラフや図を選択できる",
    ],
  },
  {
    id: "algorithm",
    title: "問題解決処理手順",
    shortTitle: "問題解決",
    color: "#1D4ED8",
    accent: "#DBEAFE",
    weight: 16,
    summary:
      "問題を発見・整理し、モデルや手順に落として解決する領域です。手法の目的を見分ける知識と、処理を一行ずつ追跡する正確さを組み合わせます。",
    topics: [
      {
        name: "問題解決の基本サイクル",
        explanation:
          "問題解決は、目的の確認、現状把握、原因分析、対策立案、実行、評価・改善の順に進めます。目標と現状の差を明確にしてから手段を選ぶことが基本です。",
        example:
          "問い合わせ増加に対し、件数だけで判断せず、時間帯・内容・経路を集計して原因を絞ってから対策します。",
        examTip:
          "解決策を先に決めず、『現状→原因→対策→評価』のどの段階かを問題文から判定します。",
      },
      {
        name: "発想・整理の技法",
        explanation:
          "ブレーンストーミングは批判禁止・自由奔放・質より量・結合改善を原則に発想を広げます。KJ法は出た意見をカード化し、似た内容をまとめて関係を図解します。",
        example:
          "新商品の案を制限せず集めた後、似た案をグループ化して見出しを付ける流れです。",
        examTip:
          "案を『出す』のがブレーンストーミング、案を『まとめる』のがKJ法と覚えます。",
      },
      {
        name: "予測・計画の図法",
        explanation:
          "PDPCは計画中に起こり得る問題と代替策を展開し、アローダイアグラムは作業順序と日程を表します。系統図は目的を手段へ段階的に分解します。",
        example:
          "配送先が不在なら宅配ボックス、使えなければ持ち戻る、という代替ルートをPDPCで準備します。",
        examTip:
          "不測事態への代替案＝PDPC、日程＝アローダイアグラム、目的と手段＝系統図です。",
      },
      {
        name: "モデル化と処理の可視化",
        explanation:
          "モデル化は現実の対象から重要な要素を抜き出して表現することです。フローチャートは処理手順、DFDはデータの流れ、状態遷移図は状態と変化の条件を表します。",
        example:
          "注文受付から在庫確認、発送までのデータの受渡しをDFDで表し、業務の抜けや重複を探します。",
        examTip:
          "『処理順序・データ移動・状態変化』のどれを表したいかで図を選びます。",
      },
      {
        name: "アルゴリズムの三つの基本構造",
        explanation:
          "処理は順次、選択、反復の組合せで表せます。変数の値や条件判定を順番に追えば、疑似言語やフローチャートの出力を求められます。",
        example:
          "合計を0にし、1から5まで順に加える反復処理を終えると、合計は15になります。",
        examTip:
          "変数表を作り、代入のたびに古い値を消して更新します。反復回数と終了条件の境界に注意します。",
      },
    ],
    checklist: [
      "問題解決の各段階を正しい順序で並べられる",
      "発想法と整理法を目的から選び分けられる",
      "PDPCなどの図法を用途で区別できる",
      "フローチャート・DFD・状態遷移図を判別できる",
      "疑似言語の変数を表にして最後まで追跡できる",
    ],
  },
  {
    id: "computer",
    title: "パソコンの基礎",
    shortTitle: "コンピュータ",
    color: "#0F766E",
    accent: "#CCFBF1",
    weight: 16,
    summary:
      "ハードウェア、OS、ファイル、周辺機器、データベースまで、パソコンを使う土台となる領域です。似た装置や用語は速度・容量・役割で比較します。",
    topics: [
      {
        name: "CPUとメモリ",
        explanation:
          "CPUは制御装置と演算装置を中心に命令を実行します。レジスタ、キャッシュ、主記憶、補助記憶の順に一般に高速・小容量から低速・大容量になります。",
        example:
          "高速なSRAMは主にキャッシュ、安価で大容量化しやすいDRAMは主記憶に使われます。",
        examTip:
          "SRAM＝高速・リフレッシュ不要、DRAM＝要リフレッシュ・主記憶、という対比を固定します。",
      },
      {
        name: "補助記憶と周辺機器",
        explanation:
          "SSDはフラッシュメモリ、HDDは磁気を使う補助記憶装置です。入力・出力・記憶・通信のどの役割を担う機器かを理解し、用途に合う性能指標を見ます。",
        example:
          "QRコードは縦横に情報を持つ二次元コード、RFIDは電波でICタグを非接触読取りする技術です。",
        examTip:
          "RFID、NFC、QRコード、POSは『読取技術・近距離規格・コード・販売情報システム』に分けます。",
      },
      {
        name: "OS・ファイル・利用環境",
        explanation:
          "OSはハードウェア資源、ファイル、利用者、入出力を管理し、アプリに共通機能を提供します。ファイルは階層ディレクトリで整理され、拡張子は形式の目安になります。",
        example:
          "主記憶が不足したとき、補助記憶の一部を主記憶のように使う仕組みが仮想記憶です。",
        examTip:
          "仮想記憶は容量を補う仕組みで、処理を必ず高速化するものではありません。",
      },
      {
        name: "インタフェースとユーザビリティ",
        explanation:
          "USBやBluetoothなどのインタフェースは機器間の接続方法を定めます。GUIは図形を使った操作体系で、アクセシビリティは年齢や障害などにかかわらず利用できる度合いです。",
        example:
          "キーボードだけでも操作できる、文字と背景のコントラストを確保する、といった設計がアクセシビリティを高めます。",
        examTip:
          "使いやすさ全般のユーザビリティと、利用可能な人の幅を広げるアクセシビリティを区別します。",
      },
      {
        name: "マルチメディアと圧縮",
        explanation:
          "圧縮には元へ完全に戻せる可逆圧縮と、一部の情報を省いて小さくする非可逆圧縮があります。用途や再編集の必要性に応じて形式を選びます。",
        example:
          "PNGは可逆圧縮で図や文字に向き、JPEGは非可逆圧縮で写真を小さく保存する用途に向きます。",
        examTip:
          "画像形式だけでなく、可逆か非可逆か、透過を扱えるか、写真向きかを対で覚えます。",
      },
      {
        name: "データベースの基礎",
        explanation:
          "関係データベースは表でデータを管理します。主キーは行を一意に識別し、外部キーは表同士を関連付けます。重複や更新矛盾を減らす整理が正規化です。",
        example:
          "注文表に顧客名を繰り返さず顧客IDを置き、顧客表を参照することで重複を減らします。",
        examTip:
          "選択は行、射影は列、結合は複数表の関連データをまとめる操作です。",
      },
    ],
    checklist: [
      "CPU・主記憶・キャッシュ・補助記憶の関係を説明できる",
      "周辺機器と自動認識技術を用途で選べる",
      "OS・ファイルシステム・仮想記憶の役割を説明できる",
      "画像形式と圧縮方式の特徴を比較できる",
      "主キー・外部キー・正規化・基本操作を理解している",
    ],
  },
  {
    id: "internet",
    title: "インターネットの基礎",
    shortTitle: "インターネット",
    color: "#0369A1",
    accent: "#E0F2FE",
    weight: 16,
    summary:
      "ネットワークの仕組み、Web・メール、サイバー攻撃と防御、情報モラルを扱います。攻撃名だけでなく、狙われる箇所と有効な対策を組にして覚えます。",
    topics: [
      {
        name: "ネットワークと接続機器",
        explanation:
          "LANは限られた範囲、WANは離れた拠点を結ぶネットワークです。ルータは異なるネットワーク間で経路を選び、スイッチは同一LAN内で宛先へフレームを転送します。",
        example:
          "家庭内の端末をスイッチや無線LANでつなぎ、ルータを経由してインターネットへ接続します。",
        examTip:
          "ルータ＝ネットワーク間、スイッチ＝LAN内、アクセスポイント＝無線端末の接続口と整理します。",
      },
      {
        name: "TCP/IP・IPアドレス・DNS",
        explanation:
          "TCP/IPはインターネット通信の規約群です。IPアドレスは通信相手を識別し、DNSは人が扱うドメイン名をIPアドレスへ対応付けます。",
        example:
          "ブラウザにドメイン名を入力すると、DNSで宛先IPアドレスを調べてWebサーバへ接続します。",
        examTip:
          "DNSは名前解決、DHCPは端末へのネットワーク設定の自動割当てです。役割を入れ替えないようにします。",
      },
      {
        name: "Web・メールのプロトコル",
        explanation:
          "HTTP/HTTPSはWeb、SMTPはメール送信、POP3やIMAPはメール受信に使います。HTTPSはTLSにより通信相手の確認と通信内容の暗号化を行います。",
        example:
          "複数端末でメールを同期し、サーバ上のフォルダも共有したい場合はIMAPが適します。",
        examTip:
          "SMTP＝送信、POP3＝端末へ受信、IMAP＝サーバ上で管理、HTTPS＝暗号化されたWeb通信です。",
      },
      {
        name: "マルウェアとソーシャルエンジニアリング",
        explanation:
          "ウイルス、ワーム、トロイの木馬、ランサムウェアなどを総称してマルウェアと呼びます。フィッシングは偽の連絡やサイトで認証情報をだまし取ります。",
        example:
          "宅配業者を装うSMSから偽ログイン画面へ誘導し、IDとパスワードを入力させる手口がフィッシングです。",
        examTip:
          "自力で拡散するワーム、身代金を要求するランサムウェア、正規品を装うトロイの木馬を特徴で選びます。",
      },
      {
        name: "Web攻撃と多層防御",
        explanation:
          "SQLインジェクションは入力欄から不正なSQLを実行させ、XSSは閲覧者側で不正スクリプトを動かします。更新、入力検証、権限最小化、バックアップなどを重ねる多層防御が有効です。",
        example:
          "ランサムウェア対策では、更新と入口対策に加え、端末から切り離した世代別バックアップを用意します。",
        examTip:
          "攻撃対象を確認します。SQLインジェクションはDB操作、XSSは閲覧者のブラウザ、DoSはサービス継続性を狙います。",
      },
      {
        name: "暗号・認証と情報モラル",
        explanation:
          "共通鍵暗号は同じ鍵で暗号化・復号し高速です。公開鍵暗号は異なる鍵を使い、電子署名では送信者の秘密鍵で署名し、公開鍵で検証します。著作権や個人情報にも配慮が必要です。",
        example:
          "受信者だけに読ませる暗号化では受信者の公開鍵を使い、本人が作成した証明には送信者の秘密鍵で署名します。",
        examTip:
          "機密性の暗号化と、真正性・改ざん検知の電子署名では、誰の鍵を使うかを図に書きます。",
      },
    ],
    checklist: [
      "ルータ・スイッチ・アクセスポイントの役割を区別できる",
      "IPアドレス・DNS・DHCPの関係を説明できる",
      "Web・メールの主要プロトコルを用途で選べる",
      "代表的な攻撃の特徴と有効な対策を対応付けられる",
      "公開鍵暗号・電子署名・著作権の基本を理解している",
    ],
  },
  {
    id: "application",
    title: "アプリケーションソフトの利用",
    shortTitle: "アプリ活用",
    color: "#15803D",
    accent: "#DCFCE7",
    weight: 12,
    summary:
      "表計算でデータを正しく処理し、プレゼンテーションで要点を伝える実務領域です。画面を想像しながら参照先や関数の条件を追うと安定して得点できます。",
    topics: [
      {
        name: "数式とセル参照",
        explanation:
          "表計算の数式はセル番地を使って計算します。相対参照はコピー先に合わせて変化し、絶対参照は$記号を付けた行や列を固定します。",
        example:
          "単価B2に固定税率E1を掛ける式を下へコピーするなら、=B2*$E$1 とします。",
        examTip:
          "式をコピーした方向へ、$のない行・列だけを移動させて参照先を書き換えます。",
      },
      {
        name: "基本関数と条件判定",
        explanation:
          "SUMは合計、AVERAGEは平均、MAX・MINは最大・最小、COUNTは数値セル数を求めます。IFは条件の真偽で結果を分けます。",
        example:
          "=IF(C2>=65,\"合格\",\"要復習\") は、C2が65以上なら『合格』を返します。",
        examTip:
          "関数名より、引数の範囲・比較演算子・真の場合と偽の場合の順序を確認します。",
      },
      {
        name: "条件付き集計と検索",
        explanation:
          "COUNTIF・SUMIFは一つの条件で件数や合計を求め、複数条件にはCOUNTIFS・SUMIFSを使います。検索関数はキーに対応する値を表から取り出します。",
        example:
          "=COUNTIF(D2:D51,\"苦手\") で、D列が『苦手』の行数を数えられます。",
        examTip:
          "合計範囲と条件範囲を取り違えないよう、まず『何を判定し、何を集計するか』を言葉にします。",
      },
      {
        name: "並べ替え・抽出・集計・グラフ",
        explanation:
          "並べ替えは行の順序を変え、フィルターは条件に合う行だけを表示します。ピボットテーブルは多量の明細を項目別に集計し、グラフは目的に合う種類を選びます。",
        example:
          "売上明細を地域別・商品別にクロス集計する場合は、ピボットテーブルが効率的です。",
        examTip:
          "フィルターは元データを削除しません。複数キーの並べ替えでは優先順位も確認します。",
      },
      {
        name: "伝わるプレゼンテーション",
        explanation:
          "発表の目的と相手を定め、1枚1メッセージを基本に構成します。文字量、配色、グラフ、余白を整え、読み上げではなく視覚資料として要点を支えます。",
        example:
          "結論を見出しに置き、根拠となる数値を一つのグラフで示し、詳細データは補足資料へ回します。",
        examTip:
          "派手な効果より、統一・可読性・論理的な順序・出典表示を優先する選択肢を選びます。",
      },
    ],
    checklist: [
      "相対参照・絶対参照・複合参照を変換できる",
      "基本関数とIF関数の結果を計算できる",
      "条件付き集計や検索関数の用途を選べる",
      "並べ替え・抽出・ピボット集計を区別できる",
      "目的と相手に合うスライド表現を判断できる",
    ],
  },
];

export interface ExamInfo {
  title: string;
  level: string;
  durationMinutes: number;
  totalPoints: number;
  passingPoints: number;
  targetPoints: number;
  questionCount: number;
  questionCountScope: string;
  pointsPerQuestion: number | null;
  recommendedPaceSeconds: number;
  mockDistributionLabel: string;
  mockBlueprint: Array<{
    categoryId: StudyCategoryId;
    questionCount: number;
    maxPoints: number;
  }>;
  format: string;
  calculator: string;
  verifiedOn: string;
  scopeUrl: string;
  guideUrl: string;
  note: string;
}

export const examInfo: ExamInfo = {
  title: "情報検定（J検）情報活用試験",
  level: "2級",
  durationMinutes: 60,
  totalPoints: 100,
  passingPoints: 65,
  targetPoints: 75,
  questionCount: 50,
  questionCountScope: "令和8年度（2026年度）前期の公開PBT",
  pointsPerQuestion: 2,
  recommendedPaceSeconds: 72,
  mockDistributionLabel: "6・6・8・8・8・8・6問",
  mockBlueprint: [
    { categoryId: "strategy", questionCount: 6, maxPoints: 12 },
    { categoryId: "management", questionCount: 6, maxPoints: 12 },
    { categoryId: "data", questionCount: 8, maxPoints: 16 },
    { categoryId: "algorithm", questionCount: 8, maxPoints: 16 },
    { categoryId: "computer", questionCount: 8, maxPoints: 16 },
    { categoryId: "internet", questionCount: 8, maxPoints: 16 },
    { categoryId: "application", questionCount: 6, maxPoints: 12 },
  ],
  format: "多肢選択式（PBTはマークシート方式）",
  calculator: "条件を満たす一般的な電卓は使用可",
  verifiedOn: "2026-07-15",
  scopeUrl: "https://jken.sgec.or.jp/common/pdf/information/juse_2.pdf",
  guideUrl: "https://jken.sgec.or.jp/information/juse/",
  note:
    "合格基準は65点／100点。50問・各2点という内訳は最新公開PBTに基づく目安で、実施方式や年度により出題形式・問数が変わる可能性があります。",
};

export interface StudyPlanStep {
  dayRange: string;
  focus: string;
  tasks: string[];
  goal: string;
}

export interface StudyPlan {
  id: "7-days" | "14-days" | "30-days";
  days: 7 | 14 | 30;
  title: string;
  intensity: string;
  minutesPerDay: number;
  description: string;
  schedule: StudyPlanStep[];
}

export const studyPlans: StudyPlan[] = [
  {
    id: "7-days",
    days: 7,
    title: "7日間・直前集中プラン",
    intensity: "高",
    minutesPerDay: 90,
    description:
      "試験直前に全領域を一周し、16点領域と自分の苦手を優先して65点を越える力を作るプランです。毎日、学習後に短い確認問題を解きます。",
    schedule: [
      {
        dayRange: "1日目",
        focus: "現在地を測る",
        tasks: [
          "公開過去問題を60分で通して解く",
          "正誤と迷った問題を領域別に記録する",
          "目標を安全圏の75点以上に設定する",
        ],
        goal: "得点、時間不足、弱い領域を数値で把握する",
      },
      {
        dayRange: "2日目",
        focus: "経営戦略＋マネジメント",
        tasks: [
          "略語を対象と役割で整理する",
          "損益分岐点・PERT・EVMを手計算する",
          "間違えた用語を声に出して説明する",
        ],
        goal: "12点領域2つで取りこぼしを減らす",
      },
      {
        dayRange: "3日目",
        focus: "データ表現＋問題解決",
        tasks: [
          "進数・容量計算を反復する",
          "グラフと問題解決技法を用途で分類する",
          "疑似言語を変数表で追跡する",
        ],
        goal: "合計32点の重要領域で基本問題を安定させる",
      },
      {
        dayRange: "4日目",
        focus: "パソコンの基礎",
        tasks: [
          "CPU・メモリ・記憶装置を比較表にする",
          "OS・ファイル・マルチメディアを確認する",
          "主キー・外部キー・DB操作を演習する",
        ],
        goal: "似た用語を性能と役割で区別する",
      },
      {
        dayRange: "5日目",
        focus: "インターネットとセキュリティ",
        tasks: [
          "機器・プロトコル・名前解決を図にする",
          "攻撃名と対策を一対一で確認する",
          "暗号化と電子署名の鍵の向きを解く",
        ],
        goal: "攻撃の特徴から対策を即答できるようにする",
      },
      {
        dayRange: "6日目",
        focus: "アプリ活用＋苦手総復習",
        tasks: [
          "セル参照をコピー後の式に直す",
          "表計算関数とプレゼン原則を確認する",
          "苦手登録した問題だけを解き直す",
        ],
        goal: "同じ理由による誤答を残さない",
      },
      {
        dayRange: "7日目",
        focus: "本番リハーサル",
        tasks: [
          "未使用の問題セットを60分で解く",
          "終了10分前までに一周する配分を試す",
          "誤答の根拠だけを軽く見直して早く休む",
        ],
        goal: "75点以上と時間内完走を確認する",
      },
    ],
  },
  {
    id: "14-days",
    days: 14,
    title: "14日間・合格標準プラン",
    intensity: "中",
    minutesPerDay: 60,
    description:
      "1日1領域を細かく学び、後半で苦手の修正と模擬試験を行う標準プランです。知識確認と演習を毎日半分ずつにします。",
    schedule: [
      {
        dayRange: "1日目",
        focus: "診断",
        tasks: ["過去問題を時間無制限で解く", "誤答理由を知識・計算・読違いに分類する"],
        goal: "優先して直す弱点を3つ決める",
      },
      {
        dayRange: "2〜3日目",
        focus: "経営戦略とマネジメント",
        tasks: ["経営・システム用語を整理する", "損益分岐点・PERT・EVMを演習する"],
        goal: "用語問題と計算問題の型をそろえる",
      },
      {
        dayRange: "4〜5日目",
        focus: "データ表現",
        tasks: ["進数・容量・データ構造を学ぶ", "グラフ選択問題を理由付きで解く"],
        goal: "16点領域の基本を8割以上正解する",
      },
      {
        dayRange: "6〜7日目",
        focus: "問題解決",
        tasks: ["各技法を目的別にまとめる", "フローチャートと疑似言語を追跡する"],
        goal: "手順問題を焦らず表にして解ける",
      },
      {
        dayRange: "8〜9日目",
        focus: "パソコンの基礎",
        tasks: ["ハード・OS・圧縮を比較する", "データベースのキーと操作を演習する"],
        goal: "装置やDB用語を用途から選べる",
      },
      {
        dayRange: "10〜11日目",
        focus: "インターネット",
        tasks: ["通信の流れを図解する", "脅威・暗号・法務を対策とセットで覚える"],
        goal: "セキュリティ問題で根拠を説明できる",
      },
      {
        dayRange: "12日目",
        focus: "アプリ活用",
        tasks: ["セル参照と関数を演習する", "グラフ・スライドの原則を確認する"],
        goal: "式のコピー問題を正確に処理する",
      },
      {
        dayRange: "13日目",
        focus: "模擬試験",
        tasks: ["60分で50問を解く", "誤答と迷った問題を即日解き直す"],
        goal: "75点以上かつ見直し時間5分を確保する",
      },
      {
        dayRange: "14日目",
        focus: "最終調整",
        tasks: ["苦手問題だけを再挑戦する", "公式要領と当日の持ち物を確認する"],
        goal: "新しい範囲に手を広げず、自信を整える",
      },
    ],
  },
  {
    id: "30-days",
    days: 30,
    title: "30日間・盤石プラン",
    intensity: "低〜中",
    minutesPerDay: 40,
    description:
      "基礎理解、領域別演習、弱点補強、本番演習の4段階で積み上げるプランです。短時間でも毎日触れ、週ごとに復習日を入れます。",
    schedule: [
      {
        dayRange: "1〜2日目",
        focus: "準備と診断",
        tasks: ["試験仕様と7領域を確認する", "過去問題を解き領域別正答率を出す"],
        goal: "学習の優先順位を決める",
      },
      {
        dayRange: "3〜5日目",
        focus: "経営戦略",
        tasks: ["企業活動・分析・情報システムを学ぶ", "用語と計算を小問で確認する"],
        goal: "略語を具体的な利用場面で説明する",
      },
      {
        dayRange: "6〜8日目",
        focus: "マネジメント",
        tasks: ["計画・サービス・開発を整理する", "PERTとEVMを毎日1問解く"],
        goal: "図表と数値から進捗を判断する",
      },
      {
        dayRange: "9〜12日目",
        focus: "データ表現",
        tasks: ["進数・容量・構造・グラフを順に学ぶ", "4日目に領域テストを行う"],
        goal: "16点領域で正答率80%を取る",
      },
      {
        dayRange: "13〜16日目",
        focus: "問題解決",
        tasks: ["問題解決技法とモデルを整理する", "疑似言語を変数表で反復演習する"],
        goal: "長い問題文を処理手順へ置き換える",
      },
      {
        dayRange: "17〜20日目",
        focus: "パソコンの基礎",
        tasks: ["ハード・OS・マルチメディアを学ぶ", "DBと自動認識技術を演習する"],
        goal: "装置・形式・DB操作を比較して選ぶ",
      },
      {
        dayRange: "21〜24日目",
        focus: "インターネット",
        tasks: ["ネットワーク・Web・メールを図解する", "攻撃・暗号・情報モラルを学ぶ"],
        goal: "通信と防御を一連の流れで説明する",
      },
      {
        dayRange: "25〜27日目",
        focus: "アプリ活用",
        tasks: ["参照・関数・集計を手で追う", "グラフとプレゼンの改善例を選ぶ"],
        goal: "表計算問題を短時間で正確に解く",
      },
      {
        dayRange: "28日目",
        focus: "苦手の集中補強",
        tasks: ["苦手登録を正答率順に解き直す", "誤答理由を一文で書き換える"],
        goal: "同型問題を連続3問正解する",
      },
      {
        dayRange: "29日目",
        focus: "本番模擬",
        tasks: ["60分・50問で実施する", "得点と領域別正答率を最終確認する"],
        goal: "75点以上と見直し時間を確保する",
      },
      {
        dayRange: "30日目",
        focus: "最終確認",
        tasks: ["間違えた用語と公式だけを確認する", "受験案内・時間・持ち物を確認する"],
        goal: "疲れを残さず本番の手順を明確にする",
      },
    ],
  },
];

export interface QuickReference {
  id: string;
  term: string;
  meaning: string;
  examCue: string;
  categoryId: StudyCategoryId;
}

export const quickReferences: QuickReference[] = [
  {
    id: "swot",
    term: "SWOT分析",
    meaning: "内部環境の強み・弱みと、外部環境の機会・脅威を整理する手法。",
    examCue: "S/Wは内部、O/Tは外部",
    categoryId: "strategy",
  },
  {
    id: "ppm",
    term: "PPM",
    meaning: "市場成長率と相対的市場占有率で事業を分類し、資源配分を検討する手法。",
    examCue: "花形・金のなる木・問題児・負け犬",
    categoryId: "strategy",
  },
  {
    id: "erp",
    term: "ERP",
    meaning: "人・物・資金・情報など企業全体の資源を統合して管理する考え方やシステム。",
    examCue: "全社資源を一元管理",
    categoryId: "strategy",
  },
  {
    id: "wbs",
    term: "WBS",
    meaning: "プロジェクトの成果物や作業を、管理できる単位まで階層的に分解したもの。",
    examCue: "作業の分解",
    categoryId: "management",
  },
  {
    id: "critical-path",
    term: "クリティカルパス",
    meaning: "遅れるとプロジェクト全体の完了も遅れる、所要時間が最長の作業経路。",
    examCue: "最長経路・余裕0",
    categoryId: "management",
  },
  {
    id: "sla",
    term: "SLA",
    meaning: "サービス提供者と利用者が、稼働率などのサービス品質水準を合意する文書。",
    examCue: "品質水準の合意",
    categoryId: "management",
  },
  {
    id: "bit-byte",
    term: "ビットとバイト",
    meaning: "ビットは0か1を表す最小単位で、8ビットが1バイト。",
    examCue: "bitからBへは8で割る",
    categoryId: "data",
  },
  {
    id: "stack",
    term: "スタック",
    meaning: "最後に入れたデータから先に取り出す、後入れ先出しのデータ構造。",
    examCue: "LIFO・PUSH・POP",
    categoryId: "data",
  },
  {
    id: "queue",
    term: "キュー",
    meaning: "最初に入れたデータから先に取り出す、先入れ先出しのデータ構造。",
    examCue: "FIFO・待ち行列",
    categoryId: "data",
  },
  {
    id: "brainstorming",
    term: "ブレーンストーミング",
    meaning: "批判を避け、自由に多数の案を出し、他人の案を発展させる発想法。",
    examCue: "批判禁止・自由奔放・量・結合改善",
    categoryId: "algorithm",
  },
  {
    id: "kj-method",
    term: "KJ法",
    meaning: "意見をカード化し、似たものをまとめ、関係を図解して全体像を整理する手法。",
    examCue: "出した案をまとめる",
    categoryId: "algorithm",
  },
  {
    id: "pdpc",
    term: "PDPC",
    meaning: "目標までに起こり得る問題を予測し、代替策を含む対応手順を展開する図法。",
    examCue: "不測事態と代替ルート",
    categoryId: "algorithm",
  },
  {
    id: "evm",
    term: "EVM",
    meaning: "計画価値PV、出来高EV、実コストACを同じ尺度で比べ、進捗とコストを管理する手法。",
    examCue: "SV＝EV－PV、CV＝EV－AC",
    categoryId: "management",
  },
  {
    id: "bcp",
    term: "BCP（事業継続計画）",
    meaning: "災害や大規模障害の発生時にも重要業務を継続し、早期復旧するための方針と手順。",
    examCue: "重要業務・代替手段・復旧優先順位",
    categoryId: "management",
  },
  {
    id: "sram-dram",
    term: "SRAM / DRAM",
    meaning: "SRAMは高速でキャッシュ向き、DRAMは高密度化しやすく主記憶向き。",
    examCue: "SRAMはリフレッシュ不要",
    categoryId: "computer",
  },
  {
    id: "virtual-memory",
    term: "仮想記憶",
    meaning: "補助記憶の一部を利用し、主記憶より大きなプログラム空間を扱う仕組み。",
    examCue: "容量を補うが低速化もある",
    categoryId: "computer",
  },
  {
    id: "primary-key",
    term: "主キー",
    meaning: "関係データベースの表で、一つの行を重複なく識別する属性。",
    examCue: "一意・NULL不可",
    categoryId: "computer",
  },
  {
    id: "dns",
    term: "DNS",
    meaning: "ドメイン名とIPアドレスを対応付け、宛先を調べる名前解決の仕組み。",
    examCue: "名前からIPアドレスへ",
    categoryId: "internet",
  },
  {
    id: "phishing",
    term: "フィッシング",
    meaning: "実在組織を装う連絡や偽サイトで、認証情報などをだまし取る攻撃。",
    examCue: "偽サイトへの誘導",
    categoryId: "internet",
  },
  {
    id: "digital-signature",
    term: "電子署名",
    meaning: "送信者の秘密鍵で署名し、公開鍵で本人性と改ざんの有無を検証する技術。",
    examCue: "署名は送信者の秘密鍵",
    categoryId: "internet",
  },
  {
    id: "absolute-reference",
    term: "絶対参照",
    meaning: "表計算で$記号を付け、数式をコピーしても参照する行や列を固定する指定。",
    examCue: "$A$1は行列とも固定",
    categoryId: "application",
  },
  {
    id: "countif",
    term: "COUNTIF",
    meaning: "指定した範囲のうち、一つの条件を満たすセルの個数を数える関数。",
    examCue: "範囲→条件の順",
    categoryId: "application",
  },
  {
    id: "pivot-table",
    term: "ピボットテーブル",
    meaning: "大量の明細を項目の組合せごとに素早く集計・クロス集計する機能。",
    examCue: "行・列・値を組み替える",
    categoryId: "application",
  },
];
