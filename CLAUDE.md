# Groops NOTES - 開発ログ

## プロジェクト概要
- **正式名称**: Groops NOTES
- **概要**: グループ共有テキストエディタ（将来は掲示板・チャット機能も含む可能性あり）
- **設計書**: /Users/machida/groops/architecture.md
- **エディタ仕様**: /Users/machida/groops/tataki/README-2.md
- **CEO/PM**: 町田氏（brabio.jp CEO）
- **モバイルアプリ化**: Capacitor で Web → iOS/Android 変換予定

## 技術スタック
- React + Vite + TypeScript
- shadcn/ui (Tailwind CSS v4)
- Supabase (Auth, PostgreSQL, Realtime)
- Zustand (状態管理)
- @dnd-kit (ドラッグ&ドロップ)
- @use-gesture/react (スワイプ)
- i18next (多言語対応)
- date-fns (日付処理)

## 重要な設計方針
- **「データが消えることは絶対にない」** がGroops全体の核心的安全保証
- ロールバックはテキストエディタ固有ではなく **Groops全モジュール共通の基盤機能**
- ロールバックUIは **macOS Time Machine風** の美しいビジュアル（営業デモ用）
- ITスキルが非常に低いユーザー・個人メールを持たない会社員も対象
- **マニュアル不要** が最優先のUI方針

## UI調整メモ
- 通常モードの行間: かなり詰めた (py-0, text-sm, leading-tight) ← 町田氏の指示

---

## 会話ログ

### 会話1: 全体設計
- architecture.md 作成・確認

### 会話2: groops-notes-editor-v1 (このチャット)
**実装済み:**
- Phase 1: プロジェクト基盤 (Vite+React+TS+shadcn/ui+Supabase client)
- Phase 1: i18n基盤 (日本語/英語)
- Phase 1: レイアウト (AppShell, Header)
- Phase 1: 認証 (Supabase Auth, LoginForm, AuthGuard) ※現在一時無効化中
- Phase 3: 型定義 + lineOperations純粋関数
- Phase 3: Zustandストア (editorStore)
- Phase 3: エディタUI 通常モード (Enter=改行, Backspace=空行削除)
- Phase 3: UNDO (1手戻し)
- Phase 4: スワイプモード (横スワイプで行削除、赤背景)
- Phase 4: モード切替 (通常/スワイプ ワンタップ切替)
- Phase 5: ドラッグ&ドロップ行並べ替え (@dnd-kit, 長押しで発動)
- Phase 6: Time Machine ロールバックUI (3D perspective, SnapshotCard, RestoreConfirm)
- Phase 7: 曜日自動補完 (12/18 → 12/18（金）, Tab/タップで確定)

**未着手:**
- Phase 2: Supabaseマイグレーション (テーブル・RLS・関数)
- Phase 2: デモグループ作成
- Phase 2: ドキュメントCRUD (DocumentList, DocumentCard)
- Phase 3 Step 11: Supabase連携 (自動保存・読み込み)
- Phase 7 Step 23-24: メンバー名補完 (@トリガー)
- Phase 8: ロックベース共同編集 (Realtime, Presence)
- Phase 9: 7言語翻訳完成
- Phase 10: モバイル仕上げ、エラーハンドリング、アクセシビリティ

**ファイル構成:**
```
/Users/machida/my-project/
├── legacy/index.html              # 旧メモ帳アプリ（退避済み）
├── src/
│   ├── components/
│   │   ├── auth/                  # LoginForm, AuthGuard
│   │   ├── editor/                # EditorContainer, EditorToolbar, LineList, LineItemNormal, LineItemSwipe, SortableLineItem
│   │   ├── layout/                # AppShell, Header
│   │   ├── rollback/              # TimeMachineView, SnapshotCard, RestoreConfirm, RollbackButton
│   │   └── ui/                    # shadcn/ui (button, card, dialog, input, label, sonner)
│   ├── hooks/useAuth.ts
│   ├── stores/authStore.ts, editorStore.ts
│   ├── lib/supabase.ts, lineOperations.ts, dateAssist.ts, utils.ts
│   ├── types/editor.ts, models.ts
│   └── i18n/config.ts
├── public/locales/{ja,en}/translation.json
├── supabase/migrations/           # まだ空
└── .env.local                     # Supabase接続情報（未設定）
```
