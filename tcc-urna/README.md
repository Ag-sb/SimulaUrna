# Desmistificando a urna eletrônica: demonstrações práticas

Código de apoio ao TCC **“Desmistificando a Urna Eletrônica: Segurança, Código-Fonte e Fake News sobre Fraudes Eleitorais”**, do curso Técnico em Informática do IFRN – Campus Currais Novos.

> Este repositório contém simulações educativas. Não é o software real da urna eletrônica, não reproduz o formato oficial do TSE e não tem relação com sistemas oficiais. Candidatos, partidos e votos são fictícios.

## Estrutura

```text
tcc-urna/
├── parte-A-assinatura/       # demonstração Python RSA-PSS e módulo JS ECDSA
├── parte-B-simulador/        # simulador HTML/CSS/JS, imagens, áudio e testes
├── compartilhado/formato_bu.md
├── docs/                     # materiais de metodologia e apresentação
└── Anexos TCC/               # capturas de tela do projeto
```

## Executar a demonstração de assinatura em Python

Requer Python 3.9 ou superior e a dependência `cryptography`:

```bash
cd parte-A-assinatura
python -m venv .venv
# Windows: .venv\Scripts\activate
# Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
python demo_assinatura.py
```

`demo_assinatura.py` demonstra RSA-PSS com SHA-256 em memória. Os programas `assinar.py` e `verificar.py` assinam e verificam `exemplos/programa_ficticio.bin`; a cada assinatura, `assinar.py` cria um novo par RSA, salva apenas a chave pública e a assinatura, e descarta a chave privada.

## Executar o simulador

Sirva a pasta `tcc-urna` por um servidor local (por exemplo, VS Code Live Server) e abra `parte-B-simulador/simulador_urna.html`. Um servidor local é recomendado para habilitar a Web Crypto API usada por hash e assinatura.

Fluxo: registre votos em uma seção, encerre-a para gerar o BU, exporte ou cole o BU no modo Partido Fiscal e totalize. Há dois controles de demonstração: adulteração sem atualizar o hash e o **cenário 3**, que altera o corpo, recalcula o hash e conserva a assinatura original.

## Assinaturas e limites

O módulo JavaScript usado pelo simulador aplica ECDSA P-256 com SHA-256 pela Web Crypto API. A demonstração Python aplica RSA-PSS com SHA-256. São exemplos separados, com algoritmos e chaves incompatíveis entre si; um não verifica a assinatura do outro.

O simulador gera um par ECDSA ao abrir a página e mantém as chaves somente em memória. Os BUs podem ser conferidos durante aquela execução; após recarregar a página, a chave pública anterior e os BUs também se perdem. Não há persistência de chaves nem verificação independente entre sessões. Se o módulo de assinatura não carregar ou a verificação falhar, o BU é rejeitado na totalização e no modo Partido Fiscal.

O hash detecta diferença em relação a um hash confiável, mas não autentica sozinho o emissor. A assinatura protege o corpo contra alteração dentro da sessão, dado o par de chaves gerado. Essa demonstração não representa o processo de distribuição de chaves ou as garantias do sistema eleitoral real.

## Testes automatizados

Com Node.js 18 ou superior, a partir de `tcc-urna/`:

```bash
node parte-B-simulador/tests/validacao_bu.test.js
```

Os testes exercitam a validação do BU, assinatura ausente ou indisponível, adulteração, hash recalculado com assinatura original, estrutura e soma.

## Equipe

| Nome | Parte |
|---|---|
| Agatha Bezerra da Silva | A — Assinatura |
| Heitor Vinícius Olinto Fernandes da Silva | B — Simulador |

**Orientador:** Rafael Costa Varela

**Instituição:** IFRN – Campus Currais Novos

**Ano:** 2026
