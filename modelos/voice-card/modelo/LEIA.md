# Pasta do modelo

Esta pasta é preenchida pelo exportador, rodando no PC VOICE (rede da casa):

```powershell
cd <pasta do repositório HASSIO>\modelos\voice-card
$env:HA_URL = "http://192.168.100.229:8123"     # o HA_TOKEN já está salvo no PC VOICE
node ferramentas/exportar.mjs --dashboard voice-casa --view voice-card
```

Depois de rodar, aparecem aqui:

| Arquivo | Para que serve |
|---|---|
| `dashboard-modelo.json` | A VOICE Card com as entidades da casa (o molde). |
| `mapa-entidades.exemplo.json` | Todas as entidades usadas, para preencher com as do cliente. |
| `entidades-da-casa.json` | Nome, cômodo e integração de cada entidade da casa. |
| `pre-requisitos.json` | Cards do Marketplace (com versão), recursos, temas e imagens que o cliente precisa. |
| `www/` | Cópia das imagens de `/local` (vão para `/config/www` do cliente, nos mesmos caminhos). |
| `temas/` | Temas usados pela dashboard. |

Sempre que a VOICE Card da casa mudar, rode o exportador de novo e salve no repositório.
