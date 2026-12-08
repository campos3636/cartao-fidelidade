---
projeto: cartao-fidelidade
status: publicado
atualizado: 2026-12-07
repositorio: campos3636/cartao-fidelidade
site: https://campos3636.github.io/cartao-fidelidade/
proximo: seguir o plano de fidelidade online e publicar a proxima versao
---

# Estado do trabalho — Cartão Fidelidade

## Objetivo atual

Versão online do cartão fidelidade: cada conta acessa apenas seus próprios
clientes, com cadastro por e-mail/senha, busca, registro e desfazer sessões e
recompensa após 10 sessões.

## Status

Publicado no GitHub Pages, versão **1.23**. O site é estático e usa Supabase
para autenticação e banco. Os SQLs de configuração estão versionados:
`supabase.sql`, `usuarios.sql`, `brindes.sql` e `email-opcional.sql`.

## Últimas decisões

- Continua como repositório público para usar o GitHub Pages.
- O site publicado fica na raiz; os SQLs e documentos de projeto também foram
  incluídos no repositório.
- Nenhuma chave secreta é versionada; a configuração é feita pelo usuário no
  SQL Editor do Supabase.
- Não importar clientes fictícios e testar apenas com dados fictícios.

## Arquivos-chave

- `index.html` (aplicativo completo, versão em `APP_VERSION`)
- `version.json` (deve ter o mesmo número de `APP_VERSION`)
- `ATUALIZACOES.md` (ordem de publicação)
- `supabase.sql`, `usuarios.sql`, `brindes.sql`, `email-opcional.sql`
- `test.cjs`
- `docs/projeto.md`
- `docs/superpowers/plans/2026-11-17-fidelidade-online.md`

## Como rodar / testar

```powershell
# abrir index.html no navegador ou servir a pasta
node test.cjs
```

O teste confere se `APP_VERSION` e `version.json` continuam iguais e se o
painel de atualização permanece fixo.

## Pendências

- [ ] Revisar o plano `2026-11-17-fidelidade-online.md` e marcar o que falta.
- [ ] Testar o fluxo completo com dados fictícios antes de usar dados reais.
- [ ] A cada publicação, incrementar `APP_VERSION` e `version.json` juntos.
- [ ] Publicar primeiro o `index.html` e depois o `version.json` (ver `ATUALIZACOES.md`).

## Próximo passo sugerido

Ler o plano de fidelidade online, listar o que ainda não foi implementado e
escolher um item. Ao publicar, seguir a ordem do `ATUALIZACOES.md`.

## Dúvidas abertas

- O cadastro por e-mail já está validado com usuários reais?
- Há algum recurso do plano original que foi descartado?
