// Public Firebase configuration; payment credentials belong only on the server.
// Host config has no authDomain. REST auth does not require one; do not guess it.
export const FIREBASE = Object.freeze({projectId:'sim-gate-2026',authDomain:null,apiKey:'AIzaSyAORtazFQJlFFxKVEzxsffP-Az_WAKfMIw'});
export const PLANS = Object.freeze({monthly:Object.freeze({egp:105,usd:2,days:30}),annual:Object.freeze({egp:1050,usd:20,days:365})});
export const PAYMENT = Object.freeze({mode:'XPAY_SANDBOX_PREVIEW',endpoint:null,hostedOrigin:'https://checkout.xpay.app',policyVersion:'2026-12-24'});
