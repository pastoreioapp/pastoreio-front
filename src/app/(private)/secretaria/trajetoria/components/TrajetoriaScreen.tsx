"use client";

import { useState } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import { IconPlus, IconRoute } from "@tabler/icons-react";
import { enqueueSnackbar } from "notistack";
import {
  criarFase,
  criarPasso,
  editarPasso,
  excluirFase,
  excluirPasso,
  renomearFase,
  reordenarFases,
  reordenarPassos,
} from "@/app/actions/secretaria/trajetoria";
import type {
  FaseGestaoDto,
  PassoGestaoDto,
  ResultadoTrajetoriaDto,
  SalvarPassoDto,
} from "@/modules/trajetoria/application/dtos";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { theme } from "@/ui/utils/theme";
import { useEstruturaTrajetoria } from "../hooks/useEstruturaTrajetoria";
import { tratarResultadoMutacaoTrajetoria } from "../lib/tratarResultadoMutacao";
import { AcoesItem } from "./AcoesItem";
import { DialogExcluirFase } from "./DialogExcluirFase";
import { DialogExcluirPasso } from "./DialogExcluirPasso";
import { GrupoPassosCard } from "./GrupoPassosCard";
import { ModalFase } from "./ModalFase";
import { ModalPasso } from "./ModalPasso";

type DialogoState =
  | { tipo: "fase"; fase: FaseGestaoDto | null }
  | { tipo: "passo"; passo: PassoGestaoDto | null; faseId: number | null }
  | { tipo: "excluirFase"; fase: FaseGestaoDto }
  | { tipo: "excluirPasso"; passo: PassoGestaoDto }
  | null;

/** Lista completa de ids com o item trocado de lugar com o vizinho. */
function idsReordenados(
  itens: { id: number }[],
  indice: number,
  deslocamento: -1 | 1,
): number[] {
  const ids = itens.map((item) => item.id);
  const destino = indice + deslocamento;
  [ids[indice], ids[destino]] = [ids[destino], ids[indice]];
  return ids;
}

export function TrajetoriaScreen() {
  const { estrutura, loading, erro, recarregar } = useEstruturaTrajetoria();
  const [dialogo, setDialogo] = useState<DialogoState>(null);
  const [salvando, setSalvando] = useState(false);

  if (loading) return <LoadingBox />;
  if (erro) return <ErrorBox message={erro} />;

  if (!estrutura) {
    return (
      <Box
        sx={{
          border: `2px dashed ${theme.palette.border.dashed}`,
          borderRadius: 3,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 2,
          py: 6,
          px: 2,
        }}
      >
        <IconRoute size={48} stroke={1.5} color={theme.palette.text.secondary} />
        <Typography sx={{ color: "text.secondary", textAlign: "center" }}>
          Não há trajetória ativa. As fases e os passos não podem ser alterados.
        </Typography>
      </Box>
    );
  }

  const { fases, semFase } = estrutura;
  const fecharDialogo = () => setDialogo(null);

  /** Grava e recarrega após qualquer resultado, mantendo as ações desabilitadas. */
  const executar = async (
    operacao: () => Promise<ResultadoTrajetoriaDto<unknown>>,
    mensagemSucesso: string,
  ): Promise<boolean> => {
    try {
      setSalvando(true);
      return tratarResultadoMutacaoTrajetoria(await operacao(), mensagemSucesso);
    } catch (error: unknown) {
      enqueueSnackbar(
        error instanceof Error ? error.message : "Não foi possível salvar a alteração.",
        { variant: "error" },
      );
      return false;
    } finally {
      await recarregar();
      setSalvando(false);
    }
  };

  const salvarFase = async (fase: FaseGestaoDto | null, nome: string) => {
    const ok = await executar(
      () => (fase ? renomearFase(fase.id, { nome }) : criarFase({ nome })),
      fase ? "Fase atualizada com sucesso." : "Fase criada com sucesso.",
    );
    if (ok) fecharDialogo();
  };

  const salvarPasso = async (passo: PassoGestaoDto | null, dto: SalvarPassoDto) => {
    const ok = await executar(
      () => (passo ? editarPasso(passo.id, dto) : criarPasso(dto)),
      passo ? "Passo atualizado com sucesso." : "Passo criado com sucesso.",
    );
    if (ok) fecharDialogo();
  };

  const moverFase = (indice: number, deslocamento: -1 | 1) =>
    void executar(
      () => reordenarFases(idsReordenados(fases, indice, deslocamento)),
      "Ordem atualizada.",
    );

  const confirmarExclusaoFase = async (faseId: number) => {
    await executar(() => excluirFase(faseId), "Fase excluída com sucesso.");
    fecharDialogo();
  };

  const confirmarExclusaoPasso = async (passoId: number) => {
    await executar(() => excluirPasso(passoId), "Passo excluído com sucesso.");
    fecharDialogo();
  };

  const propsDoGrupo = (faseId: number | null, passos: PassoGestaoDto[]) => ({
    passos,
    desabilitado: salvando,
    onMoverPasso: (indice: number, deslocamento: -1 | 1) =>
      void executar(
        () => reordenarPassos(faseId, idsReordenados(passos, indice, deslocamento)),
        "Ordem atualizada.",
      ),
    onNovoPasso: () => setDialogo({ tipo: "passo", passo: null, faseId }),
    onEditarPasso: (passo: PassoGestaoDto) => setDialogo({ tipo: "passo", passo, faseId }),
    onExcluirPasso: (passo: PassoGestaoDto) => setDialogo({ tipo: "excluirPasso", passo }),
  });

  return (
    <Box sx={{ width: "100%", maxWidth: 900, mx: "auto" }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1,
          mb: 2,
        }}
      >
        <Typography sx={{ fontSize: "0.8rem", color: "text.secondary", wordBreak: "break-word" }}>
          {estrutura.nome} · {fases.length === 1 ? "1 fase" : `${fases.length} fases`}
        </Typography>
        <Button
          variant="contained"
          onClick={() => setDialogo({ tipo: "fase", fase: null })}
          disabled={salvando}
          startIcon={<IconPlus size={18} />}
          aria-label="Nova fase"
          sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
        >
          Fase
        </Button>
      </Box>

      <Stack spacing={2}>
        {fases.map((fase, indice) => (
          <GrupoPassosCard
            key={fase.id}
            numero={indice + 1}
            nome={fase.nome}
            acoes={
              <AcoesItem
                alvo={`fase ${fase.nome}`}
                primeiro={indice === 0}
                ultimo={indice === fases.length - 1}
                desabilitado={salvando}
                onSubir={() => moverFase(indice, -1)}
                onDescer={() => moverFase(indice, 1)}
                onEditar={() => setDialogo({ tipo: "fase", fase })}
                onExcluir={() => setDialogo({ tipo: "excluirFase", fase })}
              />
            }
            {...propsDoGrupo(fase.id, fase.passos)}
          />
        ))}
        <GrupoPassosCard numero={null} nome="Sem fase" {...propsDoGrupo(null, semFase)} />
      </Stack>

      {dialogo?.tipo === "fase" && (
        <ModalFase
          fase={dialogo.fase}
          salvando={salvando}
          onClose={fecharDialogo}
          onSalvar={(nome) => void salvarFase(dialogo.fase, nome)}
        />
      )}
      {dialogo?.tipo === "passo" && (
        <ModalPasso
          passo={dialogo.passo}
          faseIdInicial={dialogo.faseId}
          fases={fases}
          salvando={salvando}
          onClose={fecharDialogo}
          onSalvar={(dto) => void salvarPasso(dialogo.passo, dto)}
        />
      )}
      {dialogo?.tipo === "excluirFase" && (
        <DialogExcluirFase
          fase={dialogo.fase}
          excluindo={salvando}
          onClose={fecharDialogo}
          onConfirmar={() => void confirmarExclusaoFase(dialogo.fase.id)}
        />
      )}
      {dialogo?.tipo === "excluirPasso" && (
        <DialogExcluirPasso
          passo={dialogo.passo}
          excluindo={salvando}
          onClose={fecharDialogo}
          onConfirmar={() => void confirmarExclusaoPasso(dialogo.passo.id)}
          onRecusa={recarregar}
        />
      )}
    </Box>
  );
}
