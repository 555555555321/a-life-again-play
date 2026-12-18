const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const game = readFileSync(path.join(__dirname, '../game.js'),'utf8');
const text = readFileSync(path.join(__dirname, '../scenes.json'),'utf8');
const seed = text.match(/爸爸這個月薪水.*?四十五元。/)[0];
const amounts = seed.match(/[零一二三四五六七八九十百千萬]+元[。，]/g);
assert.equal(amounts.length,3);
const constants = game.match(/^const NO_(?:END|START) = .*/gm);
const code = constants.join('\n')+'\n'+game.slice(game.indexOf('function wrapLine('),game.indexOf('function splitOversizedSection('));
let runs = 0;
for(const step of [1,13.25,17,22]) {
  const context=vm.createContext({measureCtx:{measureText:s=>({width:step*s.length})}});
  vm.runInContext(code,context);
  for(let em=1;em<=40;em++){
    for(const passage of [seed,'公立幼稚園二千五百零一元，便當一個四十五元。','這份便當四十五元。','「四十五元」和「四十五元」。','走出門口。']){
      const lines = context.wrapLine(passage,step*em,'font');
      assert.equal(lines.join(''),passage);
      assert.ok(lines.every(line=>line.length>0&&line.length<=em));
      for (const amount of amounts) if(passage.includes(amount)&&amount.length<=em)
        assert.ok(lines.some(line=>line.includes(amount)),JSON.stringify({lines,amount,em}));
      runs++;
    }
  }
}
console.log(runs+' 組斷行通過');
