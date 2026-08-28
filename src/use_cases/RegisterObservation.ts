// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  USE CASE — RegisterObservation ("registrar uma observação")             ║
// ║  Camada: APLICAÇÃO (src/use_cases/)                                      ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// O QUE É UM USE CASE?
//   Encapsula UMA intenção de negócio. Um caso de uso = UM VERBO.
//   "Registrar observação", "Listar observações", "Deletar observação".
//   A tela chama execute(input) e recebe o resultado — ou um erro.
//
// É AQUI QUE A MÁGICA ACONTECE. Este arquivo é o coração do app:
//   recebe dados CRUS da tela  ->  transforma em objetos VÁLIDOS  ->  persiste
//
// ⚠️ NOTA: este é o único lugar do app inteiro que faz "new Observation()".
//    A tela NUNCA cria uma entidade direto — é a regra do slide de Factory.

import * as Crypto from 'expo-crypto';   // gerador de UUID do Expo

import { Observation } from '../domain/entities/Observation';
import { ObservationRepository } from '../domain/repositories/ObservationRepository';
import { Coordinates } from '../domain/value_objects/Coordinates';

// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  DTO — Data Transfer Object                                              ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// O QUE É?
//   Um "pacote de dados" que atravessa a fronteira entre camadas.
//   Define exatamente o que a TELA precisa mandar pra cá.
//
// POR QUE NÃO RECEBER UMA Observation PRONTA DA TELA?
//   Porque a tela não sabe (nem deve saber) criar uma Observation.
//   Ela tem números soltos que vieram do GPS e uma string que veio da câmera.
//   Quem sabe transformar isso em objetos de domínio válidos é ESTE use case.
//
//   Repare no que o DTO NÃO tem: o "id". Quem gera o ID é o use case, não
//   a tela. A tela nem precisa saber que existe ID.
export interface RegisterObservationDTO {
    lat: number;      // ⚠️ "lat", não "latitude" (veja GUIA/06)
    long: number;     // ⚠️ "long", não "longitude"
    photo: string;    // o caminho do arquivo, ex: "file:///.../foto.jpg"
}

export class RegisterObservation {

    // ╔══════════════════════════════════════════════════════════════════╗
    // ║  INJEÇÃO DE DEPENDÊNCIA (Dependency Injection)                   ║
    // ╚══════════════════════════════════════════════════════════════════╝
    //
    // O use case NÃO cria o repositório. Ele RECEBE um pronto de fora,
    // pelo construtor. Quem entrega? O container (src/factory/container.ts).
    //
    // E repare no TIPO: "ObservationRepository" — a INTERFACE, não a classe
    // concreta InMemoryObservationRepository.
    //
    // Consequência: este use case funciona com QUALQUER coisa que assine o
    // contrato. Memória, SQLite, Firebase, um mock de teste. Ele não sabe
    // e não se importa. Isso é o que torna o código testável.
    //
    // ⚠️ SIM, ESTÁ ESCRITO "repostitoy" (com erro de digitação) no projeto
    //    original do professor. Não conserte no meio da prova sem precisar —
    //    se consertar, tem que trocar nas 2 ocorrências deste arquivo.
    constructor(
        private readonly repostitoy: ObservationRepository
    ) { }

    // ┌─ O MÉTODO PRINCIPAL ───────────────────────────────────────────────┐
    // "async" = a função é assíncrona e devolve uma Promise.
    //           Permite usar "await" lá dentro pra esperar operações lentas
    //           (salvar no banco, chamar API) sem travar a tela.
    // Quem chama: a tela, com "await container.registerObservation.execute({...})"
    // └────────────────────────────────────────────────────────────────────┘
    public async execute(input: RegisterObservationDTO) {

        // ── PASSO 1: cria o Value Object ────────────────────────────────
        // Se lat/long estiverem fora do intervalo, o construtor da
        // Coordinates LANÇA ERRO AQUI e a execução para.
        // Nada é salvo. Isso é o fail-fast funcionando.
        const coordinates = new Coordinates(input.lat, input.long);

        // ── PASSO 2: cria a Entity ──────────────────────────────────────
        const observation = new Observation(
            // Crypto.randomUUID() gera um ID único aleatório, tipo:
            // "3f2b8c1a-9d4e-4f7a-b2c3-1e5d6a7b8c9d"
            //
            // ⚠️ NOS TESTES este método é MOCKADO em test/setup.ts pra
            //    sempre devolver 'test-uuid'. Sem isso, seria impossível
            //    escrever um teste que confere o ID.
            Crypto.randomUUID(),
            coordinates,       // o VO já validado do passo 1
            input.photo,       // se for string vazia, Observation lança erro
        );

        // ── PASSO 3: persiste ───────────────────────────────────────────
        // Só chega aqui se TUDO acima passou na validação.
        // "await" espera o repositório terminar antes de seguir.
        await this.repostitoy.save(observation);

        // ── PASSO 4: devolve ────────────────────────────────────────────
        // Retorna a observação criada, caso a tela queira exibir algo
        // (o ID gerado, por exemplo). Neste app a tela ignora o retorno.
        return observation;
    }
}

// ─────────────────────────────────────────────────────────────────────────
// O FLUXO COMPLETO, DA TELA ATÉ O ARRAY:
//
//   (tabs)/index.tsx   handleSave()
//        │  container.registerObservation.execute({ lat, long, photo })
//        ▼
//   ESTE ARQUIVO       new Coordinates(lat, long)     ← valida -90..90
//                      new Observation(uuid, c, foto) ← valida foto
//                      repository.save(observation)
//        ▼
//   InMemoryObservationRepository    this.observations.push(...)
//
// SE ALGO FOR INVÁLIDO: o throw sobe por essa cadeia toda de volta até o
// try/catch da tela, que mostra o Alert("Erro ao salvar", e.message).
// ─────────────────────────────────────────────────────────────────────────
