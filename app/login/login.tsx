// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  TELA DE LOGIN                                                           ║
// ║  Rota: /login/login   (arquivo app/login/login.tsx)                      ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// ⚠️ ESTE LOGIN É FALSO. Ele não valida nada, não chama API, não guarda token.
//    Qualquer email e senha (até vazios) entram. É só a INTERFACE.
//    Se o professor pedir "faça o login funcionar de verdade", veja a
//    receita 12 em GUIA/05-RECEITAS.md + EXTRAS/SessionContext.tsx

import { Ionicons } from '@expo/vector-icons';   // biblioteca de ícones do Expo
import { useRouter } from 'expo-router';         // hook de navegação
import { useState } from 'react';                // hook de estado do React
import { Pressable, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Os estilos moram em um arquivo separado (styles.ts) na MESMA pasta.
// ⚠️ styles.ts NÃO vira uma rota, porque não exporta um componente React.
import { styles } from './styles';

// "@/" é um ATALHO configurado no tsconfig.json ("paths": { "@/*": ["./*"] }).
// "@/styles/colors" = a partir da raiz do projeto, não relativo a este arquivo.
// Sem o atalho seria: import { colors } from '../../styles/colors';
import { colors } from "@/styles/colors";

export default function LoginScreen() {

    // ── ESTADO ──────────────────────────────────────────────────────────
    // useState devolve um PAR: [valor atual, função que troca o valor].
    // Quando você chama setEmail(...), o React RE-RENDERIZA esta tela
    // com o valor novo. Sem useState, digitar no campo não mudaria nada.
    const [email, setEmail] = useState('');        // '' = valor inicial
    const [password, setPassword] = useState('');

    // useRouter() dá acesso à navegação imperativa (router.push, replace...)
    const router = useRouter();

    // ── AÇÃO DO BOTÃO ───────────────────────────────────────────────────
    const handleLogin = () => {
        // ⚠️ "replace" e NÃO "push". A diferença cai em prova:
        //
        //   push('/x')     -> EMPILHA. O botão voltar traz de volta pro login.
        //   replace('/x')  -> SUBSTITUI. Não dá pra voltar. ✅ é o que queremos
        //   navigate('/x') -> volta se a rota já existe na pilha, senão empilha
        //
        // Destino: "/(drawer)/(tabs)" = o grupo do drawer, dentro dele o de
        // tabs. O Expo Router entra na PRIMEIRA aba automaticamente (index).
        router.replace("/(drawer)/(tabs)");
    }

    return (
        // SafeAreaView respeita as áreas "proibidas" do celular: o notch/ilha
        // dinâmica em cima e a barra de gestos embaixo. Sem ele, o conteúdo
        // ficaria escondido atrás do entalhe da câmera em alguns aparelhos.
        <SafeAreaView style={styles.safeArea}>

            {/* View = a "div" do React Native. Só um container. */}
            <View style={styles.container}>
                <View style={styles.card}>

                    {/* ── LOGO ──────────────────────────────────────────── */}
                    <View style={styles.logoContainer}>
                        <View style={styles.logoCircle}>
                            {/* name="leaf" = a folhinha (é um app de ecologia).
                                O catálogo de ícones está em icons.expo.fyi */}
                            <Ionicons name="leaf" size={30} color={colors.gray[100]} />
                        </View>
                    </View>

                    {/* ⚠️ Todo texto no React Native PRECISA estar dentro de
                        um <Text>. Texto solto dentro de uma <View> quebra o app
                        com o erro "Text strings must be rendered within a
                        <Text> component". */}
                    <Text style={styles.title}>Base</Text>
                    <Text style={styles.subtitle}>
                        Projeto base da disciplina!
                    </Text>

                    {/* ── CAMPO E-MAIL ─────────────────────────────────── */}
                    <Text style={styles.label}>E-mail</Text>

                    {/* A View externa desenha a "caixinha" com borda.
                        Ela é flexDirection: 'row' (veja styles.ts), então o
                        ícone e o input ficam LADO A LADO. */}
                    <View style={styles.inputContainer}>
                        <Ionicons name="mail" size={20} color={colors.gray[500]} />
                        <TextInput
                            placeholder="seu@email.com"      // texto cinza de exemplo
                            keyboardType="email-address"     // teclado com "@" visível
                            autoCapitalize="none"            // não deixa maiúscula automática
                            value={email}                    // ← o input MOSTRA o estado
                            onChangeText={setEmail}          // ← e ATUALIZA o estado ao digitar
                            style={styles.input}
                        />
                        {/* value + onChangeText juntos = "componente controlado".
                            O React é o dono do valor; o campo só reflete o estado. */}
                    </View>

                    {/* ── CAMPO SENHA ──────────────────────────────────── */}
                    <Text style={styles.label}>Senha</Text>
                    <View style={styles.inputContainer}>
                        <Ionicons
                            name="lock-closed-outline"
                            size={20}
                            color={colors.gray[500]}
                            style={styles.inputIcon}
                        />
                        <TextInput
                            placeholder="********"
                            secureTextEntry={true}      // ← esconde os caracteres (bolinhas)
                            autoCapitalize='none'
                            value={password}
                            onChangeText={setPassword}
                            style={styles.input}
                        />
                    </View>

                    {/* ── BOTÃO ────────────────────────────────────────── */}
                    {/* Pressable é o botão "moderno" do React Native.
                        (o App-Mobile-master usa TouchableOpacity, que é o
                         antigo — os dois funcionam, Pressable é mais flexível) */}
                    <Pressable style={styles.button} onPress={handleLogin}>
                        <Text style={styles.buttonText}>Entrar →</Text>
                    </Pressable>

                </View>
            </View>
        </SafeAreaView >
    )
}

// ─────────────────────────────────────────────────────────────────────────
// SE O PROFESSOR PEDIR PRA VALIDAR O LOGIN:
//
//   const handleLogin = () => {
//     if (!email.includes('@')) {
//       Alert.alert('Erro', 'E-mail inválido');
//       return;
//     }
//     if (password.length < 6) {
//       Alert.alert('Erro', 'A senha precisa de 6 caracteres');
//       return;
//     }
//     router.replace("/(drawer)/(tabs)");
//   }
//
//   (não esqueça de importar Alert do 'react-native')
// ─────────────────────────────────────────────────────────────────────────
