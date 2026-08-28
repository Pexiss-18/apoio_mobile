// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  TESTE — Observation (Entity)                                            ║
// ║  Arquivo: test/domain/Observation.test.ts                                ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// Este arquivo mostra duas coisas que o de Coordinates não mostra:
//   1. describe ANINHADO (describe dentro de describe)
//   2. uma FUNÇÃO AUXILIAR pra montar o cenário (o "makeCoordinates")

// Import explícito das funções do Jest. Não é obrigatório (elas são globais),
// mas ajuda o autocomplete do editor a reconhecê-las.
import { describe, it, expect } from '@jest/globals';

import { Observation } from "@/src/domain/entities/Observation";
import { Coordinates } from "@/src/domain/value_objects/Coordinates";

// ┌─ FUNÇÃO AUXILIAR (helper / "object mother") ───────────────────────────┐
// Evita repetir "new Coordinates(20, -40)" em todos os testes.
//
// Os PARÂMETROS COM VALOR PADRÃO (= 20, = -40) permitem chamar de 2 formas:
//    makeCoordinates()          -> usa 20, -40
//    makeCoordinates(50, 60)    -> usa 50, 60
//
// Vantagem: se um dia a Coordinates ganhar um terceiro parâmetro, você
// conserta AQUI e todos os testes continuam passando.
// └────────────────────────────────────────────────────────────────────────┘
function makeCoordinates(lat = 20, long = -40): Coordinates {
    return new Coordinates(lat, long);
}

// describe EXTERNO: agrupa tudo sobre a entidade Observation
describe("Observation Entity", () => {

    // ══════════════════════════════════════════════════════════════════════
    //  GRUPO 1 — o construtor
    // ══════════════════════════════════════════════════════════════════════
    describe('Constructor', () => {

        it("Should create an observation if valid", () => {
            // ARRANGE — monta o cenário
            const coords = makeCoordinates();

            // ACT — executa a ação testada
            const observation = new Observation("id-1", coords, "foto");

            // ASSERT — verifica
            expect(observation.id).toBe("id-1");

            // ⚠️ toEqual e NÃO toBe:
            //    toBe  compara REFERÊNCIA (é literalmente o mesmo objeto?)
            //    toEqual compara CONTEÚDO (os campos são iguais?)
            //    Pra objetos, quase sempre é toEqual que você quer.
            //    (aqui até funcionaria toBe, porque é a mesma instância,
            //     mas toEqual é o hábito correto)
            expect(observation.coordinates).toEqual(coords);

            expect(observation.photo).toBe("foto");

            // ⚠️ REPARE: a string "foto" PASSA na validação deste projeto,
            //    porque a regra é só photo.length === 0.
            //    No App-Mobile-master (que exige '://') este teste FALHARIA.
        })
    })

    // ══════════════════════════════════════════════════════════════════════
    //  GRUPO 2 — o método updatePhoto
    // ══════════════════════════════════════════════════════════════════════
    describe('UpdatePhoto', () => {

        it("Should update photo if valid", () => {
            // ARRANGE
            const coords = makeCoordinates();
            const observation = new Observation("id-1", coords, "foto");

            // ACT
            observation.updatePhoto("nova_foto");

            // ASSERT
            expect(observation.photo).toBe("nova_foto");
        })

        it("Should throw an error if photo is invalid", () => {
            // ARRANGE
            const coords = makeCoordinates();
            const observation = new Observation("id-1", coords, "foto_invalida");

            // ACT + ASSERT juntos.
            // De novo: passa uma FUNÇÃO pro expect, não o resultado dela.
            // Aqui o updatePhoto("") vai chamar validate() internamente,
            // que lança o erro porque "".length === 0.
            expect(() => observation.updatePhoto("")).toThrow("Foto inválida");
        })
    })
})

// ─────────────────────────────────────────────────────────────────────────
// O QUE ESTES TESTES PROVAM (a razão de eles existirem):
//
//   1. A entidade se AUTO-PROTEGE: é impossível deixá-la num estado
//      inválido, porque a validação roda no construtor E no updatePhoto.
//   2. Dá pra testar a REGRA DE NEGÓCIO sem abrir o celular, sem câmera,
//      sem GPS, sem React. Isso só é possível porque src/ não depende de UI.
//      É o benefício prático da Clean Architecture.
//
// ─────────────────────────────────────────────────────────────────────────
// UM TESTE DE USE CASE (com Mock Repository) está pronto em:
//   EXTRAS/RegisterObservation.test.ts
// Copie pra test/use_cases/ se o professor pedir teste de caso de uso.
// ─────────────────────────────────────────────────────────────────────────
