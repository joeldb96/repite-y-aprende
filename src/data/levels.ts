// Nivel de dificultad 1-10 -> CEFR: 1-2 A1, 3 A2, 4-5 B1, 6-7 B2, 8-9 C1, 10 C2.
// Las palabras nuevas llevan su nivel en el 9º campo; aquí están los niveles de las anteriores (por término en inglés).
import type { Kind } from '../lib/types';

export const cefrOf = (level: number) =>
  level <= 2 ? 'A1' : level === 3 ? 'A2' : level <= 5 ? 'B1' : level <= 7 ? 'B2' : level <= 9 ? 'C1' : 'C2';

const GROUPS: Record<number, string> = {
  2: 'rent|furniture|nurse|bill|spicy',
  3: 'run out of|give up|pick up|boarding pass|luggage|delayed|check in|ceiling|drawer|neighbourhood|move in|tidy up|plumber|electrician|accountant|lawyer|architect|salary|ingredient|recipe|tip|raw|groceries|eat out|appointment|sore|dizzy|allergy',
  4: 'reliable|eventually|get along with|set up|deal with|work out|look forward to|break down|piece of cake|under the weather|layover|customs|accommodation|sightseeing|souvenir|landlord|chore|leak|tenant|make yourself at home|colleague|leftovers|appetiser|fill up|symptom|checkup|recovery',
  5: 'thorough|drawback|outcome|fulfil|sensible|carry out|come up with|put off|look into|figure out|bring up|turn down|catch up with|call off|point out|end up|cut down on|go over|turn out|sort out|back up|keep up with|get over|break the ice|arm and a leg|same page|call it a day|hit the books|ring a bell|claim|itinerary|fare|get away|appliance|clear out|put up|a roof over your head|freelancer|apprentice|bland|prescription|sprain|side effect|come down with|pass out',
  6: 'reluctant|overwhelm|cutting-edge|insight|tedious|widespread|hence|tackle|enhance|trigger|thrive|mindset|whereas|nevertheless|come across|fall apart|take over|stand out|hit the nail on the head|once in a blue moon|the ball is in your court|back to square one|a blessing in disguise|get out of hand|spill the beans|cut corners|in the same boat|go the extra mile|see eye to eye|let the cat out of the bag|forecast|stop over|hit the road|climb the corporate ladder|whip up|as fit as a fiddle',
  7: 'hinder|shortcoming|foster|gauge|leverage|scarce|hardship|streamline|stake|rule out|bite the bullet|beat around the bush|miss the boat|the last straw|on the fence|jump on the bandwagon|burn the midnight oil|get cold feet|barking up the wrong tree|the elephant in the room|accountable|ambiguous|comprehensive|drastic|feasible|flaw|inevitable|notion|oversee|refine|substantial|tweak|validate|premium|coverage|turnover|spike|off the beaten track|step down',
  8: 'cumbersome|ubiquitous|take it with a pinch of salt|benchmark|bottleneck|constraint|contingency|deploy|discrepancy|elaborate|fluctuate|imminent|inherent|integrity|mitigate|obsolete|pitfall|plausible|pledge|profound|redundant|resilient|robust|seamless|tangible|threshold|unprecedented|upfront|volatile|withstand|workaround|liability|deductible|policyholder|headcount|stakeholder|outlier',
  9: 'negligible|rationale|scrutiny|skewed|stringent|susceptible|warrant|underwrite|granular',
};
const MAP = new Map<string, number>();
Object.entries(GROUPS).forEach(([lv, names]) => names.split('|').forEach((n) => MAP.set(n, Number(lv))));

const DEFAULT_BY_KIND: Record<Kind, number> = { w: 7, p: 6, i: 7 };

export function levelOf(en: string, kind: Kind, raw?: string): number {
  const n = Number(raw);
  if (raw && n >= 1 && n <= 10) return Math.round(n);
  return MAP.get(en.toLowerCase()) ?? DEFAULT_BY_KIND[kind];
}
