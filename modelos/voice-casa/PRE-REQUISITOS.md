# O que o HA do cliente precisa ter

A lista exata sai do exportador, em `modelo/pre-requisitos.json`. Resumo:

## 1. Versão do Home Assistant

- **2026.11 ou mais nova** (a casa está na 2026.11.2). Nessa versão o antigo HACS vem embutido
  como **Marketplace**. Versão anterior: atualize o HA antes.

## 2. Integrações

- **Nenhuma integração nova é exigida pela dashboard.** O card só lê e comanda entidades.
- Os **aparelhos do cliente precisam estar integrados** antes: luzes com dimmer (para os sliders e
  o botão giratório de Luz), ar-condicionado como `climate` com os modos Auto/Frio/Seco/Ventilar,
  e o som como `media_player` (para o botão de Volume e o player).
  - Som Invisible na casa: Music Assistant + LinkPlay. No cliente, use a integração do som dele
    (Music Assistant, Sonos, etc.).
  - Ar-condicionado: a integração do fabricante ou um controlador IR (ex.: Broadlink + SmartIR).
- **Opcional:** Home Assistant Cloud (Nabu Casa) para acesso fora de casa.

## 3. Aplicativos (antigos add-ons)

- **Samba share** (recomendado): para copiar o card e os renders para `/config/www`.
  Alternativa: **File editor** ou **Studio Code Server**.
- **Terminal & SSH:** opcional, para diagnóstico.
- No tablet/celular do cliente: app **Home Assistant** (Companion). Em tablet de parede, o modo
  quiosque do Companion ou do Fully Kiosk Browser.

## 4. Marketplace

- O **card principal é próprio** (arquivo JS em `/config/www/...`), não vem do Marketplace.
  Ele é copiado e cadastrado como recurso pelo `aplicar.mjs --instalar`.
- **kiosk-mode** (se o `pre-requisitos.json` marcar `usa_kiosk_mode: true`): esconde o cabeçalho
  e o menu lateral. Instale em **Configurações › Marketplace › kiosk-mode › Baixar**.
- Se o exportador listar outro item do Marketplace usado pela dashboard, instale a mesma versão.

## 5. Arquivos em `/config/www`

- O card JS e os renders dos cômodos (gerados em `clientes/<nome>/www/`).
- Copie mantendo os **mesmos caminhos**. Se a pasta `www` não existia, reinicie o HA uma vez.
- Renders próprios do cliente: troque as imagens mantendo o mesmo nome de arquivo.

## 6. Auxiliares

- Se o mapa marcar entidades como **AUXILIAR** (`input_*`, template), crie iguais no cliente em
  **Configurações › Dispositivos e serviços › Auxiliares**, ou troque por entidades reais.
