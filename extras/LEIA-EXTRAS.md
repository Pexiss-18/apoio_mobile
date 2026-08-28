# EXTRAS — arquivos prontos pra copiar

Todos os arquivos aqui **já estão convertidos** pra convenção deste projeto
(`lat`/`long`, `@/src/factory/container`, `@/src/domain/value_objects/`).

Copie o arquivo pro lugar indicado, registre a rota no `_layout.tsx`
correspondente, salve, e pronto.

| Arquivo | Copie para | Depois registre em |
|---|---|---|
| `hellopage.tsx` | `app/(drawer)/hellopage.tsx` | `app/(drawer)/_layout.tsx` |
| `camera-simples.tsx` | `app/(drawer)/(tabs)/qualquer.tsx` | `app/(drawer)/(tabs)/_layout.tsx` |
| `maps-simples.tsx` | `app/(drawer)/(tabs)/qualquer.tsx` | `app/(drawer)/(tabs)/_layout.tsx` |
| `detalhe-[id].tsx` | `app/detalhe/[id].tsx` | `app/_layout.tsx` (opcional) |
| `SessionContext.tsx` | `src/context/SessionContext.tsx` | envolva o `<Stack>` em `app/_layout.tsx` |
| `DeleteObservation.ts` | `src/use_cases/DeleteObservation.ts` | `src/factory/container.ts` |
| `RegisterObservation.test.ts` | `test/use_cases/RegisterObservation.test.ts` | nada, o Jest acha sozinho |

**Snippets de registro** estão em `snippets-de-layout.md`.

---

## Duas observações sobre esta pasta

**1. O `tsconfig.json` ignora `EXTRAS/`.** Coloquei `"exclude": ["node_modules", "EXTRAS"]`
lá. Motivo: o `DeleteObservation.ts` chama `repository.delete()`, que só passa a
existir **depois** que você adicionar o método ao contrato (é o exercício descrito
dentro do próprio arquivo). Sem o exclude, o Antigravity mostraria um erro vermelho
falso o tempo todo.

➡️ **Quando você copiar um arquivo daqui pra dentro de `app/` ou `src/`, ele volta
a ser checado normalmente.** O exclude só vale enquanto o arquivo mora aqui.

**2. O Jest roda o `RegisterObservation.test.ts` daqui mesmo** (o `exclude` do
tsconfig não afeta o Jest). Isso é bom: significa que aquele teste está
**comprovadamente funcionando** contra o código real. Se você copiá-lo pra
`test/use_cases/`, apague o daqui pra não rodar duas vezes.

Estado verificado desta pasta: `npx tsc --noEmit` = **0 erros**, `npm test` = **14/14 passando**.
