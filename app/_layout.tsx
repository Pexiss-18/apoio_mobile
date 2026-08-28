// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  LAYOUT RAIZ — a moldura mais externa do app inteiro                     ║
// ║  Rota: app/_layout.tsx                                                   ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// O QUE É UM _layout.tsx?
//   NÃO é uma tela. É a MOLDURA que envolve as rotas filhas.
//   O slide chama de "moldura persistente": o header/footer definidos aqui
//   NÃO são remontados quando a rota filha muda — só o miolo troca.
//
// ESTE É O PRIMEIRO ARQUIVO QUE O EXPO ROUTER CARREGA. Tudo passa por aqui.
//
// A HIERARQUIA COMPLETA DE NAVEGAÇÃO DESTE APP:
//
//   app/_layout.tsx           <Stack>     ← VOCÊ ESTÁ AQUI
//    ├── index.tsx                        (redireciona pro login)
//    ├── login/login.tsx                  (tela de login)
//    ├── modal.tsx                        (modal)
//    └── (drawer)/_layout.tsx  <Drawer>   (menu lateral)
//         └── (tabs)/_layout.tsx <Tabs>   (barra de abas)
//              ├── index.tsx              (Registrar)
//              ├── list.tsx               (Lista)
//              └── maps.tsx               (Mapa)

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

// Import "de efeito colateral" (sem { }): não traz nenhuma variável, só faz a
// biblioteca se inicializar. O Reanimated PRECISA ser importado na raiz do app.
// ⚠️ NÃO APAGUE esta linha — o Drawer depende do Reanimated pra animar.
import 'react-native-reanimated';

// ┌─ A ÂNCORA DE DEEP LINK ────────────────────────────────────────────────┐
// "unstable_settings" é um objeto especial que o Expo Router lê deste arquivo.
//
// O PROBLEMA que ele resolve: se o usuário abrir o app direto numa tela
// profunda (por um link, uma notificação), a pilha de navegação teria UMA
// tela só — e o botão "voltar" não teria pra onde ir.
//
// A SOLUÇÃO: "anchor" insere uma rota FANTASMA embaixo na pilha. Aqui dizemos
// que a base de tudo é o 'login'. Assim o "voltar" sempre tem destino.
//
// (Em versões/exemplos mais antigos essa propriedade se chama initialRouteName.)
// └────────────────────────────────────────────────────────────────────────┘
export const unstable_settings = {
  anchor: 'login',
};

// "export default" é OBRIGATÓRIO em todo arquivo de rota/layout do Expo Router.
// É assim que o roteador encontra o componente. Sem isso, a rota não funciona.
export default function RootLayout() {

  return (
    // <> </> é um "Fragment": agrupa elementos sem criar uma View extra na tela.
    // Precisamos dele porque o return só pode devolver UM elemento, e aqui
    // temos dois (o Stack e a StatusBar).
    <>
      {/* ── O NAVEGADOR STACK (pilha de telas) ───────────────────────────
          Stack = as telas se EMPILHAM uma sobre a outra, com histórico.
          É o que dá a animação de deslizar e o botão "voltar" nativo.

          screenOptions = configuração GLOBAL, vale pra todas as telas filhas.
          headerShown: false = esconde a barra de título do Stack em tudo.
          (o header visível do app vem do Drawer, não daqui)            */}
      <Stack screenOptions={{ headerShown: false }}>

        {/* Cada <Stack.Screen> DECLARA uma rota filha.
            "name" = o nome do arquivo/pasta, SEM a extensão .tsx

            ⚠️ Declarar aqui não é obrigatório (o Expo Router acha os arquivos
               sozinho), mas é assim que você configura cada rota. */}

        {/* app/index.tsx — a rota "/" */}
        <Stack.Screen name="index" options={{ headerShown: false }} />

        {/* app/login/ — a PASTA login (contém login.tsx) */}
        <Stack.Screen name="login" />

        {/* app/(drawer)/ — o grupo do menu lateral.
            Os parênteses no nome da pasta = GRUPO DE ROTAS: organiza os
            arquivos mas NÃO aparece na URL final. */}
        <Stack.Screen name="(drawer)" />

        {/* app/modal.tsx — apresentado como MODAL.
            presentation: 'modal' = a tela SOBE de baixo cobrindo a atual,
            em vez do deslize lateral padrão ('card').
            Outras opções: 'card' (padrão), 'transparentModal', 'formSheet'. */}
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />

      </Stack>

      {/* Barra de status do celular (relógio, bateria, sinal).
          style="auto" = escolhe texto claro ou escuro automaticamente,
          conforme o fundo e o tema do sistema. */}
      <StatusBar style="auto" />
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// SE O PROFESSOR PEDIR PRA ADICIONAR UMA TELA NA RAIZ:
//
//   1. crie o arquivo, ex: app/sobre.tsx (com export default)
//   2. declare aqui:  <Stack.Screen name="sobre" options={{ title: 'Sobre' }} />
//   3. navegue com:   router.push('/sobre')
//
// SE PEDIR PRA PROTEGER AS ROTAS (autenticação):
//   veja GUIA/05-RECEITAS.md (receita 12) e EXTRAS/SessionContext.tsx
// ─────────────────────────────────────────────────────────────────────────
