# VOICE Soft (v1.0)

Versão visual "soft UI" (neumorfismo), feita a partir de duas referências do Instagram
(login "softest" claro/escuro e o painel "Lull" com widgets líquidos):

- Superfície única cinza-sálvia, sombras suaves (relevo e baixo-relevo), **um só laranja** de destaque.
- **Claro e escuro** (chave sol/lua no topo; "auto" escurece das 18h às 6h).
- Botões giratórios de Luz e Clima (arraste no anel, toque no centro liga/desliga), modo do ar,
  pontos de luz em **tubos líquidos** (arraste para dimerizar, toque liga/desliga), som com bolha líquida
  animada, cenas em orbes com anel que se completa, chaves "gosmentas".
- Responsivo: computador, tablet deitado e celular.

## Mesma configuração da VOICE Casa v8

O card `custom:voice-soft-card` aceita **a mesma config** do `voice-casa-card` v8 (`rooms`, `lights`,
`climate`/`climates`, `media`, `extras`, `scenes`). Para usar num cliente basta trocar o `type` da config
que já existe. Opções novas: `theme: auto|light|dark` e `demo: true|false`.

`demo: true` (padrão): entidade que não existe no HA vira demonstração (estado guardado no próprio card,
aparece o selo "DEMONSTRAÇÃO"). Em cliente real use `demo: false`.

## Arquivos

- `www/voice-soft/voice-soft-card.js` → copiar para `/config/www/voice-soft/`.
- Recurso: `/local/voice-soft/voice-soft-card.js?v=1.0` (JavaScript module).
- `dashboard-demo.json` → dashboard de demonstração (7 ambientes falsos, endereço `voice-soft`).
