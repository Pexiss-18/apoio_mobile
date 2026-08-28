// Teste de USE CASE com Mock Repository (padrão do slide do professor).
// Copie para: test/use_cases/RegisterObservation.test.ts
//
// Padrões aplicados aqui:
//   AAA           — Arrange, Act, Assert
//   Test Isolation — beforeEach recria tudo a cada teste
//   Mock Objects   — MockObservationRepository isola a dependência
//   Boundary Testing — testa limites válidos E inválidos

import { beforeEach, describe, expect, it } from '@jest/globals';

import { Observation } from '@/src/domain/entities/Observation';
import { ObservationRepository } from '@/src/domain/repositories/ObservationRepository';
import { RegisterObservation } from '@/src/use_cases/RegisterObservation';

// ── MOCK: implementa o mesmo CONTRATO, mas sem singleton e sem estado global ──
class MockObservationRepository implements ObservationRepository {
    public items: Observation[] = [];

    async save(observation: Observation): Promise<void> {
        this.items.push(observation);
    }
    async findAll(): Promise<Observation[]> {
        return [...this.items];
    }
    async findById(id: string): Promise<Observation | undefined> {
        return this.items.find((o) => o.id === id);
    }
}

describe('RegisterObservation Use Case', () => {
    let repository: MockObservationRepository;
    let useCase: RegisterObservation;

    // Test Isolation: cada teste começa do zero
    beforeEach(() => {
        repository = new MockObservationRepository();
        useCase = new RegisterObservation(repository);
    });

    it('deve salvar a observação no repositório', async () => {
        // Act
        await useCase.execute({ lat: 10, long: 20, photo: 'file://foto.jpg' });

        // Assert
        expect(repository.items).toHaveLength(1);
        expect(repository.items[0].coordinates.lat).toBe(10);
        expect(repository.items[0].coordinates.long).toBe(20);
        expect(repository.items[0].photo).toBe('file://foto.jpg');
    });

    it('deve retornar a observação criada', async () => {
        const result = await useCase.execute({ lat: 0, long: 0, photo: 'file://a.jpg' });

        expect(result).toBeInstanceOf(Observation);
        expect(result.id).toBeDefined();
    });

    it('deve gerar um id para a observação', async () => {
        const result = await useCase.execute({ lat: 1, long: 1, photo: 'file://a.jpg' });

        // o test/setup.ts mocka expo-crypto: randomUUID() retorna 'test-uuid'
        expect(result.id).toBe('test-uuid');
    });

    // ── BOUNDARY TESTING ──────────────────────────────────────────────────
    it('deve lançar erro se a latitude for inválida', async () => {
        await expect(
            useCase.execute({ lat: 91, long: 20, photo: 'file://a.jpg' })
        ).rejects.toThrow('Latitude deve estar entre -90 e 90');
    });

    it('deve lançar erro se a longitude for inválida', async () => {
        await expect(
            useCase.execute({ lat: 10, long: 181, photo: 'file://a.jpg' })
        ).rejects.toThrow('Longitude deve estar entre -180 e 180');
    });

    it('deve lançar erro se a foto for vazia', async () => {
        await expect(
            useCase.execute({ lat: 10, long: 20, photo: '' })
        ).rejects.toThrow('Foto inválida');
    });

    it('NÃO deve salvar nada no repositório quando os dados são inválidos', async () => {
        await expect(
            useCase.execute({ lat: 999, long: 20, photo: 'file://a.jpg' })
        ).rejects.toThrow();

        expect(repository.items).toHaveLength(0); // fail-fast funcionou
    });

    it('deve aceitar os valores nos limites (-90, -180) e (90, 180)', async () => {
        await useCase.execute({ lat: 90, long: 180, photo: 'file://a.jpg' });
        await useCase.execute({ lat: -90, long: -180, photo: 'file://b.jpg' });

        expect(repository.items).toHaveLength(2);
    });
});
