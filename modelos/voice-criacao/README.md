# VOICE · Criação (v1.0) — "a casa que fala"

Primeiro visual da VOICE feito **sem referência externa**. A ideia não é um painel de botões e ícones:
é a casa se descrevendo numa frase, e a própria frase é o controle.

## As três ideias

1. **Frase viva.** "Boa noite, Fernando. No Living, *luz a 46%*, o ar *resfriando a 22°* e *Bossa Nova Lounge* tocando."
   Cada palavra colorida é um controle: toque em *luz a 46%* e aparece o fio para dimerizar; em *resfriando a 22°*
   ajusta temperatura e modo; no nome da música pausa e muda o volume; em *6 luzes acesas* apaga a casa inteira;
   no nome do ambiente abre o ambiente, que ganha a frase dele ("A luz está assim: sanca em 62%, spots em 45%…").
2. **Constelação da casa.** Cada ambiente é uma estrela: o brilho é a luz, o halo azul tracejado é o ar ligado,
   as ondas lilás são a música. Ambientes da mesma zona (social, íntima, serviço) ficam ligados por linhas.
3. **Linha do dia.** Uma faixa com o céu das 24 h, o "agora" (sol de dia, lua à noite) e as cenas no horário em
   que costumam acontecer (Bom dia 06:45, Chegar 18:30, Jantar, Cinema, Dormir). Toque na cena para rodar.

Mais: o **fundo acompanha o céu real** (madrugada, amanhecer, dia claro, pôr do sol, noite) e o texto inverte de cor
de dia; **cor tem significado** (âmbar = luz, azul = ar, lilás = som, coral = cena); **nenhum ícone**, só tipografia
(Fraunces + Inter); e a linha **"Fale com a casa"** manda o texto para o Assist do próprio Home Assistant.

## Prints

| | |
|---|---|
| ![](prints/1-casa-noite.jpg) | ![](prints/2-living-dia-luz.jpg) |
| ![](prints/3-tablet-entardecer-ar.jpg) | ![](prints/4-falar-com-a-casa.jpg) |
| ![](prints/5-celular-noite.jpg) | ![](prints/6-celular-dia-living.jpg) |

## Mesma configuração da VOICE Casa v8 / VOICE Soft

`custom:voice-criacao-card` aceita a mesma config (`rooms`, `lights`, `climate`/`climates`, `media`, `extras`, `scenes`).
Opções novas, todas opcionais:

- `weather: weather.casa` → frase "Lá fora, 23° e céu limpo."
- `scenes[].at: "20:00"` → posição da cena na linha do dia (sem isso, adivinha pelo nome).
- `rooms[].article: no | na` → "No Living" / "Na Suíte" (sem isso, adivinha pelo nome).
- `sky: auto | day | night` → fundo pelo horário (padrão) ou fixo.
- `assist: false` → esconde a linha "Fale com a casa".
- `demo: true | false` → entidade que não existe vira demonstração (selo "DEMONSTRAÇÃO"). Cliente real: `false`.

## Arquivos

- `www/voice-criacao/voice-criacao-card.js` → copiar para `/config/www/voice-criacao/`.
- Recurso: `/local/voice-criacao/voice-criacao-card.js?v=1.0` (JavaScript module).
- `dashboard-demo.json` → dashboard de demonstração (7 ambientes falsos), endereço sugerido `voice-criacao`.

Ainda não instalado no HA da casa (aguardando o OK do Fernando).
