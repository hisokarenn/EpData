/**
 * Registro de evidências dos casos do Ciclo 4.
 * Cada execução grava evidencias/<CASO>/execucao-<data-hora>.json com ambiente, passos
 * (esperado x observado), status, defeitos e observações.
 *
 * Status do caso:
 *   Reprovado  – algum passo verificado não atendeu ao esperado;
 *   Bloqueado  – nenhum passo falhou, mas algum não pôde ser executado (pré-condição, dispositivo);
 *   Aprovado   – todos os passos executados e atendidos.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { BASE, CICLO, commit } from './epdata.mjs';

export class Registro {
  constructor(caso, { titulo, requisitos, prioridade, massa, esperado }) {
    this.d = {
      caso, titulo, requisitos, prioridade, massa_de_dados: massa, resultado_esperado: esperado,
      inicio: new Date().toISOString(), fim: null,
      ambiente: { api: BASE, build_commit: commit, node: process.version, servidor: `${os.type()} ${os.release()} ${process.arch}`,
        dispositivo: 'Nenhum (execução automática por API e inspeção do código do app)' },
      passos: [], status: null, resultado_obtido: '', defeitos: [], observacoes: [],
    };
  }

  /** Registra um passo verificado. Não interrompe o caso: os passos seguintes ainda rodam. */
  verificar(descricao, ok, observado, esperado) {
    this.d.passos.push({ descricao, esperado: esperado ?? null, observado: observado ?? null, status: ok ? 'Aprovado' : 'Reprovado' });
    return ok;
  }

  /** Passo que não pôde ser executado (motivo vai para a evidência). */
  bloquear(descricao, motivo) {
    this.d.passos.push({ descricao, esperado: null, observado: motivo, status: 'Bloqueado' });
  }

  /** Executa fn; um erro Bloqueado vira passo bloqueado, outro erro vira passo reprovado. */
  async executar(descricao, fn) {
    try { return await fn(); } catch (e) {
      this.d.passos.push({ descricao, esperado: null, observado: e.message, status: e.name === 'Bloqueado' ? 'Bloqueado' : 'Reprovado' });
      return undefined;
    }
  }

  defeito(...ids) { for (const id of ids) if (id && !this.d.defeitos.includes(id)) this.d.defeitos.push(id); }
  observar(texto) { this.d.observacoes.push(texto); }
  obtido(texto) { this.d.resultado_obtido = texto; }

  get status() {
    const st = this.d.passos.map((p) => p.status);
    if (st.includes('Reprovado')) return 'Reprovado';
    if (st.includes('Bloqueado') || st.length === 0) return 'Bloqueado';
    return 'Aprovado';
  }

  /** Grava a evidência e devolve o status. */
  salvar() {
    this.d.status = this.status;
    this.d.fim = new Date().toISOString();
    const dir = path.join(CICLO, 'evidencias', this.d.caso);
    fs.mkdirSync(dir, { recursive: true });
    const arq = path.join(dir, `execucao-${this.d.inicio.replace(/[:.]/g, '-')}.json`);
    fs.writeFileSync(arq, JSON.stringify(this.d, null, 2) + '\n', 'utf-8');
    // eslint-disable-next-line no-console
    console.log(`[${this.d.caso}] ${this.d.status} · ${path.relative(CICLO, arq)}`);
    return this.d.status;
  }

  /** Texto da falha para o Jest (vai para o JUnit). */
  resumoFalhas() {
    return this.d.passos.filter((p) => p.status !== 'Aprovado')
      .map((p) => `[${p.status}] ${p.descricao}: ${typeof p.observado === 'string' ? p.observado : JSON.stringify(p.observado)}`).join('\n');
  }
}
