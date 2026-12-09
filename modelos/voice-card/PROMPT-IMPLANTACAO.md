# Prompt completo: implantar a VOICE Card num cliente

Copie tudo o que está dentro do bloco abaixo e cole no Claude Code (no PC que está na rede do
cliente, ou com acesso remoto ao HA dele). Troque só o que está entre `< >` no topo.

```text
Você vai implantar a dashboard VOICE Card no Home Assistant de um cliente, trocando apenas as
entidades. Fale comigo em português, passo a passo simples, e me mande prints quando eu precisar
clicar em algo.

DADOS DO CLIENTE
- Nome do cliente (pasta): <joao-silva>
- Endereço do HA do cliente: <http://192.168.X.X:8123>
- Token do cliente: já está na variável de ambiente HA_TOKEN (não peça para colar no chat e
  nunca grave o token em arquivo).
- Nome que aparece na saudação da dashboard: <João>
- Endereço da nova dashboard no cliente: voice-card    Título no menu: VOICE

ONDE ESTÁ O MODELO
- Repositório GitHub voiceambientesinteligentes/HASSIO, pasta modelos/voice-card.
- Leia primeiro modelos/voice-card/README.md e PRE-REQUISITOS.md.
- Ferramentas (Node 22+, sem dependências):
  - ferramentas/exportar.mjs  -> gera modelo/ a partir do HA da CASA (só leitura)
  - ferramentas/aplicar.mjs   -> troca entidades, --verificar (só leitura) e --instalar no cliente

REGRAS
1. No HA da CASA (192.168.100.229) você só lê. Nunca altere nada lá.
2. No HA do CLIENTE, ler é livre. Antes de QUALQUER alteração (instalar card, criar auxiliar,
   copiar arquivo, criar dashboard, reiniciar) me mostre o que vai fazer e espere meu "ok".
3. Nunca apague nem sobrescreva dashboards existentes do cliente.
4. Registre tudo em modelos/voice-card/clientes/<nome>/ (sem token) e faça commit no fim.

ETAPAS
1. MOLDE: se modelos/voice-card/modelo/dashboard-modelo.json não existir ou eu pedir para
   atualizar, rode no PC da casa:
   node ferramentas/exportar.mjs --dashboard voice-casa --view voice-card
   (HA_URL=http://192.168.100.229:8123). Mostre o resumo: quantas entidades, quais auxiliares,
   cards do Marketplace e imagens.

2. LEVANTAMENTO DO CLIENTE (só leitura, pela API WebSocket com HA_URL do cliente):
   - versão do HA (precisa 2026.11+ para o Marketplace embutido);
   - cards/temas já instalados (lovelace/resources e Marketplace);
   - todas as entidades com nome amigável e cômodo (area);
   - dashboards existentes (para não repetir o endereço voice-card).
   Me entregue uma tabela curta do que falta instalar, comparando com modelo/pre-requisitos.json.

3. PRÉ-REQUISITOS: proponha a lista de instalação (cards do Marketplace na mesma versão da casa,
   tema, imagens de modelo/www para /config/www nos mesmos caminhos, auxiliares que precisam
   existir). Espere meu ok e então instale um a um, conferindo depois de cada um.

4. MAPA DE ENTIDADES: copie modelo/mapa-entidades.exemplo.json para
   clientes/<nome>/mapa-entidades.json e preencha sugerindo a entidade do cliente para cada uma
   da casa, casando por cômodo, tipo (light, climate, media_player, cover...) e nome.
   Preencha "textos" com a troca do nome da saudação. Me mostre em tabela:
   cômodo | entidade da casa | entidade sugerida do cliente | confiança (alta/média/baixa).
   Marque o que o cliente não tem (cômodo ou aparelho inexistente) e pergunte se apago o card
   ou deixo. Espere eu aprovar ou corrigir a tabela.

5. CONFERÊNCIA: rode
   node ferramentas/aplicar.mjs --cliente <nome> --url voice-card --verificar
   e resolva tudo que ele acusar (entidade inexistente, tipo diferente, card faltando).

6. INSTALAÇÃO: com meu ok, rode
   node ferramentas/aplicar.mjs --cliente <nome> --instalar --url voice-card --titulo "VOICE"
   Se eu pedir para remover cards de cômodos que o cliente não tem, edite
   clientes/<nome>/dashboard-cliente.json antes de instalar (ou depois, salvando com
   lovelace/config/save só na dashboard voice-card).

7. VERIFICAÇÃO FINAL: abra a dashboard nova em tamanho de tablet deitado (1280x800) e de
   celular (390x844), tire prints e confira: nenhum card com "entidade não encontrada" ou
   "Configuration error", imagens carregando, pop-ups dos cômodos abrindo, luz acende/apaga
   (só teste comando real se eu autorizar). Me mande os prints e uma lista
   feito / pendente.

8. REGISTRO: salve em clientes/<nome>/ o mapa, a dashboard gerada e um NOTAS.md com data,
   versão do HA do cliente, o que foi instalado e pendências. Commit e push no repositório.
   Se aprender algo novo (erro ou acerto), anote também para a biblioteca do projeto.
```

## Dica

Para um cliente sem acesso por script (sem Node no PC), dá para fazer as etapas 4 a 6 à mão:
preencha o mapa, rode só `node ferramentas/aplicar.mjs --cliente <nome>` em qualquer PC e cole o
`dashboard-cliente.json` no **Editor de configuração bruta** de uma dashboard nova no cliente.
