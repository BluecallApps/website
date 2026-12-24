import {parsePhoneNumberFromString,getCountries,getCountryCallingCode,getExampleNumber} from './vendor/libphonenumber-max.js?v=validation20261224r2';
import {examples} from './vendor/mobile-examples.js?v=validation20261224r2';
export const mobileCountries=Object.freeze(getCountries());
export const callingCode=country=>getCountryCallingCode(country);
export function asciiDigits(value){return String(value??'').replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-0x660)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-0x6f0));}
export function mobileExample(country){return getExampleNumber(country,examples)?.formatNational()||'';}
export function mobileNumber(country,input,{international=false}={}){
 if(!mobileCountries.includes(country)||typeof input!=='string')throw Error('INVALID_MOBILE');
 const text=asciiDigits(input).trim();
 // The UI field is national-only; API values must already be canonical E.164.
 if(international?!/^\+[1-9][0-9]{1,14}$/.test(text):!/[0-9]/.test(text)||!/^[0-9 ()-]{1,32}$/.test(text))throw Error('INVALID_MOBILE');
 const phone=parsePhoneNumberFromString(text,{defaultCountry:country,extract:false});
 if(!phone||phone.country!==country||!phone.isPossible()||!phone.isValid()||!['MOBILE','FIXED_LINE_OR_MOBILE'].includes(phone.getType())||phone.ext)throw Error('INVALID_MOBILE');
 if(international&&phone.number!==text)throw Error('INVALID_MOBILE');
 return phone.number;
}
