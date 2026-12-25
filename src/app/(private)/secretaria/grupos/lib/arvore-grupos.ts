import type {
  CelulaListItemDto,
  EstruturaGruposDto,
  GrupoEstruturaDto,
} from "@/modules/celulas/application/dtos";

export function contarCelulasNoSubarvore(grupo: GrupoEstruturaDto): number {
  const diretas = grupo.celulas.length;
  const nosFilhos = grupo.subgrupos.reduce(
    (total, sub) => total + contarCelulasNoSubarvore(sub),
    0,
  );
  return diretas + nosFilhos;
}

export function encontrarGrupoPorId(
  sedes: readonly GrupoEstruturaDto[],
  grupoId: number,
): GrupoEstruturaDto | null {
  function buscar(no: GrupoEstruturaDto): GrupoEstruturaDto | null {
    if (no.id === grupoId) return no;
    for (const filho of no.subgrupos) {
      const encontrado = buscar(filho);
      if (encontrado) return encontrado;
    }
    return null;
  }

  for (const sede of sedes) {
    const encontrado = buscar(sede);
    if (encontrado) return encontrado;
  }
  return null;
}

export function montarCaminhoGrupo(
  sedes: readonly GrupoEstruturaDto[],
  grupoId: number,
): string {
  function buscar(
    no: GrupoEstruturaDto,
    prefixo: string[],
  ): string[] | null {
    const atual = [...prefixo, no.nome];
    if (no.id === grupoId) return atual;
    for (const filho of no.subgrupos) {
      const encontrado = buscar(filho, atual);
      if (encontrado) return encontrado;
    }
    return null;
  }

  for (const sede of sedes) {
    const partes = buscar(sede, []);
    if (partes) return partes.join(" › ");
  }
  return "";
}

export function filtrarArvorePorBusca(
  estrutura: EstruturaGruposDto,
  termo: string,
): EstruturaGruposDto {
  const busca = termo.trim().toLowerCase();
  if (!busca) return estrutura;

  const pais = new Map<number, number | null>();
  const correspondencias = new Set<number>();

  function registrar(no: GrupoEstruturaDto, pai: number | null) {
    pais.set(no.id, pai);
    if (no.nome.toLowerCase().includes(busca)) {
      correspondencias.add(no.id);
    }
    for (const filho of no.subgrupos) {
      registrar(filho, no.id);
    }
  }

  for (const sede of estrutura.sedes) {
    registrar(sede, null);
  }

  const visiveis = new Set<number>();
  correspondencias.forEach((id) => {
    let atual: number | null = id;
    while (atual != null) {
      visiveis.add(atual);
      atual = pais.get(atual) ?? null;
    }
  });

  function podar(no: GrupoEstruturaDto): GrupoEstruturaDto | null {
    const subgrupos = no.subgrupos
      .map(podar)
      .filter((filho): filho is GrupoEstruturaDto => filho != null);
    const manter = visiveis.has(no.id) || subgrupos.length > 0;
    if (!manter) return null;
    return { ...no, subgrupos, celulas: visiveis.has(no.id) ? no.celulas : [] };
  }

  return {
    sedes: estrutura.sedes
      .map(podar)
      .filter((sede): sede is GrupoEstruturaDto => sede != null),
    celulasSemGrupo: [],
    apresentacao: estrutura.apresentacao,
  };
}

export function listarTodasCelulasDaEstrutura(
  estrutura: EstruturaGruposDto,
): { celula: CelulaListItemDto; grupoNome: string | null; grupoId: number | null }[] {
  const itens: {
    celula: CelulaListItemDto;
    grupoNome: string | null;
    grupoId: number | null;
  }[] = [];

  function visitar(grupo: GrupoEstruturaDto) {
    for (const celula of grupo.celulas) {
      itens.push({
        celula,
        grupoNome: grupo.nome,
        grupoId: grupo.id,
      });
    }
    for (const sub of grupo.subgrupos) visitar(sub);
  }

  for (const sede of estrutura.sedes) visitar(sede);
  for (const celula of estrutura.celulasSemGrupo) {
    itens.push({ celula, grupoNome: null, grupoId: null });
  }
  return itens;
}

export function totalGruposNaEstrutura(sedes: readonly GrupoEstruturaDto[]): number {
  let total = 0;
  function visitar(no: GrupoEstruturaDto) {
    total += 1;
    for (const filho of no.subgrupos) visitar(filho);
  }
  for (const sede of sedes) visitar(sede);
  return total;
}