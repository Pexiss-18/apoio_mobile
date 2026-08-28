// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  FACTORY / CONTAINER — a "caixa de ferramentas" pronta pras telas        ║
// ║  Camada: FACTORY (src/factory/)                                          ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// O QUE ESTE ARQUIVO FAZ, EM UMA FRASE:
//   Ele MONTA o quebra-cabeça (repositório + use cases) uma única vez e
//   entrega tudo pronto, pra tela só usar.
//
// SEM O CONTAINER, cada tela teria que escrever isto:
//     const repo = InMemoryObservationRepository.getInstance();
//     const useCase = new RegisterObservation(repo);
//     await useCase.execute({ lat, long, photo });
//   A tela precisaria conhecer a INFRA (importar o InMemory...) — acoplamento.
//
// COM O CONTAINER, a tela escreve isto:
//     await container.registerObservation.execute({ lat, long, photo });
//   A tela virou BURRA. Ela não sabe que existe repositório, banco, entidade.
//
// PADRÃO: Factory (centraliza a criação) + Singleton (uma instância só).
// No slide do professor a mesma ideia aparece como a função makeUserUseCases().

import { InMemoryObservationRepository } from "../infra/InMemoryObservationRepository";
import { ListObservations } from "../use_cases/ListObservations";
import { RegisterObservation } from "../use_cases/RegisterObservation";

class Container {

    // ── SINGLETON, peça 1: a instância estática única ──────────────────
    private static instance: Container;

    // ── AS FERRAMENTAS QUE A TELA VAI USAR ─────────────────────────────
    // "public readonly" = a tela pode LER (container.registerObservation)
    //                     mas não pode SUBSTITUIR por outra coisa.
    public readonly inMemoryObservationRepository: InMemoryObservationRepository;
    public readonly listObservations: ListObservations;
    public readonly registerObservation: RegisterObservation;

    // ── SINGLETON, peça 2: construtor privado ──────────────────────────
    // Ninguém consegue fazer "new Container()" de fora.
    // Só o getInstance() abaixo pode.
    private constructor() {

        // PASSO 1 — pega o repositório.
        // Note: getInstance(), NÃO "new". O repositório também é singleton,
        // então este é o MESMO objeto que qualquer outra parte do app usaria.
        this.inMemoryObservationRepository = InMemoryObservationRepository.getInstance();

        // PASSO 2 — cria os use cases INJETANDO o repositório dentro deles.
        //           É esta linha que "amarra" o caso de uso à implementação
        //           concreta. (O slide chama isso de "factories amarram o caso
        //           de uso à implementação concreta".)
        //
        // ⚠️ REPARE: os dois use cases recebem O MESMO objeto de repositório.
        //    É por isso que o que você registra na aba Registrar aparece na
        //    aba Lista. Se cada um recebesse um repositório diferente, cada
        //    um teria um array separado e nada funcionaria.
        this.listObservations    = new ListObservations(this.inMemoryObservationRepository);
        this.registerObservation = new RegisterObservation(this.inMemoryObservationRepository);
    }

    // ── SINGLETON, peça 3: o acesso público ────────────────────────────
    public static getInstance(): Container {
        // "this" aqui dentro de um método static = a própria CLASSE Container
        if (!this.instance) {
            this.instance = new Container();
        }
        return this.instance;
    }
}

// ┌─ A LINHA MAIS IMPORTANTE DO ARQUIVO ───────────────────────────────────┐
// Exporta o container JÁ INSTANCIADO (repare: não exporta a classe).
// Quando qualquer tela faz "import { container } from '@/src/factory/container'",
// ela recebe esta caixa de ferramentas pronta, montada uma única vez.
// └────────────────────────────────────────────────────────────────────────┘
export const container = Container.getInstance();

// ─────────────────────────────────────────────────────────────────────────
// COMO ADICIONAR UM USE CASE NOVO AQUI (ex: DeleteObservation)
//
//   1. importe no topo:
//        import { DeleteObservation } from "../use_cases/DeleteObservation";
//
//   2. declare a propriedade:
//        public readonly deleteObservation: DeleteObservation;
//
//   3. instancie dentro do private constructor():
//        this.deleteObservation = new DeleteObservation(this.inMemoryObservationRepository);
//
//   4. use na tela:
//        await container.deleteObservation.execute(item.id);
//
// ─────────────────────────────────────────────────────────────────────────
// COMO TROCAR O BANCO DE DADOS (a prova viva de que a arquitetura funciona)
//
//   Crie src/infra/AsyncStorageObservationRepository.ts implementando o mesmo
//   contrato, e troque SÓ a linha do PASSO 1 acima por:
//
//        this.inMemoryObservationRepository = AsyncStorageObservationRepository.getInstance();
//
//   Nenhuma tela muda. Nenhum use case muda. Nenhuma entidade muda.
//   O código completo está em GUIA/05-RECEITAS.md (receita 11).
// ─────────────────────────────────────────────────────────────────────────
