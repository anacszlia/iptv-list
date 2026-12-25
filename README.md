# Guia SKY

App React Native (Expo) que mostra a programação atual dos canais da SKY Brasil e envia lembretes locais.

A SKY não oferece API pública de grade. O app baixa um guia XMLTV público, cruza com o lineup da SKY e calcula o que está no ar pelo horário do celular.

## Como rodar

```bash
npm install
npx expo start
```

Abra no Expo Go (Android/iOS) ou use `npx expo start --web`.

## O que o app faz

- Lista o que está passando agora, com o próximo programa
- Mostra a grade do dia por canal
- Busca por título, canal ou categoria
- Salva canais e programas favoritos
- Agenda notificação local antes do programa começar

O app não reproduz os canais. Ele funciona como guia e alerta.
