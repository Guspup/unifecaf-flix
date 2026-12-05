# UniFECAF Flix: API de filmes

API REST de filmes da plataforma de streaming fictícia **UniFECAF Flix**, feita em **Node.js**, com **Express**, arquitetura **MVC**, ORM **Prisma** e banco **MySQL**. O projeto também traz uma vitrine web responsiva (HTML, CSS e JavaScript puros) que consome a própria API.

Trabalho da disciplina Web Programming For Back-End, UniFECAF.

## O que a API oferece

| Método | Endereço | O que faz | Status possíveis |
| --- | --- | --- | --- |
| GET | `/v1/controle-filmes/filme` | Lista todos os filmes | 200 |
| GET | `/v1/controle-filmes/filme/:id` | Busca um filme pelo ID | 200, 400 (ID inválido), 404 (não existe) |
| GET | `/v1/controle-filmes/filtro/filme?nome=xxx` | Filtra por nome, parte do nome ou parte da sinopse | 200, 400 (sem `nome`), 404 (nada encontrado) |

Outros status usados: 405 (método diferente de GET), 429 (excesso de requisições), 500 e 503 (erro inesperado ou banco fora do ar). Todas as respostas são JSON, com mensagens em português.

## Como rodar

Você vai precisar do **Node.js 20 ou mais novo** e do **MySQL 8** (ou MariaDB) instalados.

1. **Crie o banco e os dados.** Execute o script SQL (pelo terminal ou abrindo o arquivo no MySQL Workbench e clicando em Execute):

   ```bash
   mysql -u root -p < database/script_unifecaf_flix.sql
   ```

2. **Configure a conexão.** Copie o arquivo de exemplo e ajuste usuário e senha do seu MySQL:

   ```bash
   cp .env.example .env
   ```

   No Windows, copie e renomeie o arquivo `.env.example` para `.env` pelo Explorador de Arquivos. Dentro dele, troque `SUA_SENHA` pela senha do seu MySQL.

3. **Instale as dependências.** O comando também gera o cliente do Prisma automaticamente:

   ```bash
   npm install
   ```

   Use sempre `npm install` por aqui. Não instale o Prisma "na mão" com `npm install prisma`: o projeto fixa a versão 7.10.1, e a versão mais nova publicada hoje é uma pré-versão (8.0 RC) com comandos diferentes.

4. **Inicie a API:**

   ```bash
   npm start
   ```

   Depois abra http://localhost:3000 para ver a vitrine, ou http://localhost:3000/v1/controle-filmes/filme para ver o JSON.

## Testes

- **Automatizados** (precisam do MySQL ligado e do script SQL executado): `npm test`. São 21 testes que sobem a API e fazem requisições reais.
- **Postman:** importe o arquivo `postman/UniFECAF-Flix.postman_collection.json`, deixe a API rodando e clique em **Run** na coleção. São 10 requisições com 22 verificações automáticas.

## Estrutura do projeto (MVC)

```
unifecaf-flix/
├── database/
│   └── script_unifecaf_flix.sql     Script do banco: tabela e filmes
├── prisma/
│   └── schema.prisma                Modelo "Filme" ligado à tabela tbl_filme
├── prisma.config.js                 Configuração do Prisma (lê o .env)
├── src/
│   ├── server.js                    Liga o servidor
│   ├── app.js                       Monta o Express (segurança, rotas, erros)
│   ├── config/database.js           Conexão com o MySQL via Prisma
│   ├── routes/filmeRoutes.js        Rotas: URL + método -> controller
│   ├── controllers/filmeController.js   Decide o status HTTP de cada resposta
│   ├── models/filmeModel.js         Consultas ao banco (MODEL)
│   ├── views/filmeView.js           Formato do JSON de resposta (VIEW)
│   └── middlewares/                 Validações e tratamento de erros
├── public/                          Vitrine web (HTML, CSS, JS e capas em SVG)
├── tests/api.test.js                Testes automatizados
├── postman/                         Coleção do Postman
└── scripts/gerar-capas.js           Gera as capas SVG dos filmes
```

## Decisões de projeto

- **MVC em uma API:** o *Model* conversa com o banco, o *Controller* recebe a requisição e escolhe o status, e a *View* é o JSON formatado (datas, duração e preço já tratados).
- **Validação antes do controller:** middlewares conferem o `:id` e o `?nome=` e respondem 400 com uma dica de como corrigir.
- **Busca sem diferenciar maiúsculas e acentos:** vem da collation `utf8mb4_unicode_ci` do banco (buscar `acao` encontra "ação"). Os caracteres `%` e `_` são tratados como texto comum.
- **Filtro sem resultados devolve 404** (o recurso procurado não existe), e a listagem completa devolve 200 mesmo se estiver vazia.
- **Segurança e robustez:** `helmet` (cabeçalhos protetores), `cors`, limite de requisições por IP, entradas validadas, erros internos sem detalhes técnicos para o cliente e tempo limite de conexão com o banco (resposta 503 em vez de travar).

## Problemas comuns

- **`Access denied for user`:** confira o usuário e a senha na `DATABASE_URL` do `.env`.
- **`ECONNREFUSED` ou resposta 503:** o MySQL não está ligado. Inicie o serviço e tente de novo.
- **Tabela ou banco não encontrado:** o script SQL ainda não foi executado (passo 1).
- **Senha com caracteres especiais (`@`, `#`, `/`):** escreva-os codificados na URL (por exemplo, `@` vira `%40`).
- **`npm audit` mostra avisos:** vêm de uma dependência interna das ferramentas de linha de comando do Prisma e não são usados pela API em execução.
- **Seu professor forneceu outro script SQL?** Execute o dele no lugar do script deste projeto. Depois, se os nomes de tabela ou colunas forem diferentes, ajuste o `prisma/schema.prisma` (ou rode `npx prisma db pull` para o Prisma ler o banco) e os campos usados em `src/views/filmeView.js`.
