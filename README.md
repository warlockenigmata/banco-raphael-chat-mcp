<img src="marca/logo-horizontal.svg" alt="Banco Raphael" width="280">

# Banco Raphael: um chat financeiro com MCP

Um assistente em português, dentro do app do banco, que responde sobre contas, saldos e transações e mostra de onde veio cada número.

**[Abrir o app](https://warlockenigmata.github.io/banco-raphael-chat-mcp/)**

> **Demonstração com dados fictícios.** Não há banco real, login nem conexão ao vivo. A Plaid Sandbox é um laboratório e não representa o Open Finance brasileiro, que em produção exige consentimento e segurança.

![Saldos, dívidas e crédito separados](docs/desktop-saldos.png)

## Onde o cliente já está

O cliente já abre o app do banco para ver o saldo. O chat fica ali e troca a busca por telas por uma pergunta:

| Pergunta | O que o assistente faz |
| --- | --- |
| Consultar meus saldos | Separa dinheiro, dívida e crédito disponível |
| Quanto gastei com alimentação em agosto? | Filtra por categoria e período |
| Quanto gastei no cartão? | Filtra por conta |
| E em agosto? | Continua a pergunta anterior |
| Quais padrões aparecem nos meus gastos? | Compara categorias e nomes que se repetem |
| Faça um Pix | Recusa: o assistente só consulta |

## De onde vem cada dado

| Fonte | Papel |
| --- | --- |
| Pluggy, por MCP | Documentação do Open Finance brasileiro. Não fornece dados ao app |
| Plaid Sandbox | Origem do formato e dos valores fictícios |
| `src/data/amostra.json` | O que o app lê hoje |

As 14 contas, as cinco transações mais recentes e os totais por categoria são os publicados no guia da aula. As outras 43 transações foram **reconstruídas** para fechar com esses totais: suas datas e contas são ilustrativas, assim como a categoria de Tectra Inc e de Madison Bicycle Shop. O arquivo não é uma resposta da API. `scripts/gerar_amostra.py` mostra como ele foi montado, e `scripts/consultar_plaid.py --salvar` o troca por uma leitura real do Sandbox.

### Leitura real do Sandbox

Em 29/12/2026, `scripts/consultar_plaid.py` criou um Item de teste e leu a API da Plaid no meu computador: 14 contas e 48 transações, de 01/10/2026 a 29/12/2026.

![Terminal com contas, transações recentes e três padrões lidos da Plaid Sandbox](docs/plaid-sandbox.png)

Os três padrões têm os mesmos totais que o app mostra: US$ 20.550,00 em transferências, US$ 1.548,99 em alimentação e US$ 35,19 em Uber. As datas mudam porque o Sandbox gera transações em relação ao dia da consulta. O app publicado continua lendo a amostra local.

As tabelas e a explicação dos três padrões, organizadas pelo Claude a partir dessa leitura, estão em [docs/tabelas-na-ia.md](docs/tabelas-na-ia.md).

## O caminho de uma resposta

Exemplo: "qual é o meu saldo?"

1. **Interpretar.** `src/lib/interpretar.ts` reconhece a intenção `saldos` e os filtros. São regras em código, sem modelo de IA no app.
2. **Buscar.** `src/lib/servico.ts` lê o arquivo local. Numa integração, um backend chamaria `POST /accounts/get`.
3. **Calcular.** `src/lib/responder.ts` soma `balances.available` das contas `depository`.
4. **Responder.** A tela mostra o texto, a tabela e, em "De onde veio esta resposta", o endpoint, os campos e a regra.

Perguntas sobre gastos seguem o mesmo caminho com `POST /transactions/get`. Na Plaid, valor positivo é saída e negativo é entrada.

**Por que o saldo do cartão é dívida?** Na conta corrente, o saldo é dinheiro do cliente guardado no banco. No cartão, o banco pagou as compras, e o saldo é o que o cliente deve. Por isso `balances.current` muda de sentido conforme o `type` da conta, e os dois nunca são somados.

## Configurar a Pluggy e a Plaid

| Servidor | Tipo | Endereço ou comando | Chave |
| --- | --- | --- | --- |
| Pluggy | Streamable HTTP | `https://mcp.pluggy.ai/mcp` | Nenhuma |
| Plaid | STDIO | caminho do `uvx`, com os argumentos `--with plaid-python==39.2.0 mcp-server-plaid` | `PLAID_CLIENT_ID` e `PLAID_SECRET` de Sandbox, como variáveis de ambiente |

Depois de salvar, reinicie a IA e confira com `/mcp`. O passo a passo para Windows, com os erros comuns, está em [docs/configurar-mcp-windows.md](docs/configurar-mcp-windows.md).

## Especificação e ajustes

O pedido para o Lovable está em [docs/prompt-lovable.md](docs/prompt-lovable.md), no formato de requisitos e cenários.

O código deste repositório não foi exportado do Lovable: é uma versão em React e TypeScript, feita com o Claude a partir da mesma especificação. O que mudou em relação ao guia:

- 14 contas e 48 transações, em vez da amostra de quatro contas.
- "Quanto gastei?" deixa transferências e pagamentos de dívidas fora do total e avisa o valor.
- Cada resposta traz o caminho até o endpoint.
- O visual trocou o verde do guia por azul-royal, com uma linguagem inspirada no iOS e logo próprio, em [marca/](marca/).

## Melhoria escolhida

- **Gasto por categoria, período e conta**, com continuação de pergunta.
- **Valores em reais** ao lado do dólar, com taxa fixa ilustrativa de R$ 5,00 declarada na tela. A taxa fica em `src/config.ts`.

![Últimas transações com valores em reais](docs/desktop-reais.png)

No celular:

<img src="docs/celular-categorias.png" alt="Saídas por categoria no celular" width="300">

## Rodar

```bash
npm install
npm run dev
npm test
npm run build
```

O build gera um único `dist/index.html`. Os testes conferem os totais com os do guia.

## Segurança

Não há chaves no código, no navegador nem no histórico da conversa. O script lê as chaves de Sandbox de variáveis de ambiente e não as imprime. A Etapa 2, com backend e chaves só no servidor, não foi feita.

## App publicado

**https://warlockenigmata.github.io/banco-raphael-chat-mcp/**

A publicação é feita no GitHub Pages por [.github/workflows/publicar.yml](.github/workflows/publicar.yml), depois que os testes passam.

## Limites desta entrega

- O app responde por regras em código e lê uma amostra local. Não há modelo de IA nem servidor MCP conectado a ele.
- A leitura real da Plaid foi feita pelo script, que chama a API direto. A configuração dos servidores MCP está documentada, mas não há print deles conectados na IA. Num teste sem chaves reais, o servidor da Plaid iniciou e listou suas quatro ferramentas.
- O prompt para o Lovable está incluído, mas este código não foi exportado de lá.
