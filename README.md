# appstore-landing-page

**GitHub Pages:** https://eik-awa.github.io/appstore-landing-page/

Eiki Ogawa の iOS アプリ紹介サイト。ビルド不要の静的サイトです。

## 構成

```
index.html               トップ（アイコンのアプリ一覧・ピックアップ・詳しい一覧）
apps/<slug>/index.html   各アプリの詳細ページ（タイトルと OGP だけを持つ薄い HTML）
support.html             サポート
assets/apps.js           アプリ情報（一覧・詳細・サイドナビ・検索はすべてここから描画）
assets/site.js           画面の組み立て
assets/style.css         共通スタイル
assets/img/<slug>/       icon.webp と ss-1.webp, ss-2.webp …（WebP に変換済み）
```

## アプリを追加するとき

1. `assets/apps.js` の `APPS` にエントリを追加する
2. 画像を `assets/img/<slug>/` に置く（アイコン 512px、縦長スクショは横幅 640px 程度）
3. `apps/<slug>/index.html` を既存のアプリからコピーし、`data-app` と `<title>` / `<meta>` を書き換える

任意の項目: `isNew: true`（トップの「NEW」告知に出る）、`crew` / `bestiary`（キャラ紹介・図鑑。深海戦航を参照）、`video`（プレイ動画。`board` を付けるとトップのピックアップに横長で出る。ひとふで勇者を参照）

## ローカル確認

```sh
python3 -m http.server 8000   # http://localhost:8000/
```
