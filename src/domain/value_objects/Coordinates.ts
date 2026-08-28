// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  VALUE OBJECT — Coordinates                                              ║
// ║  Camada: DOMÍNIO (src/domain/value_objects/)                             ║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// O QUE É UM VALUE OBJECT?
//   Um objeto pequeno e IMUTÁVEL que representa um VALOR, não uma "coisa".
//   Ele NÃO tem identidade (não tem ID).
//   Duas coordenadas (10, 20) são a MESMA coisa — não importa "qual" delas é.
//
// COMPARE COM A ENTITY (Observation.ts):
//   Entity       -> tem ID, a identidade persiste mesmo se os dados mudarem
//   Value Object -> não tem ID, a igualdade é pelos atributos
//
// POR QUE ISSO EXISTE em vez de usar dois "number" soltos na tela?
//   1. Centraliza a validação num lugar só (nenhuma tela precisa saber que
//      latitude vai de -90 a 90)
//   2. Impede erro de trocar a ordem: new Coordinates(long, lat) por engano
//      ainda seria pego pela validação na maioria dos casos
//   3. Documenta o domínio: fica claro o que é uma coordenada no sistema

export class Coordinates {

    // ┌─ O CONSTRUTOR ─────────────────────────────────────────────────────┐
    // "public readonly" no parâmetro é um ATALHO do TypeScript.
    // Ele faz DUAS coisas de uma vez:
    //   1. cria o atributo da classe (this.lat)
    //   2. já atribui o valor recebido (this.lat = lat)
    // Por isso não existe "this.lat = lat;" no corpo do construtor aqui.
    //
    //   public   = qualquer parte do sistema pode LER (obs.coordinates.lat)
    //   readonly = ninguém pode ALTERAR depois que o objeto foi criado
    //              (obs.coordinates.lat = 50  ->  erro de compilação)
    // └────────────────────────────────────────────────────────────────────┘
    constructor(
        public readonly lat: number,     // latitude:  -90 a 90   (Polos Sul/Norte)
        public readonly long: number,    // longitude: -180 a 180 (a partir de Greenwich)
    ) {
        // FAIL-FAST: valida IMEDIATAMENTE, no nascimento do objeto.
        // Se os dados forem inválidos, o objeto simplesmente NÃO EXISTE —
        // o "new" lança erro e nunca devolve a instância.
        // Consequência prática: se você tem uma Coordinates na mão,
        // ela é OBRIGATORIAMENTE válida. Ninguém precisa checar de novo.
        this.validate();
    }

    // "private" = só pode ser chamado de dentro desta classe.
    //             Nenhuma tela consegue fazer coordenada.validate().
    // ": void"  = não retorna nada; ou passa em silêncio, ou lança erro.
    private validate(): void {

        if (this.lat < -90 || this.lat > 90) {
            // "throw" interrompe a execução AQUI e sobe o erro pra quem chamou.
            // Quem chamou (o use case) vai receber essa exceção, e a tela
            // mostra a mensagem no Alert.
            //
            // ⚠️ ESSA STRING CAI EM TESTE:
            //    expect(() => new Coordinates(91, 20))
            //      .toThrow('Latitude deve estar entre -90 e 90')
            //    Se você mudar o texto aqui, o teste quebra.
            throw new Error("Latitude deve estar entre -90 e 90");
        }

        if (this.long < -180 || this.long > 180) {
            // "new Error(...)" cria uma instância da classe Error nativa do JS.
            throw new Error("Longitude deve estar entre -180 e 180");
        }
    }
}

// ─────────────────────────────────────────────────────────────────────────
// COMO USAR (exemplo — não rode isto aqui)
//
//   const c = new Coordinates(-23.55, -46.63);   // ✅ São Paulo, válido
//   console.log(c.lat);                          // -23.55
//   c.lat = 10;                                  // ❌ erro: readonly
//   const ruim = new Coordinates(999, 0);        // ❌ throw: Latitude deve...
//
// ⚠️ ATENÇÃO NA PROVA: aqui os campos se chamam "lat" e "long".
//    No projeto App-Mobile-master eles se chamam "latitude" e "longitude".
//    Não misture — veja GUIA/06-OS-DOIS-PROJETOS.md
// ─────────────────────────────────────────────────────────────────────────
