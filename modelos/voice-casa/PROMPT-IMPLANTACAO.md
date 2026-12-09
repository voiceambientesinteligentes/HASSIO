# Prompt completo: implantar a VOICE Casa num cliente

Copie tudo o que está dentro do bloco abaixo e cole no Claude Code (no PC que está na rede do
cliente, ou com acesso ao HA dele). Troque só o que está entre `< >` no topo.

```text
Você vai implantar a dashboard VOICE Casa (card JS próprio, a tela com render do cômodo, três
botões giratórios Luz/Clima/Volume, pontos de luz com sliders, modo do ar e player Som Invisible)
no Home Assistant de um cliente, trocando as entidades. Fale comigo em português, passo a passo
simples, e me mande prints quando eu precisar clicar em algo.

DADOS DO CLIENTE
- Nome do cliente (pasta): <joao-silva>
- Endereço do HA do cliente: <http://192.168.X.X:8123>
- Token do cliente: já está na variável de ambiente HA_TOKEN (não peça para colar no chat e
  nunca grave o token em arquivo).
- Nome da saudação: <João>
- Cômodos do cliente e o que tem em cada um (se eu souber): <Living: 3 dimmers, ar, som; ...>
- Renders/fotos do cliente: <pasta ou "usar os da casa por enquanto">
- Endereço da nova dashboard no cliente: voice-casa    Título no menu: VOICE

ONDE ESTÁ O MODELO
- Repositório GitHub voiceambientesinteligentes/HASSIO, pasta modelos/voice-casa.
- Leia primeiro modelos/voice-casa/README.md e PRE-REQUISITOS.md.
- Ferramentas (Node 22+, sem dependências):
  - ferramentas/exportar.mjs -> gera modelo/ a partir do HA da CASA (só leitura), incluindo o
    card JS e as entidades que estão dentro do código
  - ferramentas/aplicar.mjs  -> troca entidades na dashboard e no card, --verificar (só leitura)
    e --instalar (cadastra o card e cria a dashboard nova)

REGRAS
1. No HA da CASA (192.168.100.229) você só lê. Nunca altere nada lá, principalmente a VOICE Casa.
2. No HA do CLIENTE, ler é livre. Antes de QUALQUER alteração (instalar item do Marketplace,
   criar auxiliar, copiar arquivo, cadastrar recurso, criar dashboard, reiniciar) me mostre o que
   vai fazer e espere meu "ok".
3. Nunca apague nem sobrescreva dashboards existentes do cliente.
4. Registre tudo em modelos/voice-casa/clientes/<nome>/ (sem token) e faça commit no fim.

ETAPAS
1. MOLDE: se modelos/voice-casa/modelo/dashboard-modelo.json não existir, ou eu pedir para
   atualizar, rode no PC da casa:
   node ferramentas/exportar.mjs --dashboard voice-casa --view casa   (HA_URL=http://192.168.100.229:8123)
   e copie a pasta inteira do card que ele indicar (Z:\www\...) para modelo\www\.
   Me mostre o resumo: card próprio, quantas entidades (na dashboard e no código), cômodos,
   renders e itens do Marketplace.
   Se ele avisar que o card usa dados falsos internos ou que os cômodos estão fixos no código:
   PARE e me proponha adaptar o card (uma vez só) para receber cômodos e entidades pela
   configuração do card (YAML), mantendo o visual idêntico. Faça numa cópia, nunca no arquivo
   que a VOICE Casa da casa usa.

2. LEVANTAMENTO DO CLIENTE (só leitura, API WebSocket com HA_URL do cliente):
   versão do HA (2026.11+), recursos e itens do Marketplace instalados, áreas (cômodos) e todas as
   entidades com nome e área, dashboards existentes (para não repetir voice-casa).
   Me entregue uma tabela curta do que falta, comparando com modelo/pre-requisitos.json.

3. PRÉ-REQUISITOS: proponha a lista de instalação (Marketplace, auxiliares, Samba share se não
   houver). Espere meu ok e instale um a um, conferindo depois de cada um.

4. CÔMODOS E MAPA DE ENTIDADES: monte a lista de cômodos do cliente a partir das áreas dele.
   Copie modelo/mapa-entidades.exemplo.json para clientes/<nome>/mapa-entidades.json e sugira a
   entidade do cliente para cada uma da casa, casando por cômodo e tipo (luz dimerizável para os
   pontos de luz, climate para o ar, media_player para o som). Preencha "textos" com o nome da
   saudação. Me mostre em tabela:
   cômodo | ponto | entidade da casa | entidade sugerida do cliente | confiança.
   Cômodos que o cliente tem e a casa não, ou o contrário: proponha incluir/remover na
   configuração do card. Espere eu aprovar a tabela.

5. RENDERS: se eu passar fotos do cliente, coloque em clientes/<nome>/www/ com o mesmo nome dos
   renders da casa para cada cômodo (ou novos nomes, se o cômodo for novo).

6. CONFERÊNCIA: rode node ferramentas/aplicar.mjs --cliente <nome> --url voice-casa --verificar
   e resolva tudo que ele acusar.

7. INSTALAÇÃO: com meu ok, copie clientes/<nome>/www/ para /config/www do cliente (Samba) e rode
   node ferramentas/aplicar.mjs --cliente <nome> --instalar --url voice-casa --titulo "VOICE"

8. VERIFICAÇÃO FINAL: abra /voice-casa em tablet deitado (1280x800) e celular (390x844), com
   Ctrl+F5, tire prints e confira: mosaico com todos os cômodos, render escurecendo com a luz
   apagada, botões giratórios mostrando os valores reais, sliders dos pontos de luz, modo do ar,
   player do som, nenhum erro de "entidade não encontrada". Só teste comando real (acender luz,
   mudar ar) se eu autorizar. Me mande os prints e uma lista feito / pendente.

9. REGISTRO: salve em clientes/<nome>/ o mapa, a dashboard, o www gerado e um NOTAS.md com data,
   versão do HA do cliente, o que foi instalado e pendências. Commit e push.
   Se aprender algo novo (erro ou acerto), anote para a biblioteca do projeto.
```
