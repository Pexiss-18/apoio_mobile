// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  ENTITY — Observation                                                    ║
// ║  Camada: DOMÍNIO (src/domain/entities/)                                  ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// O QUE É UMA ENTITY?
//   O objeto PRINCIPAL do domínio. Tem IDENTIDADE ÚNICA (um ID).
//   Mesmo que os atributos mudem (troca a foto), continua sendo A MESMA
//   observação, porque o ID não muda.
//
// ESTA É A "COISA" QUE O APP INTEIRO EXISTE PRA GUARDAR:
//   uma observação de campo = uma FOTO + o LUGAR onde ela foi tirada.
//
// ⚠️ NOTA DE ARQUITETURA:
//   Este arquivo não importa NADA de React, React Native ou Expo.
//   Ele é TypeScript puro. Roda igual num site, num backend Node, num teste.
//   Isso é proposital — é o que permite testar sem abrir o celular.

// Importa o Value Object da pasta irmã.
// "../" sobe um nível (de entities/ para domain/), depois entra em value_objects/
import { Coordinates } from "../value_objects/Coordinates";

export class Observation {

    // ┌─ OS ATRIBUTOS ─────────────────────────────────────────────────────┐
    // Aqui eles são DECLARADOS separado (diferente de Coordinates, que usa
    // o atalho "public readonly" no parâmetro do construtor).
    // As duas formas fazem a mesma coisa — é só estilo.
    // └────────────────────────────────────────────────────────────────────┘

    // readonly = o ID NUNCA muda. É isso que faz dela uma Entity.
    public readonly id: string

    // readonly = o lugar onde a foto foi tirada também não muda.
    // O tipo é Coordinates (o Value Object), não dois numbers soltos.
    public readonly coordinates: Coordinates

    // SEM readonly! A foto PODE ser trocada depois (veja updatePhoto abaixo).
    // Guarda o caminho do arquivo, ex: "file:///data/user/0/.../foto.jpg"
    public photo: string

    // ┌─ O CONSTRUTOR ─────────────────────────────────────────────────────┐
    // Chamado quando alguém faz: new Observation(id, coords, foto)
    // Quem chama isso? SÓ o use case RegisterObservation. A tela NUNCA.
    // └────────────────────────────────────────────────────────────────────┘
    constructor(
        id: string,
        coordinates: Coordinates,
        photo: string,
    ) {
        // "this" = a instância atual do objeto que está sendo criado.
        // Aqui a atribuição é MANUAL (não usa o atalho do TypeScript).
        this.id = id;
        this.coordinates = coordinates;
        this.photo = photo;

        // FAIL-FAST de novo: valida no nascimento.
        // Se a foto for inválida, o objeto nem chega a existir.
        this.validate()
    }

    // ": void" = não retorna valor, só executa a validação (ou explode)
    private validate(): void {

        // ⚠️ ESTA É A REGRA DESTE PROJETO (o base):
        //    a foto só não pode ser uma string VAZIA. Qualquer texto passa.
        //    "abc" passaria aqui.
        //
        // No projeto App-Mobile-master a regra é mais rigorosa:
        //    if (!this.photo || !this.photo.includes('://'))
        //    (exige um URI de verdade, tipo "file://..." ou "http://...")
        //
        // Se o professor pedir "melhore a validação da foto", a resposta é
        // trocar por essa versão. Mas cuidado: os testes existentes usam
        // "foto" como string simples e vão quebrar.
        if (this.photo.length === 0) {
            // ⚠️ ESSA STRING CAI EM TESTE:
            //    expect(() => obs.updatePhoto("")).toThrow("Foto inválida")
            throw new Error("Foto inválida");
        }
    }

    // ┌─ COMPORTAMENTO ────────────────────────────────────────────────────┐
    // Uma Entity não é só um saco de dados — ela tem MÉTODOS que protegem
    // as próprias regras. Isso é "encapsular a regra de negócio".
    //
    // Note: não existe um "setPhoto" solto. Pra trocar a foto você é
    // OBRIGADO a passar por aqui, e aqui a validação roda de novo.
    // Assim é impossível deixar a observação num estado inválido.
    // └────────────────────────────────────────────────────────────────────┘
    public updatePhoto(photo: string): void {
        this.photo = photo;   // 1. troca
        this.validate();      // 2. valida DE NOVO
                              //    se a nova foto for inválida, lança erro
                              //    (⚠️ mas o valor antigo já foi sobrescrito —
                              //     isso é um detalhe que dá pra melhorar:
                              //     validar ANTES de atribuir)
    }
}

// ─────────────────────────────────────────────────────────────────────────
// ENTITY vs VALUE OBJECT — a pergunta clássica de prova
//
//                     Observation (Entity)     Coordinates (Value Object)
//   Tem ID?           ✅ sim                    ❌ não
//   Igualdade por     ID                        atributos
//   Muda de estado?   ✅ sim (updatePhoto)      ❌ não (tudo readonly)
//   Exemplo do slide  Pedido, Usuario           Money, Endereco, CPF, Email
//
// QUEM CRIA UMA Observation?
//   Só o use case src/use_cases/RegisterObservation.ts.
//   A tela nunca faz "new Observation(...)" — ela chama o container.
// ─────────────────────────────────────────────────────────────────────────
