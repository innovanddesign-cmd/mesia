# Sistema de Gestión Multicanal de Reservas para Hostelería

Primer avance del proyecto con PRD y desarrollo realizado en Google Antigravity

## Stack
- **Orquestación**: n8n self-hosted
- **BD + Realtime**: Supabase (PostgreSQL)
- **Frontend**: React + Vite → Netlify
- **Telefonía**: Twilio + Whisper (transcripción) + ElevenLabs (voz)
- **WhatsApp**: Meta Business API + n8n
- **QR/NFC**: qrcode.js + Web NFC API

## Fase 1 — Solo Reservas
Unificación de canales (WhatsApp, llamadas IA, email) + cover management visual + check-in automático QR/NFC.

## Arrancar MVP
```bash
cp .env.example .env   # rellenar credenciales
npm install
npm run dev
```
