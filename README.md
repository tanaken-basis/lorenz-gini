#### [English](#english) | [日本語](#日本語)
## 日本語
# ジニ係数とローレンツ曲線の学習ツール 

![screenshot](img/lorenz-gini_example_ja.png)

このWebアプリは、世帯ごとの所得を入力するとローレンツ曲線を描画し、ジニ係数を計算・可視化できる学習用ツールです。  
React + Vite で構築され、数式の描画には better-react-mathjax を利用しています。  

## 特徴
- 世帯数（最大200）を設定可能  
- 各世帯の所得を入力するとローレンツ曲線とジニ係数が即座に更新  
- ローレンツ曲線と完全平等線に挟まれる領域を色付きで表示  
- 各区間（台形）の面積を計算して表に表示  
- ホバーで対応する区間や表が強調表示され、数式ラベル $`X_i, Y_i`$ も表示  

## デモ

[プログラムの使用例(Webアプリ)](https://tanaken-basis.github.io/lorenz-gini/) で実際の挙動を確かめることができますのでご覧ください。

## セットアップ
```bash
# 依存関係をインストール
npm install

# 開発サーバーを起動
npm run dev
````

ブラウザで `http://localhost:5173` を開いて利用できます。

---

#### [English](#english) | [日本語](#日本語)
## English
# Learning Tool: Gini Coefficient and Lorenz Curve

![screenshot](img/lorenz-gini_example_en.png)

This web application is an educational tool to visualize the **Lorenz curve** and calculate the **Gini coefficient** from household income data.
It is built with **React + Vite**, and math formulas are rendered using better-react-mathjax.


## Features

* Adjustable number of households (up to 200)
* Input household incomes → Lorenz curve & Gini coefficient update immediately
* Area between Lorenz curve and equality line highlighted
* Each trapezoid area shown in a table
* Hover interaction highlights corresponding trapezoid and table row, shows $`X_i, Y_i`$ labels

## Demo

Check out the [example of program usage](https://tanaken-basis.github.io/lorenz-gini/) to see how it works.

## Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open `http://localhost:5173` in your browser.


