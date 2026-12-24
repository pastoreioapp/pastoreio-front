# Secretaria

## Purpose

O escopo atual da Secretaria se limita à gestão administrativa das células da igreja.

## Requirements

### Requirement: Cadastro de célula

O sistema SHALL permitir que o líder cadastre uma célula com nome e rede. A célula nasce sem grupo e pode começar sem líder.

- Redes permitidas: Jovens, Adultos, Casais e Crianças.
- Apenas membros ativos sem liderança ativa podem assumir a liderança no cadastro. /* avaliar */
- A célula é ativa por padrão. O líder pode consultar células ativas e inativas.

#### Scenario: Cadastro com liderança
- **WHEN** o líder cria uma célula indicando um membro elegível
- **THEN** a pessoa indicada recebe o vínculo de líder na nova célula.

## Limitação atual

A consulta de células inclui inativas marcadas como excluídas.
