# VOICE Card como modelo para clientes

A **VOICE Card** (`http://192.168.100.229:8123/voice-casa/voice-card`, só cards nativos e do
Marketplace) é a referência de estilo. Este modelo leva a mesma dashboard para o Home Assistant
de um cliente **trocando só as entidades**.

## Como funciona (a ideia)

```
HA da CASA ──exportar──▶ modelo/dashboard-modelo.json  (molde com as entidades da casa)
                         modelo/mapa-entidades.exemplo.json (lista de entidades a trocar)
                                       │
               você preenche ──▶ clientes/<cliente>/mapa-entidades.json
                                       │
HA do CLIENTE ◀──aplicar──  clientes/<cliente>/dashboard-cliente.json
```

O visual fica igual porque a dashboard inteira é copiada. Só os nomes das entidades
(`light.living_teto` → `light.sala_estar_spots`) e alguns textos (ex.: o nome na saudação) mudam.

## Arquivos

| Pasta / arquivo | O que é |
|---|---|
| `ferramentas/exportar.mjs` | Lê a VOICE Card da casa (só leitura) e gera a pasta `modelo/`. |
| `ferramentas/aplicar.mjs` | Troca as entidades pelo mapa do cliente, confere o HA do cliente e cria a dashboard lá. |
| `modelo/` | O molde exportado: dashboard, lista de entidades, pré-requisitos, imagens e temas. |
| `clientes/<nome>/` | Um por cliente: o mapa preenchido e a dashboard gerada (fica de histórico). |
| [`PRE-REQUISITOS.md`](PRE-REQUISITOS.md) | O que o HA do cliente precisa ter (integrações, aplicativos, Marketplace). |
| [`PROMPT-IMPLANTACAO.md`](PROMPT-IMPLANTACAO.md) | Prompt completo para o Claude fazer toda a implantação. |

Precisa do **Node 22 ou mais novo** no PC (nodejs.org). Não precisa instalar mais nada.

## Passo a passo

### Parte A: gerar o molde (uma vez, e de novo sempre que a VOICE Card mudar)

1. No PC VOICE (rede da casa), abra o PowerShell na pasta do repositório:
   ```powershell
   cd <pasta do repositório HASSIO>\modelos\voice-card
   $env:HA_URL = "http://192.168.100.229:8123"
   node ferramentas/exportar.mjs --dashboard voice-casa --view voice-card
   ```
   O `HA_TOKEN` já está salvo no PC VOICE. Nada é alterado no HA da casa.
2. Confira a pasta `modelo/` e salve no GitHub (commit + push).

### Parte B: preparar o HA do cliente

3. Instale no cliente o que está em [`PRE-REQUISITOS.md`](PRE-REQUISITOS.md) e em
   `modelo/pre-requisitos.json` (cards do Marketplace, tema, imagens em `/config/www`).
4. No HA do cliente, crie um **token de longa duração**: clique no seu usuário (canto inferior
   esquerdo) › aba **Segurança** › **Tokens de acesso de longa duração** › **Criar token**.

### Parte C: trocar as entidades

5. Crie a pasta `clientes\<nome-do-cliente>` e copie para ela o arquivo
   `modelo\mapa-entidades.exemplo.json` com o nome `mapa-entidades.json`.
6. Abra o `mapa-entidades.json` e, para cada linha, escreva à direita a entidade do cliente.
   O bloco `_referencia` diz o que cada entidade é na casa (nome, cômodo). Em `textos`, troque
   palavras fixas (ex.: `"Fernando": "João"`).
   Para achar o nome das entidades do cliente: **Configurações › Dispositivos e serviços › Entidades**.
7. Gere e confira:
   ```powershell
   node ferramentas/aplicar.mjs --cliente <nome-do-cliente>
   $env:HA_URL = "http://IP-DO-CLIENTE:8123"; $env:HA_TOKEN = "<token do cliente>"
   node ferramentas/aplicar.mjs --cliente <nome-do-cliente> --verificar
   ```
   O `--verificar` só lê o HA do cliente e avisa: entidades que não existem lá e cards que faltam.

### Parte D: instalar no cliente

8. Quando o `--verificar` não acusar nada:
   ```powershell
   node ferramentas/aplicar.mjs --cliente <nome-do-cliente> --instalar --url voice-card --titulo "VOICE"
   ```
   Isso cria uma dashboard **nova** chamada VOICE no menu lateral. Não mexe nas outras.
   **Sem script (alternativa manual):** no cliente, **Configurações › Painéis › Adicionar painel ›
   Novo painel do zero**, abra o painel › lápis › três pontinhos › **Editor de configuração bruta**,
   apague tudo e cole o conteúdo de `clientes\<nome>\dashboard-cliente.json` (JSON é aceito
   como YAML) › **Salvar**.
9. Abra no tablet e no celular do cliente e confira cômodo por cômodo.
10. Salve a pasta `clientes\<nome-do-cliente>` no GitHub.

## Cuidados

- **Entidades falsas da casa:** a VOICE Card da casa usa várias entidades de demonstração
  (template e auxiliares `input_*`). No `_referencia` elas aparecem como **AUXILIAR**. No cliente,
  troque pelas reais. Se for um auxiliar de interface (ex.: cena ativa), crie um igual no cliente
  em **Configurações › Dispositivos e serviços › Auxiliares**.
- **Tipos diferentes:** se a luz do cliente for um `switch` e o card esperava `light`, o script
  avisa. Ou troque o card, ou crie no cliente um "Mudar tipo de interruptor" (Switch as x) para virar luz.
- **Cômodo que o cliente não tem:** deixe a entidade vazia no mapa e apague o card depois no editor.
- **Token:** nunca salve o token em arquivo do repositório. Use só a variável `HA_TOKEN`.
