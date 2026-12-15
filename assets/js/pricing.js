import { bidiHtml, bidiText } from './bidi.js?v=20261215c';
// Currency estimates are display-only. BlueCall has no checkout on this page.
const COUNTRY_CURRENCY = Object.freeze({
  USD:'US,AS,EC,FM,GU,IO,MH,MP,PR,PW,TC,TL,UM,VG,VI',
  EUR:'AD,AT,AX,BE,BG,BL,CY,DE,EE,ES,FI,FR,GF,GP,GR,HR,IE,IT,LT,LU,LV,MC,ME,MQ,MT,NL,PM,PT,RE,SI,SK,SM,TF,VA,YT',
  AED:'AE',AFN:'AF',ALL:'AL',AMD:'AM',AOA:'AO',ARS:'AR',AUD:'AU,CC,CX,HM,KI,NF,NR,TV',AZN:'AZ',BAM:'BA',BBD:'BB',BDT:'BD',BHD:'BH',BIF:'BI',BMD:'BM',BND:'BN',BOB:'BO',BRL:'BR',BSD:'BS',BTN:'BT',BWP:'BW',BYN:'BY',BZD:'BZ',
  CAD:'CA',CDF:'CD',CHF:'CH,LI',CLP:'CL',CNY:'CN',COP:'CO',CRC:'CR',CUP:'CU',CVE:'CV',CZK:'CZ',DJF:'DJ',DKK:'DK,FO,GL',DOP:'DO',DZD:'DZ',EGP:'EG',ERN:'ER',ETB:'ET',FJD:'FJ',FKP:'FK',GBP:'GB,GG,IM,JE,GS',GEL:'GE',GHS:'GH',GIP:'GI',GMD:'GM',GNF:'GN',GTQ:'GT',GYD:'GY',HKD:'HK',HNL:'HN',HTG:'HT',HUF:'HU',IDR:'ID',ILS:'IL,PS',INR:'IN',IQD:'IQ',IRR:'IR',ISK:'IS',JMD:'JM',JOD:'JO',JPY:'JP',KES:'KE',KGS:'KG',KHR:'KH',KMF:'KM',KPW:'KP',KRW:'KR',KWD:'KW',KYD:'KY',KZT:'KZ',LAK:'LA',LBP:'LB',LKR:'LK',LRD:'LR',LSL:'LS',LYD:'LY',MAD:'MA,EH',MDL:'MD',MGA:'MG',MKD:'MK',MMK:'MM',MNT:'MN',MOP:'MO',MRU:'MR',MUR:'MU',MVR:'MV',MWK:'MW',MXN:'MX',MYR:'MY',MZN:'MZ',NAD:'NA',NGN:'NG',NIO:'NI',NOK:'NO,BV,SJ',NPR:'NP',NZD:'NZ,CK,NU,PN,TK',OMR:'OM',PAB:'PA',PEN:'PE',PGK:'PG',PHP:'PH',PKR:'PK',PLN:'PL',PYG:'PY',QAR:'QA',RON:'RO',RSD:'RS',RUB:'RU',RWF:'RW',SAR:'SA',SBD:'SB',SCR:'SC',SDG:'SD',SEK:'SE',SGD:'SG',SHP:'SH',SLE:'SL',SOS:'SO',SRD:'SR',SSP:'SS',STN:'ST',SYP:'SY',SZL:'SZ',THB:'TH',TJS:'TJ',TMT:'TM',TND:'TN',TOP:'TO',TRY:'TR',TTD:'TT',TWD:'TW',TZS:'TZ',UAH:'UA',UGX:'UG',UYU:'UY',UZS:'UZ',VES:'VE',VND:'VN',VUV:'VU',WST:'WS',YER:'YE',ZAR:'ZA',ZMW:'ZM',ZWG:'ZW',
  XAF:'CF,CG,CM,GA,GQ,TD',XCD:'AI,AG,DM,GD,KN,LC,MS,VC',XCG:'CW,SX',XOF:'BJ,BF,CI,GW,ML,NE,SN,TG',XPF:'PF,NC,WF',
  AWG:'AW'
});
// Territory defaults are explicit. Country choice never establishes a payment
// currency, a tax jurisdiction or an entitlement; visitors may override it.
const EXTRA_COUNTRIES = Object.freeze({
  AW:'AWG',BS:'BSD',CW:'XCG',SX:'XCG',BQ:'USD',IO:'USD',CC:'AUD',CX:'AUD',FK:'FKP',FO:'DKK',GF:'EUR',GP:'EUR',MQ:'EUR',YT:'EUR',RE:'EUR',BL:'EUR',MF:'EUR',PM:'EUR',AX:'EUR',SJ:'NOK',BV:'NOK',TK:'NZD',NU:'NZD',CK:'NZD',PN:'NZD',GS:'GBP',GG:'GBP',IM:'GBP',JE:'GBP',PS:'ILS',EH:'MAD',VA:'EUR',XK:'EUR',ME:'EUR',GI:'GIP',SH:'SHP',TL:'USD',PR:'USD',GU:'USD',VI:'USD',AS:'USD',MP:'USD',PW:'USD',FM:'USD',MH:'USD',TC:'USD',VG:'USD',SV:'USD',AI:'XCD',AG:'XCD',DM:'XCD',GD:'XCD',KN:'XCD',LC:'XCD',MS:'XCD',VC:'XCD',PF:'XPF',NC:'XPF',WF:'XPF',KI:'AUD',NR:'AUD',TV:'AUD',NF:'AUD',HM:'AUD'
});
const COUNTRY_TO_CURRENCY = Object.freeze(Object.fromEntries([
  ...Object.entries(COUNTRY_CURRENCY).flatMap(([currency, codes])=>codes.split(',').map(code=>code.trim()).filter(code=>/^[A-Z]{2}$/.test(code)).map(code=>[code,currency])),
  ...Object.entries(EXTRA_COUNTRIES)
]));
const COUNTRIES = Object.freeze([...new Set(Object.keys(COUNTRY_TO_CURRENCY))].sort());
const CURRENCIES = Object.freeze([...new Set([...Object.keys(COUNTRY_CURRENCY),...Object.values(COUNTRY_TO_CURRENCY)])].sort());
const COUNTRY_KEY='bluecall-price-country', CURRENCY_KEY='bluecall-price-currency';
const RATE_URL='https://open.er-api.com/v6/latest/USD';
const COUNTRY_URL='https://api.country.is/';
const MAX_RATE_AGE=48*60*60*1000;
let ratesPromise, countryPromise, validRates=null, detectedCountry='',ratesSettled=false;

const copy=(d,k)=>String(d?.pricing?.[k]??'');
function safeStored(key){try{return localStorage.getItem(key)||'';}catch{return '';}}
function saveChoice(country,currency){try{if(country)localStorage.setItem(COUNTRY_KEY,country);else localStorage.removeItem(COUNTRY_KEY);if(currency)localStorage.setItem(CURRENCY_KEY,currency);}catch{}}
function pageLocale(d){return d?.common?.locale||(typeof document==='object'?document.documentElement.lang:'en')||'en';}
function displayName(type,code,locale){try{return new Intl.DisplayNames([locale],{type}).of(code)||code;}catch{return code;}}
function currencyCodes(){
  try { if(Intl.supportedValuesOf){const supported=Intl.supportedValuesOf('currency');return [...new Set([...CURRENCIES,...supported])].sort();} } catch {}
  return CURRENCIES;
}
function currencyOptions(d,esc,selected){const locale=pageLocale(d);return currencyCodes().map(code=>`<option value="${code}"${code===selected?' selected':''}>${code} · ${esc(displayName('currency',code,locale))}</option>`).join('');}
function countryOptions(d,esc,selected){const locale=pageLocale(d);return COUNTRIES.map(code=>({code,name:displayName('region',code,locale)})).sort((a,b)=>a.name.localeCompare(b.name,locale)).map(({code,name})=>`<option value="${code}"${code===selected?' selected':''}>${esc(name)} · ${COUNTRY_TO_CURRENCY[code]}</option>`).join('');}
function format(amount,currency,locale){
  try{return new Intl.NumberFormat(locale,{style:'currency',currency,currencyDisplay:'code'}).format(amount);}catch{return `${currency} ${new Intl.NumberFormat(locale,{maximumFractionDigits:2}).format(amount)}`;}
}
function currentRates(){return validRates&&Date.now()-validRates.updated<=MAX_RATE_AGE?validRates:null;}
function rateAge(data){
  const stamp=Number(data?.time_last_update_unix)*1000, now=Date.now();
  if(!Number.isFinite(stamp)||stamp>now+5*60*1000||now-stamp>MAX_RATE_AGE)return null;
  const next=Number(data?.time_next_update_unix)*1000;
  if(Number.isFinite(next)&&next<=stamp)return null;
  return stamp;
}
async function getRates(){
  if(ratesPromise)return ratesPromise;
  ratesPromise=(async()=>{
    try{
      const r=await fetch(RATE_URL,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(5000)});
      if(!r.ok)throw Error('rate response');
      const data=await r.json(), stamp=rateAge(data), rates=data?.rates;
      if(data?.result!=='success'||data?.base_code!=='USD'||!stamp||!rates||typeof rates!=='object'||Number(rates.USD)!==1)throw Error('rate data');
      const clean={};for(const code of currencyCodes()){const value=Number(rates[code]);if(Number.isFinite(value)&&value>0&&value<1e8)clean[code]=value;}
      clean.USD=1;validRates={updated:stamp,rates:clean};ratesSettled=true;return validRates;
    }catch{ratesSettled=true;return null;}
  })();
  return ratesPromise;
}
async function getCountry(){
  if(countryPromise)return countryPromise;
  countryPromise=(async()=>{
    try{
      const r=await fetch(COUNTRY_URL,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(4500)});
      if(!r.ok)throw Error('country response');
      const data=await r.json(), code=String(data?.country||'').toUpperCase();
      detectedCountry=COUNTRIES.includes(code)?code:'';return detectedCountry;
    }catch{return '';}
  })();
  return countryPromise;
}
function dateLabel(timestamp,locale){try{return new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(timestamp));}catch{return new Date(timestamp).toISOString().slice(0,10);}}

export function pricing(d,esc){
  const savedCountry=safeStored(COUNTRY_KEY),savedCurrency=safeStored(CURRENCY_KEY);
  const country=COUNTRIES.includes(savedCountry)?savedCountry:detectedCountry;
  const currency=CURRENCIES.includes(savedCurrency)||currencyCodes().includes(savedCurrency)?savedCurrency:(country?COUNTRY_TO_CURRENCY[country]:'USD');
  const locale=pageLocale(d);
  const available=currentRates(),rate=available?.rates?.[currency];
  const monthly=rate?format(2*rate,currency,locale):currency==='USD'?'$2.00':`— ${currency}`;
  const annual=rate?format(20*rate,currency,locale):currency==='USD'?'$20.00':`— ${currency}`;
  const rateText=available&&rate?`${esc(copy(d,'rateUpdated'))} ${esc(dateLabel(available.updated,locale))} · <a href="https://www.exchangerate-api.com/" target="_blank" rel="noopener noreferrer">ExchangeRate-API</a>`:esc(currency==='USD'?copy(d,'referencePrices'):copy(d,'estimateUnavailable'));
  const countryValue=country||'';
  return `<section id="pricing" class="section pricing-section"><div class="wrap"><div class="section-heading pricing-heading"><p class="eyebrow">${esc(copy(d,'eyebrow'))}</p><h2>${esc(copy(d,'title'))}</h2><p>${esc(copy(d,'intro'))}</p></div><p class="pricing-product-note">${esc(copy(d,'legalNote'))}</p><div class="pricing-controls"><label>${esc(copy(d,'countryLabel'))}<select data-pricing-country disabled><option value="">${esc(copy(d,'chooseCountry'))}</option>${countryOptions(d,esc,countryValue)}</select></label><label>${esc(copy(d,'currencyLabel'))}<select data-pricing-currency disabled>${currencyOptions(d,esc,currency)}</select></label><p>${esc(copy(d,'regionNote'))}</p></div><noscript><p class="pricing-note">${esc(copy(d,'noScript'))}</p></noscript><div class="pricing-grid"><article class="price-option"><p class="price-kicker">${esc(copy(d,'monthlyLabel'))}</p><p class="price-amount" data-monthly-price dir="auto">${esc(monthly)}</p><p class="price-period">${esc(copy(d,'monthlyPeriod'))}</p><a class="button" href="#downloads">${esc(copy(d,'tryButton'))}</a></article><article class="price-option price-option-featured"><p class="price-kicker">${esc(copy(d,'annualLabel'))}</p><p class="price-amount" data-annual-price dir="auto">${esc(annual)}</p><p class="price-period">${esc(copy(d,'annualPeriod'))}</p><p class="price-equivalent">${esc(copy(d,'annualEquivalent'))}</p><a class="button" href="#downloads">${esc(copy(d,'tryButton'))}</a></article></div><p class="pricing-note" data-pricing-status role="status" aria-live="polite">${rateText}</p><p class="pricing-note">${esc(copy(d,'disclaimer'))}</p><p class="pricing-policy-links"><a href="terms.html">${esc(d.nav?.terms||'Terms & Conditions')}</a><a href="refunds.html">${esc(d.nav?.refunds||'Cancellation & Refunds')}</a></p></div></section>`;
}

export function mountPricing(d){
  const root=document.getElementById('pricing');if(!root)return;
  const countrySelect=root.querySelector('[data-pricing-country]'),currencySelect=root.querySelector('[data-pricing-currency]');
  countrySelect.disabled=false;currencySelect.disabled=false;
  const locale=pageLocale(d), rtl=['ar','ur'].includes(locale);
  let touched=false;
  const update=()=>{
    const currency=currencySelect.value||'USD';
    const available=currentRates(),rate=available?.rates?.[currency];
    root.querySelector('[data-monthly-price]').textContent=rate?format(2*rate,currency,locale):currency==='USD'?'$2.00':`— ${currency}`;
    root.querySelector('[data-annual-price]').textContent=rate?format(20*rate,currency,locale):currency==='USD'?'$20.00':`— ${currency}`;
    const status=root.querySelector('[data-pricing-status]');
    if(available&&rate)status.innerHTML=bidiHtml(`${escText(copy(d,'rateUpdated'))} ${escText(dateLabel(available.updated,locale))} · <a href="https://www.exchangerate-api.com/" target="_blank" rel="noopener noreferrer">ExchangeRate-API</a>`,rtl);
    else status.textContent=bidiText(!ratesSettled?copy(d,'estimateLoading'):currency==='USD'?copy(d,'referencePrices'):copy(d,'estimateUnavailable'),rtl);
  };
  countrySelect.value=COUNTRIES.includes(safeStored(COUNTRY_KEY))?safeStored(COUNTRY_KEY):detectedCountry;
  currencySelect.value=currencyCodes().includes(safeStored(CURRENCY_KEY))?safeStored(CURRENCY_KEY):(countrySelect.value?COUNTRY_TO_CURRENCY[countrySelect.value]:'USD');
  countrySelect.addEventListener('change',()=>{
    touched=true;
    const country=countrySelect.value;
    if(country&&COUNTRY_TO_CURRENCY[country])currencySelect.value=COUNTRY_TO_CURRENCY[country];
    saveChoice(country,currencySelect.value);update();
  });
  currencySelect.addEventListener('change',()=>{touched=true;saveChoice(countrySelect.value,currencySelect.value);update();});
  update();
  if(!countrySelect.value&&!safeStored(CURRENCY_KEY))getCountry().then(country=>{
    if(!country||!root.isConnected||touched||countrySelect.value||safeStored(CURRENCY_KEY))return;
    countrySelect.value=country;currencySelect.value=COUNTRY_TO_CURRENCY[country]||'USD';update();
  });
  getRates().then(update);
}

function escText(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
