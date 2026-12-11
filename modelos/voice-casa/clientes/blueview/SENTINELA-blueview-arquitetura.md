# SENTINELA: Blue View
Arquitetura v0.1, rascunho de 11/12/2026. Aguarda os dados do UniFi e a validação do Fernando.

## 1. Missão
O Sentinela vigia a casa 24h. Ele faz quatro coisas, nesta ordem:
1. Detecta a falha antes do cliente.
2. Encontra a causa raiz, para não gerar 40 alertas de uma falha só.
3. Corrige sozinho o que for seguro.
4. Avisa a VOICE com o diagnóstico pronto.

Ele nunca aciona luzes, ar-condicionado ou som da casa sem autorização.

## 2. Hierarquia de dependência
Uma falha numa camada explica as falhas das camadas de cima. O Sentinela sempre alerta a camada mais baixa e silencia as dependentes.

```
N6  EXPERIÊNCIA      Painéis (Fully Kiosk) · App HA · VOICE Casa
        ▲
N5  LÓGICA           33 paralelos (principal↔V.) · 6 ares SmartIR · cenas · Music Assistant
        ▲
N4  CAMPO            41 interruptores Zigbee · 6 emissores IR · 3 SoundSmart · flap TV
        ▲
N3  BARRAMENTOS      Zigbee2MQTT no SMHUB Nano (coordenador, canal 25) · Mosquitto · LinkPlay/Wi-Fi
        ▲
N2  SERVIDOR         Home Assistant 192.168.2.22: CPU, RAM, disco, backups, add-ons (watchdog)
        ▲
N1  REDE LOCAL       UniFi Dream Router Ultra 192.168.2.1 · switches/APs (a levantar) · PoE
        ▲
N0  BASE             Internet (WAN) · energia
```

Exemplos de correlação:
| Sintoma observado | Causa raiz que o Sentinela reporta | O que fica silenciado |
|---|---|---|
| 41 interruptores indisponíveis | Z2M/Nano offline (N3) | os 41 alertas de N4 e os 33 paralelos de N5 |
| Spotify não toca + app remoto fora | Internet caiu (N0) | Music Assistant, Nabu Casa |
| 3 SoundSmart + Nano + painéis fora | AP ou switch PoE caiu (N1) | tudo pendurado nele |
| 1 interruptor indisponível | o próprio dispositivo (N4), com rota/LQI no alerta | o paralelo dele |

## 3. Fluxo de cada evento

```
DETECTAR → CONFIRMAR → CORRELACIONAR → CLASSIFICAR → AGIR → AVISAR → VERIFICAR → REGISTRAR
```

1. **Detectar:** mudança de estado, limiar ou ausência de sinal (heartbeat).
2. **Confirmar:** espera de confirmação (ex.: 2–5 min) para não alertar piscadas.
3. **Correlacionar:** sobe na hierarquia. Se o pai está em falha, o evento vira filho do incidente do pai.
4. **Classificar:** define a severidade (tabela 4).
5. **Agir:** autocorreção só se estiver na lista "Nível 1", com limite de tentativas.
6. **Avisar:** envia pelo canal da severidade, com causa, impacto, o que já foi tentado e o próximo passo.
7. **Verificar:** depois da ação, confirma se resolveu. Se não resolveu, escala um nível.
8. **Registrar:** grava no logbook e no relatório diário. O incidente só fecha com o retorno ao normal.

## 4. Severidade e canais
| Nível | Exemplo | Canal | Prazo |
|---|---|---|---|
| **P1 Crítico** | HA fora, Z2M fora, internet fora > 10 min, disco > 95% | push imediato VOICE + repetição a cada 30 min | agora |
| **P2 Alto** | AP/switch fora, 3+ dispositivos do mesmo cômodo fora, backup > 26 h | push VOICE | 1 h |
| **P3 Médio** | 1 interruptor fora > 15 min, LQI < 50, paralelo divergente | resumo a cada 4 h | mesmo dia |
| **P4 Info** | update disponível, emissor IR "indisponível" (falso positivo conhecido), reinício automático feito | relatório diário 08:00 | — |

## 5. Autocorreção (o que o Sentinela pode fazer sozinho)
**Nível 1: automático, com limite e log**
- Reiniciar add-on travado (Mosquitto, Music Assistant). O watchdog já faz; o Sentinela registra e escala se repetir.
- Reiniciar o Zigbee2MQTT via MQTT (bridge/request/restart): no máximo 1 vez por hora.
- Recarregar uma integração com erro (LinkPlay, Music Assistant, UniFi).
- Ciclar a porta PoE de AP/switch travado (UniFi): no máximo 1 vez por hora por porta. *Depende do usuário UniFi com Site Admin.*
- Backup extra se o último tiver mais de 26 h.
- **Re-sincronizar paralelo divergente** (aprovado pelo Fernando em 11/12): a principal manda, e as V. são alinhadas a ela. No máximo 3 vezes por grupo por hora; se continuar divergindo, vira alerta P3.

**Nível 2: só com OK do Fernando (o Sentinela pergunta pelo push com botão)**
- Reiniciar o Home Assistant.
- Reiniciar o Nano (SMHUB OS) ou o roteador.
- Qualquer coisa que acione luz, ar, som, flap ou cortina.

**Nunca**
- Mexer em portão, fechadura ou alarme.
- Apagar dados ou backups.
- Alterar configuração de rede ou de usuários.

## 6. O que será vigiado nesta casa
| Camada | Sinal | Fonte | Limiar |
|---|---|---|---|
| N0 | WAN up/down, latência, IP público | UniFi | queda > 2 min |
| N1 | gateway, APs, switches online; portas PoE; cliente desconhecido entrando | UniFi | offline > 2 min |
| N2 | CPU, RAM, disco, temperatura, uptime, backup, config check, updates | System Monitor + Supervisor | disco 80/95%, backup 26 h |
| N2 | heartbeat do próprio HA | **vigia externo** (item 7) | sem batida por 10 min |
| N3 | `zigbee2mqtt/bridge/state`, saúde do Z2M (`bridge/health`: uptime, memória, fila MQTT), Mosquitto | MQTT (usuário `sentinela` só leitura) | offline > 1 min; uptime zerado = reinício inesperado |
| N3 | **erros da antena** (`bridge/logging` nível error/warning: Timeout, MAC_NO_ACK, Delivery failed, No route): contados por dispositivo e por hora | MQTT | > 5 erros/h no mesmo dispositivo = P3; > 30 erros/h na rede = P2 |
| N3 | dispositivo "tagarela" (mensagens/min acima do normal) | MQTT | > 10 msg/min sustentado = P4 com sugestão de reduzir relato |
| N4 | disponibilidade de cada interruptor; LQI (sensores a habilitar); SoundSmart online | Z2M / LinkPlay | > 15 min |
| N5 | 33 paralelos: principal ≠ V. por > 30 s; automações de sync desligadas | HA | qualquer |
| N6 | painéis Fully Kiosk online, tela travada | Fully Kiosk (a integrar) | > 10 min |
| Seg. | login falho no HA, novo usuário/token, ban de IP | HA | qualquer |

## 7. Quem vigia o vigia
Se o HA cair, ele não consegue avisar que caiu. Por isso:
- O HA manda um **heartbeat** a cada 5 min para um ponto externo: o HA central da VOICE ou um serviço de "dead man's switch".
- Se o ponto externo ficar 10 min sem receber, gera um P1 "HA Blue View sem sinal".
- O roteador UniFi também enxerga o HA como cliente: segunda opinião.

## 8. Painel do Sentinela
Uma aba "Sentinela", só para a VOICE e oculta para o cliente:
- Semáforo por camada N0–N6 (verde, amarelo, vermelho)
- Incidentes abertos, com a causa raiz
- Últimas autocorreções
- Mapa Zigbee resumido: os 5 piores LQI
- Status dos 33 paralelos

## 9. Como será construído no HA
- `packages/voice_sentinela.yaml`: sensores de saúde por camada (template), grupos de dependência, automações de detecção, correlação e ação, e contadores de tentativas.
- `input_boolean.sentinela_manutencao`: silencia tudo durante visitas técnicas.
- Notificação: push no app HA do celular **Zenfold_Decorado_Blue** (`notify.mobile_app_zenfold_decorado_blue`), com botões "Autorizar / Ignorar". Definido pelo Fernando em 11/12.
- Registro: logbook + arquivo diário + relatório 08:00.

## 10. Pré-requisitos e pendências
1. UniFi: lista de equipamentos + usuário local `homeassistant` + integração UniFi Network (Fernando).
2. MQTT: usuário `sentinela` só leitura + ACL no Mosquitto.
2b. Vigia externo: HASSIO (aprovado pelo Fernando em 11/12; a confirmar se é o 192.168.100.229). Melhorar depois para ficar fora da rede local.
3. Habilitar os sensores de `linkquality` / `last_seen` do Z2M no HA.
4. Integrar os painéis Fully Kiosk.
5. ~~Canal de push~~: Zenfold_Decorado_Blue (definido).
6. Definir o ponto externo do heartbeat.
7. Validar com o Fernando a lista Nível 1 / Nível 2.
