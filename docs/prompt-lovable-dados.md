# Segundo prompt para o Lovable: dados e logo em texto

Use quando o Lovable não aceitar anexos. Cole tudo de uma vez, na mesma conversa do [prompt principal](prompt-lovable.md).

```text
Os arquivos amostra.json e icone.svg citados na especificação estão abaixo, em texto. Troque todos os dados de exemplo do app por estes, sem criar, remover ou alterar registros, e use este logo sem redesenhar.

LOGO (SVG)
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Banco Raphael"><path fill="#0a3fa8" d="M32 0C7.500 0 0 7.500 0 32s7.500 32 32 32 32-7.500 32-32S56.500 0 32 0Z"/><g fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path stroke="#8fc2ff" d="M33 36.500 43.500 47"/><path stroke="#fff" d="M21.500 47V17.500H34a9.500 9.500 0 0 1 0 19H21.500"/></g></svg>

REGRAS
- Período dos dados: 2026-06-28 a 2026-09-25. "Hoje" é 2026-09-25.
- Tudo em USD e confirmado (pending = false). null significa "Não informado".
- Valor positivo é saída e negativo é entrada.

CONTAS (id;nome;type;subtype;current;available)
checking;Plaid Checking;depository;checking;110;100
saving;Plaid Saving;depository;savings;210;200
cd;Plaid CD;depository;cd;1000;null
credit;Plaid Credit Card;credit;credit card;410;null
money-market;Plaid Money Market;depository;money market;43200;43200
ira;Plaid IRA;investment;ira;320.76;null
401k;Plaid 401k;investment;401k;23631.98;null
student;Plaid Student Loan;loan;student;65262;null
mortgage;Plaid Mortgage;loan;mortgage;56302.06;null
hsa;Plaid HSA;depository;hsa;6009;6009
cash;Plaid Cash Management;depository;cash management;12060;12060
auto;Plaid Auto Loan;loan;auto;23211.33;null
heloc;Plaid Home Equity Line of Credit;loan;home equity;13500.50;47647.50
business;Plaid Business Credit Card;credit;credit card;5020;4980

TRANSAÇÕES (data;descrição;amount;categoria;id da conta)
2026-09-24;Uber 072515 SF**POOL**;6.33;TRANSPORTATION;checking
2026-09-21;Tectra Inc;500;RENT_AND_UTILITIES;credit
2026-09-20;AUTOMATIC PAYMENT - THANK;2078.50;LOAN_PAYMENTS;credit
2026-09-20;KFC;500;FOOD_AND_DRINK;credit
2026-09-20;Madison Bicycle Shop;500;TRANSPORTATION;credit
2026-09-11;CREDIT CARD 3333 PAYMENT *//;25;LOAN_PAYMENTS;saving
2026-09-11;Uber 063015 SF**POOL**;5.40;TRANSPORTATION;checking
2026-09-10;ACH Electronic CreditGUSTO PAY 123456;5850;TRANSFER_OUT;money-market
2026-09-10;CD DEPOSIT .INITIAL.;1000;TRANSFER_OUT;cd
2026-09-09;Touchstone Climbing;78.50;PERSONAL_CARE;credit
2026-09-09;United Airlines;-500;TRAVEL;checking
2026-09-08;McDonald's;12;FOOD_AND_DRINK;checking
2026-09-08;Starbucks;4.33;FOOD_AND_DRINK;checking
2026-09-07;SparkFun;89.40;GENERAL_MERCHANDISE;checking
2026-09-06;INTRST PYMNT;-4.22;INCOME;saving
2026-08-28;United Airlines;500;TRAVEL;credit
2026-08-25;Uber 072515 SF**POOL**;6.33;TRANSPORTATION;checking
2026-08-22;Tectra Inc;500;RENT_AND_UTILITIES;credit
2026-08-21;AUTOMATIC PAYMENT - THANK;2078.50;LOAN_PAYMENTS;credit
2026-08-21;KFC;500;FOOD_AND_DRINK;credit
2026-08-21;Madison Bicycle Shop;500;TRANSPORTATION;credit
2026-08-12;CREDIT CARD 3333 PAYMENT *//;25;LOAN_PAYMENTS;saving
2026-08-12;Uber 063015 SF**POOL**;5.40;TRANSPORTATION;checking
2026-08-11;ACH Electronic CreditGUSTO PAY 123456;5850;TRANSFER_OUT;money-market
2026-08-11;CD DEPOSIT .INITIAL.;1000;TRANSFER_OUT;cd
2026-08-10;Touchstone Climbing;78.50;PERSONAL_CARE;credit
2026-08-10;United Airlines;-500;TRAVEL;checking
2026-08-09;McDonald's;12;FOOD_AND_DRINK;checking
2026-08-09;Starbucks;4.33;FOOD_AND_DRINK;checking
2026-08-08;SparkFun;89.40;GENERAL_MERCHANDISE;checking
2026-08-07;INTRST PYMNT;-4.22;INCOME;saving
2026-07-29;United Airlines;500;TRAVEL;credit
2026-07-26;Uber 072515 SF**POOL**;6.33;TRANSPORTATION;checking
2026-07-23;Tectra Inc;500;RENT_AND_UTILITIES;credit
2026-07-22;AUTOMATIC PAYMENT - THANK;2078.50;LOAN_PAYMENTS;credit
2026-07-22;KFC;500;FOOD_AND_DRINK;credit
2026-07-22;Madison Bicycle Shop;500;TRANSPORTATION;credit
2026-07-13;CREDIT CARD 3333 PAYMENT *//;25;LOAN_PAYMENTS;saving
2026-07-13;Uber 063015 SF**POOL**;5.40;TRANSPORTATION;checking
2026-07-12;ACH Electronic CreditGUSTO PAY 123456;5850;TRANSFER_OUT;money-market
2026-07-12;CD DEPOSIT .INITIAL.;1000;TRANSFER_OUT;cd
2026-07-11;Touchstone Climbing;78.50;PERSONAL_CARE;credit
2026-07-11;United Airlines;-500;TRAVEL;checking
2026-07-10;McDonald's;12;FOOD_AND_DRINK;checking
2026-07-10;Starbucks;4.33;FOOD_AND_DRINK;checking
2026-07-09;SparkFun;89.40;GENERAL_MERCHANDISE;checking
2026-07-08;INTRST PYMNT;-4.22;INCOME;saving
2026-06-29;United Airlines;500;TRAVEL;credit

CONFIRA E ME MOSTRE O RESULTADO
- 14 contas e 48 transações
- Entradas US$ 1.512,66 e saídas US$ 33.448,38
- Alimentação US$ 1.548,99 em 9 registros
- Consumo, sem TRANSFER_OUT e LOAN_PAYMENTS, US$ 6.587,88
- Dinheiro disponível US$ 61.569,00 e dívidas US$ 163.705,89
Se algum total for diferente, corrija antes de terminar.
```
