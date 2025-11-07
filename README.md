# Infra Guardian Prototype

半自動インフラ管理プロトタイプ（点検ロボット -> 進捗管理 -> 年度報告書生成）。

## 構成
- backend/: Node/Express API (アップロード、一覧、ステータス更新、PDF報告書生成)
- frontend/: Vite + React フロントエンド (地図、アップロード、レポート出力、アクセシビリティ)

## ローカル起動（開発用）
1. backend:
   - cd backend
   - npm install
   - node app.js
2. frontend:
   - cd frontend
   - npm install
   - npm run dev

## セキュリティ注意
実運用時は認証（OIDC等）、暗号化、個人情報削除、監査ログを必ず実装してください。

## ライセンス
MIT
