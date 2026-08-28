// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  TESTE — Coordinates (Value Object)                                      ║
// ║  Arquivo: test/domain/Coordinates.test.js                                ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// ⚠️ REPARE NA EXTENSÃO: este arquivo é .js, não .ts (o outro teste é .ts).
//    Os dois funcionam — o preset jest-expo aceita ambos. É só inconsistência
//    do projeto original.
//
// COMO O JEST ACHA ESTE ARQUIVO?
//   Sozinho. Ele procura por qualquer arquivo terminado em .test.js/.test.ts
//   (ou dentro de uma pasta __tests__). Você não precisa registrar nada.
//
// COMO RODAR:
//   npm test                      -> roda todos
//   npx jest Coordinates          -> roda só este arquivo
//   npx jest -t "valid coordinate" -> roda só um teste pelo nome

// O "@/" funciona aqui graças ao alias do tsconfig.json.
import { Coordinates } from "@/src/domain/value_objects/Coordinates";

// ── describe() = AGRUPA testes relacionados ──────────────────────────────
// Serve só pra organizar a saída no terminal. Pode ter describe dentro de
// describe (veja o Observation.test.ts).
describe('Coordinates Value Objects', () => {

    // ── it() = UM teste. (o alias "test()" faz exatamente a mesma coisa) ──
    // A frase deve descrever o COMPORTAMENTO esperado, não o código.
    it('should create a valid coordinate', () => {

        // ╔═ AAA PATTERN (o padrão do slide do professor) ═══════════════╗
        // ARRANGE + ACT: monta o cenário e executa a ação.
        // (aqui os dois são a mesma linha, porque a ação é só construir)
        const coordinate = new Coordinates(10, 20);

        // ASSERT: verifica os resultados.
        // toBeInstanceOf = "isto é um objeto da classe Coordinates?"
        expect(coordinate).toBeInstanceOf(Coordinates);

        // toBe = comparação estrita (===). Bom pra number, string, boolean.
        // (pra comparar OBJETOS use toEqual, que compara o conteúdo)
        expect(coordinate.lat).toBe(10);
        expect(coordinate.long).toBe(20);
        // ╚══════════════════════════════════════════════════════════════╝
    });

    // ── BOUNDARY TESTING: testar os limites e o que está FORA deles ──────
    it('should throw an error if latitude is invalid', () => {

        // ⚠️ DETALHE QUE DERRUBA MUITA GENTE:
        //    o expect recebe uma FUNÇÃO (a arrow function), não o resultado.
        //
        //      expect(new Coordinates(91, 20)).toThrow()     ❌ ERRADO
        //        -> o erro é lançado ANTES do expect rodar, e o teste explode
        //
        //      expect(() => new Coordinates(91, 20)).toThrow()  ✅ CERTO
        //        -> o Jest recebe a função, executa ELE mesmo, e captura o erro
        //
        // A string dentro do toThrow tem que BATER com a do Coordinates.ts.
        // Se você mudar a mensagem lá, este teste quebra.
        expect(() => new Coordinates(91, 20)).toThrow('Latitude deve estar entre -90 e 90');
    });

    it('should throw an error if longitude is invalid', () => {
        expect(() => new Coordinates(10, 181)).toThrow('Longitude deve estar entre -180 e 180');
    })
});

// ─────────────────────────────────────────────────────────────────────────
// TESTES QUE FALTAM AQUI (bons de acrescentar se o professor pedir):
//
//   it('deve aceitar os valores exatos dos limites', () => {
//       expect(() => new Coordinates(90, 180)).not.toThrow();
//       expect(() => new Coordinates(-90, -180)).not.toThrow();
//   });
//
//   it('deve rejeitar latitude abaixo de -90', () => {
//       expect(() => new Coordinates(-91, 0)).toThrow();
//   });
//
// ─────────────────────────────────────────────────────────────────────────
// MATCHERS MAIS USADOS DO JEST
//
//   expect(x).toBe(5)                       igualdade estrita (===)
//   expect(obj).toEqual({ a: 1 })           igualdade profunda (conteúdo)
//   expect(arr).toHaveLength(2)
//   expect(x).toBeInstanceOf(Classe)
//   expect(x).toBeNull() / toBeUndefined() / toBeTruthy() / toBeFalsy()
//   expect(() => fn()).toThrow('msg')       função SÍNCRONA que lança
//   await expect(promise).rejects.toThrow() função ASSÍNCRONA que rejeita
//   expect(x).not.toBe(5)                   qualquer matcher aceita .not
// ─────────────────────────────────────────────────────────────────────────
