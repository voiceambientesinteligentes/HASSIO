# Blue View - Pendências do projeto
Atualizado em 13/12/2026. Marque [x] quando concluir e anote a data.

## Painéis (telas touch)
- [ ] **TESTE EFETIVO DOS 2 PAINÉIS: visual e funcional** (Fernando, 13/12)
  - Painel Living (Jeeston 10.1", Fully, VOICE Casa) e Panel S.M. (4", Fully, /panel-s-m/suite-master).
  - Visual: encaixe na tela, fundos, legibilidade, sem barras do HA/Android.
  - Funcional: cada luz liga/desliga de verdade, ar (temperatura/modo), deslizar entre menus, volta ao Ar em 60 s (4"), reabertura após queda de rede/energia.
  - 13/12: Fully instalado no 4", Start URL corrigida (era https → http), chegou ao login do HA. Falta o login do usersuitemaster e o teste.
  - Depois do teste: desativar o app antigo do HA no 4" (gera "invalid authentication" pelo IP externo) e ligar o Kiosk Mode com PIN.
- [ ] **Tela 4" Suíte Master (Panel_S.M.) via Fully Kiosk** — decidido pelo Fernando em 12/12. Responsável: Fernando, no aparelho.
  1. Instalar o Fully Kiosk Browser no painel de 4".
  2. Settings:
     - Start URL: `http://192.168.2.22/panel-s-m/suite-master`. Porta 80; a 8123 não responde.
     - Kiosk Mode ligado, com PIN de saída anotado
     - Keep Screen On, Launch on Boot e Auto Reload on Network Reconnect
     - Fullscreen / Hide Navigation Bar
  3. Logar no HA com `usersuitemaster` (marcar "manter conectado").
  4. Desinstalar o app do HA desse painel (ou deixá-lo parado). Depois disso apagar o dispositivo antigo "Panel_S.M." (mobile_app) do HA.
  5. Mandar o IP do painel e uma foto da tela, para ajustar as proporções do card (feito supondo 480x480).
- [ ] **Integração Fully Kiosk no HA (Living 192.168.2.178 + 4")**
  - Fernando: ligar Remote Administration em cada Fully e adicionar a integração, digitando ele mesmo a senha.
  - Claude:
    - trocar a regra N6 do Sentinela para usar a conexão do Fully (tela viva / caída)
    - usar o controle de tela (liga/desliga, brilho, recarregar)
- [ ] Nomes das luzes do Banheiro Master (int.banh.m L1 a L4), hoje "Luz 1 a 4" na tela de 4".
- [ ] Pend.S.M. (Ausente) e Arand.S.M. (pendência): entram na tela de 4"?
- [ ] "Apagar tudo" geral da Suíte (Suíte + Closet + Banheiro)? Hoje cada tela apaga só o próprio ambiente.

## Sentinela
- [x] **N0/N1 Rede: integração UniFi Network** — FEITO 13/12 (integração adicionada pelo Fernando).
  - Todas as entidades habilitadas (81) + sensores de banda (rx/tx) e de tempo ligado.
  - 3 automações novas (UI): equipamento UniFi offline, internet caiu, automação fora da rede / sem PoE (Nano, painéis, VOICESERVER, SoundSmart).
  - Seção "N1 Rede (UniFi)" na aba Sentinela.
- [ ] Fernando: **trocar a senha do usuário homeassistant no UniFi** (foi escrita no chat) e atualizar na integração (Reconfigurar).
- [ ] Fernando: **reconectar a unidade Y: (\\192.168.2.22\config) no VOICESERVER** — caiu; sem ela não edito os pacotes. Pendente depois: trocar n1_rede "pendente_unifi" → status real no sensor Sentinela status.
- [x] 13/12: controles perigosos do UniFi desabilitados no HA (reiniciar, regenerar senha, portas, PoE). Mantidos: PoE e ciclo de energia da porta HUB (Nano). Ainda habilitados: liga/desliga das 4 redes Wi-Fi — NÃO colocar em painel de cliente.
- [ ] Vigia do vigia: confirmar se o HASSIO é o 192.168.100.229. Depois disso, plano de heartbeat para aprovação.
- [ ] Usuário MQTT "sentinela" somente leitura + ACL (o Fernando cria a senha).
- [ ] Ping dos painéis como prova de vida. Fica dispensado se a integração Fully for feita.

## Vitrine VOICE (dashboard /voice-vitrine)
- [ ] Contatos da VOICE (WhatsApp, Instagram, site) e imagem do QR code.
- [ ] Playlist da demo "Música" (URI do Spotify/Music Assistant em input_text.vitrine_musica). Sem ela, a demo só faz a luz.
- [ ] Duração da demo: hoje 4 min. Confirmar.
- [ ] Logo da VOICE (PNG/SVG branco). Hoje é a assinatura em texto.
- [ ] Primeiro teste real das demos com o Fernando ("Receber visitas" → volta sozinho em 4 min).
- [ ] Ideias, só com ok:
  - vitrine como descanso de tela do Painel Living
  - assinatura "VOICE" discreta no VOICE Casa e na Panel S.M.

## Streaming (em espera)
- [ ] Teste silencioso na SoundSmart 9E67; SoundCloud e rádio.
- [ ] Nomes e áreas das SoundSmart 9E67 e 9EB8; vínculo dos players no VOICE Casa.
- [ ] Fluxos descobertos dlna_dmr (3x) e smartthings: aceitar ou ignorar.

## Nomes / áreas / paralelos
- [ ] int.03.corr.01 L1: sem nome/função.
- [ ] Áreas do Lavabo (Int.Lavab. sem área) e da Suíte 02.
- [ ] Teste do ar da Sala de TV (Auto 24) com o Fernando presente ("estou na sala de TV").

## Outros clientes (pausado)
- [ ] Atualizações de A Curadoria, DameDream e HASSIO. A Curadoria segue a REGRA DO PORTÃO.
