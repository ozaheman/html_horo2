/**
 * Comprehensive Varshaphala (Tajika Solar Return) Engine
 * Calculates the exact moment of Solar Return, casts the annual chart,
 * and computes Tajika Yogas, Panchadhikaris, Sahams, and Maasaphala.
 */

window.VARSHAPHALA = {
  signName: function(n) { return window.ASTRO_CONSTANTS?.SIGNS?.[n] || ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'][n] || 'Unavailable'; },

  // Tajika Deeptamsha (Orbs of influence)
  deeptamsha: {
    Sun: 15, Moon: 12, Mars: 8, Mercury: 7, Jupiter: 9, Venus: 7, Saturn: 9
  },

  // Houses treated as auspicious/favorable for Varshaphala purposes.
  // Shared by Muntha, Sahams, House-by-house, and Year Lord sections so
  // every part of the display agrees on the same definition.
  GOOD_HOUSES: [1, 2, 3, 5, 9, 10, 11],

  /** Classifies a house number as Positive/Negative for display purposes. */
  classifyHouse: function(house) {
    const isGood = this.GOOD_HOUSES.includes(house);
    return isGood
      ? { label: 'Favorable', quality: 'positive', color: '#00DD77' }
      : { label: 'Challenging', quality: 'negative', color: '#FF4477' };
  },

  /** Classifies one of the 16 classical Tajika Yogas as Positive/Negative/Neutral. */
  classifyTajikaYoga: function(name) {
    const positive = ['Ikbal', 'Ithasal', 'Kuttha', 'Kamboola', 'Thambira'];
    const negative = ['Induvara', 'Ishraf', 'Radda', 'Manau', 'Durapha', 'Gairi Kamboola'];
    if (positive.includes(name)) return { label: 'Positive', quality: 'positive', color: '#00DD77' };
    if (negative.includes(name)) return { label: 'Negative', quality: 'negative', color: '#FF4477' };
    // Nakta, Yamaya, Khallasa, Duphali Kuttha (genuinely mixed/void) -> neutral
    return { label: 'Neutral', quality: 'neutral', color: '#FFD700' };
  },

  jdToDate: function(jd) {
    const millis = (jd - 2440587.5) * 86400000;
    const dateObj = new Date(millis);
    return { year: dateObj.getUTCFullYear(), month: dateObj.getUTCMonth() + 1, day: dateObj.getUTCDate() };
  },

  // Shared solar-return root, also used by the report for its exact next-year endpoint.
  findSolarReturn: function(targetYear, natalSunSid, birth=window.BIRTH) {
    if (!Number.isInteger(targetYear) || !birth?.date || !Number.isFinite(natalSunSid) || typeof window.computeAll !== 'function' || typeof window.jd !== 'function') return null;
    const date=birth.date;
    if (!(date instanceof Date) || !Number.isFinite(+date) || targetYear<date.getFullYear()) return null;
    let lo=window.jd(targetYear,date.getMonth()+1,date.getDate()-4,0),
        hi=window.jd(targetYear,date.getMonth()+1,date.getDate()+4,0);
    const residual=j=>{const sid=window.computeAll(j,birth.ayan,1,birth.ephem)?.Sun?.sid;return Number.isFinite(sid)?((sid-natalSunSid+540)%360)-180:NaN;};
    let a=residual(lo),b=residual(hi);
    if(!Number.isFinite(a)||!Number.isFinite(b)||a>0||b<0)return null;
    for(let i=0;i<60;i++){
      const mid=(lo+hi)/2,d=residual(mid);
      if(!Number.isFinite(d))return null;
      if(Math.abs(d)<0.00001)return {jd:mid,residual:d};
      if(d>0)hi=mid;else lo=mid;
    }
    const mid=(lo+hi)/2,d=residual(mid);
    return Number.isFinite(d)&&Math.abs(d)<0.00001?{jd:mid,residual:d}:null;
  },

  /**
   * Casts the Varshaphala chart for a given target year.
   */
  castAnnualChart: function(targetYear, context=null) {
    // Explicit profile context permits partner solar-return calculation
    // without swapping any of the selected native's global state.
    const birth = context?.birth ?? window.BIRTH;
    if (!birth || !(birth.date instanceof Date) || !Number.isFinite(+birth.date)) return null;
    if (context && (!context.natal?.planets?.Sun || !context.natal?.asc)) return null;
    if (!context && !window.BIRTH_PLANETS?.Sun) {
      console.warn("Natal chart not loaded for Varshaphala.");
      return null;
    }
    const originalJD = context?.birthJD ?? ((typeof window.birthJD === 'function') ? window.birthJD() : window.BIRTH_JD);
    const selected = context?.natal ?? (typeof window.getChartPlanetsForDiv === 'function' ? window.getChartPlanetsForDiv(1) : null);
    const natalD1 = selected?.planets || (Number.isFinite(originalJD) && typeof window.computeAll === 'function' ? window.computeAll(originalJD, birth.ayan, 1,birth.ephem) : window.BIRTH_PLANETS);
    const natalD1Asc = selected?.asc || (Number.isFinite(originalJD) && typeof window.computeAsc === 'function' ? window.computeAsc(originalJD, birth.lat, birth.lon, birth.utcOff, birth.ayan, 1) : window.BIRTH_ASC);
    if (!natalD1 || !natalD1.Sun || !natalD1Asc) return null;
    const natalSunSid = natalD1.Sun.sid;
    const natalAscSn = natalD1Asc.sn;
    const bDate = birth.date;
    const age = targetYear - bDate.getFullYear();

    // 1. Solve a bracketed sidereal solar return; do not publish non-root.
    const ayan = birth.ayan, tolerance = 0.00001;
    const found=this.findSolarReturn(targetYear,natalSunSid,birth);
    if(!found)return null;
    const midJD=found.jd;
    // 2. Cast Chart
    const varshaAsc = window.computeAsc(midJD, birth.lat, birth.lon, birth.utcOff, ayan, 1);
    const rawPos = window.computeAll(midJD, ayan, 1,birth.ephem);
    // BUGFIX: houses here MUST always be counted from the Varsha (annual)
    // Ascendant, per Tajika/Varshaphala rules — never from the natal D1
    // chart's own house-focus setting. The previous code called the
    // shared global window.s2h(signNum, ascSignNum) helper (defined in
    // main.js for the natal D1/D9 chart display), which silently reads
    // the mutable global `chartFocus` ('lagna' vs 'moon') and, whenever
    // the user had their NATAL chart switched to Moon-focus view,
    // discarded the varshaAsc.sn argument entirely and computed houses
    // from the natal Moon's sign instead — silently corrupting every
    // house number in the whole Varshaphala report (chart wheel, Muntha,
    // House-by-House predictions, Sahams) whenever that unrelated toggle
    // happened to be set to 'moon'. Using a direct, self-contained
    // formula here (same one already used correctly for Maasaphala
    // months further down) removes that dependency entirely.
    const varshaS2H = (signNum, ascSignNum) => ((signNum - ascSignNum + 12) % 12) + 1;
    const varshaPlanets = {};
    for (const [p, d] of Object.entries(rawPos)) {
      varshaPlanets[p] = {
        ...d,
        // house: window.s2h(d.sn, varshaAsc.sn),
        house: varshaS2H(d.sn, varshaAsc.sn),
        
        sign: this.signName(d.sn)
      };
    }

    const isDayVP = varshaPlanets.Sun.house >= 7;

    // 3. Muntha
    const munthaSn = (natalAscSn + age) % 12;
    const munthaSign = this.signName(munthaSn);
    // const munthaHouse = window.s2h(munthaSn, varshaAsc.sn);
const munthaHouse = varshaS2H(munthaSn, varshaAsc.sn);    const lords = {0:"Mars",1:"Venus",2:"Mercury",3:"Moon",4:"Sun",5:"Mercury",6:"Venus",7:"Mars",8:"Jupiter",9:"Saturn",10:"Saturn",11:"Jupiter"};
    const munthesh = lords[munthaSn];

    // 4. Varsheshvara (Year Lord)
    const janmaLagnesh = lords[natalAscSn];
    const varshaLagnesh = lords[varshaAsc.sn];
    const dinaRatriPati = isDayVP ? "Sun" : "Moon";
    
    const triRashiTable = {
      0: ["Sun", "Jupiter"], 1: ["Venus", "Moon"], 2: ["Saturn", "Mercury"], 3: ["Venus", "Mars"],
      4: ["Jupiter", "Sun"], 5: ["Moon", "Venus"], 6: ["Mercury", "Saturn"], 7: ["Mars", "Venus"],
      8: ["Saturn", "Saturn"], 9: ["Mars", "Mars"], 10: ["Jupiter", "Jupiter"], 11: ["Moon", "Moon"]
    };
    const triRashiPati = triRashiTable[varshaAsc.sn][isDayVP ? 0 : 1];
    const contenders = [munthesh, janmaLagnesh, varshaLagnesh, dinaRatriPati, triRashiPati];
    
    // Simplified Panchavargiya Bala
    let yearLord = contenders[0];
    let maxScore = -1;
    const panchadhikarisScores = {};

    contenders.forEach(p => {
      if(panchadhikarisScores[p]) return;
      let score = 0;
      const pos = varshaPlanets[p];
      if (!pos) return;
      
      if (p === munthesh) score += 5;
      if (p === varshaLagnesh) score += 5;
      if (p === janmaLagnesh) score += 3;
      if (p === triRashiPati) score += 2;
      if (p === dinaRatriPati) score += 1;

      // House strength
      if ([1, 4, 7, 10].includes(pos.house)) score += 10;
      else if ([2, 5, 8, 11].includes(pos.house)) score += 5;
      else score += 2;
      
      panchadhikarisScores[p] = score;
      if (score > maxScore && !["Rahu", "Ketu"].includes(p)) {
        maxScore = score;
        yearLord = p;
      }
    });

    // 5. Tajika Aspects & Ithasal Yoga
    const ithasalYogas = [];

    const tajikAspects = [
      { aspect: 0, orb: 5, type: 'Conjunction (Mutual)' },
      { aspect: 60, orb: 5, type: 'Mitra (Friendly 3/11)' },
      { aspect: 90, orb: 5, type: 'Shatru (Hostile 4/10)' },
      { aspect: 120, orb: 5, type: 'Ati Mitra (Very Friendly 5/9)' },
      { aspect: 180, orb: 5, type: 'Shatru (Hostile 7)' }
    ];

    const pKeys = Object.keys(varshaPlanets);
    for (let i = 0; i < pKeys.length; i++) {
      for (let j = i + 1; j < pKeys.length; j++) {
        const p1 = pKeys[i];
        const p2 = pKeys[j];
        // Rahu/Ketu don't usually cast Tajik aspects in classical way
        if (p1 === 'Rahu' || p1 === 'Ketu' || p2 === 'Rahu' || p2 === 'Ketu') continue;
        
        let diff = Math.abs(varshaPlanets[p1].sid - varshaPlanets[p2].sid);
        if (diff > 180) diff = 360 - diff;
        
        for (const a of tajikAspects) {
          if (Math.abs(diff - a.aspect) <= a.orb) {
            ithasalYogas.push({
              p1, p2, aspectType: a.type, distance: diff.toFixed(2)
            });
          }
        }
      }
    }

    // 6. Double Janma Check (Dwijanma)
    let doubleJanma = false;
    if(varshaAsc.sn === natalAscSn || varshaPlanets.Moon.sn === natalD1.Moon?.sn){
      doubleJanma = true;
    }

    // 6.5 Tajika Sahams
    const calcSaham = (p1Lon, p2Lon, ascLon) => {
      let s = window.norm360(p1Lon - p2Lon + ascLon);
      return s;
    };
    
    // Fix for Sahams calculation: varshaAsc.lon -> varshaAsc.sid
    const vAsc = varshaAsc.sid;
    const vSun = window.norm360(varshaPlanets.Sun.sid);
    const vMoon = window.norm360(varshaPlanets.Moon.sid);
    const vMars = window.norm360(varshaPlanets.Mars.sid);
    const vMercury = window.norm360(varshaPlanets.Mercury.sid);
    const vJupiter = window.norm360(varshaPlanets.Jupiter.sid);
    const vVenus = window.norm360(varshaPlanets.Venus.sid);
    const vSaturn = window.norm360(varshaPlanets.Saturn.sid);

    const sahams = {};
    sahams.Punya = isDayVP ? calcSaham(vMoon, vSun, vAsc) : calcSaham(vSun, vMoon, vAsc);
    sahams.Vidya = isDayVP ? calcSaham(vSun, vMoon, vAsc) : calcSaham(vMoon, vSun, vAsc);
    sahams.Yashas = isDayVP ? calcSaham(vJupiter, sahams.Punya, vAsc) : calcSaham(sahams.Punya, vJupiter, vAsc);
    sahams.Karma = isDayVP ? calcSaham(vMars, vMercury, vAsc) : calcSaham(vMercury, vMars, vAsc);
    sahams.Vivaha = calcSaham(vVenus, vSaturn, vAsc);
    sahams.Roga = isDayVP ? calcSaham(vAsc, vMoon, vAsc) : calcSaham(vMoon, vAsc, vAsc);
    sahams.Artha = isDayVP ? calcSaham(vMercury, vAsc, vAsc) : calcSaham(vAsc, vMercury, vAsc);
    
    // Add signs to Sahams (+ house from Varsha Ascendant + Positive/Negative quality)
    const sahamData = {};
    for (const [sName, sLon] of Object.entries(sahams)) {
      const sn = Math.floor(sLon / 30);
      const sHouse = (sn - varshaAsc.sn + 12) % 12 + 1;
      const quality = this.classifyHouse(sHouse);
      sahamData[sName] = {
        lon: sLon, sn: sn,
        sign: this.signName(sn),
        house: sHouse, quality: quality.quality, qualityLabel: quality.label, qualityColor: quality.color
      };
    }

    
    // 6.5 Maasaphala (Monthly Returns)
    const maasaphala = [];
    // Calculate twelve 30° solar-longitude steps. The old monthly search
    // bracket [29.5*(m-1), +2d] did NOT contain the actual return for
    // many months, silently returning the bracket boundary instead.
    for(let m=1; m<=(context?.summaryOnly?0:12); m++) {
        const approximateJD = midJD + (m-1) * (365.2422/12);
        let mStartJD = approximateJD - 10;
        let mEndJD = approximateJD + 10;
        let targetSid = window.norm360(natalSunSid + (m-1)*30);
        const residual = (j) => {
            let x = window.norm360(window.computeAll(j, ayan, 1,birth.ephem).Sun.sid - targetSid);
            return x > 180 ? x - 360 : x;
        };
        let left=residual(mStartJD),right=residual(mEndJD);
        // Bisection only on a valid sign-change bracket; never publish a
        // non-root as a monthly return if numerical inputs are inconsistent.
        if (left > 0 || right < 0) {
            console.warn('Maasaphala: could not bracket monthly solar return', m);
            continue;
        }
        let mMidJD=approximateJD;
        for(let mIter=0; mIter<45; mIter++) {
            mMidJD = (mStartJD + mEndJD)/2;
            const diff=residual(mMidJD);
            if(Math.abs(diff) < tolerance) break;
            if(diff>0)mEndJD=mMidJD;
            else mStartJD=mMidJD;
        }
        
        const mAsc = window.computeAsc(mMidJD, birth.lat, birth.lon, birth.utcOff, ayan, 1);
        const maasesh = lords[mAsc.sn];
        const mDate = (window.sweLoaded && window.swe && window.swe.revjul) ? window.swe.revjul(mMidJD, 1) : this.jdToDate(mMidJD);

        const maasaHouse = ((mAsc.sn - varshaAsc.sn + 12) % 12) + 1;
        const mQuality = this.classifyHouse(maasaHouse);

        maasaphala.push({
            monthIndex: m,
            lord: maasesh,
            startDate: mDate.day + "/" + mDate.month + "/" + mDate.year,
            ascSign: this.signName(mAsc.sn),
            houseFromVarsha: maasaHouse,
            quality: mQuality.quality, qualityLabel: mQuality.label, qualityColor: mQuality.color
        });
    }


    // 7. Analysis & Translation
    let analysisEn = `Muntha is in House ${munthaHouse} (${munthaSign}). `;
    let analysisHi = `मुंथा ${munthaHouse} भाव (${munthaSign}) में है। `;

    const goodHouses = [1, 2, 3, 5, 9, 10, 11];
    if (goodHouses.includes(munthaHouse)) {
      analysisEn += `This is an auspicious placement, promising growth in ${this.getHouseSigEn(munthaHouse)}. `;
      analysisHi += `यह एक शुभ स्थिति है, जो ${this.getHouseSigHi(munthaHouse)} में वृद्धि का संकेत देती है। `;
    } else {
      analysisEn += `This may bring challenges or hurdles related to ${this.getHouseSigEn(munthaHouse)}. `;
      analysisHi += `यह ${this.getHouseSigHi(munthaHouse)} से संबंधित चुनौतियां या बाधाएं ला सकता है। `;
    }

    analysisEn += `The Year Lord (Varsheshvara) is ${yearLord}${varshaPlanets[yearLord] ? `, placed in House ${varshaPlanets[yearLord].house}` : ''}. `;
    analysisHi += `वर्षेश (वर्ष का स्वामी) ${yearLord} है। `;

    if(doubleJanma){
      analysisEn += "Dwijanma (Double Janma) is present, which indicates a highly significant and potentially turbulent year. ";
      analysisHi += "द्विजन्म (डबल जन्म) उपस्थित है, जो एक अत्यधिक महत्वपूर्ण और संभावित रूप से उथल-पुथल वाले वर्ष का संकेत देता है। ";
    }

    const yearLordHouse = varshaPlanets[yearLord] ? varshaPlanets[yearLord].house : null;
    const yearLordQuality = yearLordHouse ? this.classifyHouse(yearLordHouse) : { label: 'Unknown', quality: 'neutral', color: '#FFD700' };

    const taggedTajikaYogas = this.detectTajikaYogas(varshaPlanets, varshaAsc).map(y => {
      const q = this.classifyTajikaYoga(y.name);
      return { ...y, quality: q.quality, qualityLabel: q.label, qualityColor: q.color };
    });

    return {
      year: targetYear,
      age: age,
      varshapraveshJD: midJD,
      natalSunSid,
      natalMoonSid: natalD1.Moon?.sid,
      natalAscSid: natalD1Asc.sid,
      solarResidual: found.residual,
      asc: varshaAsc,
      planets: varshaPlanets,
      yearLord: yearLord,
      yearLordMethod: 'heuristic contender score (not full Tajika Panchavargiya Bala)',
      yearLordHouse: yearLordHouse,
      yearLordQuality: yearLordQuality,
      muntha: { sn: munthaSn, sign: munthaSign, house: munthaHouse, lord: munthesh, quality: this.classifyHouse(munthaHouse) },
      doubleJanma,
      sahams: sahamData,
      maasaphala,
      tajikaYogas: taggedTajikaYogas,
      panchadhikarisScores,
      analysis: analysisEn + "\n\n" + analysisHi,
      dateInfo: (window.sweLoaded && window.swe && window.swe.revjul) ? window.swe.revjul(midJD, 1) : this.jdToDate(midJD)
    };
  },

  getHouseSigEn: function(h){
    const s = {1:"self & health",2:"wealth & family",3:"courage & initiatives",4:"home & mother",5:"children & creativity",6:"health & debts",7:"partnerships",8:"obstacles & transformation",9:"luck & dharma",10:"career & status",11:"gains",12:"losses & expenses"};
    return s[h] || "this area";
  },
  
  getHouseSigHi: function(h){
    const s = {1:"स्वयं और स्वास्थ्य",2:"धन और परिवार",3:"साहस और पहल",4:"घर और माता",5:"संतान और रचनात्मकता",6:"स्वास्थ्य और ऋण",7:"साझेदारी",8:"बाधाओं और परिवर्तन",9:"भाग्य और धर्म",10:"करियर और स्थिति",11:"लाभ",12:"नुकसान और खर्च"};
    return s[h] || "इस क्षेत्र";
  },
detectTajikaYogas: function(varshaPlanets, varshaAsc) {
    const yogas = [];
    const planetsList = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
    
    // Tajika Orbs (Deeptamsha)
    const deeptamsha = { Sun: 15, Moon: 12, Mars: 8, Mercury: 7, Jupiter: 9, Venus: 7, Saturn: 9 };
    // Speeds (relative: Moon fastest, Saturn slowest)
    const speedRank = { Moon: 1, Mercury: 2, Venus: 3, Sun: 4, Mars: 5, Jupiter: 6, Saturn: 7 };

    const getOrb = (p1, p2) => (deeptamsha[p1] + deeptamsha[p2]) / 2;
    const isFaster = (p1, p2) => speedRank[p1] < speedRank[p2];

    const getTajikaAspect = (p1, p2) => {
        let diff = Math.abs(varshaPlanets[p1].sid - varshaPlanets[p2].sid);
        if (diff > 180) diff = 360 - diff;
        
        const aspects = [
            { a: 0, type: 'Conjunction' },
            { a: 60, type: 'Friendly' },
            { a: 90, type: 'Inimical' },
            { a: 120, type: 'Friendly' },
            { a: 180, type: 'Inimical' }
        ];
        
        const orb = getOrb(p1, p2);
        for (const aspect of aspects) {
            if (Math.abs(diff - aspect.a) <= orb) {
                return { type: aspect.type, exactDiff: Math.abs(diff - aspect.a), dist: diff };
            }
        }
        return null;
    };

    // 1. Ikbal Yoga (All planets in 1,4,7,10, 2,5,8,11)
    let allKendraPanaphara = true;
    let allApoklima = true;
    for (const p of planetsList) {
        const h = varshaPlanets[p].house;
        if ([3, 6, 9, 12].includes(h)) allKendraPanaphara = false;
        else allApoklima = false;
    }
    if (allKendraPanaphara) yogas.push({ name: 'Ikbal', desc: 'All planets in Kendra/Panaphara. Promises success and growth.' });
    if (allApoklima) yogas.push({ name: 'Induvara', desc: 'All planets in Apoklima. Indicates struggles, delays, or lack of support.' });

    const ithasals = [];

    // Analyze pairs
    for (let i = 0; i < planetsList.length; i++) {
        for (let j = i + 1; j < planetsList.length; j++) {
            let p1 = planetsList[i];
            let p2 = planetsList[j];
            
            let fast = isFaster(p1, p2) ? p1 : p2;
            let slow = isFaster(p1, p2) ? p2 : p1;
            
            const aspect = getTajikaAspect(fast, slow);
            if (!aspect) continue;

            // In classical Tajika, Ithasal happens when the fast planet is BEHIND the slow planet (applying).
            // Ishraf happens when the fast planet is AHEAD (separating).
            // Let's compute actual applying/separating by comparing precise degrees.
            const lF = varshaPlanets[fast].sid;
            const lS = varshaPlanets[slow].sid;
            
            // To simplify applying/separating for ANY aspect, we check if the fast planet is approaching the exact aspect point.
            // A simple approximation: if exactDiff is within 1 degree separating, it's Ishraf.
            // If it's applying, it's Ithasal.
            // In a standard horoscope, we'd need actual daily speeds to be perfectly accurate for retrogrades,
            // but we'll use a simplified longitude comparison assuming forward motion.
            
            // Simplified: if exact distance is narrowing, it's Ithasal.
            // Let's use simple degree comparison within sign for conjunction, or relative diff.
            // Actually, standard Tajika: if Fast Degree < Slow Degree (modulo 30), it is Applying (Ithasal).
            const dF = lF % 30;
            const dS = lS % 30;
            
            const isRetroF = varshaPlanets[fast].retro;
            const isRetroS = varshaPlanets[slow].retro;
            
            let isApplying = false;
            if (!isRetroF && !isRetroS) {
                isApplying = dF < dS; 
            } else if (isRetroF && !isRetroS) {
                isApplying = dF > dS;
            } else {
                isApplying = dF < dS; // simplified fallback
            }

            if (isApplying) {
                ithasals.push({ fast, slow, type: aspect.type });
                yogas.push({ name: 'Ithasal', desc: `${fast} and ${slow} form an applying ${aspect.type} aspect. Indicates future fruition.` });
                
                // Radda Yoga Check (Ithasal but retrograde or combust)
                if (varshaPlanets[fast].retro || varshaPlanets[slow].retro || varshaPlanets[fast].combust || varshaPlanets[slow].combust) {
                    yogas.push({ name: 'Radda', desc: `Ithasal between ${fast} and ${slow} is spoiled by retrogression or combustion.` });
                }
                
                // Duphali Kuttha / Duttota checks
                // Need basic strength (exaltation/own sign). Simplify by just checking own sign.
                const isOwnSign = (p) => (window.ASTRO_CONSTANTS && window.ASTRO_CONSTANTS.SIGN_LORDS && window.ASTRO_CONSTANTS.SIGN_LORDS[varshaPlanets[p].sn] === p);
                if (isOwnSign(slow) && !isOwnSign(fast)) {
                    yogas.push({ name: 'Duphali Kuttha', desc: `In Ithasal, ${slow} is strong while ${fast} is weak.` });
                }
                if (!isOwnSign(slow) && !isOwnSign(fast)) {
                    // Duttota implies BOTH are extremely weak (debilitated). We approximate with not-own-sign for now.
                }

                // Thambira Yoga Check (Fast at end of sign, Slow at start)
                if (dF >= 29 && dS <= 1) {
                    yogas.push({ name: 'Thambira', desc: `${fast} is at sign's end, ${slow} at beginning in Ithasal.` });
                }

            } else {
                if (Math.abs(dF - dS) <= 1.0) {
                    yogas.push({ name: 'Ishraf', desc: `${fast} and ${slow} form a separating ${aspect.type} aspect. Missed opportunity or past event.` });
                }
            }
        }
    }

    // Nakta & Yamaya
    // Find planets that DO NOT have Ithasal between them.
    for (let i = 0; i < planetsList.length; i++) {
        for (let j = i + 1; j < planetsList.length; j++) {
            let p1 = planetsList[i];
            let p2 = planetsList[j];
            const hasIthasal = ithasals.some(y => (y.fast === p1 && y.slow === p2) || (y.fast === p2 && y.slow === p1));
            
            if (!hasIthasal) {
                // Check if a third planet forms Ithasal with BOTH
                for (const p3 of planetsList) {
                    if (p3 === p1 || p3 === p2) continue;
                    const p3IthasalP1 = ithasals.some(y => (y.fast === p3 && y.slow === p1) || (y.fast === p1 && y.slow === p3));
                    const p3IthasalP2 = ithasals.some(y => (y.fast === p3 && y.slow === p2) || (y.fast === p2 && y.slow === p3));
                    
                    if (p3IthasalP1 && p3IthasalP2) {
                        if (isFaster(p3, p1) && isFaster(p3, p2)) {
                            if (!yogas.some(y => y.name === 'Nakta' && y.desc.includes(p3))) {
                                yogas.push({ name: 'Nakta', desc: `Faster ${p3} acts as a bridge between ${p1} and ${p2} (no direct aspect).` });
                            }
                        } else if (!isFaster(p3, p1) && !isFaster(p3, p2)) {
                            if (!yogas.some(y => y.name === 'Yamaya' && y.desc.includes(p3))) {
                                yogas.push({ name: 'Yamaya', desc: `Slower ${p3} acts as a bridge between ${p1} and ${p2} (no direct aspect).` });
                            }
                        }
                    }
                }
            }
        }
    }

    // Kamboola & Gairi Kamboola
    // If Ithasal exists, and Moon forms Ithasal with either planet
    ithasals.forEach(ith => {
        if (ith.fast !== 'Moon' && ith.slow !== 'Moon') {
            const moonFormsIthasal = ithasals.some(y => (y.fast === 'Moon' && (y.slow === ith.fast || y.slow === ith.slow)));
            if (moonFormsIthasal) {
                // If Moon is strong vs weak (debilitated/enemy). Simplified check.
                const isMoonWeak = [7, 8, 5, 9].includes(varshaPlanets.Moon.sn); // approximate
                if (isMoonWeak) {
                    yogas.push({ name: 'Gairi Kamboola', desc: `Moon forms Ithasal with ${ith.fast}/${ith.slow} but is weak, limiting success.` });
                } else {
                    yogas.push({ name: 'Kamboola', desc: `Strong Moon guarantees success of Ithasal between ${ith.fast} and ${ith.slow}.` });
                }
            }
        }
    });

    // Manau Yoga (Malefic interrupts)
    ithasals.forEach(ith => {
        ['Mars', 'Saturn'].forEach(malefic => {
            if (ith.fast !== malefic && ith.slow !== malefic) {
                const maleficAspectsFast = getTajikaAspect(malefic, ith.fast);
                const maleficAspectsSlow = getTajikaAspect(malefic, ith.slow);
                if (maleficAspectsFast || maleficAspectsSlow) {
                    yogas.push({ name: 'Manau', desc: `Malefic ${malefic} interferes with Ithasal between ${ith.fast} and ${ith.slow}.` });
                }
            }
        });
    });

    // Khallasa, Kuttha, Durapha
    for (const p of planetsList) {
        const hasAnyIthasal = ithasals.some(y => y.fast === p || y.slow === p);
        if (!hasAnyIthasal) {
            yogas.push({ name: 'Khallasa', desc: `${p} is void of course (no Ithasals).` });
        }
        
        const h = varshaPlanets[p].house;
        if ([1, 4, 7, 10].includes(h)) {
            // Check benefic aspects (Jupiter, Venus, Moon, Mercury)
            const beneficAspects = planetsList.filter(b => ['Jupiter', 'Venus'].includes(b) && getTajikaAspect(p, b));
            if (beneficAspects.length > 0) {
                yogas.push({ name: 'Kuttha', desc: `${p} is in Kendra aspected by benefics (${beneficAspects.join(',')}).` });
            }
        }
        if ([6, 8, 12].includes(h)) {
            const maleficAspects = planetsList.filter(m => ['Mars', 'Saturn', 'Sun'].includes(m) && getTajikaAspect(p, m));
            if (maleficAspects.length > 0) {
                yogas.push({ name: 'Durapha', desc: `${p} is in Dusthana aspected by malefics (${maleficAspects.join(',')}).` });
            }
        }
    }
    
    // Deduplicate
    const uniqueYogas = [];
    const seen = new Set();
    for (const y of yogas) {
        const key = y.name + y.desc;
        if (!seen.has(key)) {
            seen.add(key);
            uniqueYogas.push(y);
        }
    }

    return uniqueYogas;
}

};