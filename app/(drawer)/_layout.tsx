// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  LAYOUT DO DRAWER — o menu lateral (hambúrguer)                          ║
// ║  Arquivo: app/(drawer)/_layout.tsx                                       ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// ⚠️ OS PARÊNTESES NO NOME DA PASTA "(drawer)":
//    Isso é um GRUPO DE ROTAS. Ele organiza a árvore de arquivos mas
//    NÃO APARECE NA URL. Por isso a rota final de
//      app/(drawer)/(tabs)/list.tsx
//    é apenas "/list", e não "/(drawer)/(tabs)/list".
//
//    Serve pra aninhar navegadores diferentes (Drawer dentro de Stack,
//    Tabs dentro de Drawer) sem sujar o caminho.
//
// O QUE É O DRAWER?
//   O menu que desliza da lateral esquerda. Você abre arrastando o dedo da
//   borda pra dentro, ou tocando no ícone de hambúrguer (☰) no header.
//
// COMO O EXPO ROUTER MONTA O MENU?
//   Automaticamente: TODO arquivo de rota no mesmo diretório vira uma opção
//   do menu. Aqui só existe a pasta (tabs), então só há um item automático.

import { Drawer } from 'expo-router/drawer';   // ⚠️ vem de 'expo-router/drawer'
import { Ionicons } from '@expo/vector-icons';

// Componentes do React Navigation pra montar o conteúdo do menu à mão
import { DrawerContentScrollView, DrawerItem, DrawerItemList } from '@react-navigation/drawer';

import { useRouter } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function DrawerLayout() {
  const router = useRouter();

  return (
    // ┌─ ⚠️ NÃO APAGUE ESTE WRAPPER ────────────────────────────────────────┐
    // O Drawer depende da biblioteca react-native-gesture-handler pra
    // detectar o gesto de arrastar. Ela EXIGE que a árvore esteja envolvida
    // num GestureHandlerRootView com flex: 1.
    //
    // Sem isso: o menu não abre com o gesto, e pode dar erro de navegação.
    // Esse é um dos bugs mais comuns da matéria.
    // └────────────────────────────────────────────────────────────────────┘
    <GestureHandlerRootView style={{ flex: 1 }}>

      <Drawer
        // ── screenOptions: configuração GLOBAL de todas as telas do Drawer ──
        screenOptions={{
          headerShown: true,                           // MOSTRA o header aqui
                                                       // (o Stack raiz escondeu o dele;
                                                       //  este é o header visível do app,
                                                       //  com o ☰ pra abrir o menu)
          headerStyle: { backgroundColor: '#18181B' }, // fundo escuro do header
          headerTintColor: '#F4F4F5',                  // cor do texto e do ícone ☰
        }}

        // ── drawerContent: CUSTOMIZA o conteúdo do menu lateral ────────────
        // Sem essa prop, o Expo Router desenha a lista de rotas e pronto.
        // Passamos uma função pra poder ACRESCENTAR o botão "Sair" no fim.
        //
        // "props" traz tudo que o navegador precisa (rotas, estado, tema).
        // O "{...props}" espalha esse objeto nos componentes filhos.
        drawerContent={(props) => (
          <DrawerContentScrollView {...props}>

            {/* Desenha automaticamente UM ITEM PRA CADA rota declarada
                abaixo (no nosso caso, só "Observações"). */}
            <DrawerItemList {...props} />

            {/* Um item MANUAL, que não corresponde a nenhuma rota.
                Ele não navega pra lugar nenhum sozinho — executa o onPress. */}
            <DrawerItem
              label="Sair"
              icon={({ color, size }) => (
                <Ionicons name="log-out-outline" size={size} color={color} />
              )}
              // ⚠️ "replace" de novo: substitui a pilha inteira pelo login.
              //    Se fosse "push", o usuário deslogado poderia apertar
              //    "voltar" e cair de novo dentro do app.
              onPress={() => router.replace('/login/login')}
            />
          </DrawerContentScrollView>
        )}
      >

        {/* ── DECLARAÇÃO DAS ROTAS DO DRAWER ────────────────────────────
            name="(tabs)" = a PASTA app/(drawer)/(tabs)/
            (o nome bate exatamente com o nome da pasta, parênteses inclusos) */}
        <Drawer.Screen
          name="(tabs)"
          options={{
            drawerLabel: 'Observações',   // o texto DENTRO do menu lateral
            title: 'EcoField',            // o texto no HEADER da tela
                                          // ⚠️ são coisas DIFERENTES — cai em prova
            drawerIcon: ({ color, size }) => (
              <Ionicons name="leaf" size={size} color={color} />
            ),
          }}
        />

      </Drawer>
    </GestureHandlerRootView>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// COMO ADICIONAR UMA TELA NOVA NO MENU LATERAL:
//
//   1. crie o arquivo app/(drawer)/sobre.tsx  (com export default)
//   2. declare aqui dentro do <Drawer>:
//
//        <Drawer.Screen
//          name="sobre"
//          options={{
//            drawerLabel: 'Sobre',
//            title: 'Sobre o app',
//            drawerIcon: ({ color, size }) => (
//              <Ionicons name="information-circle" size={size} color={color} />
//            ),
//          }}
//        />
//
//   O arquivo pronto está em EXTRAS/hellopage.tsx
//
// ⚠️ Se você criar o arquivo e NÃO declarar aqui, ele ainda aparece no menu
//    (o Expo Router acha sozinho), mas com o nome cru do arquivo e sem ícone.
// ─────────────────────────────────────────────────────────────────────────
