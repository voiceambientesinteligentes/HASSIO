# VOICE Casa como modelo para clientes

A **VOICE Casa** (`http://192.168.100.229:8123/voice-casa/casa`, card JS próprio, "DEMO · v7")
é a dashboard escolhida para levar aos clientes: mosaico de cômodos e, em cada cômodo, o render
de fundo que escurece com a luz, os três botões giratórios (Luz / Clima / Volume), os pontos de
luz com sliders, o modo do ar e o player do Som Invisible.

Este modelo leva a mesma dashboard para o Home Assistant de um cliente **trocando só as
entidades** (e, se quiser, os renders e o nome da saudação).

## Como funciona

```
HA da CASA ──exportar──▶ modelo/  (dashboard + card JS próprio + renders + lista de entidades)
                                       │
               você preenche ──▶ clientes/<cliente>/mapa-entidades.json
                                       │
                         aplicar ──▶ clientes/<cliente>/dashboard-cliente.json
                                     clientes/<cliente>/www/   (card com as entidades do cliente)
                                       │
HA do CLIENTE ◀── copiar www + --instalar
```

Diferente de uma dashboard só com cards do Marketplace, a VOICE Casa tem um **card JS próprio**
(arquivo em `/config/www`). Por isso o exportador copia também esse arquivo e procura entidades
**dentro do código**. O aplicador troca as entidades nos dois lugares.

## Arquivos

| Pasta / arquivo | O que é |
|---|---|
| `ferramentas/exportar.mjs` | Lê a VOICE Casa (só leitura) e gera `modelo/`. |
| `ferramentas/aplicar.mjs` | Troca as entidades, confere o HA do cliente, cadastra o card e cria a dashboard. |
| `modelo/` | O molde: dashboard, card JS, renders, lista de entidades, pré-requisitos. |
| `clientes/<nome>/` | Um por cliente: mapa preenchido, dashboard e `www` gerados. |
| [`PRE-REQUISITOS.md`](PRE-REQUISITOS.md) | O que o HA do cliente precisa ter. |
| [`PROMPT-IMPLANTACAO.md`](PROMPT-IMPLANTACAO.md) | Prompt completo para o Claude fazer a implantação. |

Precisa do **Node 22 ou mais novo** no PC (nodejs.org). Nada mais.

## Passo a passo

### Parte A: gerar o molde (uma vez, e de novo sempre que a VOICE Casa mudar)

1. No PC VOICE (rede da casa), PowerShell na pasta do repositório:
   ```powershell
   cd <pasta do repositório HASSIO>\modelos\voice-casa
   $env:HA_URL = "http://192.168.100.229:8123"
   node ferramentas/exportar.mjs --dashboard voice-casa --view casa
   ```
2. O script avisa qual pasta do card copiar inteira (ex.: `Z:\www\voice-casa`). Copie essa pasta
   para `modelo\www\` (assim vão juntos todos os renders, inclusive os que o código monta pelo nome).
3. Confira `modelo/` e salve no GitHub.

### Parte B: preparar o HA do cliente

4. Siga [`PRE-REQUISITOS.md`](PRE-REQUISITOS.md).
5. Crie um **token de longa duração** no HA do cliente: seu usuário (canto inferior esquerdo) ›
   **Segurança** › **Tokens de acesso de longa duração** › **Criar token**.

### Parte C: trocar as entidades

6. Crie `clientes\<nome-do-cliente>` e copie para ela `modelo\mapa-entidades.exemplo.json`
   com o nome `mapa-entidades.json`.
7. Preencha à direita de cada entidade da casa a do cliente. O bloco `_referencia` mostra o que é
   cada uma (nome, cômodo e se está na dashboard ou dentro do card). Em `textos`, troque o nome da
   saudação (ex.: `"Fernando": "João"`).
8. **Renders do cliente (opcional):** para usar fotos do apartamento do cliente, depois de gerar,
   troque as imagens em `clientes\<nome>\www\...` mantendo **o mesmo nome de arquivo**.
9. Gere e confira:
   ```powershell
   node ferramentas/aplicar.mjs --cliente <nome>
   $env:HA_URL = "http://IP-DO-CLIENTE:8123"; $env:HA_TOKEN = "<token do cliente>"
   node ferramentas/aplicar.mjs --cliente <nome> --verificar
   ```

### Parte D: instalar no cliente

10. Copie o conteúdo de `clientes\<nome>\www\` para a pasta `www` do HA do cliente
    (pelo Samba share, aparece como `\\IP-DO-CLIENTE\config\www`).
11. Rode:
    ```powershell
    node ferramentas/aplicar.mjs --cliente <nome> --instalar --url voice-casa --titulo "VOICE"
    ```
    Isso cadastra o card como recurso e cria a dashboard **VOICE** no menu lateral. Não mexe nas outras.
12. No navegador do cliente, **Ctrl+F5**. Confira no tablet e no celular, cômodo por cômodo.
13. Salve `clientes\<nome>` no GitHub.

## Cuidados

- **Cômodos diferentes:** o cliente quase nunca tem os mesmos cômodos da casa. A lista de cômodos
  fica na configuração do card (ou dentro do código). Se o exportador mostrar que os cômodos estão
  no código, o card precisa ser ajustado para o cliente: peça ao Claude pelo prompt de implantação.
- **Dados falsos:** se o exportador avisar que não achou entidades, o card está usando dados de
  demonstração internos. Aí ele precisa ser adaptado uma vez para ler entidades pela configuração
  do card, e só depois vira modelo.
- **Tipos diferentes:** se a luz do cliente for `switch`, o script avisa. Use no cliente o auxiliar
  "Mudar tipo de interruptor" para virar `light`.
- **Token:** nunca salve token em arquivo do repositório. Use só a variável `HA_TOKEN`.
