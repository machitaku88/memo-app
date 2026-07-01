// import { AuthGuard } from '@/components/auth/AuthGuard' // TODO: Supabase接続後に有効化
import { AppShell } from '@/components/layout/AppShell'
import { EditorContainer } from '@/components/editor/EditorContainer'

function App() {
  return (
    // <AuthGuard>
      <AppShell>
        <EditorContainer />
      </AppShell>
    // </AuthGuard>
  )
}

export default App
