// What each skill's damage grows with: A attack, M power (magic), V life. Two or three letters share it. Q W E R, in that order.
const BY: Record<string, string> = {
  bombardino: 'A A A A', tung: 'AV AV AV AV', orcalero: 'AMV AV AV AMV', cappuccino: 'A A A A', combination: 'AM M M M', vaca: 'M M M M', dragons: 'AMV AV AV AMV', nuclearo: 'MV MV MV MV', piccione: 'AM A A A', garama: 'MV MV MV MV',
  lirili: 'V MV MV MV', tralalero: 'A A A A', footera: 'AV AV AV AV', sammyni: 'M M M M', cocofanto: 'V V V V', graipussi: 'M M M M', plantbros: 'AM A AM AM', draculino: 'A AM A AM', sahurcomb: 'V MV V V', seis7: 'M M M M',
  tatata: 'AV AMV AMV AV', glorbo: 'AV AV AV AV', aipigeon: 'A A AM A', treaters: 'A A AM AM', gattino: 'MV V MV MV', celularcini: 'M M M M', skeletonini: 'A A AM AM', rexino: 'M M M M', odin: 'AV A AV AV', bulbito: 'AV AV AV AV',
  patapim: 'V MV V MV', baselerina: 'V V V V', skunki: 'A AM A A', onipanda: 'AV AV AV AMV', colacat: 'AM A A A', cucaracha: 'A A A A', vampi: 'A A AM AM', tralaleritos: 'A A A AM', mastodontico: 'MV MV MV MV', espressona: 'M M M M',
  pengu: 'A AM A A', puggies: 'A A AM A', orcalitos: 'AM A A A', gusini: 'A A A A', chimpanzini: 'AV AV AV AV', bobrito: 'A AM A A', trippi: 'M M M M', ballerina: 'M M M M', bananita: 'A A AM A', frigo: 'MV MV MV MV'
};
/** Damage gained by a skill of 260 damage from each point of [attack, power, life] beyond what a new hero has. Mixed skills gain less from each, more from a mixed build */
const RATE: Record<string, [number, number, number]> = { A: [.6, 0, 0], M: [0, .62, 0], V: [0, 0, .039], AM: [.5, .5, 0], AV: [.6, 0, .024], MV: [0, .5, .031], AMV: [.45, .45, .03] };
export const rate = (id: string, i: number): [number, number, number] => RATE[BY[id].split(' ')[i]];
