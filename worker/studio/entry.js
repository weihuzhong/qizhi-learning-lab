import {installHome} from './home.js';
import {installStudio} from './workspace.js';
import {installPacks} from './pack.js';
import {installDeck,lessonPages} from './deck.js';
import * as teaching from './pedagogy.js';
export const competition='\n'+[...Object.values(teaching),lessonPages,installDeck,installPacks,installHome,installStudio].map(f=>f.toString()).join('\n')+'\ninstallHome();installStudio(installPacks(installDeck()));\n';
