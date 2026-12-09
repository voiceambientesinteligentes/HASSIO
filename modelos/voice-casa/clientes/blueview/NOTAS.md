# VOICE Casa - cliente Blueview (Suite 06) - 2026-12-09
- HA cliente: 2026.12.1 (192.168.2.22). Samba share 12.11.0 instalado (watchdog on); no VOICESERVER mapeado como Y:.
- Molde: modelos/voice-casa/modelo ainda vazio (HA da casa inacessivel desta rede). Usada a copia local
  voice-lab/voice-casa-card.js "DEMO v7" (100% dados falsos, comodos fixos no codigo) -> adaptada (aprovado pelo Fernando)
  para v8: comodos/entidades pela config YAML do card, estados e servicos reais, pontos liga/desliga como botao,
  entity null = "a vincular", extras (flap), sem numeros ficticios, cenas so se configuradas. Visual/CSS da v7 mantidos.
  Arquivo da casa NAO foi alterado.
- Instalado no cliente: /config/www/voice-casa/{voice-casa-card.js, suite06.jpg, dashboard-voice-casa.json};
  recurso /local/voice-casa/voice-casa-card.js?v=8.1 (module); dashboard nova "VOICE Casa" (url voice-casa, view casa).
  Titulo "VOICE Casa" porque "VOICE" ja e a dashboard de teste voice-card (mantida).
- Suite 06: Suite (Luz, Cabeceira, Cortineiro, Pendente, Roupeiro), Banheiro (Luz, Box) - TOGGLE, a vincular;
  ar climate.ar_suite_06; flap switch.flap_tv_suite_06 (aberto/fechado).
- Para vincular: preencher "entity" em dashboard-voice-casa.json (so tecla principal, sem V.), copiar para Y:\www\voice-casa e
  lovelace/config/save url voice-casa. Ao mudar o JS, subir o ?v= do recurso.
- Pendente: nomes das teclas da S.06; teste de comando real so com OK; prints de celular (viewport nao simulou).
