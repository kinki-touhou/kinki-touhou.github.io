# 東方永萃地 ホームページ（2026年度版）

## このリポジトリについて
このリポジトリは、近畿大学非公認東方サークル「東方永萃地」の公式ホームページ制作・運用のためのリポジトリです。  
2026年度版では、左固定サイドバー＋右メイン構成の和風UIおよびオブジェクト指向設計のCSS・JavaScriptへ全面刷新しています。

## デプロイ
編集後、`main` ブランチへ反映（マージ／プッシュ）するだけで GitHub Pages へ自動的にデプロイされます。

## ファイル構成

```text
root/
   ├ .gitignore
   ├ favicon.ico
   ├ index.html
   ├ about.html
   ├ output.html
   ├ 404.html
   ├ google0baff7bf63bccc36.html
   ├ README.md
   ├ 2025_eisuichi/
   │  ├ 2025_eisuichi_XXX.webp
   │  └ uraniwaTouhou/
   ├ 2026_eisuichi/          ← 2026年度の活動写真・作品を追加予定
   ├ img/
   │  ├ eisuichi_header.jpeg
   │  ├ icon.jpg
   │  ├ IMG_2188-2.jpg
   │  └ japanese-paper.jpg
   ├ css/                    ← 役割ごとのオブジェクト指向5ファイル構成
   │  ├ base.css             (テーマ変数・リセット・和紙背景・基本文字設定)
   │  ├ layout.css           (左固定サイドバー・右メイン骨格・スマホドロワー・フッター)
   │  ├ components.css       (ヒーロー・カード・バッジ・ボタン・Q&A・トップへ戻る)
   │  ├ pages.css            (Homeスライド・四季年表・About・Output・404固有設定)
   │  └ effects.css          (陰陽玉ローディング・背景スペルカードキャンバス)
   ├ js/                     ← オブジェクト指向2ファイル構成
   │  ├ particle.js          (背景スペルカード弾幕 & 魔法陣クラス)
   │  └ main.js              (ローディング・ドロワー・カウントダウン・Swiper・ギャラリー統合)
   ├ json/
   │  ├ kouroumu-date.json   (東方紅楼夢カウントダウン用日程データ)
   │  └ works.json           (Outputページ作品ギャラリーデータ)
   └ txt/
      └ about.txt            (About Usページ紹介文)
```

## 更新・メンテナンス方法

* **作品を追加したいとき**：`json/works.json` に要素を追記すると `output.html` へ自動的にカード・カテゴリ件数が反映されます（音声ファイルは軽量化のため `.mp3` 推奨）。
* **2026年度のスライド写真を追加したいとき**：`2026_eisuichi/` フォルダに画像を配置し、`index.html` 内のスライド雛形コメントをコピーして追加してください。
* **紅楼夢の日程を更新したいとき**：`json/kouroumu-date.json` に次回日程を追記すると、サイドバーのカウントダウンが自動的に次の未来日へ切り替わります。
* **代表挨拶ポストを差し替えたいとき**：`index.html` の「2026年度 体制・代表挨拶」内のXポストURLを差し替えてください。

## 命名規則
単語をハイフン（`-`）で区切る形式（ケバブケース）を採用します。例：`kebab-case`  
CSSクラスは以下の接頭辞で役割を分けています。

* `.l-`：レイアウト骨格（Layout）
* `.c-`：再利用UI部品（Component）
* `.p-`：ページ固有スタイル（Page）
* `.is-`：状態クラス（State：`.is-current`, `.is-active`, `.is-open` など）

## コミットメッセージの書き方
コミットメッセージは以下の様に書いてください。

* `[add]:` 機能追加
* `[update]:` 機能更新
* `[fixed]:` 機能修正
* `[finish]:` 機能完成
* `[delete]:` 機能削除
