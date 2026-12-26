# Manutenção, migração e troca de provedor

## Onde mexer em cada coisa

| Quero... | Arquivo |
|---|---|
| Mudar um texto do site | `src/i18n/pt-BR.ts` |
| Mudar cores, fontes, raios | `src/index.css` (bloco `@theme`) |
| Criar um tipo de seção novo | `src/domain/sectionSchemas.ts` + textos em `pt-BR.ts` |
| Criar um modelo de PDF novo | `src/pdf/templates/` + `templateMeta.ts` + `ResumeDocument.tsx` |
| Trocar de banco/login | só `src/data/` |

Depois de mudar um modelo de PDF, rode `npm run thumbs` (gera PDFs de teste em `scripts/out`) e
atualize as miniaturas em `public/thumbs`.

## Como os dados são guardados

Firestore: `curriculos/{uid}/v2/{id}` (formato novo). O formato do site antigo
(`curriculos/{uid}/itens/{id}`) é só **lido** na primeira vez que a pessoa abre "Meus currículos" e
copiado já convertido. Os originais nunca são alterados nem apagados. A marca `_meta` evita importar duas vezes.

## Trocar de provedor (ex.: Firebase -> Supabase)

Todo acesso a dados passa pela interface `Repository` (`src/data/repository.ts`) e o login pelo
`AuthProvider` (`src/data/auth.tsx`). Para trocar: escreva uma nova implementação do `Repository`,
use-a em `src/data/index.ts` e adapte o `AuthProvider`. Telas e modelos não mudam.
Atenção: ao trocar o login, os IDs das pessoas mudam; é preciso reassociar os currículos pelo e-mail.

## Hospedagem

O site é estático (arquivos gerados por `npm run build`), então trocar de Vercel para outro serviço é simples.
O arquivo `vercel.json` faz as rotas (`/curriculos`, `/editor`) funcionarem ao recarregar a página;
em outro serviço, configure o mesmo redirecionamento para `index.html`.

## Rotina

- Dependabot abre pull requests mensais com atualizações. Rode `npm test` e `npm run build` antes de aceitar.
- Cotas gratuitas do Firebase: acompanhe em Firebase Console > Uso.
- Faça um backup ocasional: menu da conta > "Exportar meus dados".

## Firebase: o que precisa estar ativado

1. Authentication > Sign-in method: **Google** e **E-mail/senha**.
2. Authentication > Settings > Authorized domains: o domínio do site (e outro fixo, se usar um de testes).
3. Firestore > Regras: conteúdo de `firestore.rules`.
