# Currículo Direto

## Descrição

Site gratuito pra criar currículos prontos pra sistemas de ATS. A pessoa escolhe um modelo, preenche
os dados vendo o currículo mudar na hora e baixa um PDF com texto selecionável, igual ao que viu na tela.

## Objetivo

Projeto pessoal pra colocar em prática o que venho aprendendo em Análise e Desenvolvimento de Sistemas,
e pra ajudar quem trava no filtro automático das empresas antes de chegar a um recrutador. É gratuito
pra qualquer pessoa, sem plano pago.

## Tecnologias utilizadas

- TypeScript
- React 19 + Vite + React Router
- Tailwind CSS 4
- @react-pdf/renderer (gera o PDF, o mesmo documento serve pra tela e pra download)
- pdf.js (desenha a pré-visualização)
- Firebase (Authentication + Firestore)
- Radix UI, Motion, React Hook Form, Zod, dnd-kit
- Vitest + Testing Library
- Vercel (hospedagem)

## Status

Reescrita em marcos. Pronto até agora: nova identidade, login (Google e e-mail), vários currículos com
migração automática do site antigo, galeria de modelos, motor de PDF com 3 modelos e download.
Próximos: editor completo de conteúdo, aba Personalizar, mais modelos, versão de celular nova,
importar PDF/DOCX e link compartilhável.

## Estrutura do projeto

```
src/
├── domain/      modelo de dados (currículo, seções, campos), padrões, migração do formato antigo
├── data/        acesso ao banco e login (Firebase isolado atrás de uma interface)
├── pdf/         motor de PDF e os modelos
├── pages/       telas (Home, Login, Meus currículos, Galeria, Editor)
├── components/  peças de interface reutilizáveis
├── i18n/        todos os textos do site, separados do código
└── lib/         utilitários
```

## Como rodar

```bash
npm install
cp .env.example .env     # preencha com as chaves do Firebase
npm run dev
npm test                 # testes automáticos
```

Sem as chaves do Firebase o site roda em modo de teste local (dados só no navegador).
Detalhes de manutenção, migração e troca de provedor: [MANUTENCAO.md](MANUTENCAO.md).

## Autor

Moisés Assunção Coêlho Júnior

## Links

- Repositório: https://github.com/Moises-Assuncao/curriculo-direto
- Site: https://curriculo-direto.vercel.app
