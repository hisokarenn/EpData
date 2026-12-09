/** Utilitário dos arquivos de caso: roda o corpo, grava a evidência e reprova o teste Jest se o caso não passou. */
import { limpar, verificarServidor } from '../lib/epdata.mjs';
import { Registro } from '../lib/evidencia.mjs';

export async function executarCaso(caso, meta, corpo, { exigeServidor = true } = {}) {
  const reg = new Registro(caso, meta);
  try {
    let servidorOk = true;
    if (exigeServidor) {
      servidorOk = await reg.executar('Pré-condição: servidor da build candidata respondendo', async () => { await verificarServidor(); return true; }) === true;
    }
    if (servidorOk) await corpo(reg);
  } finally {
    await limpar();
    reg.salvar();
  }
  if (reg.status !== 'Aprovado') throw new Error(`${caso}: ${reg.status}\n${reg.resumoFalhas()}`);
}
