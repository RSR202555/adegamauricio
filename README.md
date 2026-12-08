# 🍷 ADEGA MAURI — Sistema Integrado de Gestão, PDV, Comandas e Atendimento Mobile

Bem-vindo ao sistema de gestão comercial e operacional da **ADEGA MAURI**. Este projeto foi desenvolvido sob arquitetura moderna com **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase (PostgreSQL 15)**, além de suporte nativo a leitores de código de barras USB, PWA Mobile para atendentes e impressão térmica ESC/POS não fiscal (58mm e 80mm).

---

## 🚀 1. Funcionalidades Principais

### 🖥️ Painel Administrativo & Operação Web (`/dashboard`)
- **Dashboard Executivo**: Faturamento em tempo real, ticket médio diário, monitoramento de mesas ativas e alertas de produtos com estoque crítico.
- **PDV Desktop Rápido (`/pdv`)**:
  - Leitor de código de barras USB com foco contínuo e suporte a digitação de SKU/Código.
  - Teclas de atalho e interface ultra-rápida.
  - Cálculo automático de troco e descontos.
  - Pagamentos múltiplos (Dinheiro, PIX, Débito, Crédito).
  - Emissão de comprovante não fiscal para impressora térmica.
- **Controle de Caixa Financeiro (`/caixa`)**:
  - Abertura de turno com fundo de troco configurável.
  - Lançamento de sangrias de segurança e suprimentos com justificativa.
  - Fechamento cego de sessão com conferência e apuração de sobras/faltas na gaveta.
- **Central de Pedidos em Tempo Real (`/pedidos`)**:
  - Recepção automática e instantânea (Supabase Realtime) dos pedidos enviados pelos atendentes.
  - Sinal sonoro (*beep*) e alertas visuais de novos pedidos.
  - Confirmação com baixa atômica de estoque e atualização automática de comanda/mesa.
  - Impressão direta de comanda para cozinha/balcão.
- **Mesas & Comandas Digitais (`/comandas`)**:
  - Controle de consumo por comanda numerada ou mesas físicas no salão.
  - Fechamento parcial e encerramento com recebimento unificado.
- **Catálogo de Produtos (`/produtos`)**:
  - Cadastro com código de barras, SKU, preço de custo, preço de venda, margem de lucro e estoque mínimo de alerta.
- **Auditoria de Estoque (`/estoque`)**:
  - Histórico completo de movimentações (Entradas por compra, Saídas por venda, Perdas/Quebras e Ajustes físicos).
  - Bloqueio contra saldo negativo por consistência no banco de dados.
- **Relatórios & Exportação (`/relatorios`)**:
  - Faturamento consolidado por período, detalhamento por método de pagamento e exportação em planilha `.csv`.

---

### 📱 Aplicativo Mobile dos Garçons / PWA (`/atendimento`)
- Interface touch mobile responsiva otimizada para smartphones de qualquer tamanho.
- Identificação do atendente / garçom.
- Seleção visual de destino: **Mesa**, **Comanda** ou **Balcão**.
- Catálogo de bebidas e itens por categorias com busca instantânea.
- Observações personalizadas por item (ex.: *"bem gelada"*, *"sem gelo"*, *"copo descartável"*).
- Envio instantâneo para o caixa sem necessidade de papel.

---

### 🖨️ Agente Local de Impressão Térmica ESC/POS (`printer-agent/agent.js`)
Para impressoras térmicas conectadas via USB ou Rede local (Daruma, Bematech, Epson, Elgin, etc.):
- Executado localmente via Node.js na porta `9123`.
- Formatação ESC/POS automática com guilhotina e corte de papel.
- Fallback automático para `window.print()` do navegador quando o agente local não estiver em execução.


