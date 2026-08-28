// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  TELA MODAL — exemplo do template do Expo                                ║
// ║  Rota: /modal   (arquivo app/modal.tsx)                                  ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// ⚠️ ESTA TELA VEIO DO TEMPLATE e não faz parte do fluxo do app.
//    Nenhuma tela navega pra cá. Ela existe como EXEMPLO de modal —
//    e é bem provável que o professor peça pra usar isso.
//
// O QUE FAZ ELA SER UM MODAL?
//   Não é nada neste arquivo! É a declaração lá no app/_layout.tsx:
//
//     <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
//
//   O "presentation: 'modal'" faz a tela SUBIR verticalmente cobrindo a
//   atual, em vez do deslize lateral padrão ('card').
//
// PRA ABRIR ESTA TELA de qualquer lugar:
//     router.push('/modal');

import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function ModalScreen() {
  return (
    <View style={styles.container}>
      <Text>This is a modal</Text>

      {/* ── <Link> = NAVEGAÇÃO DECLARATIVA ────────────────────────────
          Em vez de chamar router.push() numa função, você renderiza um
          componente. Melhor pra web (vira uma tag <a> de verdade, com SEO
          e acessibilidade); o router.push() é melhor pra lógica condicional.

          ⚠️ "dismissTo" é específico de modais: em vez de só empilhar,
             ele FECHA o modal e vai até a rota indicada.
             (compare com dismiss(), dismissTo('/x') e dismissAll() do router)  */}
      <Link href="/(drawer)/(tabs)" dismissTo style={styles.link}>
        <Text>Go to home screen</Text>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
});

// ─────────────────────────────────────────────────────────────────────────
// OS MODOS DE APRESENTAÇÃO (options.presentation) — do slide do professor
//
//   'card'              -> deslize padrão do SO (é o default)
//   'modal'             -> sobe verticalmente cobrindo a base
//   'transparentModal'  -> igual, mas o fundo fica visível atrás
//   'formSheet'         -> bottom sheet nativo flutuante
//                          (aceita sheetAllowedDetents: [0.25, 0.5, 1])
// ─────────────────────────────────────────────────────────────────────────
