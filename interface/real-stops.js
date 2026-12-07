(function(root){
'use strict';
// Embed URLs supplied by the author in PUNTOS(2).txt, 2026-12-02.
// Match the existing five-stop Fielding route: source points 1, 2, 3, 6, 7.
// They identify configured reference views, never the live pose of the iframe.
root.OSP_REAL_STOPS=Object.freeze([
 {id:'A',sourcePoint:1,title:'Inicio del tramo',date:'febrero de 2020',coordinates:[25.84153577212037,-80.26489624342352],embedUrl:'https://www.google.com/maps/embed?pb=!3m2!1sen!2sus!4v1796160903661!5m2!1sen!2sus!6m8!1m7!1seIVQydRbX7Ax24lmABmF1Q!2m2!1d25.84153577212037!2d-80.26489624342352!3f323.30509459458057!4f-20.513680181667368!5f0.7820865974627469'},
 {id:'B',sourcePoint:2,title:'Segundo punto del recorrido',date:'abril de 2013',coordinates:[25.84153058361141,-80.2652466045382],embedUrl:'https://www.google.com/maps/embed?pb=!3m2!1sen!2sus!4v1796160951635!5m2!1sen!2sus!6m8!1m7!1sDTUFlRTiVORQ0FGZtSjORQ!2m2!1d25.84153058361141!2d-80.2652466045382!3f12.570676014576968!4f-5.419904346167115!5f0.7820865974627469'},
 {id:'C',sourcePoint:3,title:'Punto intermedio',date:'abril de 2013',coordinates:[25.84152866053141,-80.26550212311669],embedUrl:'https://www.google.com/maps/embed?pb=!3m2!1sen!2sus!4v1796160992942!5m2!1sen!2sus!6m8!1m7!1s3lRoIAOUizN46kq4YwITtA!2m2!1d25.84152866053141!2d-80.26550212311669!3f304.5412122991505!4f0!5f0.7820865974627469'},
 {id:'D',sourcePoint:6,title:'Cuarto punto del recorrido',date:'abril de 2013',coordinates:[25.84148504220066,-80.26637542263931],embedUrl:'https://www.google.com/maps/embed?pb=!3m2!1sen!2sus!4v1796161170281!5m2!1sen!2sus!6m8!1m7!1sAe2LhEYNUIlD_vhViUmIFg!2m2!1d25.84148504220066!2d-80.26637542263931!3f64.99832516969421!4f0!5f0.7820865974627469'},
 {id:'E',sourcePoint:7,title:'Final del tramo',date:'abril de 2014',coordinates:[25.84144746177714,-80.2666812922434],embedUrl:'https://www.google.com/maps/embed?pb=!3m2!1sen!2sus!4v1796161206965!5m2!1sen!2sus!6m8!1m7!1sQ9yPQ7tFzpD2jDPDVoXPmg!2m2!1d25.84144746177714!2d-80.2666812922434!3f228.2858219072143!4f-11.111791596688832!5f0.7820865974627469'}
].map(s=>Object.freeze({...s,coordinates:Object.freeze(s.coordinates)})));
root.OSP_REAL_ASSETS=Object.freeze({pole:'Wood Utility Pole',light:'Streetlight Pole',power:'Power Equipment',fiber:'OH Cable / Fiber por verificar',splice:'Splice Closure',slack:'Slack Loop',riser:'Riser',handhole:'Handhole / Access Cover',manhole:'Manhole',hydrant:'Fire Hydrant',meter:'Water Meter Box',drain:'Storm Drain Inlet',tree:'Tree',other:'Otro / Por verificar'});
})(typeof window==='undefined'?globalThis:window);
