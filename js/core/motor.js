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

  /** Escolhe um lance para jogar, no nível pedido (0 a 20). */
  jogar(fen, { nivel = 20, movetime = 600 } = {}) {
    return enfileirar(() => buscar([`setoption name Skill Level value ${nivel}`, `position fen ${fen}`, `go movetime ${movetime}`]));
  },

  /** Interrompe a busca em andamento (por exemplo, ao sair da página). */
  parar() { if (worker && ouvinte) send('stop'); },
};

/** 'e2e4' ou 'e7e8q' -> { from, to, promotion } */
export const uci = m => ({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] || undefined });
