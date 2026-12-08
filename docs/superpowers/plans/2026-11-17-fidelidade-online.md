# Cartão fidelidade online Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publicar um cartão fidelidade com conta e dados sincronizados entre aparelhos.

**Architecture:** GitHub Pages serve a página estática. Supabase Auth gerencia contas e o Postgres armazena clientes com políticas RLS vinculadas ao usuário. O usuário executa o SQL no painel.

**Tech Stack:** HTML, CSS, JavaScript, Supabase JS, PostgreSQL, GitHub Pages.

**Spec:** `cartao-fidelidade-modelo/docs/projeto.md`

## Global Constraints
- Não publicar segredos; a chave pública não substitui regras RLS.
- Não importar clientes de exemplo.
- Limitar sessões a 0–10 e confirmar reinício ao entregar brinde.

## Review Focus
- Dados de outra conta: negar leitura e escrita via RLS, verificar com duas contas.
- Falhas de rede: informar erro e não simular sucesso, testar respostas rejeitadas.
- Entradas vazias ou HTML: validar e renderizar como texto, testar cadastro.
- Cadastro com confirmação de e-mail: informar necessidade de confirmação, testar resposta sem sessão.
- Atualização simultânea: evitar sobrescrever contagem antiga, testar operações concorrentes.

### Task 1: Banco e segurança
**Files:** Create `cartao-fidelidade-modelo/supabase.sql`.
**Interfaces:** Tabela `clients` com id, user_id, name, phone, email, count; funções para operações atômicas de sessão.
- [ ] Escrever SQL com limites, RLS para acesso exclusivo ao proprietário e funções atômicas para incrementar, desfazer e reiniciar.
- [ ] Conferir regras e fornecer instruções para execução pelo usuário; verificar duas contas após configuração.

### Task 2: Conta e cartão online
**Files:** Modify `cartao-fidelidade-modelo/index.html`; create tests as appropriate.
**Interfaces:** Supabase Auth e tabela/funções da tarefa 1.
- [ ] Criar testes de comportamento para conta, pesquisa, validação, erros e operações concorrentes; confirmar falhas antes de implementar.
- [ ] Substituir armazenamento local por Supabase e acrescentar cadastro, login e saída; mostrar mensagens de confirmação e falhas.
- [ ] Executar testes e conferir interface responsiva e ausência de dados fictícios.

### Task 3: Publicação e verificação
**Files:** GitHub repository containing application files.
- [ ] Publicar somente os arquivos da aplicação no GitHub Pages; configurar URL de autenticação no Supabase com auxílio do usuário.
- [ ] Testar cadastro, login, isolamento entre contas, sessões e sincronização em navegadores separados após a configuração do banco.
- [ ] Informar link e limitações verificadas; não afirmar que testes bloqueados passaram.
