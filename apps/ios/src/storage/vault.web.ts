import {MemoryMobileRepository,type MobileRepository} from '../../../../packages/clinical-core/mobile';
let selected:MobileRepository|undefined;
export function selectBrowserVault(repository:MobileRepository){selected=repository;}
export async function openMobileVault():Promise<MobileRepository>{return selected||new MemoryMobileRepository();}