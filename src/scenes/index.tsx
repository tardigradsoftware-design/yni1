import type {SceneFC} from './common';
import {Kinetic} from './Kinetic';
import {ObjectHero} from './Object';
import {Checklist, Versus, BigNumber, PullQuote} from './Info';
import {PhoneFlow, DocStamp, MoneyFlow, LockResolve, Cta} from './Flow';

/** Sahne kayıt defteri — planlayıcı yalnızca buradaki anahtarları kullanır */
export const SCENES: Record<string, SceneFC> = {
  kinetic: Kinetic, object: ObjectHero, checklist: Checklist, versus: Versus, bigNumber: BigNumber,
  quote: PullQuote, phone: PhoneFlow, doc: DocStamp, money: MoneyFlow, lock: LockResolve, cta: Cta,
};
