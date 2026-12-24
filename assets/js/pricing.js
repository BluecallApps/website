import {planSection} from './account-ui.js';
export function pricing(d){return planSection(d.common.locale||'en').replace('<h1>','<h2>').replace('</h1>','</h2>');}
export function mountPricing(){}
