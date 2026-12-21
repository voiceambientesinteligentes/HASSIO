# VOICE · Criação (v1.1) — "a casa que fala"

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

## v1.1: efeitos e fontes

Efeitos inspirados nos componentes do **Magic UI** (magicui.design, licença MIT), reescritos em JavaScript puro
(o Magic UI é React; o Lovelace não usa React):

- **Aurora Text**: o nome do morador com degradê animado nas cores da casa.
- **Blur Fade / Text Animate**: ao abrir a casa ou um ambiente, a frase entra palavra por palavra, desfocando para o nítido.
- **Number Ticker**: as porcentagens e graus contam do zero até o valor.
- **Magic Card**: uma luz suave segue o mouse/dedo pela tela e dentro do balão.
- **Border Beam**: um feixe de luz corre pela borda do balão de ajuste.
- **Animated Beam**: luz corre pelas linhas da constelação entre ambientes acesos.
- **Orbiting Circles**: no ambiente aberto, cada ponto de luz orbita a estrela (brilho = intensidade).
- **Ripple**: onda ao tocar numa estrela. **Sparkles Text**: brilhos na cena que acabou de rodar.
- **Meteors** e estrelas piscando à noite; **Light Rays** (raios de sol) de dia; **Shine Border** no selo.
- `effects: false` desliga tudo (tablet fraco); quem usa "reduzir movimento" no aparelho também fica sem animação.

**Fontes do Google**: botão **"Aa"** no topo troca entre 5 pares (fica salvo no aparelho):
editorial (Fraunces + Inter), elegante (Cormorant Garamond + Manrope), moderno (Instrument Serif + Space Grotesk),
classico (Playfair Display + Plus Jakarta Sans), suave (DM Serif Display + Outfit). Na config: `fonts: elegante`, ou
qualquer família do Google Fonts com `font_serif: "Bodoni Moda"` e `font_sans: "Sora"`.

## Prints

| | |
|---|---|
| ![](prints/1-casa-noite.jpg) | ![](prints/2-living-dia-luz.jpg) |
| ![](prints/3-tablet-entardecer-ar.jpg) | ![](prints/4-falar-com-a-casa.jpg) |
| ![](prints/5-celular-noite.jpg) | ![](prints/6-celular-dia-living.jpg) |
| ![](prints/7-v11-noite-efeitos.jpg) | ![](prints/8-v11-living-orbita.jpg) |
| ![](prints/9-v11-dia-elegante.jpg) | ![](prints/10-v11-moderno-cena.jpg) |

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
- Recurso: `/local/voice-criacao/voice-criacao-card.js?v=1.1.2` (JavaScript module).
- `dashboard-demo.json` → dashboard de demonstração (7 ambientes falsos), endereço sugerido `voice-criacao`.

Instalado no HA da casa: dashboard /voice-criacao (demonstração).
