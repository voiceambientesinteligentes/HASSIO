# O que o HA do cliente precisa ter

A lista exata (com versões) sai do exportador, no arquivo `modelo/pre-requisitos.json`.
Abaixo está o resumo e o que já se sabe da VOICE Card da casa.

## 1. Versão do Home Assistant

- **2026.11 ou mais nova** (a casa está na 2026.11.2). A partir dessa versão o antigo HACS
  vem **embutido** como **Marketplace**, então não precisa instalar o HACS.
- Se o cliente estiver numa versão anterior: atualize o HA, ou instale o HACS à moda antiga.

## 2. Integrações

- **Nenhuma integração nova é exigida pela dashboard em si.** Ela só lê entidades.
- O que precisa é que os **aparelhos do cliente já estejam integrados** (luzes, ar, som,
  cortinas...), porque são as entidades deles que entram no lugar das da casa. Exemplo: o
  som da casa usa Music Assistant + LinkPlay; se o cliente tiver Sonos, usa a integração Sonos.
- **Opcional:** Home Assistant Cloud (Nabu Casa) para acesso fora de casa.

## 3. Aplicativos (antigos add-ons)

- **Nenhum é obrigatório para a dashboard.**
- Para copiar as imagens para `/config/www` sem script, instale um destes:
  - **Samba share** (a pasta `config` aparece no Windows, como o `Z:` da casa), ou
  - **File editor** / **Studio Code Server** (envia arquivo pelo navegador).
- **Terminal & SSH:** opcional, só para diagnóstico.
- No tablet e no celular do cliente: app **Home Assistant** (Companion).

## 4. Marketplace (cards e tema)

Cards usados nas dashboards VOICE da casa (confirmar no `pre-requisitos.json`, campo
`marketplace_usado`, que traz as versões exatas):

| Item | Para que | Versão na casa |
|---|---|---|
| Bubble Card | pop-ups dos cômodos e botões | 3.4.3 |
| card-mod | ajustes de estilo (vidro, transparência) | 4.2.1 |
| button-card | botões personalizados | ver json |
| layout-card | grade responsiva (tablet/celular) | ver json |
| kiosk-mode | esconde cabeçalho e menu lateral | ver json |
| Tema Frosted Glass | visual de vidro | 1.4 |

Como instalar: **Configurações › Marketplace** › pesquise o nome › **Baixar** › recarregue a
página (Ctrl+F5). Instale a **mesma versão** da casa quando possível.

Tema: depois de baixar, o HA precisa ter em `configuration.yaml`:
```yaml
frontend:
  themes: !include_dir_merge_named themes
```
(o Marketplace avisa se faltar). Depois, **Configurações › Sistema › Reiniciar › Recarregar YAML**.

## 5. Imagens e arquivos

- Tudo que a dashboard usa em `/local/...` é baixado pelo exportador para `modelo/www/`.
- No cliente, copie para `/config/www/` **nos mesmos caminhos** (ex.: `modelo/www/voice/sala.jpg`
  → `/config/www/voice/sala.jpg`). Se a pasta `www` não existia, reinicie o HA uma vez.
- Para usar fotos dos cômodos do próprio cliente, troque o arquivo mantendo o mesmo nome.

## 6. Auxiliares

- Se o `mapa-entidades.exemplo.json` marcar entidades como **AUXILIAR** (ex.: `input_boolean`,
  `input_select`) que não são aparelhos, crie iguais no cliente em
  **Configurações › Dispositivos e serviços › Auxiliares**, ou troque por entidades reais.
