// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  PALETA DE CORES — o "design token" do projeto                           ║
// ║  Arquivo: styles/colors.ts                                               ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// ⚠️ Repare que esta pasta está FORA de app/. Isso é proposital:
//    só o que está dentro de app/ vira rota. Componentes, estilos e helpers
//    ficam de fora (o slide diz: "componentes não-navegáveis ficam de fora").
//
// POR QUE CENTRALIZAR AS CORES NUM ARQUIVO?
//   Se o professor pedir "mude o tema pra verde", você troca AQUI e o app
//   inteiro muda. Se as cores estivessem escritas '#18181B' em 40 lugares,
//   você teria que caçar uma por uma.
//   (O App-Mobile-master faz exatamente isso: cores hardcoded espalhadas.)
//
// A NUMERAÇÃO 100 → 950 é a convenção do Tailwind:
//   quanto MENOR o número, mais CLARA a cor
//   quanto MAIOR o número, mais ESCURA a cor
//
// COMO USAR em qualquer arquivo:
//   import { colors } from '@/styles/colors';
//   <Text style={{ color: colors.gray[900] }}>

export const colors = {

  // A escala de cinza (é a cor principal do app — o tema é preto e branco)
  gray: {
    100: "#F4F4F5",   // quase branco  -> fundo das telas, texto sobre botão escuro
    200: "#E4E4E7",   // cinza claro   -> bordas, placeholder de imagem
    300: "#D4D4D8",   // (não usado no projeto, mas está aqui se precisar)
    400: "#A1A1AA",   // cinza médio   -> ícone do "empty state"
    500: "#71717A",   // cinza         -> ícones secundários, texto de dica
    600: "#52525B",   // cinza escuro  -> texto de apoio
    800: "#27272A",   // (não usado)
    900: "#18181B",   // quase preto   -> botões, header, texto principal
    950: "#09090B",   // preto         -> (não usado)
  },

  // Azul de apoio — não é usado em nenhuma tela hoje.
  // Está aqui caso você precise de uma cor de destaque (um botão "salvar"
  // diferenciado, um link, um estado de sucesso).
  blue: {
    300: "#60A5FA",
    900: "#1E3A8A",
  },
}

// ─────────────────────────────────────────────────────────────────────────
// SE O PROFESSOR PEDIR PRA MUDAR O TEMA:
//
//   1. adicione a cor nova aqui, ex:
//        green: { 100: "#DCFCE7", 500: "#22C55E", 900: "#14532D" }
//
//   2. use nas telas:
//        backgroundColor: colors.green[500]
//
// ⚠️ Cores usadas HARDCODED (fora deste arquivo), caso precise achar:
//    - app/(drawer)/_layout.tsx  -> '#18181B' e '#F4F4F5' no header do Drawer
//    - (tabs)/index.tsx          -> 'black', 'white', 'rgba(0,0,0,0.6)'
//    - (tabs)/list.tsx e maps.tsx-> 'white'
// ─────────────────────────────────────────────────────────────────────────
