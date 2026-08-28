// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  ESTILOS DA TELA DE LOGIN                                                ║
// ║  Arquivo: app/login/styles.ts                                            ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// ⚠️ ESTE ARQUIVO NÃO VIRA UMA ROTA, mesmo estando dentro de app/.
//    Motivo: ele não tem "export default" de um componente React.
//    O Expo Router só transforma em rota o que exporta um componente.
//
// POR QUE SEPARAR OS ESTILOS NUM ARQUIVO?
//   Organização. Nas outras telas deste projeto o StyleSheet fica no fim do
//   próprio arquivo — as duas formas são válidas.
//
// StyleSheet.create() é o "CSS" do React Native. As diferenças pro CSS web:
//   - camelCase:      backgroundColor, não background-color
//   - sem unidades:   padding: 24  (é density-independent pixel, não "24px")
//   - sem cascata:    o estilo NÃO é herdado por filhos (cada um o seu)
//   - flexbox padrão: todo elemento já é flex, e a direção padrão é 'column'
//                     (na web o padrão é 'row')

import { StyleSheet } from 'react-native';

import { colors } from '@/styles/colors';   // a paleta central do projeto

export const styles = StyleSheet.create({

    // A área segura ocupa a tela inteira e pinta o fundo cinza claro
    safeArea: {
        flex: 1,                            // flex:1 = "ocupe todo o espaço disponível"
        backgroundColor: colors.gray[100]
    },

    container: {
        flex: 1,
        justifyContent: 'center',           // centraliza no eixo PRINCIPAL (vertical,
                                            // porque flexDirection padrão é 'column')
        padding: 24,                        // respiro nas 4 bordas
    },

    // O "cartão" branco que agrupa o formulário
    card: {
        backgroundColor: colors.gray[100],
        padding: 24,
        borderRadius: 12,                   // cantos arredondados
        shadowColor: colors.gray[900],      // sombra — só funciona no iOS
        elevation: 5,                       // sombra — só funciona no Android
                                            // ⚠️ precisa das DUAS pra ter sombra
                                            //    nas duas plataformas
    },

    logoContainer: {
        alignItems: 'center',               // centraliza no eixo CRUZADO (horizontal)
        marginBottom: 24,
    },

    // O círculo escuro atrás da folhinha
    logoCircle: {
        width: 60,
        height: 60,
        borderRadius: 30,                   // ⚠️ metade da largura = círculo perfeito
        backgroundColor: colors.gray[900],
        justifyContent: 'center',           // centraliza o ícone na vertical
        alignItems: 'center',               // e na horizontal
    },

    title: {
        fontSize: 24,
        fontWeight: 'bold',
    },

    subtitle: {
        fontSize: 18,
        color: colors.gray[600],
        marginBottom: 30,
    },

    // O rótulo pequeno acima de cada campo ("E-mail", "Senha")
    label: {
        fontSize: 12,
        fontWeight: '700',                  // ⚠️ string, não número: '700'
        color: colors.gray[600],
        marginBottom: 7,
    },

    // A "caixinha" com borda que envolve o ícone + o TextInput
    inputContainer: {
        flexDirection: 'row',               // ← ícone e input LADO A LADO
                                            //   (sem isso ficariam empilhados)
        alignItems: 'center',               // alinha verticalmente no centro
        borderWidth: 1,
        borderColor: colors.gray[900],
        backgroundColor: colors.gray[200],
        borderRadius: 12,
        paddingHorizontal: 12,              // padding esquerda + direita
        paddingVertical: 12,                // padding cima + baixo
        marginBottom: 18,
    },

    inputIcon: {
        paddingLeft: 12,
    },

    input: {
        flex: 1,                            // ← ocupa TODO o espaço que sobrar
                                            //   depois do ícone. Sem isso o campo
                                            //   ficaria espremido.
        padding: 12,
        fontSize: 18,
        color: colors.gray[600],
    },

    button: {
        backgroundColor: colors.gray[900],
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: "center",               // centraliza o texto do botão
        marginBottom: 24
    },

    buttonText: {
        fontSize: 16,
        fontWeight: "700",
        color: colors.gray[100],            // texto claro sobre fundo escuro
        letterSpacing: 0.5,                 // espaço entre as letras
    },

})

// ─────────────────────────────────────────────────────────────────────────
// COLA RÁPIDA DE FLEXBOX NO REACT NATIVE
//
//   flex: 1                    -> "cresça e ocupe o espaço livre"
//   flexDirection: 'column'    -> empilha (PADRÃO no RN)
//   flexDirection: 'row'       -> lado a lado
//   justifyContent             -> alinha no eixo PRINCIPAL
//   alignItems                 -> alinha no eixo CRUZADO
//   gap: 12                    -> espaço entre os filhos (mais simples que margin)
//
//   Se flexDirection é 'column':  justifyContent = vertical, alignItems = horizontal
//   Se flexDirection é 'row':     justifyContent = horizontal, alignItems = vertical
// ─────────────────────────────────────────────────────────────────────────
