# Blue View - Pendências do projeto
Atualizado em 12/12/2026. Marque [x] quando concluir e anote a data.

## Painéis (telas touch)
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
- [ ] N0/N1 Rede: integração UniFi Network.
  - Fernando:
    - lista dos equipamentos
    - usuário local `homeassistant`: definir se é Site Admin ou View Only
    - digitar a senha na integração
    - dizer se há câmeras (Protect)
- [ ] Vigia do vigia: confirmar se o HASSIO é o 192.168.100.229. Depois disso, plano de heartbeat para aprovação.
- [ ] Usuário MQTT "sentinela" somente leitura + ACL (o Fernando cria a senha).
- [ ] Ping dos painéis como prova de vida. Fica dispensado se a integração Fully for feita.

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
