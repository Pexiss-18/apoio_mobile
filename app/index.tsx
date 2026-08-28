// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  ROTA RAIZ "/" — o porteiro do app                                       ║
// ║  Rota: app/index.tsx                                                     ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// REGRA DO EXPO ROUTER: o arquivo chamado "index" é a rota do próprio
// diretório. Como este está direto em app/, ele é a rota RAIZ: "/"
//
//   app/index.tsx                  ->  /
//   app/login/login.tsx            ->  /login/login
//   app/(drawer)/(tabs)/list.tsx   ->  /list   (os grupos somem da URL)
//
// ESTA TELA NÃO DESENHA NADA. Ela só existe pra chutar o usuário pro login.
// É a versão mais simples possível de um "route guard".

import { Redirect } from 'expo-router';

export default function Index() {
  // <Redirect> é a navegação DECLARATIVA: em vez de chamar uma função,
  // você RENDERIZA um componente e o Expo Router entende "vá pra lá".
  //
  // Ele substitui a rota atual (não empilha), então o botão "voltar"
  // não traz o usuário de volta pra cá — o que é exatamente o desejado.
  //
  // ⚠️ O caminho é "/login/login" (duplicado) porque a estrutura é:
  //      app/login/          ← a pasta
  //          login.tsx       ← o arquivo
  //    Se o arquivo se chamasse index.tsx, a rota seria só "/login".
  return <Redirect href="/login/login" />;
}

// ─────────────────────────────────────────────────────────────────────────
// VERSÃO COM AUTENTICAÇÃO DE VERDADE (se o professor pedir):
//
//   import { Redirect } from 'expo-router';
//   import { useSession } from '@/src/context/SessionContext';
//
//   export default function Index() {
//     const { session, isLoading } = useSession();
//     if (isLoading) return <ActivityIndicator />;         // esperando o storage
//     if (!session)  return <Redirect href="/login/login" />;   // sem sessão
//     return <Redirect href="/(drawer)/(tabs)" />;              // logado
//   }
//
// O SessionContext pronto está em EXTRAS/SessionContext.tsx
// ─────────────────────────────────────────────────────────────────────────
