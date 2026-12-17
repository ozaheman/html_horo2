/* Source-validated Sun-longitude Upagraha chain (BPHS 3.61-64).
 * This module intentionally does not calculate time-based points: Gulika/Maandi
 * require a separately selected day/night convention and local ascendant engine.
 */
(function(root){
  'use strict';
  const norm = x => ((Number(x) % 360) + 360) % 360;
  const MANDI_DAY=[26,22,18,14,10,6,2], MANDI_NIGHT=[10,6,2,26,22,18,14];
  function phaladeepikaMandiGhati(weekday,isDay){
    if (weekday === null || weekday === undefined || weekday === '' || !Number.isInteger(Number(weekday)) || !Number.isFinite(Number(weekday))) return null;
    const dow=((Number(weekday)%7)+7)%7;
    return (isDay?MANDI_DAY:MANDI_NIGHT)[dow];
  }
  function fromSunLongitude(sunSid){
    if (sunSid === null || sunSid === undefined || sunSid === '' || !Number.isFinite(Number(sunSid))) return {status:'not_evaluated',reason:'Sidereal Sun longitude is required.'};
    const sun=norm(sunSid);
    const dhuma=norm(sun+133+20/60);
    const vyatipata=norm(360-dhuma);
    const parivesha=norm(vyatipata+180);
    const indrachapa=norm(360-parivesha);
    const upaketu=norm(indrachapa+16+40/60);
    const point=(longitude,formula)=>({longitude,signIndex:Math.floor(longitude/30),degree:longitude%30,formula,status:'calculated'});
    return {status:'calculated',source:'BPHS 3.61-64',points:{
      Dhuma:point(dhuma,'Sun + 4 signs 13°20′'),
      Vyatipata:point(vyatipata,'360° − Dhuma'),
      Parivesha:point(parivesha,'Vyatipata + 6 signs'),
      Indrachapa:point(indrachapa,'360° − Parivesha'),
      Upaketu:point(upaketu,'Indrachapa + 16°40′')
    },checks:{upaketuReturnsSun:Math.abs(norm(upaketu+30)-sun)<1e-8}};
  }
  root.UPAGRAHA_ENGINE=Object.freeze({version:'1.0.0',fromSunLongitude,phaladeepikaMandiGhati,norm});
})(typeof window!=='undefined'?window:globalThis);
