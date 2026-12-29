# Configurar os servidores MCP no Windows

O guia da aula foi feito num Mac. Aqui está o equivalente para Windows, no PowerShell. A consulta ao Sandbox no fim desta página já foi executada no Windows. A configuração dos dois servidores MCP vem da documentação oficial e do guia, e ainda não foi testada.

## Pluggy: documentação, sem chave

No Codex, adicione um servidor do tipo **Streamable HTTP** com a URL `https://mcp.pluggy.ai/mcp`. Ou edite `%USERPROFILE%\.codex\config.toml`:

```toml
[mcp_servers.pluggy]
url = "https://mcp.pluggy.ai/mcp"
```

Se a sua versão do Codex só aceitar servidores locais, a [Pluggy](https://docs.pluggy.ai/docs/mcp) indica a ponte `mcp-remote`, que exige Node.js. Use um bloco ou o outro, nunca os dois:

```toml
[mcp_servers.pluggy]
command = "npx"
args = ["-y", "mcp-remote", "https://mcp.pluggy.ai/mcp"]
```

No Claude Code: `claude mcp add --transport http pluggy https://mcp.pluggy.ai/mcp`

Reinicie, confira com `/mcp` e pergunte:

> Usando o MCP da Pluggy, explique o que é um Item e cite as fontes.

Para comparar: um Item representa a conexão do seu app com uma instituição, feita com o consentimento do cliente, e é por ele que se chega a contas e transações ([documentação](https://docs.pluggy.ai/en/docs/connections/item.md)).

## Plaid: dados fictícios, com chaves de Sandbox

1. No [painel da Plaid](https://dashboard.plaid.com/developers/keys), em Developers, Keys, copie o Client ID e o secret de **Sandbox**.
2. Instale o uv, abra um PowerShell novo e descubra o caminho do `uvx`:

   ```powershell
   winget install --id=astral-sh.uv -e
   (Get-Command uvx).Source
   ```

3. No Codex, adicione um servidor **STDIO** com esse caminho no comando, `--with`, `plaid-python==39.2.0` e `mcp-server-plaid` em argumentos, nessa ordem, e as variáveis `PLAID_CLIENT_ID` e `PLAID_SECRET`. Pelo arquivo, fica assim:

   ```toml
   [mcp_servers.plaid]
   command = 'C:\caminho\que\apareceu\uvx.exe'
   args = ["--with", "plaid-python==39.2.0", "mcp-server-plaid"]
   startup_timeout_sec = 60

   [mcp_servers.plaid.env]
   PLAID_CLIENT_ID = "COLE_AQUI"
   PLAID_SECRET = "COLE_AQUI"
   ```

   Use aspas simples no caminho. Com aspas duplas, o TOML trata a barra invertida como escape e o arquivo não abre.

4. Feche e abra o Codex, confira com `/mcp` e peça:

> Use o MCP plaid para criar um Item de Sandbox com o produto transactions, sem webhook. Não mostre Client ID, secret nem access_token. Diga só se funcionou.

O [`mcp-server-plaid`](https://pypi.org/project/mcp-server-plaid/) tem quatro ferramentas: busca na documentação, dados de exemplo, token de Sandbox e simulação de webhook. **Nenhuma lê contas ou transações.** Quem lê é uma chamada à API com o token criado, como faz o script abaixo.

## Tirar as tabelas do banco fictício

```powershell
$env:PLAID_CLIENT_ID = Read-Host "Client ID"
$env:PLAID_SECRET = Read-Host "Secret de Sandbox"
Clear-Host
uv run https://raw.githubusercontent.com/warlockenigmata/banco-raphael-chat-mcp/main/scripts/consultar_plaid.py
```

O script cria um Item, lê contas e transações dos últimos 90 dias e mostra três padrões de gasto. Ele não imprime nem grava chaves ou token. O print dessa tela, depois do `Clear-Host`, serve de evidência.

Com o repositório clonado, use `uv run scripts/consultar_plaid.py --salvar`. A leitura substitui `src/data/amostra.json` e o app passa a informar essa origem. Nesse caso os testes que comparam os totais do guia deixam de valer, porque os dados mudam.

## No Claude para Windows

1. No menu do aplicativo, abra **Desenvolvedor > Abrir arquivo de configuração do aplicativo**.
2. Acrescente os servidores em `mcpServers`, sem apagar o que já existir. Troque o caminho pelo resultado de `(Get-Command uvx).Source -replace '\\','/'`:

   ```json
   {
     "mcpServers": {
       "plaid": {
         "command": "C:/caminho/que/apareceu/uvx.exe",
         "args": ["--with", "plaid-python==39.2.0", "mcp-server-plaid"],
         "env": { "PLAID_CLIENT_ID": "COLE_AQUI", "PLAID_SECRET": "COLE_AQUI" }
       },
       "pluggy": {
         "command": "C:/caminho/que/apareceu/uvx.exe",
         "args": ["mcp-proxy", "--transport", "streamablehttp", "https://mcp.pluggy.ai/mcp"]
       }
     }
   }
   ```

3. Use **Desenvolvedor > Recarregar configuração do MCP**. Se os servidores não aparecerem, feche o Claude por completo e abra de novo.

O [`mcp-proxy`](https://github.com/sparfenyuk/mcp-proxy) é uma ponte de terceiros até o endereço oficial da Pluggy.

## Se falhar

| Sintoma | O que fazer |
| --- | --- |
| `uvx` não encontrado | Abra outro terminal e use o caminho completo |
| Servidor listado, mas sem ferramentas | Reinicie o Codex e abra uma conversa nova |
| `No module named 'plaid.api'` | Confira o argumento `plaid-python==39.2.0`. Em 29/12/2026, o servidor não abria com a versão mais nova dessa biblioteca |
| Erro de TOML | Procure seção `plaid` repetida e barra invertida entre aspas duplas |
| `INVALID_API_KEYS` | Confira se o secret é o de Sandbox |
| `PRODUCT_NOT_READY` | Espere um pouco; o script já tenta três vezes |
