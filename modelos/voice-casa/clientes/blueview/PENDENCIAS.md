# Blue View - Pendências do projeto
Atualizado em 13/12/2026. Resolvidas ficam [x] e ~~riscadas~~, com a data.

## Painéis (telas touch)
- [x] ~~**Painel 10" Living: voltar sozinho após queda de energia + travar o tablet**~~ (resolvido 13/12 11:07) — reinício testado: abre sozinho no VOICE Casa, permissões mantidas, Início/barra/recentes travados, saída só com PIN (sem dica).
  - Fully: Launch on Boot, Keep Screen On, Auto Reload on Network Reconnect / Page Error, watchdog/restart after crash.
  - Kiosk Mode (Fully PLUS, licença paga por aparelho — decisão/compra do Fernando): Fully como app Início "Sempre", PIN de saída (fica com o Fernando), Disable Status Bar/Home/Power, Lock Safe Mode.
  - 13/12 10:00: Kiosk Mode ligado (Status Bar, Volume, Home, Context Menus, Other Apps); acessibilidade, alarmes e "exibir sobre outros apps" concedidos ao Fully. PIN padrão 1234 → Fernando trocar.
  - Teste: tirar o cabo PoE do painel ~10 s → deve voltar sozinho no VOICE Casa. Conferir alerta/volta no Sentinela.
  - Depois: o 10" também tem o app Home Assistant instalado → desinstalar se não for usado.
  - [x] ~~Teste de queda de energia pelo PoE do switch~~ (13/12 10:09): energia 10:09:49 → painel de volta na rede 10:10:33 (~45 s). Controle de PoE da porta reabilitado só para o teste e DESABILITADO de novo.
  - [x] ~~Permissões do Fully (overlay, acesso a uso, alarmes) sumiam no boot~~ (13/12 11:05). Causa: o Android grava as permissões no disco só ~30 min depois; os reinícios de teste vinham antes disso. Correção: reaplicadas pelo adb + `appops write-settings` (gravação imediata). Reinício 11:06 confirmou: ficaram. Sem Device Owner e sem paliativo.
  - [x] ~~Fully como app de início~~ (13/12 10:48): ligado "Disable Home Button" + "Switch Kiosk Mode on" → Fully definido como Home padrão.
  - [x] ~~Depuração USB/rede do painel~~ DESLIGADA de novo (13/12 11:07). Para mexer pela rede outra vez: Fernando religa em Opções do desenvolvedor.
  - [x] ~~Trocar o PIN do Kiosk~~ (Fernando, 13/12 11:12). Novo PIN fica só com o Fernando. Não reiniciar o painel até ~11:45 (gravação adiada do Android).
  - Device Owner: NÃO necessário. Obs.: a versão Play do Fully (1.61.4-play) não permite (componente desativado); exigiria o APK do site. Conta Google do painel mantida.
  - Atenção: se alguém mexer nessas permissões no futuro, reiniciar só 30+ min depois (ou repetir `appops write-settings` pelo adb).
  - [x] ~~Comprar licença Fully PLUS do 10"~~ (13/12 11:02): comprada pelo celular (license.fully-kiosk.com), e-mail da empresa, Device ID 7d836d3e-1fe54856. Ativa (marca sumiu).
  - [ ] **Comprar licença Fully PLUS do 4" (Panel S.M.)** (Fernando): mesmo caminho; Device ID no menu lateral do Fully do 4".
- [ ] **TESTE EFETIVO DOS 2 PAINÉIS: visual e funcional** (Fernando, 13/12)
  - Painel Living (Jeeston 10.1", Fully, VOICE Casa) e Panel S.M. (4", Fully, /panel-s-m/suite-master).
  - Visual: encaixe na tela, fundos, legibilidade, sem barras do HA/Android.
  - Funcional: cada luz liga/desliga de verdade, ar (temperatura/modo), deslizar entre menus, volta ao Ar em 60 s (4"), reabertura após queda de rede/energia.
  - 13/12: Fully instalado no 4", Start URL corrigida (era https → http), chegou ao login do HA. Falta o login do usersuitemaster e o teste.
  - Depois do teste: desativar o app antigo do HA no 4" (gera "invalid authentication" pelo IP externo) e ligar o Kiosk Mode com PIN.
- [ ] **Tela 4" Suíte Master (Panel_S.M.) via Fully Kiosk** — decidido pelo Fernando em 12/12. Responsável: Fernando, no aparelho.
  1. ~~Instalar o Fully Kiosk Browser no painel de 4".~~ (13/12)
  2. Settings:
     - ~~Start URL: `http://192.168.2.22/panel-s-m/suite-master`~~ (13/12, corrigida de https para http)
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
- [x] ~~**N0/N1 Rede: integração UniFi Network**~~ — FEITO 13/12 (integração adicionada pelo Fernando).
  - Todas as entidades habilitadas (81) + sensores de banda (rx/tx) e de tempo ligado.
  - 3 automações novas (UI): equipamento UniFi offline, internet caiu, automação fora da rede / sem PoE (Nano, painéis, VOICESERVER, SoundSmart).
  - Seção "N1 Rede (UniFi)" na aba Sentinela.
- [ ] Fernando: **trocar a senha do usuário homeassistant no UniFi** (foi escrita no chat) e atualizar na integração (Reconfigurar).
- [ ] Fernando: **reconectar a unidade Y: (\\192.168.2.22\config) no VOICESERVER** — caiu; sem ela não edito os pacotes. Pendente depois: trocar n1_rede "pendente_unifi" → status real no sensor Sentinela status.
- [x] ~~Controles perigosos do UniFi desabilitados no HA~~ (13/12): reiniciar, regenerar senha, portas e PoE (26 entidades). Mantido o PoE da porta HUB (Nano).
- [x] ~~Teste de reinício remoto do Nano pela porta HUB~~ (13/12, confirmado no local): PoE off 09:46 → on 09:48 → Zigbee de volta 09:51. Sentinela avisou PoE (66 s), volta e antena. Aprendizado: esperar ~30 s após o Zigbee voltar antes de comandar.
- [ ] Decidir (Fernando): manter ou desabilitar o botão "Ciclo de energia" da porta HUB e o liga/desliga das 4 redes Wi-Fi (desligar a VOICE AUTOMACAO derruba o Wi-Fi da automação). NÃO colocar em painel de cliente.
- [ ] **Paralelos piscam quando o Zigbee volta** (visto 13/12 09:51 na L.Sl.T.v.: ON/OFF 2x em 4 s). A sincronização principal+escravas lê estados velhos das teclas logo após a reconexão. Proposta: ignorar mudanças nos primeiros ~60 s após o Zigbee voltar e a transição de "indisponível". Aguardando ok do Fernando.
- [ ] **Porta HUB desligada às 09:27 de 13/12 sem autor identificado** (Zigbee fora 116 s). Comando veio da interface do HA com o usuário admin, logo após a integração UniFi carregar; não foi o Claude (sem comandos entre 09:18 e 09:39); Fernando não mexeu. Ações:
  - Fernando: criar um usuário admin separado para o Claude (ex.: voice.claude) com token próprio, para o registro separar Claude de pessoa.
  - Fernando: revisar/encerrar a sessão admin do IP externo 189.112.16.14 (Perfil → Segurança).
- [x] ~~Sentinela: painéis 10" e 4" removidos ou desligados~~ (13/12): PoE da porta < 0,3 W por 1 min (já existia; disparou P2 às 10:12:43 na retirada do 10") + NOVO: painel fora da rede no UniFi por 2 min (desligado/travado/retirado) → P2, com aviso de volta.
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
- [x] ~~Painel 10": logo VOICE como protecao de tela (5 min) e papel de parede do Android~~ (13/12 11:39; imagem em /config/www/voice-casa/voice-protecao.jpg)
- [ ] Antes de retirar o VOICESERVER: tirar device_tracker.voiceserver do Sentinela N1 e desativar/mover a tarefa semanal "Livro Blue View"
- [ ] Painel 10": barra branca "Casa" (cabecalho do HA, lupa + Assist) ainda aparece no topo da dashboard. Fernando quer SO a dashboard.
  - Feito 13/12 11:46: hide_header:true tambem no user_settings do "user blueview" (VOICE Casa e VOICE vitrine); backups em novo-cliente/ha/backup-dashboard-*.pre-hideheader.*.json
  - No PC (admin) o cabecalho some; no painel (USER BlueView, Fully) ainda nao confirmado / seguia aparecendo
  - Proximos passos: conferir no painel com adb (cache do WebView do Fully, versao do kiosk-mode carregada, usuario logado); alternativa: ?kiosk na Start URL do Fully
- [ ] Painel 10": luz traseira (LED) + MQTT embarcado do painel - descobrir como acionar (apps do fabricante "Multifunctionclock"/"smt-test"?) e expor no HA via MQTT. Precisa depuracao religada pelo Fernando.
- [ ] Painel 10": REATIVAR o Kiosk Mode do Fully - SO quando o Fernando pedir (13/12 12:08 ele desligou e pediu para nao reativar ainda, pode haver outras alteracoes). Ao reativar: Enable Kiosk Mode -> sair do Settings -> "Switch Kiosk Mode on?" YES -> Fully como Home padrao; conferir Home/Recentes/barra, 3 appops allow + appops write-settings, acessibilidade; depois desligar depuracao.
- [x] ~~Painel 10": MQTT embarcado + luz traseira~~ (13/12 12:30: conectado ao Mosquitto do HA com usuario mqtt_painel_living; light.painel_living_painel_living_rgb + backlight, temp/umid/distancia, door1/2, switch1/2; Fernando confirmou "tudo certo")
- [ ] Painel 10": renomear entidades MQTT para "Painel Living - ..." e decidir uso da luz traseira (fixa ou por presenca via sensor de distancia)
- [ ] Painel 10": depuracao (adb) ficou LIGADA e kiosk DESLIGADO a pedido do Fernando - desligar adb junto com a reativacao do kiosk
- [ ] Painel 4" (Suite Master): Device ID do Fully = 47e353d9-910d53c6 (para comprar a licenca PLUS)
- [x] ~~Painel 4": comprar licenca PLUS (Device ID 47e353d9-910d53c6) - marca d'agua aparece desde 13/12 12:37 (protecao de tela configurada)~~ (13/12, licenca ativa)
- [x] ~~Painel 4": kiosk + Fully como Home~~ (13/12 12:51)
- [x] ~~Painel 4": Fernando troca o PIN do kiosk~~ (13/12 12:53)
- [ ] Painel 4": REATIVAR o kiosk SO no final, quando o Fernando pedir (ele desativou em 13/12 12:53 apos trocar o PIN). Ao reativar: Enable Kiosk ON, sair das configuracoes, "Switch Kiosk Mode on?" YES, conferir Fully como Home; depois teste de reboot AVISADO e desligar a depuracao (adb). PIN fica com o Fernando.
- [ ] Closet (Suite Master): configurar +1 emissor I.R. (pedido do Fernando 13/12 12:55) - cadastrar no HA, aprender os codigos e ligar a dashboard; IR/acionamento so com ordem explicita do Fernando
- [x] ~~Painel 4" Suite Master (dashboard): ajustar o controlador do ar - o texto "TOQUE P/ DESLIGAR" fica em cima da barra/bolinha de arrastar (pedido do Fernando 13/12 12:56)~~ (13/12 13:19, card v1.2)
- [x] ~~Painel 4" Suite Master (dashboard): faltam pontos de iluminacao (hoje a aba Suite mostra so "Luz" e "Cortineiro") - levantar com o Fernando quais circuitos faltam e incluir (13/12 12:56)~~ (13/12 13:19, nomes do Fernando aplicados)
- [ ] Painel 4" Suite Master: vincular Pendente (switch.int_cab_esq_s_m_l1, Pend.S.M. Ausente) e Arandela (switch.int_cab_dir_s_m_l3) quando instalados; confirmar se o LED do Closet (Ld.Closet, int_clos_s_mm_l2) volta para a tela
- [ ] Configurar os televisores da Sala de TV, Suite Master e Suite 6 no HA e nas dashboards (pedido do Fernando 13/12 12:56) - ligar/desligar/acionar TV so com ordem explicita do Fernando
- [ ] Painel 4" Suite Master: revisar o toque dos botoes - ao clicar nao funcionou bem: 1a coluna/2a fileira nas abas Banheiro (Espelho) e Closet (Led do Roupeiro), e o botao do Flap da TV (aba Video). Suspeita: conflito do toque com o deslizar de pagina do voice-painel-card (pedido do Fernando 13/12 13:38). Testar com o Fernando, sem acionar sem ordem. -> CORRIGIDO no card v1.4 (13/12 13:41), falta o Fernando confirmar no painel.
- [ ] Emissores IR Zigbee OFFLINE apos reorganizacao do quadro (13/12): ar Sala TV, Sala Jantar, Suite Master, Suite 06, flap Suite Master, flap Suite 06 (desde 14:24-14:30) + ar Adega e Espaco Gourmet (desde 12:21). Checar energia/USB e religar; confirmar volta no Z2M. -> APOS REBOOT GERAL (13/12 16:10): voltaram ar sl tv, sl jan, s.m., s.06 e flap s.06; continuam offline flap Suite Master, ar Adega, ar Espaco Gourmet.
- [ ] Painel 10": apos queda de energia volta no launcher do Android (kiosk off = Home launcher3); resolve ao reativar o kiosk do 10" (quando o Fernando pedir).
