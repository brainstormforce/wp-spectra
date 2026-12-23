/**
 * Build-time security guard: neutralize the lottie-web expression `eval()` sinks
 * in the shipped bundles.
 *
 * The Lottie block's editor preview uses @lottiefiles/react-lottie-player, which
 * inlines the full lottie-web build, and the frontend player uses the vendored
 * assets/js/uagb-bodymovin.min.js. Both run animation "expression" strings (the
 * `x`/`xf` fields of the fetched JSON) through eval(), so an attacker-chosen Lottie
 * URL could execute script when the animation is played. Spectra never authors
 * expressions, so we strip the eval() calls; the property simply falls back to its
 * base keyframe value and the animation still renders.
 *
 * Run automatically at the end of `npm run build`. Idempotent. Exits non-zero if any
 * eval() survives, so a lottie-web rebuild that changes the minified shape fails the
 * build instead of silently shipping the sink.
 *
 * @package
 */

const fs = require( 'fs' );
const path = require( 'path' );

const root = path.resolve( __dirname, '..' );

const targets = [
	path.resolve( root, 'dist', 'blocks.min.js' ),
	path.resolve( root, 'assets', 'js', 'uagb-bodymovin.min.js' ),
];

const sinks = [
	// var expression_function = eval("[function _expression_function(){"+val+";scoped_bm_rt=$bm_rt}]")[0]
	{
		re: /=eval\("\[function _expression_function\(\)\{"\+\w+\+";scoped_bm_rt=\$bm_rt\}\]"\)\[0\]/g,
		to: '=[function _expression_function(){scoped_bm_rt=$bm_rt}][0]',
	},
	// __expression_functions[i] = eval("(function(){ return "+data.xf[i]+"}())")
	{
		re: /=eval\("\(function\(\)\{ return "\+[^+]+\+"\}\(\)\)"\)/g,
		to: '=0',
	},
];

let failed = false;

targets.forEach( ( target ) => {
	if ( ! fs.existsSync( target ) ) {
		// Bundle not built yet (e.g. frontend-only build) — nothing to do.
		return;
	}

	let source = fs.readFileSync( target, 'utf8' );
	const before = ( source.match( /eval\(/g ) || [] ).length;

	sinks.forEach( ( sink ) => {
		source = source.replace( sink.re, sink.to );
	} );

	const after = ( source.match( /eval\(/g ) || [] ).length;
	fs.writeFileSync( target, source );

	const rel = path.relative( root, target );
	// eslint-disable-next-line no-console -- intentional build-time diagnostic output for this CLI script.
	console.log( `[neutralize-lottie-expressions] ${ rel }: eval() calls ${ before } -> ${ after }` );

	if ( after > 0 ) {
		// eslint-disable-next-line no-console -- surface the failure to the build log.
		console.error(
			`[neutralize-lottie-expressions] ERROR: ${ after } eval() call(s) remain in ${ rel }. The lottie-web build shape likely changed — update the sink patterns before shipping.`
		);
		failed = true;
	}
} );

if ( failed ) {
	process.exit( 1 );
}
