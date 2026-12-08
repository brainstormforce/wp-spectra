import { observePreviewScale } from './preview-scaler';

let resizeCallback;
let observed;

const resizeEntry = ( target, width, height ) => ( {
	target,
	borderBoxSize: [ { inlineSize: width, blockSize: height } ],
} );

const flushFrame = () => jest.runOnlyPendingTimers();

const setup = ( { open = true } = {} ) => {
	document.body.innerHTML = `
		<div id="ast-block-templates-modal-wrap" class="${ open ? 'open' : '' }">
			<div class="frame"><div class="thumbnail"><div class="container"></div></div></div>
		</div>`;
	const frame = document.querySelector( '.frame' );
	const thumbnail = document.querySelector( '.thumbnail' );
	const container = document.querySelector( '.container' );
	const preview = observePreviewScale( thumbnail, container, {
		setMinHeight: true,
	} );
	return { frame, thumbnail, container, preview };
};

beforeEach( () => {
	jest.useFakeTimers();
	observed = new Set();
	window.requestAnimationFrame = ( cb ) => setTimeout( cb, 16 );
	window.cancelAnimationFrame = ( id ) => clearTimeout( id );
	window.ResizeObserver = class {
		constructor( cb ) {
			resizeCallback = cb;
		}
		observe( el ) {
			observed.add( el );
		}
		unobserve( el ) {
			observed.delete( el );
		}
		disconnect() {
			observed.clear();
		}
	};
} );

afterEach( () => {
	jest.useRealTimers();
} );

describe( 'observePreviewScale', () => {
	it( 'observes only the card and its preview, not the whole page', () => {
		const { frame, container, preview } = setup();

		expect( observed ).toEqual( new Set( [ frame, container ] ) );
		expect( observed.has( document.documentElement ) ).toBe( false );

		preview.disconnect();
	} );

	it( 'scales from the observed sizes in one animation frame', () => {
		const { frame, thumbnail, container, preview } = setup();

		resizeCallback( [
			resizeEntry( frame, 300, 100 ),
			resizeEntry( container, 1200, 800 ),
		] );
		expect( thumbnail.style.transform ).toBe( '' );

		flushFrame();
		expect( thumbnail.style.transform ).toBe( 'scale(0.25)' );
		expect( thumbnail.style.height ).toBe( '200px' );
		expect( frame.style.minHeight ).toBe( '200px' );

		preview.disconnect();
	} );

	it( 'does nothing while the library is closed and rescales on open', async () => {
		const { frame, thumbnail, container, preview } = setup( {
			open: false,
		} );

		resizeCallback( [
			resizeEntry( frame, 600, 100 ),
			resizeEntry( container, 1200, 400 ),
		] );
		flushFrame();
		expect( thumbnail.style.transform ).toBe( '' );

		document
			.getElementById( 'ast-block-templates-modal-wrap' )
			.classList.add( 'open' );
		// Let the MutationObserver callback run, then the frame.
		await Promise.resolve();
		flushFrame();

		expect( thumbnail.style.transform ).toBe( 'scale(0.5)' );
		expect( thumbnail.style.height ).toBe( '200px' );

		preview.disconnect();
	} );

	it( 'skips writes when the scale has not changed', () => {
		const { frame, thumbnail, container, preview } = setup();

		resizeCallback( [
			resizeEntry( frame, 300, 100 ),
			resizeEntry( container, 1200, 800 ),
		] );
		flushFrame();

		const setProperty = jest.spyOn( thumbnail.style, 'transform', 'set' );
		// The card only got taller (its min-height changed): same width, same scale.
		resizeCallback( [ resizeEntry( frame, 300, 200 ) ] );
		flushFrame();
		expect( setProperty ).not.toHaveBeenCalled();

		preview.disconnect();
	} );

	it( 'stops observing after disconnect', () => {
		const { frame, container, preview } = setup();

		preview.disconnect();

		expect( observed.has( frame ) ).toBe( false );
		expect( observed.has( container ) ).toBe( false );
	} );
} );
