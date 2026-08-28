// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  USE CASE — ListObservations ("listar todas as observações")             ║
// ║  Camada: APLICAÇÃO (src/use_cases/)                                      ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// Este é o use case mais simples possível: ele só repassa a chamada.
//
// "MAS ENTÃO PRA QUE ELE EXISTE? A TELA NÃO PODIA CHAMAR O REPOSITÓRIO DIRETO?"
//   Podia — e ia funcionar hoje. Mas:
//
//   1. AMANHÃ a regra muda. "Liste só as dos últimos 7 dias, ordenadas pela
//      mais recente, no máximo 50." Você muda AQUI, e as duas telas que usam
//      (Lista e Mapa) ganham a regra nova de graça, sem tocar nelas.
//
//   2. Se a tela chamasse o repositório direto, ela precisaria IMPORTAR a
//      infraestrutura. A camada de UI passaria a conhecer o banco de dados —
//      exatamente o acoplamento que a arquitetura existe pra evitar.
//
//   3. CONSISTÊNCIA: todas as ações do app entram pela mesma porta
//      (container -> use case). Fica óbvio onde procurar qualquer regra.
//
// O slide do professor chama isso de manter a UI "anêmica" (burra) e previsível.

import { ObservationRepository } from "../domain/repositories/ObservationRepository";

export class ListObservations {

    // INJEÇÃO DE DEPENDÊNCIA: recebe o repositório pronto pelo construtor.
    // O tipo é a INTERFACE (o contrato), não a classe concreta.
    // Quem injeta é o src/factory/container.ts.
    constructor(
        private readonly repository: ObservationRepository
    ) { }

    // Sem parâmetros: "me dá tudo".
    // Sem DTO de entrada, porque não há nada pra transferir.
    public async execute() {
        // "await" espera a Promise do repositório resolver.
        // O findAll() já devolve uma CÓPIA do array ([...observations]),
        // então a tela pode fazer o que quiser com ele sem estragar o "banco".
        return await this.repository.findAll();
    }
}

// ─────────────────────────────────────────────────────────────────────────
// QUEM USA ESTE USE CASE:
//
//   app/(drawer)/(tabs)/list.tsx   -> desenha os cards da lista
//   app/(drawer)/(tabs)/maps.tsx   -> desenha os pins no mapa
//
// As duas chamam exatamente a mesma linha:
//   const data = await container.listObservations.execute();
//
// ─────────────────────────────────────────────────────────────────────────
// EXEMPLO — se o professor pedir "ordene da mais recente pra mais antiga":
// bastaria mudar aqui (supondo que a Observation tivesse uma data):
//
//   public async execute() {
//       const todas = await this.repository.findAll();
//       return todas.sort((a, b) => b.createdAt - a.createdAt);
//   }
//
// Nenhuma tela muda. Esse é o ponto.
// ─────────────────────────────────────────────────────────────────────────
