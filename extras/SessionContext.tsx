// Provider Pattern (Context API) — sessão de autenticação.
// Copie para: src/context/SessionContext.tsx
//
// Depois envolva o <Stack> em app/_layout.tsx:
//
//   import { SessionProvider } from '@/src/context/SessionContext';
//   ...
//   <SessionProvider>
//     <Stack screenOptions={{ headerShown: false }}> ... </Stack>
//   </SessionProvider>
//
// E use em qualquer tela:
//   const { session, signIn, signOut } = useSession();

import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';

// 1. O TIPO do contexto (shape estável: estado + ações)
type SessionData = {
  session: string | null;   // o "token"
  isLoading: boolean;       // true enquanto lê o storage
  signIn: (token: string) => void;
  signOut: () => void;
};

// 2. O contexto com um defaultValue COERENTE (mesmo shape do value do Provider)
const SessionContext = createContext<SessionData>({
  session: null,
  isLoading: false,
  signIn: () => {},
  signOut: () => {},
});

// 3. O Provider — fino, sem regra de negócio (delegue a use cases se precisar)
export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<string | null>(null);
  const [isLoading] = useState(false);
  // Numa versão real: useEffect lendo expo-secure-store e setando isLoading=false no fim

  const signIn = useCallback((token: string) => setSession(token), []);
  const signOut = useCallback(() => setSession(null), []);

  // useMemo evita re-renderizar a árvore inteira a cada render do Provider
  const value = useMemo(
    () => ({ session, isLoading, signIn, signOut }),
    [session, isLoading, signIn, signOut]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

// 4. O hook, pra consumir com tipagem correta
export const useSession = () => useContext(SessionContext);
