# Parte A — Demonstração de assinatura digital

**Responsável:** Agatha Bezerra da Silva
**Branch do Git:** `parte-a`

> Regra de ouro: **só edite arquivos desta pasta.**
> Se precisar mudar algo na pasta da Parte B ou em `compartilhado/`, combine com a Pessoa B.

---

## O que esta parte mostra

Que a **assinatura digital** detecta qualquer alteração em um arquivo.
A demonstração segue estes passos:

1. Um "programa fictício da urna" é criado.
2. O "TSE" gera um par de chaves (pública e privada).
3. O "TSE" assina o programa com a chave privada.
4. Verificamos a assinatura com a chave pública: **válida**.
5. Alteramos **1 byte** do programa.
6. Verificamos de novo: **inválida**.
7. Mostramos que o hash SHA-256 muda muito com uma alteração mínima (efeito avalanche).

> **Lembrete:** é uma simulação didática. Não é o software real da urna nem o processo real do TSE.

---

## Arquivos desta pasta

| Arquivo | Função |
|---|---|
| `demo_assinatura.py` | Demonstração em Python (RSA-PSS + SHA-256) |
| `assinatura.js` | Módulo JavaScript ECDSA P-256 usado pela Parte B |
| `requirements.txt` | Bibliotecas Python necessárias |
| `exemplos/` | Arquivo de exemplo e assinatura gerada (`.sig`) |
| `assinar.py` | Gera chaves RSA temporárias e assina o arquivo de exemplo |
| `verificar.py` | Verifica a assinatura RSA-PSS com a chave pública salva |

---

## Como rodar

```bash
cd parte-A-assinatura
python -m venv .venv
.venv\Scripts\activate          # Windows
# source .venv/bin/activate     # Linux ou Mac
pip install -r requirements.txt
python demo_assinatura.py
```

**Resultado esperado:** o programa original aparece com `Assinatura OK? True`, e o adulterado com `Assinatura OK? False`.

Para assinar e conferir o arquivo de exemplo com os scripts RSA-PSS:

```bash
python assinar.py
python verificar.py
```

O primeiro comando gera um novo par de chaves, atualiza a chave pública e a assinatura de `exemplos/programa_ficticio.bin`; o segundo deve informar que a assinatura é válida. Para demonstrar a rejeição, altere o arquivo e execute `python verificar.py` novamente.

---

## Contrato com a Parte B (o que o `assinatura.js` deve oferecer)

Funções combinadas:

```js
gerarChaves()                              // devolve { chavePublica, chavePrivada }
assinar(texto, chavePrivada)               // devolve a assinatura em base64 (string)
verificar(texto, assinaturaBase64, chavePublica)  // devolve true ou false
```

- O `texto` é o **corpo do BU**, como definido em `compartilhado/formato_bu.md`.
- Todas as funções são `async` (a Web Crypto API trabalha assim).

---

## Cuidados

- **Nunca** suba chaves privadas (`.key`, `.pem`) para o GitHub. O `.gitignore` já ajuda, mas confira antes do `git push`.
- `assinatura.js` usa **ECDSA P-256 com SHA-256** pela Web Crypto API. `demo_assinatura.py`, `assinar.py` e `verificar.py` usam **RSA-PSS com SHA-256** pela biblioteca Python `cryptography`. São demonstrações independentes: algoritmos e chaves diferem, portanto os arquivos de uma não verificam assinaturas da outra.
- `assinar.py` gera um novo par RSA a cada execução, salva a chave pública e a assinatura, mas não salva a chave privada. Uma nova assinatura substitui os artefatos correspondentes; isso serve à demonstração e não é um fluxo para produção.
- No simulador, o par ECDSA também é gerado ao abrir a página e fica só em memória. Recarregar elimina a chave pública usada na sessão; não existe validação independente de BU entre sessões nem persistência de chaves nesta versão.
- A validação do simulador rejeita BUs sem assinatura verificável, mesmo que o hash esteja correto. O hash sozinho não autentica o emissor.
- Faça commits pequenos, com mensagens claras (`git commit -m "salva assinatura em .sig"`).

---
