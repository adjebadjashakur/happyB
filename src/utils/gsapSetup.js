import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Correctif global de stabilité pour GSAP 3.15.x :
 * pendant ScrollTrigger.refresh(), un trigger `once: true` déjà dépassé pouvait
 * s'auto-détruire (self.kill) en pleine boucle interne de rafraîchissement,
 * ce qui corrompait le tableau des triggers (erreur "reading 'end'" + écran blanc
 * lors d'un saut direct vers une ancre ou d'un chargement paresseux).
 *
 * `limitCallbacks: true` garantit que les callbacks `once` ne se déclenchent que
 * lors d'un vrai changement d'état au défilement (onEnter / onLeave), jamais en
 * plein recalcul de positions. Les animations au scroll restent identiques.
 */
ScrollTrigger.config({ limitCallbacks: true });

export { gsap, ScrollTrigger };
