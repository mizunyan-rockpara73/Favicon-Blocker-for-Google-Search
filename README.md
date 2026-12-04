# Favicon Blocker for Google Search

Google検索結果に紛れ込む量産型の詐欺サイト・スパムサイトを、**ファビコン（サイトアイコン）のSHA-256ハッシュ値**によって検知し、リンクを無効化して非表示にしたり、「墓標（☠️）」へ置き換えるGoogle Chrome拡張機能／Firefoxアドオンです。

## 概要

ドメイン名やサイト名を次々と変えて検索結果に現れる量産型詐欺サイト（通販詐欺・フィッシング等）は、多くの場合**同じファビコン画像を使い回している**という特徴があります。  
本拡張機能は、Google検索結果に表示されるファビコンのハッシュ値をブラウザ上でリアルタイムに照合し、登録済みの悪質ハッシュと一致した検索結果を即座に無害化します。

## 主な機能

- **ファビコンのハッシュ照合（SHA-256）**  
  URLやドメイン変更に左右されず、同一のファビコン画像を使用する量産型サイトをまとめて検知し非表示にします。
- **墓標化モード（リンク無効化＆視覚的ブロック）※Chromeのみ**  
  検知した検索結果を `☠️` アイコン付きの墓標カードへ置き換え、誤クリックや不正サイトへの遷移を防止します。
- **ホワイトリスト機能**  
  正規の公式サイト（例：公式通販サイト等）が誤ってブロックされるのを防ぐため、指定ドメインを除外登録できます。
- **完全ローカル処理・プライバシー保護**  
  ハッシュ計算やブロック判定はすべてユーザーのブラウザ内（ローカル）で完結し、検索履歴や閲覧データを外部サーバーへ送信することはありません。

## インストール・関連リンク

- **Firefox Add-ons（公開中）**  
  https://addons.mozilla.org/ja/firefox/addon/favicon-blocker-for-google/
- **Chrome Web Store**  
  公開準備中
- **解説・導入ガイド（あそぶログ！）**  
  https://asobu.blog/blog/favicon-blocker-for-google-search/

## 開発・ライセンス

- **Planning & Direction:** Dreaming Factory（みずにゃん）
- **Code Implementation:** Gemini
- **License:** MIT License

ーーー

# Favicon Blocker for Google Search

A browser extension that detects mass-produced scam and spam sites in Google Search results using **SHA-256 favicon hashes**, disables their links, and replaces them with harmless "tombstone (☠️)" cards.

## Overview

Mass-produced scam sites (such as fake online shops and phishing pages) frequently change their domain names and site titles, yet they almost always **reuse the exact same favicon image**.  
This extension calculates the SHA-256 hash of favicons displayed in Google Search results in real time and immediately neutralizes any result that matches a registered malicious hash.

## Key Features

- **SHA-256 Favicon Hash Matching**  
  Detects cloned scam sites sharing the same favicon image, regardless of domain or URL changes.
- **Tombstone Mode (Link Disabling & Visual Blocking)**  
  Replaces detected search results with `☠️` tombstone cards to prevent accidental clicks and visits to malicious websites.
- **Whitelist Support**  
  Allows you to exclude legitimate official domains (e.g., official retail websites) to prevent false positives.
- **100% Local Processing & Privacy-Friendly**  
  All hash calculations and blocking checks run entirely locally within your browser. No search history or browsing data is ever sent to external servers.

## Installation & Links

- **Firefox Add-ons (Available Now)**  
  https://addons.mozilla.org/ja/firefox/addon/favicon-blocker-for-google/
- **Chrome Web Store**  
  Coming soon
- **Article & Guide (Japanese / あそぶログ！)**  
  https://asobu.blog/blog/favicon-blocker-for-google-search/

## Credits & License

- **Planning & Direction:** Dreaming Factory (mizunyan)
- **Code Implementation:** Gemini
- **License:** MIT License
