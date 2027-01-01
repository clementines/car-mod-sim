import { VEHICLES, VEHICLE_ORDER } from '../src/data/vehicles';
import { evaluate } from '../src/ergo/kinematics';

for (const proportion of [0, 1]) {
  for (const stature of [1.524, 1.755, 1.87]) {
    console.log(`\n=== stature ${stature} m, proportion ${proportion} ===`);
    for (const id of VEHICLE_ORDER) {
      const v = VEHICLES[id];
      const r = evaluate(v, v.cabin.defaults, stature, {}, proportion);
      const line = r.metrics.map((m) => `${m.id}=${m.value.toFixed(0)}${m.status === 'good' ? '' : m.status === 'fair' ? '~' : '!'}`).join(' ');
      console.log(`${v.shortName.padEnd(20)} score=${r.score} ${line} ${r.flags.join(' | ')}`);
    }
  }
}
