# Portal de visitantes da VOICE

Página de boas-vindas do Wi-Fi de visitantes: botão de power que abre cards de automação.
É só demonstração, sem ligação com o Home Assistant. O primeiro card abre o WhatsApp da VOICE.

- `index.html` é um arquivo único, com fonte e logo embutidos.
- Com `#abrir` no fim do endereço, os cards abrem sozinhos.
- Hospedagem de teste: projeto `visitantes-voice` na Cloudflare (Workers & Pages).

## Versões

- `index.html`: V.1. Os cards se amontoam no centro e depois voam para o lugar.
- `v2.html`: V.2. Os cards saem do botão direto para o lugar, com o mesmo tempo de voo (2,9 s).
- `v3.html`: V.3. Partículas de luz constroem uma casa 3D que obedece aos controles (WebGL puro, sem biblioteca). Sem WebGL, abre a V.2.
- `v3-1.html`: V.3.1. A mesma experiência da V.3 com uma casa de alto padrão.
- `v3-2.html`: V.3.2. A mansão em imagem realista (renderizada no Blender/Cycles, uma imagem por luz). A página soma as luzes acesas, por isso os controles continuam reais. Usa os arquivos `c32-*`. Sem recursos de vídeo suficientes, abre a V.3.1. Cena e scripts do render em `render-v3-2/`.
- `v3-3.html`: V.3.3. Cada toque leva a câmera direto ao ambiente escolhido (fachada, sala, cozinha, suíte ou cinema), sem corte e sem passar pelos outros: há um filme para cada par. Em cada parada, a foto tem uma camada por luz, como na V.3.2; entre as paradas toca um filme curto (`c33-<p|l>-<de>-<para>.mp4`, ida e volta), que começa e termina no enquadramento exato das fotos. A página baixa só os filmes que saem do ambiente atual e guarda no máximo 8. Sem vídeo, a troca vira fusão; sem 3D, abre a V.3.2. Usa os `c33-*` (`p` = tela em pé, `l` = deitada). Cena, câmera e scripts em `render-v3-3/`; a página-fonte é `render-v3-3/src-V33.html` (gerar com `monta_pagina.py`).

Na URL de teste, a V.1 fica na raiz e a V.2 em `/v2` a V.3 em `/v3` a V.3.1 em `/v3-1` a V.3.2 em `/v3-2` e a V.3.3 em `/v3-3`. Cada envio à Cloudflare substitui todos os arquivos: mandar sempre todos os `.html` todos os `c32-*` e todos os `c33-*`; a lista está em `render-v3-3/arquivos.json`.

## Login pelo power

- `entrar.js`: quando a pessoa chega pelo portal do UniFi (`?id=<MAC>`), o toque no power pede a liberação da internet. Sem o `id`, não faz nada.
- Na janela de Wi-Fi do Android, que fecha sozinha quando a internet é liberada, o `entrar.js` espera 40 s com contagem à vista (`PASSEIO`). Tocar no aviso ou no WhatsApp libera na hora; fechar a janela também pede a liberação. No iPhone libera no toque.
- `login-power/worker.js`: Worker `visitantes-login` na Cloudflare. Recebe o visitante do UniFi em `/guest/...`, manda para a página e, em `/entrar`, libera o aparelho pela API oficial do UniFi. Um só Worker atende vários clientes. Variáveis: `PAGINA`, `MINUTOS` e `CLIENTES`, um JSON como `{"voice":{"host":"endereço do portal deste cliente","console":"id do console"}}`. Segredos: um por cliente, `CHAVE_VOICE`, `CHAVE_<NOME>` (nunca no repositório). O nome usa só letras e números.
- `login-power/ponte-node-red/`: ponte provisória, só para a VOICE, enquanto não há chave da nuvem. No JSON de `CLIENTES`, o cliente usa `"ponte"` (endereço do webhook do Home Assistant) no lugar de `"console"`. Uma automação do HA recebe o webhook e dispara o evento `visitantes_liberar`; a aba "Wi-Fi Visitantes" do Node-RED libera o aparelho com a chave local (`UNIFI_KEY`, credencial da aba). Desfazer: apagar a aba e a automação. `node monta.mjs` gera o `fluxo.json`.
- `login-power/teste.mjs`: teste com um UniFi simulado (`node teste.mjs`).
- O envio à Cloudflare do projeto `visitantes-voice` agora inclui também o `entrar.js`.
