# Desmistificando a urna eletrônica: demonstrações práticas

Código de apoio ao TCC **"Desmistificando a Urna Eletrônica: Segurança, Código-Fonte e Fake News sobre Fraudes Eleitorais"**, do curso Técnico em Informática do IFRN – Campus Currais Novos.

> **Aviso importante:** este repositório contém **simulações didáticas**.
> Ele **não** é o software real da urna eletrônica, **não** reproduz o formato real dos boletins do TSE e **não** tem relação com nenhum sistema oficial.
> Candidatos, partidos e números usados nos exemplos são **fictícios**.

---

## Objetivo

Transformar em demonstração prática duas afirmações explicadas na parte teórica do TCC:

1. **Assinatura digital:** se o programa da urna for alterado, a assinatura deixa de ser válida e a violação fica evidente.
2. **Boletim de Urna (BU) e conferência independente:** o BU registra apenas contagens (voto secreto) e pode ser conferido na totalização.

O projeto serve ao objetivo de **explicar o funcionamento da urna, especialmente para jovens**, com exemplos que podem ser executados e testados por qualquer pessoa.

---

## O que tem aqui

| Parte | O que é | Pasta |
|---|---|---|
| **A** | Demonstração de assinatura digital e hash (Python e JavaScript) | `parte-A-assinatura/` |
| **B** | Simulador didático de urna e apuração (HTML, CSS e JavaScript) | `parte-B-simulador/` |
| Contrato | Formato do BU simulado, combinado entre as duas partes | `compartilhado/formato_bu.md` |
| Documentos | Rascunhos de texto e roteiro da apresentação | `docs/` |
| Anexos TCC | Capturas de tela usadas no TCC | `Anexos TCC/` |

---

## Estrutura do projeto

```
tcc-urna/
├── README.md
├── .gitignore
├── parte-A-assinatura/
│   ├── demo_assinatura.py
│   ├── assinar_arquivo.py
│   ├── verificar_arquivo.py
│   ├── assinatura.js
│   ├── requirements.txt
│   ├── exemplos/
│   └── README_A.md
├── parte-B-simulador/
│   ├── simulador_urna.html
│   ├── css/
│   ├── js/
│   ├── bus_exportados/
│   └── README_B.md
├── compartilhado/
│   └── formato_bu.md
├── Anexos TCC/
└── docs/
```

---

## Criação da estrutura pelo terminal

Windows | Powershell

# Pastas
mkdir tcc-urna
cd tcc-urna
mkdir parte-A-assinatura\exemplos, parte-B-simulador\css, parte-B-simulador\js, parte-B-simulador\bus_exportados, compartilhado, prints, docs

# Arquivos vazios
ni README.md
ni parte-A-assinatura\demo_assinatura.py, parte-A-assinatura\assinar_arquivo.py, parte-A-assinatura\verificar_arquivo.py, parte-A-assinatura\assinatura.js, parte-A-assinatura\README_A.md
ni parte-B-simulador\simulador_urna.html, parte-B-simulador\README_B.md
ni compartilhado\formato_bu.md

# Arquivos que já ficam preenchidos
@"
__pycache__/
*.pyc
.venv/
.vscode/
.DS_Store
*.key
*.pem
!chave_publica.pem
"@ | Set-Content .gitignore -Encoding utf8

"cryptography" | Set-Content parte-A-assinatura\requirements.txt -Encoding utf8

# Mantém as pastas vazias no Git
ni parte-A-assinatura\exemplos\.gitkeep, parte-B-simulador\css\.gitkeep, parte-B-simulador\js\.gitkeep, parte-B-simulador\bus_exportados\.gitkeep, prints\.gitkeep, docs\.gitkeep

# Abre o projeto no VS Code
code .

---

Linux ou Mac | Bash

# Pastas
mkdir -p tcc-urna/{parte-A-assinatura/exemplos,parte-B-simulador/{css,js,bus_exportados},compartilhado,prints,docs}
cd tcc-urna

# Arquivos vazios
touch README.md
touch parte-A-assinatura/{demo_assinatura.py,assinar_arquivo.py,verificar_arquivo.py,assinatura.js,README_A.md}
touch parte-B-simulador/{simulador_urna.html,README_B.md}
touch compartilhado/formato_bu.md

# Arquivos que já ficam preenchidos
cat > .gitignore << 'EOF'
__pycache__/
*.pyc
.venv/
.vscode/
.DS_Store
*.key
*.pem
!chave_publica.pem
EOF

echo "cryptography" > parte-A-assinatura/requirements.txt

# Mantém as pastas vazias no Git
touch parte-A-assinatura/exemplos/.gitkeep parte-B-simulador/{css,js,bus_exportados}/.gitkeep prints/.gitkeep docs/.gitkeep

# Abre o projeto no VS Code
code .

---

## Como executar

### Parte A: assinatura digital (Python)

Requisitos: Python 3.9 ou superior.

```bash
cd parte-A-assinatura
python -m venv .venv
.venv\Scripts\activate            # Windows
# source .venv/bin/activate       # Linux ou Mac
pip install -r requirements.txt

python demo_assinatura.py         # demonstração completa, com efeito avalanche
python assinar_arquivo.py         # assina exemplos/programa_ficticio.bin
python verificar_arquivo.py       # confere a assinatura
```

Para ver a assinatura falhar: edite `exemplos/programa_ficticio.bin`, salve e rode `verificar_arquivo.py` de novo.

### Parte B: simulador de urna (navegador)

Requisito: um navegador atual (Chrome, Edge ou Firefox).

1. Abra a pasta **raiz** do projeto no VS Code.
2. Instale a extensão **Live Server**.
3. Clique com o botão direito em `parte-B-simulador/simulador_urna.html` e escolha **Open with Live Server**.

Fluxo de uso: votar numa seção → encerrar a seção (gera o BU) → totalizar → simular adulteração e totalizar de novo.

---

## Como as partes se conectam

- O simulador (Parte B) gera o **corpo do BU** em texto, seguindo `compartilhado/formato_bu.md`.
- O módulo `assinatura.js` (Parte A) **assina** esse corpo com ECDSA P-256 e SHA-256, usando a Web Crypto API do navegador.
- Na totalização, o simulador **confere o hash e a assinatura** de cada BU. BUs alterados são rejeitados e não entram na soma.

---

## Limitações

- É uma simulação: não há hardware, lacres reais, criptografia do voto nem o fluxo completo do TSE.
- No simulador, as chaves são geradas a cada abertura da página e ficam apenas na memória. Os dados são perdidos ao recarregar.
- No simulador, a mesma chave assina todos os BUs. No processo real, a distribuição de chaves e a assinatura seguem procedimentos próprios do TSE.
- O foco é educativo, não a reprodução fiel do sistema eleitoral.

---

## Segurança do repositório

- **Nunca** suba chaves privadas (`.key`, `.pem`). O `.gitignore` já bloqueia esses arquivos, com exceção de `chave_publica.pem`.
- Os exemplos usam apenas dados fictícios e arquivos criados para este projeto.

---

## Equipe

| Nome | Função no projeto |
|---|---|
| Agatha Bezerra da Silva | Parte A |
| Heitor Vinícius Olinto Fernandes da Silva | Parte B |

**Orientador:** Rafael Costa Varela
**Instituição:** Instituto Federal de Educação, Ciência e Tecnologia do Rio Grande do Norte (IFRN) – Campus Currais Novos
**Ano:** 2026

---

## Referência

Este código acompanha o texto do TCC. Para a fundamentação teórica, a metodologia e os resultados da pesquisa, consulte o documento do trabalho.
