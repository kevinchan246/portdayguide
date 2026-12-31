import {getStore} from '@netlify/blobs';
import {createIntake} from '../../lib/pdg/capture.mjs';
import {pages} from '../../lib/pdg/pages.mjs';
export default createIntake(getStore,pages,()=>process.env.PDG_ENABLED!=='0');
export const config={rateLimit:{action:'rate_limit',aggregateBy:'ip',windowSize:60,windowLimit:60}};
