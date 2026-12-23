/**
 * Security helpers for the Lottie block.
 *
 * @package
 */

/**
 * Whether a Lottie source URL is safe to load.
 *
 * Only absolute http(s) URLs are allowed. This rejects `data:`, `blob:`,
 * `javascript:`, `file:` and other schemes that could be used to point the
 * animation player at attacker-controlled content.
 *
 * @param {string} url Lottie animation URL.
 * @return {boolean} True when the URL uses the http or https scheme.
 */
export const isSafeLottieUrl = ( url ) =>
	'string' === typeof url && /^https?:\/\//i.test( url.trim() );

/**
 * Recursively strip After-Effects expression sinks from Lottie animation data.
 *
 * lottie-web evaluates the string `x` (and `xf`) fields of animated values as
 * code. Removing them before the animation is handed to the player guarantees
 * no expression can run, independent of which lottie-web build is bundled.
 * Easing data (the array-valued `x` inside bezier `i`/`o` objects) is a number
 * array, not a string, so it is left untouched and animations keep their timing.
 *
 * @param {*} data Parsed Lottie JSON (mutated in place).
 * @return {*} The sanitized data.
 */
export const stripLottieExpressions = ( data ) => {
	if ( Array.isArray( data ) ) {
		data.forEach( stripLottieExpressions );
	} else if ( data && 'object' === typeof data ) {
		if ( 'string' === typeof data.x ) {
			delete data.x;
		}
		if ( Object.prototype.hasOwnProperty.call( data, 'xf' ) ) {
			delete data.xf;
		}
		Object.keys( data ).forEach( ( key ) =>
			stripLottieExpressions( data[ key ] )
		);
	}
	return data;
};
