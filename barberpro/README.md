# BarberPro

BarberPro é um piloto de gestão de barbearia desenvolvido com React e Vite.

## Funcionalidades

- Dashboard com indicadores persistidos
- Agenda semanal e diária
- Gestão de clientes, barbeiros e serviços
- Histórico de pagamentos e campanhas
- Horários de funcionamento
- Dados guardados localmente no navegador

## Executar localmente

```bash
npm install
npm run dev
```

## Validar

```bash
npm run lint
npm run build
```

## Armazenamento

Nesta versão piloto, os dados são guardados no `localStorage` sob a chave `barberpro:*`. Não existem autenticação, banco de dados compartilhado ou sincronização entre dispositivos.
