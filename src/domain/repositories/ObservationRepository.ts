// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  REPOSITORY — o CONTRATO (interface)                                     ║
// ║  Camada: DOMÍNIO (src/domain/repositories/)                              ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// O QUE É UMA INTERFACE?
//   Um CONTRATO. Ela diz **O QUE** precisa existir, mas NÃO diz **COMO** faz.
//   Não tem corpo de função, não tem lógica — só as assinaturas.
//
// QUEM ASSINA ESTE CONTRATO?
//   src/infra/InMemoryObservationRepository.ts
//   (a linha "implements ObservationRepository" é a assinatura)
//   Se ele esquecer de implementar um método daqui, o TypeScript acusa erro.
//
// ⚠️ POR QUE ESTE ARQUIVO ESTÁ NO DOMÍNIO E NÃO NA INFRA?
//   Essa é a pergunta mais importante da matéria: INVERSÃO DE DEPENDÊNCIA.
//
//   O DOMÍNIO dita as regras. A INFRAESTRUTURA obedece.
//
//   Se a interface estivesse em infra/, o domínio dependeria da infra —
//   a seta apontaria pro lado errado e você não conseguiria trocar o banco
//   sem mexer nas regras de negócio.
//
//   A seta correta é sempre:
//       app/ ──► use_cases ──► domain ◄── infra
//                                 ▲          │
//                                 └──────────┘
//                              (infra implementa o contrato do domain)
//
// BENEFÍCIO PRÁTICO:
//   O use case RegisterObservation recebe "ObservationRepository" no
//   construtor. Ele não sabe (nem quer saber) se por trás é um array em
//   memória, um SQLite, um Firebase ou uma API REST. Ele só sabe que tem
//   um método save(). Trocar a tecnologia não muda uma linha do use case.

import { Observation } from "../entities/Observation";

// "export interface" — é um contrato exportado, não uma classe.
// Interfaces do TypeScript SOMEM na compilação: elas só existem em tempo
// de desenvolvimento, pra o compilador conferir. No JS final não sobra nada.
export interface ObservationRepository {

    // Salva uma nova observação.
    // Promise<void> = é assíncrono e não devolve valor útil, só "terminei".
    save(observation: Observation): Promise<void>;

    // Busca UMA observação pelo ID.
    // "Observation | undefined" = ou acha e devolve, ou devolve undefined.
    //
    // ⚠️ No projeto App-Mobile-master este método devolve "Observation | null".
    //    É a mesma ideia, tipo diferente. Não misture.
    findById(id: string): Promise<Observation | undefined>;

    // Devolve TODAS as observações salvas.
    // Se não tiver nenhuma, devolve um array vazio [] (não null).
    findAll(): Promise<Observation[]>;
}

// ─────────────────────────────────────────────────────────────────────────
// SE O PROFESSOR PEDIR UM MÉTODO NOVO (ex: deletar), a ordem é:
//
//   1. Declare aqui no contrato:      delete(id: string): Promise<void>;
//   2. Implemente em src/infra/InMemoryObservationRepository.ts
//   3. (opcional) crie um use case em src/use_cases/DeleteObservation.ts
//   4. registre o use case em src/factory/container.ts
//
// O código pronto está em EXTRAS/DeleteObservation.ts
// ─────────────────────────────────────────────────────────────────────────
