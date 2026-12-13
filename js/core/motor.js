// Motor de xadrez Stockfish (GPL-3, em vendor/stockfish), rodando num Web Worker.
// Os pedidos entram numa fila: um de cada vez, na ordem em que chegaram.
const URL_MOTOR = 'vendor/stockfish/stockfish-19-lite-single.js';

let worker = null;
let ready = null;
let fila = Promise.resolve();
let ouvinte = null;

function iniciar() {
  if (ready) return ready;
  ready = new Promise((resolve, reject) => {
    try { worker = new Worker(URL_MOTOR); } catch (e) { reject(new Error('Este navegador não consegue rodar o motor de xadrez.')); return; }
    const timer = setTimeout(() => reject(new Error('O motor de xadrez demorou demais para carregar. Recarregue a página.')), 30000);
    worker.onerror = () => { clearTimeout(timer); reject(new Error('Não foi possível carregar o motor de xadrez.')); };
    worker.onmessage = e => {
      const line = String(e.data);
      if (line === 'readyok') { clearTimeout(timer); worker.onmessage = ev => ouvinte?.(String(ev.data)); resolve(); }
    };
    worker.postMessage('uci');
    worker.postMessage('isready');
  });
  ready.catch(() => { ready = null; worker?.terminate(); worker = null; });
  return ready;
}

const send = cmd => worker.postMessage(cmd);

/** Envia comandos e junta as linhas até `bestmove`. */
function buscar(cmds) {
  return new Promise(resolve => {
    const info = {};
    ouvinte = line => {
      if (line.startsWith('info') && / pv /.test(line) && !/ multipv [2-9]/.test(line)) {
        const mate = line.match(/score mate (-?\d+)/);
        const cp = line.match(/score cp (-?\d+)/);
        info.mate = mate ? Number(mate[1]) : null;
        info.cp = cp ? Number(cp[1]) : null;
        info.pv = line.split(' pv ')[1].trim().split(' ');
        info.depth = Number(line.match(/ depth (\d+)/)?.[1] ?? 0);
      } else if (line.startsWith('bestmove')) {
        ouvinte = null;
        const best = line.split(' ')[1];
        resolve({ ...info, best: best && best !== '(none)' ? best : null });
      }
    };
    cmds.forEach(send);
  });
}

/**
 * Como buscar, mas guarda cada linha do MultiPV: [{ move, mate, cp }].
 * Devolve a rodada mais funda em que todas as respostas foram avaliadas,
 * para comparar notas da mesma profundidade (o limite de tempo pode cortar a última rodada).
 */
function buscarTodos(cmds) {
  return new Promise(resolve => {
    const porProf = new Map(); // profundidade -> (lance -> nota): o mesmo lance pode trocar de posição na lista
    ouvinte = line => {
      if (line.startsWith('info') && / pv /.test(line) && !/ (lower|upper)bound/.test(line)) {
        const d = Number(line.match(/ depth (\d+)/)?.[1] ?? 0);
        const mate = line.match(/score mate (-?\d+)/);
        const cp = line.match(/score cp (-?\d+)/);
        const move = line.split(' pv ')[1].trim().split(' ')[0];
        if (!porProf.has(d)) porProf.set(d, new Map());
        porProf.get(d).set(move, { move, mate: mate ? Number(mate[1]) : null, cp: cp ? Number(cp[1]) : null });
      } else if (line.startsWith('bestmove')) {
        ouvinte = null;
        send('setoption name MultiPV value 1');
        const rodadas = [...porProf].map(([d, l]) => [d, [...l.values()]]);
        const total = Math.max(0, ...rodadas.map(([, l]) => l.length));
        const completa = rodadas.filter(([, l]) => l.length === total).sort((a, b) => b[0] - a[0])[0];
        resolve(completa ? completa[1] : []);
      }
    };
    cmds.forEach(send);
  });
}

function enfileirar(tarefa) {
  const p = fila.then(() => iniciar()).then(tarefa);
  fila = p.catch(() => {});
  return p;
}

export const motor = {
  /** Carrega o motor (para mostrar o estado de carregamento antes do primeiro uso). */
  preparar: () => iniciar(),

  /**
   * Analisa a posição. Devolve { best, mate, cp, pv, depth }.
   * mate > 0: o lado da vez dá mate em N; mate < 0: leva mate em N.
   */
  analisar(fen, { depth, movetime, nodes } = {}) {
    const go = depth ? `go depth ${depth}` : nodes ? `go nodes ${nodes}` : `go movetime ${movetime ?? 500}`;
    return enfileirar(() => buscar(['setoption name Skill Level value 20', 'ucinewgame', `position fen ${fen}`, go]));
  },

  /**
   * Avalia todas as respostas da posição (até `linhas`), cada uma com a sua nota.
   * Serve para o lado que está perdendo escolher a defesa mais longa.
   */
  analisarTodos(fen, { depth = 20, linhas = 8, movetime } = {}) {
    return enfileirar(() => buscarTodos(['setoption name Skill Level value 20', `setoption name MultiPV value ${linhas}`, 'ucinewgame', `position fen ${fen}`, `go depth ${depth}${movetime ? ` movetime ${movetime}` : ''}`]));
  },

  /** Escolhe um lance para jogar, no nível pedido (0 a 20). */
  jogar(fen, { nivel = 20, movetime = 600 } = {}) {
    return enfileirar(() => buscar([`setoption name Skill Level value ${nivel}`, `position fen ${fen}`, `go movetime ${movetime}`]));
  },

  /** Interrompe a busca em andamento (por exemplo, ao sair da página). */
  parar() { if (worker && ouvinte) send('stop'); },
};

/** 'e2e4' ou 'e7e8q' -> { from, to, promotion } */
export const uci = m => ({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] || undefined });
