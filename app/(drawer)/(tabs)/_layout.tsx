// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  LAYOUT DAS TABS — a barra de abas na base da tela                       ║
// ║  Arquivo: app/(drawer)/(tabs)/_layout.tsx                                ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// ONDE ESTAMOS NA HIERARQUIA:
//
//   Stack (app/_layout.tsx)
//    └── Drawer (app/(drawer)/_layout.tsx)     ← o header e o menu ☰ vêm daí
//         └── Tabs (ESTE ARQUIVO)              ← a barra de baixo vem daqui
//              ├── index.tsx   -> aba "Registrar"
//              ├── list.tsx    -> aba "Lista"
//              └── maps.tsx    -> aba "Mapa"
//
// O QUE É O <Tabs>?
//   Múltiplos HISTÓRICOS PARALELOS. Cada aba mantém o próprio estado.
//   Diferente do Stack, trocar de aba não "empilha" nada — você alterna
//   entre árvores independentes.
//
// ⚠️ A ORDEM DAS <Tabs.Screen> AQUI DEFINE A ORDEM DOS BOTÕES NA BARRA.

import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';

import { colors } from '@/styles/colors';

export default function TabsLayout() {
  return (
    <Tabs
      // ── screenOptions: vale pra TODAS as abas ──────────────────────────
      screenOptions={{
        // ⚠️ headerShown: false porque o header JÁ VEM do Drawer (o pai).
        //    Se fosse true, você teria DOIS headers empilhados na tela.
        headerShown: false,

        tabBarActiveTintColor: colors.gray[900],          // cor da aba SELECIONADA
        tabBarInactiveTintColor: colors.gray[500],        // cor das outras
        tabBarStyle: { backgroundColor: colors.gray[100] } // fundo da barra
      }}
    >

      {/* ══ ABA 1 ══════════════════════════════════════════════════════
          ⚠️ name="index" = o arquivo index.tsx desta pasta.
             Como se chama "index", ela é a rota do diretório — ou seja,
             é a PRIMEIRA aba que abre quando o login manda pra "/(drawer)/(tabs)". */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Registrar',   // o texto embaixo do ícone na barra

          // tabBarIcon recebe { color, size, focused } do navegador.
          // Usar o "color" que chega é o que faz o ícone mudar de cor
          // sozinho quando a aba é selecionada (usa os tintColor de cima).
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="camera" size={size} color={color} />
          ),
        }}
      />

      {/* ══ ABA 2 ══════════════════════════════════════════════════════ */}
      <Tabs.Screen
        name="list"                    // = arquivo list.tsx
        options={{
          title: 'Lista',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="list" size={size} color={color} />
          ),
        }}
      />

      {/* ══ ABA 3 ══════════════════════════════════════════════════════ */}
      <Tabs.Screen
        name="maps"                    // = arquivo maps.tsx
        options={{
          title: 'Mapa',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="map" size={size} color={color} />
          ),
        }}
      />

    </Tabs>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// COMO ADICIONAR UMA ABA NOVA:
//
//   1. crie app/(drawer)/(tabs)/nova.tsx  (com export default)
//   2. cole aqui dentro do <Tabs>:
//
//        <Tabs.Screen
//          name="nova"
//          options={{
//            title: 'Nova',
//            tabBarIcon: ({ color, size }) => (
//              <Ionicons name="star" size={size} color={color} />
//            ),
//          }}
//        />
//
// COMO ESCONDER UMA ABA DA BARRA (mas manter a rota acessível):
//        options={{ href: null }}
//
// ─────────────────────────────────────────────────────────────────────────
// ESTE PROJETO USA "JS TABS" (baseado no React Navigation), com API de
// CONFIGURAÇÃO (options={{...}}). Existe também o NativeTabs, mais novo,
// com API de COMPOSIÇÃO (<NativeTabs.Trigger>) e performance nativa.
// A comparação completa está em GUIA/03-EXPO-ROUTER.md
// ─────────────────────────────────────────────────────────────────────────
