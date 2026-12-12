# Formato do Boletim de Urna (BU) simulado

**Versão:** 2 — formato correspondente ao simulador atual.
**Aviso:** simulação didática; não é o formato real do TSE.

## Corpo do BU

O corpo é texto UTF-8, com linhas separadas por `\n`, sem linha em branco e sem quebra de linha ao final. A sequência atual é:

| Ordem | Linha | Significado |
|---:|---|---|
| 1 | `BOLETIM DE URNA (SIMULADO)` | Título fixo |
| 2 | `Seção: N` | Seção `1`, `2` ou `3` |
| 3 | `11: N` | Votos de Zé do Povo (Partido Beta) |
| 4 | `45: N` | Votos de Dona Maria (Partido Gama) |
| 5 | `67: N` | Votos de Reels da Silva (Partido Alfa) |
| 6 | `76: N` | Votos de Espigão (Partido Delta) |
| 7 | `88: N` | Votos de Tizil (Partido Epsilon) |
| 8 | `BRANCO: N` | Votos em branco |
| 9 | `NULO: N` | Votos nulos |
| 10 | `TOTAL: N` | Soma das cinco opções de candidato, brancos e nulos |

`N` é um inteiro decimal não negativo, sem sinal ou zeros à esquerda, exceto o valor zero. O simulador constrói as opções de candidato a partir dos identificadores numéricos e o JavaScript as enumera em ordem numérica crescente. Os identificadores são fictícios.

O total deve ser igual à soma de todas as linhas de candidatos, `BRANCO` e `NULO`. O BU não contém dados de eleitores.

## Rodapé

Após o corpo, o arquivo exportado contém exatamente:

```text
HASH SHA-256: <64 caracteres hexadecimais minúsculos>
ASSINATURA: <assinatura ECDSA codificada em base64>
```

O SHA-256 e a assinatura ECDSA P-256 são calculados sobre os bytes UTF-8 do corpo, sem rodapé e sem `\n` final. A assinatura é produzida e conferida pelo módulo `parte-A-assinatura/assinatura.js` via Web Crypto API. A demonstração Python é RSA-PSS e não é compatível com essa assinatura.

## Exemplo estrutural

```text
BOLETIM DE URNA (SIMULADO)
Seção: 1
11: 0
45: 0
67: 1
76: 0
88: 0
BRANCO: 0
NULO: 0
TOTAL: 1
HASH SHA-256: <gerado pelo simulador>
ASSINATURA: <gerada pelo simulador>
```

## Regras de aceitação

Totalização e Partido Fiscal aplicam as mesmas regras para o corpo: título, seção, linhas e ordem exatas; apenas os identificadores definidos pelo simulador; contagens inteiras não negativas; total consistente; hash correspondente ao corpo e assinatura verificável. Se o módulo ou a verificação da assinatura não estiver disponível, o BU é rejeitado. O Partido Fiscal também exige que o corpo seja idêntico ao BU registrado para aquela seção na sessão aberta.

O simulador gera chaves novas a cada abertura e as mantém em memória. Por isso, a verificação de um BU exportado depende da sessão que o gerou; não há persistência ou validação independente entre sessões.
