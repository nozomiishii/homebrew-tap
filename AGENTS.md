# Guidelines

## セットアップ

```sh
mise run setup
```

## ドキュメント

ドキュメントの一覧は [docs/README.md](docs/README.md) にあります。

## Cask の更新

`Casks/` を編集したら `brew ruby scripts/generate-cask-api.rb nozomiishii/tap` で `api/cask/` を再生成してください。背景と注意点は [docs/cask-APIメタデータの生成.md](docs/cask-APIメタデータの生成.md) にあります。
