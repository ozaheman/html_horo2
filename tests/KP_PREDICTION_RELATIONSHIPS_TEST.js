const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const code = fs.readFileSync(__dirname + '/../src/predictions/kp/KP_prediction_15_significators_timing.js', 'utf8');
const cuspLords = Array.from({length:12}, (_,i)=>({subLord:i===6?'Mercury':i===10?'Saturn':'Jupiter'}));
const byPlanet = {
  Mercury:{houses:[8,7],star:'Venus',sub:'Mars'},
  Saturn:{houses:[3,4],star:'Moon',sub:'Jupiter'},
  Jupiter:{houses:[2,5],star:'Sun',sub:'Mercury'}
};
const context = {
  console,
  Date,
  document:{getElementById:()=>null,createElement:()=>({}),head:{appendChild:()=>{}}},
  window:{KP_PREDICTION_13:{analyzeLive:()=>({cuspLords,byPlanet,method:'Placidus',ayanamsa:'Lahiri'})},VIMSH:[]}
};
vm.runInNewContext(code, context);
const html=context.window.KP_PREDICTION_15.renderForPanel({now:new Date('2026-12-14T00:00:00Z'),vimsh:[]});
assert(html.includes('Relationships & betrayal analysis'));
assert(html.includes('kp15RelationshipSelect'));
assert(html.includes('Video 18 flag'));
assert(html.includes('11th-house CSL'));
assert(html.includes('Younger siblings / neighbours'));
context.window.KP15_STATE={data:{cuspLords,byPlanet},tree:[],now:new Date('2026-12-14T00:00:00Z'),transit:null};
assert.strictEqual(typeof context.window.KP15_selectRelationship,'function');
console.log('KP Relationship Analysis tests passed');
