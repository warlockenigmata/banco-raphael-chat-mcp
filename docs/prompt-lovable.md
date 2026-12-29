# Prompt para o Lovable

Baseado na especificação das páginas 25 a 28 do guia da aula, reescrita para o Banco Raphael e com a melhoria escolhida.

Como usar: mande primeiro no modo chat, responda às dúvidas e só depois peça para construir. Anexe `src/data/amostra.json` e `marca/icone.svg` junto com o prompt. Se o Lovable não aceitar anexos, envie em seguida o [segundo prompt](prompt-lovable-dados.md), que traz os dois em texto. Não cole nenhuma chave.

## 1. Pedido principal

```text
Antes de construir, leia tudo e me faça as perguntas que faltarem.

# Objetivo
Crie um web app chamado Banco Raphael: um chat dentro do app do banco, em português do Brasil, que responde sobre contas, saldos e transações. É uma demonstração educacional de IA, MCP e APIs financeiras. Todos os dados são fictícios.

# Contexto
A documentação da Pluggy explicou os conceitos do Open Finance. O Sandbox da Plaid é a origem do formato dos dados. Os servidores MCP rodam no meu computador e não ficam conectados ao app publicado.

# Identidade
- Marca Banco Raphael, assistente Rapha. Use o logo do arquivo icone.svg anexado, sem redesenhar.
- Estilo inspirado no iOS: fundo #F5F5F7, cartões brancos com cantos de 20 px, bastante espaço, linhas finas, barras translúcidas com desfoque, balões de conversa arredondados e chave liga/desliga no lugar de checkbox.
- Azul-royal #0A3FA8 na marca e #1457D9 em botões, balões do cliente e gráficos. Vermelho #B3261E só para dívidas.
- Fonte do sistema nos aparelhos Apple e Inter nos demais. Boa legibilidade no computador e no celular.
- Tela inicial com logo, saudação grande e sugestões centralizadas.
- O chat é a tela principal. Não faça landing page.
- Mantenha sempre visível: "Demonstração · Dados fictícios".
- Saudação: "Olá! Sou o Rapha. O que você quer entender sobre suas finanças?"
- Sugestões clicáveis: Mostrar minhas contas; Consultar meus saldos; Ver minhas últimas transações; Quanto gastei com alimentação?; Resumir minhas movimentações.

# Requisitos
## Requisito: dados locais
O app DEVE usar só o arquivo amostra.json anexado, atrás de uma camada de serviço que possa ser trocada por um backend.
### Cenário: origem visível
- QUANDO uma resposta traz números
- ENTÃO ela mostra "De onde veio esta resposta", com endpoint de origem, campos, quantidade de registros, período e regra de cálculo
- E deixa claro que a leitura atual é de um arquivo local, sem dizer "conectado"

## Requisito: saldo, dívida e limite separados
### Cenário: consulta de saldos
- QUANDO o cliente pergunta o saldo
- ENTÃO dinheiro disponível soma "available" das contas depository
- E dívida soma "current" das contas credit e loan
- E crédito disponível aparece à parte, nunca somado ao dinheiro
- E campo nulo aparece como "Não informado", nunca como zero

## Requisito: transações
### Cenário: sinais da Plaid
- QUANDO amount é positivo, é saída; QUANDO é negativo, é entrada
- E pendentes ficam fora dos totais confirmados, com aviso
### Cenário: gasto sem categoria
- QUANDO o cliente pergunta "quanto gastei?"
- ENTÃO o total exclui TRANSFER_OUT e LOAN_PAYMENTS e diz quanto ficou de fora

## Requisito: filtros (melhoria)
### Cenário: categoria, período e conta
- QUANDO o cliente pergunta "quanto gastei com alimentação em agosto?" ou "no cartão nos últimos 30 dias?"
- ENTÃO a resposta aplica os filtros e informa período e quantidade de registros
- E "hoje" é a data de referência dos dados, não o relógio
### Cenário: continuação
- QUANDO o cliente escreve "E em agosto?"
- ENTÃO o app mantém a categoria e a conta da pergunta anterior

## Requisito: reais com conversão declarada (melhoria)
### Cenário: ver em reais
- QUANDO o cliente liga "Ver em reais"
- ENTÃO cada valor mantém o dólar e mostra o real ao lado
- E a taxa fixa de R$ 5,00 por dólar aparece na tela como ilustrativa, não como cotação

## Requisito: limites do assistente
### Cenário: pergunta sem dados
- QUANDO não há dados para responder
- ENTÃO o app explica o limite e sugere perguntas válidas, sem inventar números
### Cenário: operação bancária
- QUANDO o cliente pede Pix, pagamento, transferência ou contratação
- ENTÃO o app diz que só consulta

## Requisito: conversa
- Enter envia, Shift+Enter quebra linha, mensagem vazia não é enviada.
- Há estados de carregamento, erro com nova tentativa e resultado vazio.
- Nova conversa e histórico funcionam, guardados só no navegador.

# Fora do escopo
Backend, login, webhook, chaves, tokens e qualquer operação de escrita. Não me peça credenciais.

# Conferência com a amostra
- 14 contas, 48 transações, de 28/06/2026 a 25/09/2026
- Entradas US$ 1.512,66 e saídas US$ 33.448,38
- Alimentação US$ 1.548,99 em 9 registros
- Consumo, sem transferências e dívidas, US$ 6.587,88
- Dinheiro disponível US$ 61.569,00 e dívidas US$ 163.705,89

Ao entregar, diga o que funciona e o que falta para a integração real.
```

## 2. Pedido de revisão, depois da primeira versão

```text
Revise o Banco Raphael com a especificação anterior. Teste envio, sugestões, filtros por categoria, período e conta, continuação de pergunta, reais, nova conversa e histórico, no computador e no celular. Compare os totais com a seção "Conferência com a amostra". Corrija o que estiver diferente e liste só o que continuar pendente. Não peça segredos e não publique sozinho.
```
