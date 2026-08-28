// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  CONFIGURAÇÃO DO JEST (o framework de testes)                            ║
// ║  Arquivo: jest.config.js                                                 ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// "module.exports = {...}" é a sintaxe CommonJS do Node pra exportar.
// (o resto do projeto usa "export", que é a sintaxe ES Modules — arquivos
//  de configuração costumam usar a antiga)

module.exports = {

  // ── PRESET ────────────────────────────────────────────────────────────
  // Um "pacote de configuração pronta". O jest-expo já sabe:
  //   - como compilar TypeScript e JSX
  //   - como lidar com os módulos nativos do Expo
  //   - como simular o ambiente do React Native
  // Sem ele, você teria que configurar tudo isso na mão.
  preset: 'jest-expo',

  // ── ARQUIVOS QUE RODAM ANTES DE CADA ARQUIVO DE TESTE ─────────────────
  setupFilesAfterEnv: [
    // 1. adiciona matchers extras (toBeVisible, toHaveTextContent...)
    '@testing-library/jest-native/extend-expect',

    // 2. o NOSSO setup, com os mocks de ícones e do expo-crypto.
    //    "<rootDir>" é uma variável do Jest = a pasta raiz do projeto.
    '<rootDir>/test/setup.ts'
  ],

  // ── TRANSFORMIGNOREPATTERNS ───────────────────────────────────────────
  //
  // ⚠️ ESTA É A LINHA MAIS CONFUSA DE QUALQUER PROJETO REACT NATIVE.
  //
  // Por padrão, o Jest NÃO compila nada dentro de node_modules (por
  // performance — supõe que as libs já vêm em JavaScript pronto).
  //
  // O problema: as bibliotecas do React Native e do Expo são distribuídas
  // em ES Modules / JSX SEM compilar. Se o Jest não compilar, o teste
  // quebra com erros do tipo "Unexpected token 'export'".
  //
  // A solução é este regex, que se lê assim:
  //   "ignore node_modules   MAS NÃO (?!)   estas bibliotecas aqui"
  //
  // Ou seja: as libs listadas abaixo SERÃO compiladas. Todo o resto não.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@sentry/react-native|native-base|react-native-svg)'
  ],

  // ── PASTAS QUE O JEST DEVE IGNORAR AO PROCURAR TESTES ─────────────────
  testPathIgnorePatterns: [
    '/node_modules/',   // testes das bibliotecas, não são nossos
    '/android/',        // código nativo Android (nem existe neste projeto)
    '/ios/',            // código nativo iOS
  ]
};

// ─────────────────────────────────────────────────────────────────────────
// COMO O JEST ACHA OS TESTES?
//   Por convenção, qualquer arquivo que case com:
//     *.test.js  /  *.test.ts  /  *.test.tsx  /  *.spec.ts
//     ou dentro de uma pasta __tests__/
//
//   Você NÃO precisa registrar teste nenhum aqui. É só criar o arquivo.
//
// SE UM TESTE NOVO NÃO FOR ENCONTRADO:
//   - confira a extensão (.test.ts, com o ponto)
//   - confira se não está numa pasta ignorada acima
//   - rode com "npx jest --listTests" pra ver o que ele encontrou
// ─────────────────────────────────────────────────────────────────────────
