---
tags:
  - homebrew
  - mise
  - cask
aliases:
  - cask API
  - api/cask
---

# cask API メタデータの生成

このリポジトリでは、各 cask に対応する JSON メタデータ（`api/cask/<token>.json`）を [scripts/generate-cask-api.rb](../scripts/generate-cask-api.rb) で生成し、リポジトリにコミットして公開しています。

## JSON メタデータをコミットしている理由

`mise` の `brew-cask:` バックエンドがサードパーティ tap の cask 情報を取得するとき、`api/cask/<token>.json` を参照します。Homebrew 本体は `Casks/<token>.rb` を直接読み込めますが、tap に JSON API がないと `mise` から参照できないため、リポジトリ側で生成物を保持しています。

| 選択肢 | 評価 |
| --- | --- |
| `Casks/<token>.rb` のみ置く | Homebrew 本体では動くが、`mise` の `brew-cask:` バックエンドから参照できない |
| `api/cask/<token>.json` を生成してコミットする | `mise` が参照する JSON API を追加のホスティングなしで提供でき、cask の更新と同じコミットで同期できる |

## 生成の仕組み

生成は次のコマンドで行います。

```sh
brew ruby scripts/generate-cask-api.rb nozomiishii/tap
```

実行環境ごとのパスや OS 構成による差分を抑えるため、`scripts/generate-cask-api.rb` では次の処理を入れています。

- cask の読み込み前に `Cask::Cask.generating_hash!` を呼び、`HOMEBREW_PREFIX` と `HOME` をプレースホルダへ置き換えます。
- `Homebrew::SimulateSystem.with` で最新の対応 macOS・ARM アーキテクチャを前提にシミュレートします。
- `tap`・`full_token` を引数の tap 名、`ruby_source_path` をリポジトリルートからの相対パスで上書きし、読み込み元パスによる差分を防ぎます。

## 更新フロー

各アプリのリリースワークフロー（例: [Brooklyn の release workflow](https://github.com/nozomiishii/Brooklyn/blob/main/.github/workflows/release.yaml)）が、cask の更新と同じコミットで `scripts/generate-cask-api.rb` を実行して `api/cask/<token>.json` を更新します。

## CI での検証

このリポジトリの CI（[.github/workflows/_recommended.yaml](../.github/workflows/_recommended.yaml) の `Validate cask API generation` ジョブ）で、PR と `main` のたびに生成コマンドが通ることを検証しています。

## デメリット

- `Casks/<token>.rb` と `api/cask/<token>.json` の二重管理になります。CI は生成コマンドが成功することだけを検証しており、コミット済み JSON との差分一致までは見ないため、手動で cask を編集した際に再生成を忘れるとズレます。
- 新しい cask を追加する場合、そのアプリのリリースワークフロー側にも生成・コミット手順を組み込む必要があります。

## 注意点

- cask の lifecycle hook は、JSON API へ出力でき `mise` でも扱えるよう、Ruby ブロックの `preflight` / `postflight` ではなく `postflight_steps` などの宣言的ステップで書きます。
- `scripts/generate-cask-api.rb` は Homebrew の内部 API（`Homebrew::API.with_no_api_env`・`Cask::Cask.generating_hash!`・`Homebrew::SimulateSystem.with`・`Cask::CaskLoader::FromPathLoader`・`to_hash_with_variations`）に依存しており、Homebrew の更新で壊れる可能性があります。

## 見直しのタイミング

`mise` が JSON メタデータなしでサードパーティ tap の cask を扱えるようになったとき、または `mise` 経由での cask 管理をやめたときに、`api/cask/` と生成スクリプトの廃止を検討します。
