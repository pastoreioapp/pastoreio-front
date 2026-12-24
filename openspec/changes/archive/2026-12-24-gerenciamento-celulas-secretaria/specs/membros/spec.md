# Spec Delta

## REMOVED Requirements

### Requirement: Pessoas acompanhadas pela célula

**Reason**: A regra trata de quem a liderança acompanha na própria célula e passa para a spec `celulas`.

**Migration**: Consultar o requisito de mesmo nome em `celulas`, que também deixa de listar o líder da célula.

### Requirement: Progressão na trajetória

**Reason**: O registro do progresso faz parte da manutenção das pessoas pela liderança da célula e passa para a spec `celulas`.

**Migration**: Consultar o requisito de mesmo nome em `celulas`. O registro feito pela Secretaria fica em "Cadastro de pessoas pela Secretaria", em `secretaria`.

### Requirement: Registro das conclusões

**Reason**: Complementa a progressão na trajetória e passa com ela para a spec `celulas`.

**Migration**: Consultar o requisito de mesmo nome em `celulas`. A regra não muda.

### Requirement: Histórico individual

**Reason**: A ficha faz parte do acompanhamento das pessoas da célula e passa para a spec `celulas`.

**Migration**: Consultar o requisito de mesmo nome em `celulas`. A regra não muda.
