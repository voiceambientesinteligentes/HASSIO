# Pasta do modelo

Preenchida pelo exportador, rodando no PC VOICE (rede da casa):

```powershell
cd <pasta do repositório HASSIO>\modelos\voice-casa
$env:HA_URL = "http://192.168.100.229:8123"     # o HA_TOKEN já está salvo no PC VOICE
node ferramentas/exportar.mjs --dashboard voice-casa --view casa
```

Depois copie a pasta inteira do card que o script indicar (ex.: `Z:\www\voice-casa`) para `www\`.

| Arquivo | Para que serve |
|---|---|
| `dashboard-modelo.json` | A VOICE Casa com as entidades da casa (o molde). |
| `www/` | Card JS próprio e renders dos cômodos (vão para `/config/www` do cliente). |
| `mapa-entidades.exemplo.json` | Todas as entidades (da dashboard e de dentro do card) para preencher. |
| `entidades-da-casa.json` | Nome, cômodo, integração e onde cada entidade aparece. |
| `pre-requisitos.json` | Card próprio, Marketplace, recursos, temas e arquivos necessários. |

Sempre que a VOICE Casa mudar, rode de novo e salve no repositório.
