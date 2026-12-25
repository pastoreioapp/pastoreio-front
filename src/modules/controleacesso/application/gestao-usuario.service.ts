import { executarComCompensacao } from "@/shared/lib/compensacao";
import {
  exigirSenhaValida,
  normalizarEmail,
  normalizarTelefone,
  somenteDigitos,
  type AcessoConta,
  type ContaAuth,
} from "../domain/conta-usuario";
import {
  combinarPapeis,
  exigirContaGestora,
  exigirContinuidadeDaGestao,
  exigirOutraConta,
  exigirPapelEmContaAtiva,
  exigirPapelParaAtivar,
  parsePapeisAtribuiveis,
} from "../domain/papeis-conta";
import type { ContaAuthRepository } from "../infra/conta-auth.repository";
import type { AlteracaoContaAuth } from "../infra/conta-auth.types";
import type { UserProfileRepository } from "../infra/user-profile.repository";
import type {
  ContaUsuarioDto,
  CreateContaUsuarioDto,
  UpdateContaUsuarioDto,
  UpdatePapeisContaDto,
} from "./dtos";
import { toContaUsuarioDto } from "./mapper";

function semAcesso(userId: string): AcessoConta {
  return { userId, perfis: [], ativo: true };
}

function montarAlteracoes(
  conta: ContaAuth,
  dto: UpdateContaUsuarioDto,
): AlteracaoContaAuth {
  const alteracoes: AlteracaoContaAuth = {};

  if (dto.nome !== undefined) {
    const nome = dto.nome.trim();
    if (nome !== conta.nome) {
      if (!nome) throw new Error("Informe o nome da conta.");
      alteracoes.nome = nome;
    }
  }

  if (dto.email !== undefined) {
    const email = dto.email.trim().toLowerCase();
    if (email !== conta.email.toLowerCase()) {
      if (!email) {
        throw new Error("O e-mail de acesso não pode ser removido.");
      }
      alteracoes.email = normalizarEmail(email);
    }
  }

  if (dto.telefone !== undefined) {
    const informado = dto.telefone.trim();
    const atual = somenteDigitos(conta.telefone);
    if (!informado) {
      if (atual) {
        throw new Error("O telefone de acesso não pode ser removido.");
      }
    } else if (somenteDigitos(informado) !== atual || !atual) {
      const telefone = normalizarTelefone(informado);
      if (somenteDigitos(telefone) !== atual) alteracoes.telefone = telefone;
    }
  }

  return alteracoes;
}

export class GestaoUsuarioService {
  constructor(
    private readonly contaAuthRepository: ContaAuthRepository,
    private readonly userProfileRepository: UserProfileRepository,
  ) {}

  async list(solicitanteId: string): Promise<ContaUsuarioDto[]> {
    await this.exigirSolicitanteAtivo(solicitanteId);

    const [contas, acessos] = await Promise.all([
      this.contaAuthRepository.findAll(),
      this.userProfileRepository.findAllAcessos(),
    ]);
    const porConta: Record<string, AcessoConta> = {};
    acessos.forEach((acesso) => {
      porConta[acesso.userId] = acesso;
    });

    return contas
      .map((conta) =>
        toContaUsuarioDto(
          conta,
          porConta[conta.id] ?? semAcesso(conta.id),
          solicitanteId,
        ),
      )
      .sort((a, b) =>
        (a.nome || a.email || a.telefone).localeCompare(
          b.nome || b.email || b.telefone,
          "pt-BR",
        ),
      );
  }

  async get(
    contaId: string,
    solicitanteId: string,
  ): Promise<ContaUsuarioDto> {
    await this.exigirSolicitanteAtivo(solicitanteId);
    const conta = await this.carregarConta(contaId);
    return this.montarDto(conta, solicitanteId);
  }

  async create(
    dto: CreateContaUsuarioDto,
    solicitanteId: string,
  ): Promise<ContaUsuarioDto> {
    await this.exigirSolicitanteAtivo(solicitanteId);

    const papeis = parsePapeisAtribuiveis(dto.papeis);
    if (papeis.length === 0) {
      throw new Error("Informe ao menos um papel para cadastrar a conta.");
    }

    const email = dto.email?.trim() ? normalizarEmail(dto.email) : undefined;
    const telefone = dto.telefone?.trim()
      ? normalizarTelefone(dto.telefone)
      : undefined;
    if (!email && !telefone) {
      throw new Error("Informe um e-mail ou telefone para o acesso.");
    }
    const senha = exigirSenhaValida(dto.senha);

    let criada: ContaAuth | undefined;
    await executarComCompensacao([
      {
        executar: async () => {
          criada = await this.contaAuthRepository.create({
            nome: dto.nome?.trim() || undefined,
            email,
            telefone,
            senha,
          });
        },
        desfazer: () => this.contaAuthRepository.delete(criada!.id),
      },
      {
        executar: () =>
          this.userProfileRepository.createAcesso(criada!.id, papeis),
        desfazer: async () => {},
      },
    ]);

    return toContaUsuarioDto(
      criada!,
      { userId: criada!.id, perfis: papeis, ativo: true },
      solicitanteId,
    );
  }

  async update(
    contaId: string,
    dto: UpdateContaUsuarioDto,
    solicitanteId: string,
  ): Promise<ContaUsuarioDto> {
    exigirOutraConta(solicitanteId, contaId, "ATUALIZAR");
    await this.exigirSolicitanteAtivo(solicitanteId);

    const conta = await this.carregarConta(contaId);
    const alteracoes = montarAlteracoes(conta, dto);
    await this.exigirContatoDisponivel(conta.id, alteracoes);
    const atualizada =
      Object.keys(alteracoes).length > 0
        ? await this.contaAuthRepository.update(conta.id, alteracoes)
        : conta;

    return this.montarDto(atualizada, solicitanteId);
  }

  async updatePapeis(
    contaId: string,
    dto: UpdatePapeisContaDto,
    solicitanteId: string,
  ): Promise<ContaUsuarioDto> {
    exigirOutraConta(solicitanteId, contaId, "ALTERAR_PAPEIS");
    await this.exigirSolicitanteAtivo(solicitanteId);
    const papeis = parsePapeisAtribuiveis(dto.papeis);

    const conta = await this.carregarConta(contaId);
    const { acesso, acessos } = await this.carregarAcessos(conta.id);
    const perfis = combinarPapeis(acesso.perfis, papeis);
    const resultante = { ...acesso, perfis };

    exigirPapelEmContaAtiva(acesso.ativo, perfis);
    exigirContinuidadeDaGestao(acessos, resultante);

    await executarComCompensacao([
      {
        executar: () =>
          this.userProfileRepository.savePerfis(conta.id, perfis),
        desfazer: () =>
          this.userProfileRepository.savePerfis(conta.id, acesso.perfis),
      },
      this.confirmacaoDaContinuidade(),
    ]);

    return toContaUsuarioDto(conta, resultante, solicitanteId);
  }

  async inativar(
    contaId: string,
    solicitanteId: string,
  ): Promise<ContaUsuarioDto> {
    exigirOutraConta(solicitanteId, contaId, "INATIVAR");
    await this.exigirSolicitanteAtivo(solicitanteId);

    const conta = await this.carregarConta(contaId);
    const { acesso, acessos } = await this.carregarAcessos(conta.id);
    const resultante = { ...acesso, ativo: false };
    exigirContinuidadeDaGestao(acessos, resultante);

    await executarComCompensacao([
      {
        executar: () =>
          this.userProfileRepository.saveAtivo(conta.id, false, acesso.perfis),
        desfazer: () =>
          this.userProfileRepository.saveAtivo(
            conta.id,
            acesso.ativo,
            acesso.perfis,
          ),
      },
      {
        executar: () => this.contaAuthRepository.bloquear(conta.id),
        desfazer: async () => {
          if (acesso.ativo) {
            await this.contaAuthRepository.desbloquear(conta.id);
          }
        },
      },
      this.confirmacaoDaContinuidade(),
    ]);

    return toContaUsuarioDto(conta, resultante, solicitanteId);
  }

  async reativar(
    contaId: string,
    solicitanteId: string,
  ): Promise<ContaUsuarioDto> {
    exigirOutraConta(solicitanteId, contaId, "REATIVAR");
    await this.exigirSolicitanteAtivo(solicitanteId);

    const conta = await this.carregarConta(contaId);
    const { acesso } = await this.carregarAcessos(conta.id);
    exigirPapelParaAtivar(acesso.perfis);

    await executarComCompensacao([
      {
        executar: () =>
          this.userProfileRepository.saveAtivo(conta.id, true, acesso.perfis),
        desfazer: () =>
          this.userProfileRepository.saveAtivo(
            conta.id,
            acesso.ativo,
            acesso.perfis,
          ),
      },
      {
        executar: () => this.contaAuthRepository.desbloquear(conta.id),
        desfazer: async () => {},
      },
    ]);

    return toContaUsuarioDto(
      conta,
      { ...acesso, ativo: true },
      solicitanteId,
    );
  }

  /**
   * A API administrativa de update devolve erro genérico em telefone ou e-mail
   * duplicado; a checagem antecipada garante mensagem clara para a Secretaria.
   */
  private async exigirContatoDisponivel(
    contaId: string,
    alteracoes: AlteracaoContaAuth,
  ): Promise<void> {
    if (alteracoes.email) {
      const outra = await this.contaAuthRepository.findByEmail(alteracoes.email);
      if (outra && outra.id !== contaId) {
        throw new Error("Já existe uma conta com este e-mail.");
      }
    }

    if (alteracoes.telefone) {
      const outra = await this.contaAuthRepository.findByTelefone(
        alteracoes.telefone,
      );
      if (outra && outra.id !== contaId) {
        throw new Error("Já existe uma conta com este telefone.");
      }
    }
  }

  /** Um token ainda válido não permite que conta inativa opere a gestão. */
  private async exigirSolicitanteAtivo(solicitanteId: string): Promise<void> {
    const acesso = await this.userProfileRepository.findAcesso(solicitanteId);
    if (acesso && !acesso.ativo) {
      throw new Error("Sua conta está inativa.");
    }
  }

  /**
   * Relê as contas depois de gravar: duas retiradas simultâneas passam pela
   * validação inicial e, sem isto, deixariam a igreja sem conta gestora.
   */
  private confirmacaoDaContinuidade() {
    return {
      executar: async () => {
        exigirContaGestora(await this.userProfileRepository.findAllAcessos());
      },
      desfazer: async () => {},
    };
  }

  private async carregarConta(contaId: string): Promise<ContaAuth> {
    const conta = await this.contaAuthRepository.findById(contaId);
    if (!conta) throw new Error("Conta não encontrada.");
    return conta;
  }

  private async carregarAcessos(contaId: string) {
    const acessos = await this.userProfileRepository.findAllAcessos();
    const acesso =
      acessos.find((item) => item.userId === contaId) ?? semAcesso(contaId);
    return { acesso, acessos };
  }

  private async montarDto(
    conta: ContaAuth,
    solicitanteId: string,
  ): Promise<ContaUsuarioDto> {
    const acesso = await this.userProfileRepository.findAcesso(conta.id);
    return toContaUsuarioDto(
      conta,
      acesso ?? semAcesso(conta.id),
      solicitanteId,
    );
  }
}
