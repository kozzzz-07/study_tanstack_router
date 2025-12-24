# tanstack routerを使ってみる
## frontend
- 起動
  - cd frontend
  - npm run dev

## backend
- MongoDB Atlas を利用する
  - https://www.mongodb.com/cloud/atlas/register
- .envを更新する
    - MONGO_URI
    - JWT_SECRET
- 起動
  - cd backend
  - npm run dev

## 認証機能付き投稿アプリ
- React × Tanstack Router
- Hono
- 認証
  - アクセストークン
    - メモリ
  - リフレッシュトークン
    - Cookie