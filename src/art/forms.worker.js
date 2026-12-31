// works out the star pictures away from the page, so scrolling never waits for one
import { pack } from './forms.js';
onmessage = ({ data: m }) => { const a = pack(m.form, m.n, m.box); postMessage({ id: m.id, key: m.key, a }, [a.buffer]); };
