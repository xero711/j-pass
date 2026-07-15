# J-PASS

情報検定（J検）情報活用試験2級の合格対策サイトです。公式出題範囲に沿った完全オリジナル問題で、要点学習・問題演習・苦手復習・最新公開PBTの領域配分に合わせた模擬試験を一つにまとめています。

## 主な機能

- 公式7領域を整理した要点教材と理解度チェック
- 7領域 × 10問、合計70問のオリジナル4択問題
- 正解理由と一行ポイントを表示する即時解説
- 自分で「苦手」にした問題と誤答の自動保存
- 苦手問題だけをまとめて解き直す復習モード
- 50問・60分・100点満点の模擬試験
- 領域別スコア、正答率、連続学習日数、模試履歴
- 試験日カウントダウンと7日／14日／30日学習プラン
- PC・タブレット・スマートフォン対応

学習記録はブラウザのlocalStorageにだけ保存され、外部サーバーへ送信されません。設定画面からJSON形式でバックアップできます。

## ローカルで動かす

Node.js 22.13以降が必要です。

~~~bash
npm install
npm run dev
~~~

品質確認：

~~~bash
npm run lint
npm test
~~~

## GitHub Pagesで公開する

1. このフォルダーをGitHubリポジトリへpushします。
2. GitHubの Settings → Pages → Build and deployment で、Sourceを GitHub Actions にします。
3. mainブランチへpushすると、.github/workflows/deploy.yml が自動でビルド・公開します。

ユーザーサイト（name.github.io）とプロジェクトサイト（name.github.io/repository/）のどちらでも、公開先のパスはワークフローが自動設定します。

## 試験情報について

- 情報活用試験2級：60分、100点満点中65点で合格
- 50問・各2点は令和8年度（2026年度）前期の公開PBTに基づく目安
- CBTを含む実施方式・年度によって出題形式や問数が変わる可能性があります

J-PASSはJ検（情報検定）の公式サイトではありません。掲載問題・解説は独自作成です。最新情報は以下の公式情報を確認してください。

- [J検 公式受験要領](https://jken.sgec.or.jp/information/juse/)
- [情報活用試験2級 公式出題範囲](https://jken.sgec.or.jp/common/pdf/information/juse_2.pdf)
- [公式過去問題](https://jken.sgec.or.jp/docs/past_test.html)
