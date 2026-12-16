// main.js: boots Mirror Market and honours shareable demo links such as
// ?demo=1&scene=4&found=7&mode=blitz&time=64 (also screen=map or screen=win).
import { MirrorMarketGame } from './game.js';

const game = new MirrorMarketGame();
const params = new URLSearchParams(window.location.search);
if (params.has('demo')) {
  game.applyDemo({
    scene: Number(params.get('scene') || 0),
    found: Number(params.get('found') || 0),
    mode: params.get('mode') || 'tour',
    time: params.has('time') ? Number(params.get('time')) : null,
    screen: params.get('screen') || 'play',
  });
}
window.mirrorMarket = game;
