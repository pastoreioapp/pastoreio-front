import {
  montarEstruturaTrajetoria,
  type EstruturaTrajetoria,
} from "../domain/estrutura-trajetoria";
import type { TrajetoriaRepository } from "../infra/trajetoria.repository";

export interface TrajetoriaCarregada {
  id: number;
  nome: string;
  estrutura: EstruturaTrajetoria;
}

export async function carregarTrajetoriaAtiva(
  repo: TrajetoriaRepository,
): Promise<TrajetoriaCarregada | null> {
  const trajetoria = await repo.findAtiva();
  if (!trajetoria) return null;

  const [fases, passos] = await Promise.all([
    repo.findFases(trajetoria.id),
    repo.findPassos(trajetoria.id),
  ]);

  return {
    id: trajetoria.id,
    nome: trajetoria.nome,
    estrutura: montarEstruturaTrajetoria(fases, passos),
  };
}
