# 🚨 LEIA PRIMEIRO — Prova de Mobile

Esta pasta é a **junção** de `prova-mobile-base-main` (o esqueleto oficial do professor)
com `App-Mobile-master` (a sua versão feita em aula), mais os slides do professor
(`Expo_Router.pdf` e `PadroesProjeto.pdf`) traduzidos em guia.

**O código desta pasta é o `prova-mobile-base-main` intacto**, porque é ele que você
vai receber na prova. A única mudança foi adicionar `"test": "jest"` no
`package.json`. Tudo que expliquei está em `GUIA/`, e tudo que dá pra copiar e
colar está em `EXTRAS/`.

---

## Os 3 comandos que salvam sua vida

```bash
npm install --legacy-peer-deps   # 1x só (veja o AVISO abaixo!)
npx expo start                   # liga o servidor -> lê o QR Code no Expo Go
npm test                         # roda os testes do Jest
```

Se der ruim no Metro: `npx expo start -c` (limpa o cache).

> # 🔴 AVISO QUE VALE 20 MINUTOS DE PROVA
>
> **`npm install` puro FALHA neste projeto.** Eu testei. Ele para com:
>
> ```
> npm error Conflicting peer dependency: react@19.2.8
> npm error   peer @react-native/jest-preset@"^0.86.2" from jest-expo@57.0.4
> ```
>
> É um conflito entre a versão do React e a do `jest-expo` no `package.json`
> do professor. **A solução é adicionar a flag:**
>
> ```bash
> npm install --legacy-peer-deps
> ```
>
> Se ele te der outro projeto amanhã e o install quebrar, **é essa a primeira
> coisa a tentar.** (a alternativa é `--force`, mas `--legacy-peer-deps` é a
> mais segura)

**Nesta pasta o `npm install` já está feito** — a `node_modules/` está pronta.
Testei também: `npx tsc --noEmit` dá **0 erros** e `npm test` passa **14/14**.

---

## Ordem de leitura (30–40 min, na ordem)

| # | Arquivo | Pra quê |
|---|---------|---------|
| 1 | `GUIA/01-COMO-RODAR.md` | Ligar o projeto e o Expo Go sem drama |
| 2 | `GUIA/02-MAPA-DO-PROJETO.md` | **O mais importante.** Onde fica cada coisa e por quê |
| 3 | `GUIA/03-EXPO-ROUTER.md` | Rotas, Stack, Tabs, Drawer (slides do prof) |
| 4 | `GUIA/04-PADROES-DE-PROJETO.md` | Entity, VO, Repository, Use Case, Factory, Singleton (slides do prof) |
| 5 | `GUIA/05-RECEITAS.md` | **Cola de prova.** "Como eu faço X?" → código pronto |
| 6 | `GUIA/06-OS-DOIS-PROJETOS.md` | As pegadinhas entre os dois projetos |
| 7 | `GUIA/07-ERROS-COMUNS.md` | Quando quebrar, o conserto está aqui |
| 8 | `GUIA/08-PERGUNTAS-DE-PROVA.md` | Flashcards de pergunta e resposta |
| 9 | `GUIA/09-LINHA-A-LINHA.md` | O `guia.md` original comentado linha a linha |
| 10 | `GUIA/10-ARQUIVOS-DE-CONFIG.md` | `app.json`, `tsconfig.json`, `package.json`, `jest.config.js` |

> 📌 **Além dos guias, TODOS os arquivos de código desta pasta estão comentados
> linha a linha.** Abra `src/domain/entities/Observation.ts` ou
> `app/(drawer)/(tabs)/index.tsx` e leia direto no Antigravity — a explicação
> está ao lado do código, não num documento separado.
>
> Se os comentários atrapalharem, o código limpo continua intacto na pasta
> original `prova-mobile-base-main`.

---

## O app em uma frase

> **EcoField**: você loga, tira uma foto, ele pega o GPS junto, salva a observação
> na memória, e você vê tudo numa lista e num mapa.

## O fluxo em um desenho

```
   TELA (app/)                    NÚCLEO (src/)
   ─────────────                  ──────────────
   index.tsx  ──redirect──►  login/login.tsx
                                   │ handleLogin
                                   ▼
                            (drawer)/(tabs)/
                             ├── index.tsx  (Registrar: câmera + GPS)
                             ├── list.tsx   (Lista)
                             └── maps.tsx   (Mapa)
                                   │
                                   │  container.registerObservation.execute({lat, long, photo})
                                   ▼
        container.ts  ──►  RegisterObservation  ──►  new Coordinates(lat,long)  [valida]
        (Factory)          (Use Case)                new Observation(id,coord,foto) [valida]
                                   │
                                   ▼
                    InMemoryObservationRepository (Singleton)
                                   │
                                   ▼
                          private observations: Observation[]
```

**Regra de ouro:** a tela **nunca** cria `new Observation()`. A tela chama o
`container`, o container tem o use case, o use case cria e valida, o repositório guarda.

---

## Checklist de 60 segundos antes de entregar

- [ ] `npx expo start` sobe sem erro vermelho
- [ ] Login → botão Entrar → cai no app
- [ ] Aba Registrar tira foto e mostra Lat/Long
- [ ] Botão Salvar mostra "Observação registrada!"
- [ ] Aba Lista mostra o card com a foto
- [ ] Aba Mapa mostra o pin
- [ ] Menu lateral (arrasta da esquerda) abre e o "Sair" volta pro login
- [ ] `npm test` passa
