# Projeto #36: Sistema de Reserva de Salas de Estudo e Laboratórios

- **Modalidade:** Projeto de Exame / Recuperação (Valendo 100 pontos · Prazo: 10/12/2026 23:59)
- **Estudante:** Giovanne Antonio Brambila
- **Turma:** 2B
- **Chave Única:** `E26-2B-DFA1-3E73-7168-45BD`
- **URL_CLOUDFLARE:** `https://e26-2b-dfa1-3e73-7168-45bd.pages.dev` *(Atualize com a URL pública real do seu deploy na Cloudflare antes de abrir o Pull Request)*

---

## Especificação do Projeto

Desenvolva uma aplicação para controle de ocupação de salas de reunião, cabines de estudo ou bancadas de laboratório. A interface deve exibir uma grade horária diária para cada espaço físico cadastrado, utilizando cores distintas em CSS para indicar horários livres, ocupados pelo próprio usuário ou reservados por terceiros.

A autenticação via Discord identifica o responsável pela reserva no Cloudflare D1. As funções serverless devem aplicar regras de negócio estritas: impedir reservas em horários passados, bloquear sobreposição de horários na mesma sala e limitar cada estudante a no máximo duas horas de reserva ativa por dia para garantir rotatividade de uso.

---

## Como Publicar esta Subpasta no Cloudflare Pages + D1 + Discord OAuth2

1. No painel da Cloudflare (**Workers & Pages** → **Create** → **Pages** → **Connect to Git**), selecione o seu fork do repositório `Avalia2026-2`.
2. Configure os parâmetros de build apontando para esta subpasta:
   - **Root directory (Diretório raiz):** `E26-2B-DFA1-3E73-7168-45BD`
   - **Build command:** *(deixe em branco — HTML/CSS/JS puro)*
   - **Build output directory:** `public`
3. Crie o banco de dados D1 e aplique a migração inicial (no terminal do laboratório usando Scoop):
   ```powershell
   cd E26-2B-DFA1-3E73-7168-45BD
   npx.cmd wrangler d1 create db-e26-2b-dfa1-3e73-7168-45bd
   # Copie o database_id gerado para o arquivo wrangler.jsonc e execute:
   npx.cmd wrangler d1 migrations apply DB --remote
   ```
4. **Vincule o Banco D1 ao seu Cloudflare Pages (Obrigatório para ativar env.DB):**
   - No painel da Cloudflare: acesse seu projeto Pages → **Settings** → **Functions** → **D1 database bindings**.
   - Clique em **Add binding**:
     - **Variable name:** `DB`
     - **D1 database:** selecione o banco que você criou (`db-e26-2b-dfa1-3e73-7168-45bd`).
5. **Configuração do Discord OAuth2 (Obrigatório para autenticação real):**
   - Acesse o **Discord Developer Portal** (https://discord.com/developers/applications) e crie uma nova Application.
   - Na aba **OAuth2**:
     - Copie o **Client ID** e gere o **Client Secret**.
     - Em **Redirects**, adicione a URL exata do deploy:
       `https://e26-2b-dfa1-3e73-7168-45bd.pages.dev/api/auth/discord/callback`
   - No painel do seu projeto no Cloudflare Pages:
     - Acesse **Settings** → **Environment variables**.
     - Adicione as variáveis de ambiente:
       - `DISCORD_CLIENT_ID`
       - `DISCORD_CLIENT_SECRET`
6. Atualize o campo **URL_CLOUDFLARE** no topo deste `README.md` com o endereço público gerado pela Cloudflare.
7. Na raiz do repositório, execute `node validar-local.mjs E26-2B-DFA1-3E73-7168-45BD` para validar todos os critérios antes de fazer o commit e abrir o Pull Request.
