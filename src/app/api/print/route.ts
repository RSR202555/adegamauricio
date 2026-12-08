import { NextRequest, NextResponse } from 'next/server';
import { execFile } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { createClient } from '@/lib/supabase/server';
import { generatePlainTextReceipt, ReceiptData } from '@/components/ThermalReceipt';

function toReceiptData(body: Record<string, any>): ReceiptData {
  if (body.type === 'ORDER_PRODUCTION' && body.data) {
    const order = body.data;
    const items = Array.isArray(order.items) ? order.items : [];
    const total = Number(order.total_amount || 0);
    return {
      id: String(order.order_number || order.id || '000001'),
      date: order.created_at || new Date().toISOString(),
      companyTradeName: 'ADEGA DE MAURICIO',
      companyName: 'Adega e Depósito Mauricio Ltda',
      companyAddress: 'Rua Nova Do Campo, Ao Lado Da Quadra Mimoso, BA',
      companyPhone: '(71) 98103-8699',
      items: items.map((i: any) => ({
        name: i.product_name || i.name || 'Produto',
        quantity: Number(i.quantity || 1),
        unitPrice: Number(i.unit_price || i.unitPrice || 0),
        totalPrice: Number(i.total_price || i.totalPrice || 0),
      })),
      subtotal: total,
      totalFinal: total,
      paymentMethod: `${order.destination_type || 'MESA'} ${order.table_number || ''}`.trim(),
      customerName: order.customer_name || undefined,
      operatorName: order.waiter_name || 'Garçom',
    };
  }
  return (body.data || body) as ReceiptData;
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Não autorizado. Faça login primeiro.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const agentToken = (process.env.PRINTER_AGENT_TOKEN || '').trim();
    const configuredAgentUrl = (process.env.PRINTER_AGENT_URL || '').trim().replace(/\/+$/, '');
    const agentUrl = configuredAgentUrl || (process.env.VERCEL ? '' : 'http://127.0.0.1:9123');

    // 1. Tenta enviar para o agente local/remoto autenticado via variável de ambiente privada
    if (agentUrl && agentToken) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 1500);

        const agentRes = await fetch(`${agentUrl}/print`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${agentToken}`,
          },
          body: JSON.stringify(body),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        const agentData = await agentRes.json().catch(() => null);
        if (agentRes.ok && agentData?.success !== false) {
          return NextResponse.json(
            agentData || {
              success: true,
              message: 'Documento enviado ao agente de impressão!',
              timestamp: new Date().toISOString(),
            }
          );
        }

        if (agentRes.status === 401 || agentRes.status === 403) {
          console.error('[API /api/print] Falha de autenticação com o agente de impressão (verifique PRINTER_AGENT_TOKEN).');
        }
      } catch {
        // Agente indisponível; segue para fallback local se aplicável
      }
    }

    // Em ambiente serverless Linux (ex.: Vercel) sem agente acessível, sinaliza para fallback do navegador
    if (process.platform !== 'win32') {
      return NextResponse.json(
        { success: false, error: 'Agente de impressão não alcançável neste ambiente.' },
        { status: 503 }
      );
    }

    // 2. Fallback local no Windows via spooler RAW (print-raw.ps1)
    const receiptData = toReceiptData(body);
    const targetPrinter = body.printerName || process.env.PRINTER_NAME || 'POS-80(copy of 3)';
    const text = generatePlainTextReceipt(receiptData);
    const tempFile = path.join(os.tmpdir(), `receipt_${Date.now()}.txt`);

    fs.writeFileSync(tempFile, text, { encoding: 'utf-8' });

    const scriptPath = path.resolve(process.cwd(), 'scripts', 'print-raw.ps1');

    await new Promise((resolve, reject) => {
      execFile(
        'powershell',
        ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', scriptPath, '-PrinterName', targetPrinter, '-FilePath', tempFile],
        (err, stdout, stderr) => {
          try { fs.unlinkSync(tempFile); } catch {}
          if (err) {
            console.error('[API /api/print] Erro ao imprimir RAW no Windows:', err.message, stderr);
            reject(new Error(stderr || err.message));
          } else {
            console.log('[API /api/print] Cupom RAW enviado com sucesso:', stdout.trim());
            resolve(stdout);
          }
        }
      );
    });

    return NextResponse.json({
      success: true,
      message: `Cupom enviado via spooler RAW para ${targetPrinter}!`,
      timestamp: new Date().toISOString()
    });
  } catch (err: any) {
    console.error('[API /api/print] Erro interno:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Falha ao processar impressão direta' },
      { status: 500 }
    );
  }
}
