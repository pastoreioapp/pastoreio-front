import type {
  EstruturaTrajetoria,
  PassoDaEstrutura,
} from "../domain/estrutura-trajetoria";
import type { MembroPasso } from "../domain/trajetoria";
import type {
  EstruturaTrajetoriaDto,
  GrupoComPassosDto,
  PassoDoMembroDto,
  PassoGestaoDto,
  TrajetoriaDoMembroDto,
} from "./dtos";

const NOME_SEM_FASE = "Sem fase";

interface TrajetoriaResumo {
  id: number;
  nome: string;
}

export function toTrajetoriaDoMembroDto(
  trajetoria: TrajetoriaResumo,
  estrutura: EstruturaTrajetoria,
  passosDoMembro: MembroPasso[],
): TrajetoriaDoMembroDto {
  const concluidos = new Set(
    passosDoMembro
      .filter((p) => p.dataConclusao != null)
      .map((p) => p.passoId),
  );
  const toPasso = (passo: PassoDaEstrutura): PassoDoMembroDto => ({
    id: passo.id,
    nome: passo.nome,
    concluido: concluidos.has(passo.id),
  });

  const grupos: GrupoComPassosDto[] = estrutura.fases
    .filter((fase) => fase.passos.length > 0)
    .map((fase, indice) => ({
      id: fase.id,
      nome: fase.nome,
      numero: indice + 1,
      passos: fase.passos.map(toPasso),
    }));

  if (estrutura.semFase.length > 0) {
    grupos.push({
      id: null,
      nome: NOME_SEM_FASE,
      numero: null,
      passos: estrutura.semFase.map(toPasso),
    });
  }

  return { id: trajetoria.id, nome: trajetoria.nome, grupos };
}

function toPassoGestaoDto(passo: PassoDaEstrutura): PassoGestaoDto {
  return { id: passo.id, nome: passo.nome };
}

export function toEstruturaTrajetoriaDto(
  trajetoria: TrajetoriaResumo,
  estrutura: EstruturaTrajetoria,
): EstruturaTrajetoriaDto {
  return {
    id: trajetoria.id,
    nome: trajetoria.nome,
    fases: estrutura.fases.map((fase) => ({
      id: fase.id,
      nome: fase.nome,
      passos: fase.passos.map(toPassoGestaoDto),
    })),
    semFase: estrutura.semFase.map(toPassoGestaoDto),
  };
}
