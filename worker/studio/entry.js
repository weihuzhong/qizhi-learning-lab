import * as scenes from './classroom-scenes.js';
import {projectionFault,parseStory} from './instruction.js';
import {trialSummary,trialPanel} from './pilot.js';
import {installHome} from './home.js';
import {installStudio} from './workspace.js';
import {installPacks} from './pack.js';
import {installDeck,lessonPages} from './deck.js';
import * as teaching from './pedagogy.js';
export const competition='\n'+[...Object.values(scenes),projectionFault,parseStory,...Object.values(teaching),lessonPages,trialSummary,trialPanel,installDeck,installPacks,installHome,installStudio].map(f=>f.toString()).join('\n')+'\ninstallHome();installStudio(installPacks(installDeck()));\n';
