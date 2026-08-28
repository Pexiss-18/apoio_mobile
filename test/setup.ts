// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  SETUP DOS TESTES — roda ANTES de cada arquivo de teste                  ║
// ║  Arquivo: test/setup.ts                                                  ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// QUEM CHAMA ESTE ARQUIVO?
//   O jest.config.js, na linha:
//     setupFilesAfterEach: [..., '<rootDir>/test/setup.ts']
//
// PRA QUE SERVE?
//   Pra configurar MOCKS globais — substituir bibliotecas que não funcionam
//   (ou não fazem sentido) dentro do ambiente de teste do Node.
//
// O QUE É UM MOCK?
//   Um objeto FALSO que finge ser o de verdade. Nos testes você não tem
//   celular, câmera nem GPS — então troca essas coisas por versões falsas
//   que respondem de forma previsível.
//   O slide do professor chama isso de "Mock Objects: uso de MockRepository
//   para isolar dependências".

import { jest } from '@jest/globals';

// Adiciona matchers extras do Testing Library, tipo:
//   expect(elemento).toBeVisible()
//   expect(elemento).toHaveTextContent('...')
import '@testing-library/jest-native/extend-expect';

// ══════════════════════════════════════════════════════════════════════════
//  MOCK 1 — os ícones (@expo/vector-icons)
// ══════════════════════════════════════════════════════════════════════════
//
// O PROBLEMA: os ícones carregam ARQUIVOS DE FONTE de forma assíncrona.
//   No teste isso dispara atualizações de estado fora do controle do React,
//   e o Jest reclama com o warning:
//     "An update to X inside a test was not wrapped in act(...)"
//
// A SOLUÇÃO: trocar todo ícone por um simples <Text> que mostra o nome dele.
//   Assim não carrega fonte nenhuma e os testes ficam silenciosos.
//   Bônus: dá pra testar com getByText('camera') se precisar.
jest.mock('@expo/vector-icons', () => {
    // ⚠️ os require() ficam DENTRO da função de propósito.
    //    O jest.mock é "içado" (hoisted) pro topo do arquivo antes de tudo,
    //    então nada importado lá em cima existiria ainda aqui.
    const React = require('react');
    const { Text } = require('react-native');

    // O componente falso: recebe as props e devolve um <Text> com o nome.
    // React.createElement(Text, props, props.name) é o mesmo que
    // escrever <Text {...props}>{props.name}</Text> sem usar JSX.
    const MockIcon = (props: any) => React.createElement(Text, props, props.name);

    // Devolve o "módulo falso": toda família de ícones vira o mesmo MockIcon
    return {
        Ionicons: MockIcon,
        MaterialIcons: MockIcon,
        FontAwesome: MockIcon,
        Feather: MockIcon,
        AntDesign: MockIcon,
        Entypo: MockIcon,
    };
});

// ══════════════════════════════════════════════════════════════════════════
//  MOCK 2 — o gerador de UUID (expo-crypto)   ⭐ o mais importante
// ══════════════════════════════════════════════════════════════════════════
//
// O PROBLEMA: o RegisterObservation usa Crypto.randomUUID() pra gerar o ID.
//   Por definição, o valor é ALEATÓRIO e diferente a cada execução.
//   Como escrever um teste que confere o ID se ele nunca é o mesmo?
//
// A SOLUÇÃO: forçar o retorno a ser SEMPRE 'test-uuid'.
//   Agora o teste pode escrever, com certeza:
//     expect(result.id).toBe('test-uuid');
//
// Além disso, o expo-crypto é um módulo NATIVO — ele nem existiria no Node
// puro, então sem o mock o import quebraria de qualquer jeito.
//
// jest.fn() cria uma "função espiã": além de devolver o valor, ela registra
// quantas vezes foi chamada e com quais argumentos.
jest.mock('expo-crypto', () => ({
    randomUUID: jest.fn(() => 'test-uuid'),
}));

// ─────────────────────────────────────────────────────────────────────────
// SE O PROFESSOR PEDIR UM TESTE QUE ENVOLVA GPS OU CÂMERA, adicione aqui:
//
//   jest.mock('expo-location', () => ({
//     requestForegroundPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
//     getCurrentPositionAsync: jest.fn(async () => ({
//       coords: { latitude: -23.55, longitude: -46.63 },
//     })),
//   }));
//
//   jest.mock('expo-camera', () => ({
//     useCameraPermissions: () => [{ granted: true }, jest.fn()],
//     CameraView: 'CameraView',
//   }));
// ─────────────────────────────────────────────────────────────────────────
