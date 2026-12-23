# Integrar o UniFi Network ao Home Assistant

- **Tipo:** acerto
- **Data:** 2026-12-23
- **Categoria:** rede/Wi-Fi
- **Versão do Home Assistant:** 2026.11.2
- **Hardware / integrações envolvidas:** UniFi Dream Router, 2 pontos de acesso U6 LR, UniFi Network 10.6.109, integração oficial UniFi Network
- **Status:** resolvido

## Contexto
Trazer para o Home Assistant de referência os roteadores, pontos de acesso, redes Wi-Fi e clientes do UniFi.

## O que aconteceu
A integração carregou e trouxe o roteador, os 2 pontos de acesso e as 2 redes Wi-Fi.
Durante a configuração, o log registrou uma vez:

```
Error connecting to the UniFi Network: ... /api/auth/login received 429: You've reached the login attempt limit
```

## Causa
- A integração precisa de um usuário **local** do UniFi. A conta da nuvem (ui.com) não funciona.
- O erro 429 é o limite de tentativas de login do próprio UniFi.

## Solução / configuração usada
1. No UniFi, em `https://<IP do console>`, abrir a tela de administradores e clicar em **Add New Person**.
2. Tipo **Admin**, ligar **Local Account Only** e dar acesso ao **Network**.
3. No Home Assistant: **Configurações > Dispositivos e serviços > Adicionar integração > UniFi Network**.
4. Host = IP do console, porta 443, usuário e senha locais, **Verificar SSL** desmarcado.

## Como replicar no cliente / como evitar
- [ ] Criar um usuário local só para o Home Assistant, nunca usar a conta do dono.
- [ ] Digitar a senha com calma. Se aparecer o erro 429, esperar alguns minutos antes de tentar de novo.
- [ ] Não estranhar os `device_tracker` de clientes desabilitados: habilitar só os que forem usados, como celulares para presença.
- [ ] Não pôr em painéis de uso diário os interruptores "Habilitado" das redes Wi-Fi nem os botões de reiniciar. Eles derrubam a rede de verdade.
- [ ] Revisar os redirecionamentos de porta: eles aparecem no HA como `switch` e mostram o que está exposto à internet.

## Referências
- https://www.home-assistant.io/integrations/unifi/
