// Novo Use Case de exemplo — deletar uma observação.
// Copie para: src/use_cases/DeleteObservation.ts
//
// ⚠️ ANTES de usar, faça 2 coisas:
//
// 1) Adicione o método no CONTRATO — src/domain/repositories/ObservationRepository.ts
//
//      delete(id: string): Promise<void>;
//
// 2) Implemente na INFRA — src/infra/InMemoryObservationRepository.ts
//
//      async delete(id: string): Promise<void> {
//          this.observations = this.observations.filter(o => o.id !== id);
//      }
//
// 3) Registre no CONTAINER — src/factory/container.ts
//
//      public readonly deleteObservation: DeleteObservation;
//      // dentro do private constructor():
//      this.deleteObservation = new DeleteObservation(this.inMemoryObservationRepository);
//
// 4) Use na tela:
//
//      await container.deleteObservation.execute(item.id);

// Usa o alias "@/" (e não "../") pra este arquivo funcionar tanto aqui
// em EXTRAS/ quanto depois de copiado pra src/use_cases/.
import { ObservationRepository } from '@/src/domain/repositories/ObservationRepository';

export class DeleteObservation {
    constructor(
        private readonly repository: ObservationRepository // injeção de dependência
    ) { }

    public async execute(id: string): Promise<void> {
        // Regra de negócio: não dá pra deletar o que não existe
        const found = await this.repository.findById(id);
        if (!found) {
            throw new Error('Observação não encontrada');
        }
        await this.repository.delete(id);
    }
}
