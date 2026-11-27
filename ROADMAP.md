# Roadmap

Harness そのもの（仕組み）で、次に検討することです。

## 次に検討すること

- 「1つのプロジェクトを触る会話は1つまで」を Guard で強制するか
- 必要になったら：SNS・動画の専用の仕組み（投稿の役・決まった形の動画生成スクリプト・月の予算）
- `rules/` をさらに短くまとめるか（「Guard が強制すること」と「判断で守ること」の2つに分ける案）
- 導入を1つのコマンドにまとめるか
- **Guard の残り（2026-11-22。[経緯](decisions/2026-11-22-night-prompts.md)。次に Guard に触るとき）**
  - 最初に：Artifact の判定で、場所の検査より先に `realpath` が共有フォルダの住所へ触る（sns の S-2026-11-22-14 R1）
  - `git -C <場所> push` は push の関所（区切りの Review の確かめ）に当たらない（`pushGate` が `git` の次の語しか見ない。前からの穴。11-22 に判定へ文字列を渡して再現。直るまで、この形で main へ push しない）
  - `--url-query` の式が長大な命令で遅い、web-get の名前に `[]` を使うと必須の検査を通る、Worker・Reviewer も web-get を使える（同 R2・R3）
  - 作業フォルダの外への Grep・Glob は Claude Code 自身の確認画面が出る（11-22 に2回）。夜に要るなら許可に足すか決める
  - `check-install.mjs` に matcher の `Artifact` の確認を足す
  - 数日後に `prompts.jsonl` で、ページの確認画面が消えたかを見る
