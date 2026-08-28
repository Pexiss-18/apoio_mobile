// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  INFRAESTRUTURA — a IMPLEMENTAÇÃO do contrato + padrão SINGLETON         ║
// ║  Camada: INFRA (src/infra/)                                              ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// O QUE ESTA CAMADA FAZ?
//   É a camada que "suja a mão": ela realmente GUARDA os dados.
//   O domínio disse O QUE precisa (o contrato). Aqui está o COMO.
//
// COMO ELE GUARDA?
//   Num array em memória RAM. Não é banco de dados de verdade.
//   ⚠️ CONSEQUÊNCIA: fechou o app, os dados SOMEM. Isso é de propósito
//      (é um projeto de aula). Pra persistir de verdade, veja a receita 11
//      em GUIA/05-RECEITAS.md — troca-se UMA linha no container.

import { Observation } from "../domain/entities/Observation";
import { ObservationRepository } from "../domain/repositories/ObservationRepository";

// "implements ObservationRepository" = A ASSINATURA DO CONTRATO.
// A classe está declarando: "eu prometo ter save(), findById() e findAll()
// exatamente com as assinaturas que o domínio pediu".
// Se faltar um método, ou o tipo estiver errado, o TypeScript acusa erro aqui.
export class InMemoryObservationRepository implements ObservationRepository {

    // ┌─ O "BANCO DE DADOS" ───────────────────────────────────────────────┐
    // private = ninguém de fora consegue mexer no array direto.
    //           Isso é ENCAPSULAMENTO: pra mexer, tem que passar pelos
    //           métodos abaixo, que controlam o que pode acontecer.
    // └────────────────────────────────────────────────────────────────────┘
    private observations: Observation[] = [];

    // ╔══════════════════════════════════════════════════════════════════╗
    // ║  PADRÃO SINGLETON — as 3 peças                                   ║
    // ║  "Garante que uma classe tenha apenas UMA instância em todo o    ║
    // ║   sistema e fornece um ponto global de acesso." (slide do prof)  ║
    // ╚══════════════════════════════════════════════════════════════════╝

    // PEÇA 1 de 3: a variável ESTÁTICA que guarda a instância única.
    //   "static" = pertence à CLASSE, não a cada objeto criado.
    //              Existe UMA só, compartilhada por todo o app.
    private static instance: InMemoryObservationRepository;

    // PEÇA 2 de 3: o construtor PRIVADO.
    //   ⚠️ É ISTO que torna Singleton de verdade.
    //   Com "private", ninguém consegue fazer:
    //        new InMemoryObservationRepository()   ❌ erro de compilação
    //   A única forma de obter o objeto é pelo getInstance() abaixo.
    private constructor() { }

    // PEÇA 3 de 3: o método estático de acesso.
    public static getInstance(): InMemoryObservationRepository {
        // Se ainda não existe (primeira vez que alguém pede)...
        if (!InMemoryObservationRepository.instance) {
            // ...cria UMA vez e guarda na variável estática.
            InMemoryObservationRepository.instance = new InMemoryObservationRepository();
        }
        // Da segunda vez em diante, o "if" é falso e ele devolve a MESMA.
        return InMemoryObservationRepository.instance;
    }

    // ┌─ POR QUE PRECISA SER SINGLETON AQUI? ──────────────────────────────┐
    // O "banco" é um array na memória. Se cada tela criasse a própria
    // instância, cada uma teria um array VAZIO próprio:
    //
    //   Aba Registrar salva  ->  array A: [obs1]
    //   Aba Lista lê         ->  array B: []        ← vazio! bug!
    //
    // Com Singleton, as duas abas conversam com o MESMO array. É isso
    // que faz a foto aparecer na lista depois de salvar.
    // └────────────────────────────────────────────────────────────────────┘

    // ══════════════════════════════════════════════════════════════════════
    //  OS 3 MÉTODOS DO CONTRATO (o "COMO" de cada um)
    // ══════════════════════════════════════════════════════════════════════

    // "async" faz a função devolver uma Promise automaticamente.
    // Aqui nem precisaria ser async (push é instantâneo), mas o CONTRATO
    // exige Promise<void> — porque um banco de verdade SERIA assíncrono.
    // Assim, trocar por SQLite depois não muda a assinatura.
    async save(observation: Observation): Promise<void> {
        this.observations.push(observation);   // adiciona no fim do array
    }

    async findAll(): Promise<Observation[]> {
        // ⚠️ DETALHE QUE CAI EM PROVA: os três pontinhos (spread).
        //
        //   return this.observations       ❌ devolveria a REFERÊNCIA original
        //   return [...this.observations]  ✅ devolve uma CÓPIA nova
        //
        // Dois motivos:
        //   1. ENCAPSULAMENTO: quem recebe não consegue dar push no nosso
        //      array interno por fora e furar as regras.
        //   2. REACT: o React compara referências pra decidir se re-renderiza.
        //      Se você devolvesse sempre o mesmo array, o setState não veria
        //      mudança nenhuma e a tela NÃO ATUALIZARIA.
        return [...this.observations];
    }

    async findById(id: string): Promise<Observation | undefined> {
        // .find() percorre o array e devolve o PRIMEIRO que casar.
        // Se não achar nada, devolve undefined (por isso o tipo do retorno).
        return this.observations.find(observation => observation.id === id);
    }
}

// ─────────────────────────────────────────────────────────────────────────
// A MESMA RECEITA DE SINGLETON DO SLIDE DO PROFESSOR (MockUserRepository):
//
//   private static instance: X;
//   private constructor() {}
//   public static getInstance(): X {
//       if (!X.instance) { X.instance = new X(); }
//       return X.instance;
//   }
//
// Neste projeto existem DOIS singletons:
//   1. este repositório
//   2. o Container (src/factory/container.ts)
// ─────────────────────────────────────────────────────────────────────────
