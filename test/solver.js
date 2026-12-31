// Testler için: sunucudaki gizli modül durumundan bir sonraki doğru hamleyi üretir.

import { shortestPath } from '../shared/mazes.js';
import { stroopAnswer } from '../shared/modules/stroop.js';
import { coolantAnswer } from '../shared/modules/coolant.js';
import { arrowAnswer } from '../shared/modules/arrows.js';
import { patchTarget } from '../shared/modules/patch.js';
import { gaugeAnswer } from '../shared/modules/gauges.js';
import { logicSolutions } from '../shared/modules/logic.js';
import { scalePicks } from '../shared/modules/scale.js';
import { nextStop } from '../shared/modules/elevator.js';
import { gearAnswer } from '../shared/modules/gears.js';
import { panelSolution } from '../shared/modules/lights.js';
import { walkPath, PATH_SIZE } from '../shared/modules/numpath.js';
import { circuitCurrent } from '../shared/modules/circuit.js';
import { twinPath } from '../shared/modules/twinmaze.js';

export function nextAction(type, s, e) {
  switch (type) {
    case 'wires':
      return { cut: s.solution };
    case 'switches': {
      const i = s.positions.findIndex((p, k) => p !== s.target[k]);
      return i >= 0 ? { toggle: i } : { submit: true };
    }
    case 'glyphs':
      return { press: s.order[s.pressed.length] };
    case 'maze':
      return { move: shortestPath(s.maze, s.pos, s.goal)[0] };
    case 'safe': {
      const target = s.combo[s.entered.length];
      return s.dial === target ? { enter: true } : { rotate: 1 };
    }
    case 'stroop':
      return { press: stroopAnswer(s.stage, s.current, e) };
    case 'tiles':
      return { press: s.tiles.findIndex((t, k) => t === s.target && !s.pressed.includes(k)) };
    case 'rhythm':
      return { press: true };
    case 'arrows':
      return { press: arrowAnswer(s.stage, s.dir, s.color, e) };
    case 'patch': {
      const p = s.plugs.findIndex((c, i) => s.links[i] === null || s.sockets[s.links[i]] !== patchTarget(c, e));
      return p >= 0 ? { connect: [p, s.sockets.indexOf(patchTarget(s.plugs[p], e))] } : { test: true };
    }
    case 'gauges':
      return { press: gaugeAnswer(s.values, e) };
    case 'cipher':
      return { press: s.options.indexOf(s.answer) };
    case 'homophones':
      return { press: s.current.buttons.indexOf(s.current.target) };
    case 'scale': {
      const want = scalePicks(s.total);
      const i = s.picked.findIndex((p, k) => p !== want[k]);
      return i >= 0 ? { toggle: i } : { weigh: true };
    }
    case 'elevator':
      return { press: nextStop(s) };
    case 'logic': {
      const want = logicSolutions(s.gates, s.lamp)[0];
      const i = s.inputs.findIndex((v, k) => v !== want[k]);
      return logicSolutions(s.gates, s.lamp).some((w) => w.every((v, k) => v === s.inputs[k])) ? { test: true } : { toggle: i };
    }
    case 'gears': {
      const a = gearAnswer(s, e);
      return { press: s.options.findIndex((o) => o.dir === a.dir && o.rpm === a.rpm) };
    }
    case 'lights': {
      const sol = panelSolution(s.cells, s.target);
      return sol.length ? { press: sol[0] } : { submit: true };
    }
    case 'numpath': {
      const { end } = walkPath(s.grid, s.start, s.steps, e);
      return { press: end.y * PATH_SIZE + end.x };
    }
    case 'codebreaker': {
      const i = s.guess.findIndex((g, k) => g !== s.code[k]);
      return i >= 0 ? { cycle: i } : { try: true };
    }
    case 'nonogram': {
      const i = s.cells.findIndex((v, k) => v !== s.target[k]);
      return i >= 0 ? { toggle: i } : { submit: true };
    }
    case 'circuit':
      return { press: s.options.indexOf(circuitCurrent(s, e)) };
    case 'twinmaze':
      return { move: twinPath(s, e)[0] };
    case 'verify':
      return { press: s.options.indexOf(s.answer) };
    case 'radio':
      return s.channel === s.answer ? { send: true } : { tune: 1 };
    case 'pressure':
      return { vent: true };
    case 'coolant':
      return { press: coolantAnswer(s.code) };
    case 'passphrase':
      return { press: s.options.indexOf(s.answer) };
    default:
      throw new Error('solver yok: ' + type);
  }
}
