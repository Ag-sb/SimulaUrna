# Parte B — Simulador didático de urna e apuração

O simulador representa, de forma simplificada, a votação, o encerramento de seção, a emissão de Boletim de Urna (BU), a conferência e a totalização. Não representa a urna real. Nomes, partidos e números são fictícios.

## Arquivos

| Arquivo | Função |
|---|---|
| `simulador_urna.html` | Interface e carregamento dos recursos |
| `css/estilo.css` | Identidade visual |
| `js/urna.js` | Votação, estado das seções e dados fictícios |
| `js/boletim.js` | Montagem, assinatura, hash e exportação do BU |
| `js/totalizacao.js` | Validação comum, totalização, Partido Fiscal e adulterações demonstrativas |
| `tests/validacao_bu.test.js` | Testes automatizados das regras de validação |
| `img/`, `audio/` | Imagens e sons usados na interface |

## Executar

Sirva a raiz `tcc-urna` com VS Code Live Server ou outro servidor HTTP local e abra `parte-B-simulador/simulador_urna.html`. O servidor local habilita a Web Crypto API necessária ao hash e à assinatura.

Registre um ou mais votos e encerre a seção para gerar o BU. O botão de exportação baixa o BU completo em `.txt`. O modo Partido Fiscal aceita o conteúdo completo (corpo, hash e assinatura) e compara a assinatura e o BU com a seção mantida na sessão atual. A totalização só soma BUs que atendam às validações estruturais, de soma, hash e assinatura.

## Formato e validação

O corpo segue [`../compartilhado/formato_bu.md`](../compartilhado/formato_bu.md). No modo Partido Fiscal, a validação exige estrutura canônica, seção conhecida, soma consistente, hash correto e assinatura válida. A ausência do módulo de assinatura, assinatura ausente ou erro de verificação resulta em rejeição. A igualdade com o BU registrado também é conferida no modo Partido Fiscal.

As demonstrações **Simular adulteração de um BU** e **Cenário 3: adulterar e recalcular hash** permitem comparar os dois casos. No cenário 3, a assinatura original é mantida; a conferência deve rejeitar o BU mesmo com hash recalculado.

## Limitações

O par ECDSA é gerado ao abrir a página e permanece em memória. Recarregar a página encerra a sessão e elimina chaves e BUs; um BU exportado não pode ser validado de forma independente numa nova sessão. O projeto não persiste chaves, não utiliza hardware e não implementa as etapas reais do sistema eleitoral.

## Testes automatizados

Na raiz `tcc-urna`, execute com Node.js 18 ou superior:

```bash
node parte-B-simulador/tests/validacao_bu.test.js
```
