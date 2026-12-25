"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  FormGroup,
  IconButton,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import {
  IconArrowLeft,
  IconPencil,
  IconUserSearch,
} from "@tabler/icons-react";
import { enqueueSnackbar } from "notistack";
import {
  inativarUsuario,
  reativarUsuario,
  updatePapeisUsuario,
} from "@/app/actions/secretaria/usuarios";
import type { ContaUsuarioDto } from "@/modules/controleacesso/application/dtos";
import {
  PAPEIS_ATRIBUIVEIS,
  PAPEIS_PRESERVADOS,
} from "@/modules/controleacesso/domain/papeis-conta";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";
import { rotuloPerfil } from "../lib/perfilLabels";
import { ModalEditarUsuario } from "./ModalEditarUsuario";

function rotuloConta(conta: ContaUsuarioDto): string {
  const nome = conta.nome?.trim();
  if (nome) return nome;
  if (conta.email?.trim()) return conta.email;
  if (conta.telefone?.trim()) return conta.telefone;
  return "Conta sem identificação";
}

function iniciais(label: string): string {
  const partes = label.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "?";
  if (partes.length === 1) return partes[0].charAt(0).toUpperCase();
  return `${partes[0].charAt(0)}${partes[partes.length - 1].charAt(0)}`.toUpperCase();
}

function InformacoesGroup({
  titulo,
  campos,
}: {
  titulo: string;
  campos: { label: string; valor: string | null }[];
}) {
  return (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 3,
        p: 2.5,
        bgcolor: theme.palette.surface.subtle,
        width: "100%",
      }}
    >
      <Typography
        sx={{
          color: "text.secondary",
          fontSize: "0.8rem",
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          mb: 2,
        }}
      >
        {titulo}
      </Typography>
      {campos.map((campo, index) => (
        <Box key={campo.label} sx={{ mb: index === campos.length - 1 ? 0 : 1.5 }}>
          <Typography variant="body2" sx={{ color: "text.secondary", fontWeight: 600 }}>
            {campo.label}
          </Typography>
          <Typography
            sx={{
              fontSize: ".9rem",
              color: campo.valor ? theme.palette.text.primary : "text.disabled",
              mt: 0.5,
            }}
          >
            {campo.valor || "—"}
          </Typography>
        </Box>
      ))}
    </Paper>
  );
}

function MensagemNenhumaConta() {
  return (
    <Box
      sx={{
        border: `2px dashed ${theme.palette.border.dashed}`,
        width: "100%",
        height: "100%",
        minHeight: 320,
        borderRadius: 3,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: 2,
      }}
    >
      <IconUserSearch size={48} stroke={1.5} color={theme.palette.text.secondary} />
      <Typography sx={{ color: "text.secondary", fontSize: "16px" }}>
        Selecione uma conta para ver os detalhes
      </Typography>
    </Box>
  );
}

export function UsuarioDetalhe({
  conta,
  onBack,
  onContaAtualizada,
}: {
  conta: ContaUsuarioDto | null;
  onBack?: () => void;
  onContaAtualizada: (conta: ContaUsuarioDto) => void;
}) {
  const [modalEditar, setModalEditar] = useState(false);
  const [papeisEdit, setPapeisEdit] = useState<string[]>([]);
  const [salvandoPapeis, setSalvandoPapeis] = useState(false);
  const [dialogStatus, setDialogStatus] = useState<"inativar" | "reativar" | null>(
    null,
  );
  const [alterandoStatus, setAlterandoStatus] = useState(false);

  const papeisPreservados = useMemo(() => {
    if (!conta) return [];
    return conta.perfis.filter((p) =>
      (PAPEIS_PRESERVADOS as readonly string[]).includes(p),
    );
  }, [conta]);

  const papeisAtribuiveisAtuais = useMemo(() => {
    if (!conta) return [];
    return PAPEIS_ATRIBUIVEIS.filter((p) => conta.perfis.includes(p));
  }, [conta]);

  useEffect(() => {
    if (!conta) return;
    setPapeisEdit(PAPEIS_ATRIBUIVEIS.filter((p) => conta.perfis.includes(p)));
  }, [conta]);

  if (!conta) {
    return <MensagemNenhumaConta />;
  }

  const titulo = rotuloConta(conta);
  const podeEditar = !conta.propriaConta;
  const podeAlterarPapeis = !conta.propriaConta;
  const podeAlterarStatus = !conta.propriaConta;

  const papeisAlterados =
    PAPEIS_ATRIBUIVEIS.some(
      (p) => papeisEdit.includes(p) !== papeisAtribuiveisAtuais.includes(p),
    ) || papeisEdit.length !== papeisAtribuiveisAtuais.length;

  function togglePapel(papel: string) {
    setPapeisEdit((atual) =>
      atual.includes(papel)
        ? atual.filter((p) => p !== papel)
        : [...atual, papel],
    );
  }

  async function handleSalvarPapeis() {
    if (!conta) return;
    if (conta.ativo && papeisEdit.length === 0) {
      enqueueSnackbar("Selecione ao menos um papel atribuível.", {
        variant: "error",
        autoHideDuration: 3000,
      });
      return;
    }
    try {
      setSalvandoPapeis(true);
      const atualizada = await updatePapeisUsuario(conta.id, {
        papeis: papeisEdit,
      });
      enqueueSnackbar("Papéis atualizados com sucesso!", {
        variant: "success",
        autoHideDuration: 2000,
      });
      onContaAtualizada(atualizada);
    } catch (error: unknown) {
      enqueueSnackbar(
        error instanceof Error ? error.message : "Erro ao atualizar papéis",
        { variant: "error",
          autoHideDuration: 3000 },
      );
    } finally {
      setSalvandoPapeis(false);
    }
  }

  async function confirmarAlteracaoStatus() {
    if (!dialogStatus || !conta) return;
    try {
      setAlterandoStatus(true);
      const atualizada =
        dialogStatus === "inativar"
          ? await inativarUsuario(conta.id)
          : await reativarUsuario(conta.id);
      enqueueSnackbar(
        dialogStatus === "inativar"
          ? "Conta inativada com sucesso."
          : "Conta reativada com sucesso.",
        { variant: "success", autoHideDuration: 2000 },
      );
      onContaAtualizada(atualizada);
      setDialogStatus(null);
    } catch (error: unknown) {
      enqueueSnackbar(
        error instanceof Error ? error.message : "Erro ao alterar status",
        { variant: "error", autoHideDuration: 3000 },
      );
    } finally {
      setAlterandoStatus(false);
    }
  }

  return (
    <>
      <Box
        sx={{
          borderRadius: 3,
          overflow: "hidden",
          boxShadow: `0 1px 3px ${alpha(theme.palette.common.black, 0.07)}, 0 8px 24px ${alpha(theme.palette.common.black, 0.04)}`,
          bgcolor: theme.palette.background.paper,
          width: "100%",
          height: "100%",
        }}
      >
        <Box
          sx={{
            height: { xs: 80, md: 100 },
            background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 40%, ${theme.palette.primary.light} 100%)`,
            position: "relative",
          }}
        >
          {onBack && (
            <Box
              sx={{
                position: "absolute",
                top: 12,
                left: 12,
                display: "flex",
                alignItems: "center",
              }}
            >
              <IconButton
                onClick={onBack}
                sx={{
                  color: theme.palette.common.white,
                  "&:hover": { bgcolor: alpha(theme.palette.common.white, 0.15) },
                }}
              >
                <IconArrowLeft size={22} />
              </IconButton>
              <Typography
                sx={{
                  fontSize: "0.9rem",
                  fontWeight: 600,
                  color: alpha(theme.palette.common.white, 0.9),
                  cursor: "pointer",
                }}
                onClick={onBack}
              >
                Voltar
              </Typography>
            </Box>
          )}
          {podeEditar && (
            <IconButton
              onClick={() => setModalEditar(true)}
              aria-label="Editar identificação"
              sx={{
                position: "absolute",
                top: 12,
                right: 12,
                color: theme.palette.common.white,
                "&:hover": { bgcolor: alpha(theme.palette.common.white, 0.15) },
              }}
            >
              <IconPencil size={20} />
            </IconButton>
          )}
        </Box>

        <Box sx={{ px: { xs: 3, md: 5 }, pb: { xs: 3, md: 5 } }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: { xs: "center", md: "flex-start" },
              mt: { xs: -5, md: -6 },
              mb: 3,
            }}
          >
            <Avatar
              sx={{
                width: 96,
                height: 96,
                fontSize: 32,
                fontWeight: 700,
                bgcolor: theme.palette.primary.main,
                color: theme.palette.common.white,
                border: `4px solid ${theme.palette.common.white}`,
                boxShadow: `0 4px 12px ${alpha(theme.palette.common.black, 0.12)}`,
              }}
            >
              {iniciais(titulo)}
            </Avatar>
            <Typography
              sx={{
                mt: 1.5,
                fontSize: "1.125rem",
                fontWeight: 700,
                color: theme.palette.text.primary,
                textAlign: { xs: "center", md: "left" },
              }}
            >
              {titulo}
            </Typography>
            <Chip
              label={conta.ativo ? "Ativa" : "Inativa"}
              size="small"
              sx={{
                mt: 1,
                fontWeight: 600,
                bgcolor: conta.ativo
                  ? alpha(theme.palette.status.successDark, 0.12)
                  : alpha(theme.palette.text.secondary, 0.12),
                color: conta.ativo
                  ? theme.palette.status.successDark
                  : theme.palette.text.secondary,
              }}
            />
            {conta.propriaConta && (
              <Typography
                sx={{ mt: 1, fontSize: "0.8rem", color: "text.secondary" }}
              >
                Esta é a sua conta (edição de papéis e status não disponíveis aqui).
              </Typography>
            )}
          </Box>

          <Stack spacing={2}>
            <InformacoesGroup
              titulo="Identificação e contato"
              campos={[
                { label: "Nome", valor: conta.nome?.trim() || null },
                { label: "E-mail", valor: conta.email?.trim() || null },
                { label: "Telefone", valor: conta.telefone?.trim() || null },
              ]}
            />

            <Paper
              variant="outlined"
              sx={{
                borderRadius: 3,
                p: 2.5,
                bgcolor: theme.palette.surface.subtle,
                width: "100%",
              }}
            >
              <Typography
                sx={{
                  color: "text.secondary",
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  mb: 2,
                }}
              >
                Papéis
              </Typography>

              {papeisPreservados.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Typography
                    variant="body2"
                    sx={{ color: "text.secondary", fontWeight: 600, mb: 1 }}
                  >
                    Administrativos (somente consulta)
                  </Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                    {papeisPreservados.map((papel) => (
                      <Chip
                        key={papel}
                        label={rotuloPerfil(papel)}
                        size="small"
                        sx={{
                          bgcolor: alpha(theme.palette.primary.main, 0.08),
                          color: theme.palette.primary.main,
                        }}
                      />
                    ))}
                  </Box>
                </Box>
              )}

              {podeAlterarPapeis ? (
                <>
                  <FormGroup>
                    {PAPEIS_ATRIBUIVEIS.map((papel) => (
                      <FormControlLabel
                        key={papel}
                        control={
                          <Checkbox
                            checked={papeisEdit.includes(papel)}
                            onChange={() => togglePapel(papel)}
                          />
                        }
                        label={rotuloPerfil(papel)}
                      />
                    ))}
                  </FormGroup>
                  <Button
                    variant="contained"
                    size="small"
                    sx={{ mt: 2 }}
                    disabled={!papeisAlterados || salvandoPapeis}
                    onClick={() => void handleSalvarPapeis()}
                  >
                    Salvar papéis
                  </Button>
                </>
              ) : (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                  {conta.perfis
                    .filter((p) =>
                      (PAPEIS_ATRIBUIVEIS as readonly string[]).includes(p),
                    )
                    .map((papel) => (
                      <Chip key={papel} label={rotuloPerfil(papel)} size="small" />
                    ))}
                  {conta.perfis.filter((p) =>
                    (PAPEIS_ATRIBUIVEIS as readonly string[]).includes(p),
                  ).length === 0 && (
                    <Typography sx={{ color: "text.disabled", fontSize: ".9rem" }}>
                      —
                    </Typography>
                  )}
                </Box>
              )}
            </Paper>

            {podeAlterarStatus && (
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                {conta.ativo ? (
                  <Button
                    color="error"
                    variant="outlined"
                    onClick={() => setDialogStatus("inativar")}
                  >
                    Inativar conta
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    onClick={() => setDialogStatus("reativar")}
                  >
                    Reativar conta
                  </Button>
                )}
              </Box>
            )}
          </Stack>
        </Box>
      </Box>

      {modalEditar && (
        <ModalEditarUsuario
          open={modalEditar}
          conta={conta}
          onClose={() => setModalEditar(false)}
          onSuccess={onContaAtualizada}
        />
      )}

      <Dialog
        open={dialogStatus !== null}
        onClose={() => !alterandoStatus && setDialogStatus(null)}
      >
        <DialogTitle>
          {dialogStatus === "inativar" ? "Inativar conta" : "Reativar conta"}
        </DialogTitle>
        <DialogContent>
          <Typography>
            {dialogStatus === "inativar"
              ? "A pessoa não conseguirá entrar no sistema enquanto a conta estiver inativa. Deseja continuar?"
              : "A conta voltará a poder acessar o sistema. Deseja continuar?"}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDialogStatus(null)}
            disabled={alterandoStatus}
          >
            Cancelar
          </Button>
          <Button
            variant="contained"
            color={dialogStatus === "inativar" ? "error" : "primary"}
            onClick={() => void confirmarAlteracaoStatus()}
            disabled={alterandoStatus}
          >
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}