import type { Membro } from "../domain/membro";
import type { CreateMembroDto } from "./dtos";
import type { MembroService } from "./membro.service";
import type { MembrosCelulaService } from "@/modules/celulas/application/membros-celula.service";
import { PapelCelula } from "@/modules/celulas/domain/papel-celula";
import type { TrajetoriaService } from "@/modules/trajetoria/application/trajetoria.service";
import type { AlteracoesTrajetoriaDto } from "@/modules/trajetoria/application/dtos";
import { validarAlteracoesTrajetoria } from "@/modules/trajetoria/application/alteracoes-trajetoria";
import type { InscricaoService } from "@/modules/cursos/application/inscricao.service";
import type { InscricaoCadastroDto } from "@/modules/cursos/application/dtos";

interface CadastroMembroPayload {
    dadosPessoais: {
        nome: string;
        nascimento: string | null;
        email: string;
        telefone: string;
        endereco: string;
        cargo: PapelCelula;
        ministerio: string;
        discipulador: string;
        discipulo: string;
        estadoCivil: string;
        conjuge: string;
        filhos: string;
    };
    cursos?: InscricaoCadastroDto[];
    trajetoria?: AlteracoesTrajetoriaDto;
    vinculoId?: number;
}

export class CadastroMembroService {
    constructor(
        private readonly membroService: MembroService,
        private readonly membrosCelulaService: MembrosCelulaService,
        private readonly trajetoriaService: TrajetoriaService,
        private readonly inscricaoService: InscricaoService,
    ) { }

    async createFromUI(
        payload: CadastroMembroPayload,
        celulaId: number | undefined,
        criadoPor: string,
    ): Promise<Membro> {
        const { dadosPessoais, cursos } = payload;
        // Antes de qualquer gravação: um formato recusado não pode deixar dados salvos.
        const trajetoria = validarAlteracoesTrajetoria(payload.trajetoria);

        const dto: CreateMembroDto = {
            userId: null,
            nome: dadosPessoais.nome,
            email: dadosPessoais.email,
            telefone: dadosPessoais.telefone,
            dataNascimento: dadosPessoais.nascimento,
            endereco: dadosPessoais.endereco,
            estadoCivil: dadosPessoais.estadoCivil,
            conjuge: dadosPessoais.conjuge || null,
            filhos: dadosPessoais.filhos,
            discipulador: dadosPessoais.discipulador,
            discipulando: dadosPessoais.discipulo,
            ministerio: dadosPessoais.ministerio,
            ativo: true,
        };

        const membro = await this.membroService.create(dto, criadoPor);

        if (celulaId) {
            await this.membrosCelulaService.vincularMembro(
                celulaId,
                membro.id,
                dadosPessoais.cargo,
                criadoPor,
            );
        }

        if (trajetoria) {
            await this.trajetoriaService.registrarAlteracoes(
                membro.id,
                trajetoria,
            );
        }

        if (cursos && Array.isArray(cursos) && cursos.length > 0) {
            await this.inscricaoService.createFromCadastro(
                membro.id,
                cursos,
                criadoPor,
            );
        }

        return membro;
    }

    async updateFromUI(
        membroId: number,
        payload: CadastroMembroPayload,
        atualizadoPor: string,
    ): Promise<void> {
        const { dadosPessoais, cursos, vinculoId } = payload;
        const trajetoria = validarAlteracoesTrajetoria(payload.trajetoria);

        await this.membroService.update(
            membroId,
            {
                nome: dadosPessoais.nome,
                email: dadosPessoais.email,
                telefone: dadosPessoais.telefone,
                dataNascimento: dadosPessoais.nascimento,
                endereco: dadosPessoais.endereco,
                estadoCivil: dadosPessoais.estadoCivil,
                conjuge: dadosPessoais.conjuge || null,
                filhos: dadosPessoais.filhos,
                discipulador: dadosPessoais.discipulador,
                discipulando: dadosPessoais.discipulo,
                ministerio: dadosPessoais.ministerio,
            },
            atualizadoPor,
        );

        if (vinculoId != null && dadosPessoais.cargo) {
            const vinculo = await this.membrosCelulaService.findVinculo(vinculoId);
            if (vinculo?.papelCelula !== PapelCelula.LIDER_CELULA) {
                await this.membrosCelulaService.atualizarPapel(
                    vinculoId,
                    dadosPessoais.cargo,
                    atualizadoPor,
                );
            }
        }

        if (trajetoria) {
            await this.trajetoriaService.registrarAlteracoes(
                membroId,
                trajetoria,
            );
        }

        if (Array.isArray(cursos)) {
            await this.inscricaoService.syncFromCadastro(
                membroId,
                cursos,
                atualizadoPor,
            );
        }
    }
}