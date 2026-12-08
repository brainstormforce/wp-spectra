/**
 * Scales Design Library preview cards to fit their column.
 *
 * Every preview renders its content at a fixed 1200px width and is scaled down
 * to the width of its card. One shared ResizeObserver watches only each card's
 * own box and reuses the sizes it reports, so a window resize never makes the
 * cards force synchronous layouts. Writes are batched into a single animation
 * frame, and nothing is written while the library modal is closed; cards that
 * changed size meanwhile are rescaled once the modal opens.
 */

const PREVIEW_WIDTH = 1200;
const MODAL_ID = 'ast-block-templates-modal-wrap';

// Observed element (card frame or preview container) => preview record.
const previewsByElement = new Map();
const pendingPreviews = new Set();

let resizeObserver = null;
let modalObserver = null;
let frameRequest = 0;

const isLibraryOpen = () => {
	const modal = document.getElementById( MODAL_ID );
	return ! modal || modal.classList.contains( 'open' );
};

const getBorderBoxSize = ( entry ) => {
	const box = Array.isArray( entry.borderBoxSize )
		? entry.borderBoxSize[ 0 ]
		: entry.borderBoxSize;

	if ( box && typeof box.inlineSize === 'number' ) {
		return { width: box.inlineSize, height: box.blockSize };
	}

	return {
		width: entry.target.offsetWidth,
		height: entry.target.offsetHeight,
	};
};

const applyScale = ( preview ) => {
	const { thumbnail, frame, frameWidth, containerHeight } = preview;
	if ( ! frameWidth || containerHeight === null ) {
		return;
	}

	const scale = frameWidth / PREVIEW_WIDTH;
	const scaledHeight = scale * containerHeight;

	if ( preview.scale === scale && preview.scaledHeight === scaledHeight ) {
		return;
	}

	preview.scale = scale;
	preview.scaledHeight = scaledHeight;

	thumbnail.style.transform = `scale(${ scale })`;
	thumbnail.style.height = `${ scaledHeight }px`;

	if ( preview.setMinHeight ) {
		frame.style.minHeight = `${ scaledHeight }px`;
	}
};

const flushPending = () => {
	frameRequest = 0;

	if ( ! isLibraryOpen() ) {
		// Keep them pending; the modal observer flushes them on open.
		return;
	}

	pendingPreviews.forEach( applyScale );
	pendingPreviews.clear();
};

const scheduleFlush = () => {
	if ( ! frameRequest ) {
		frameRequest = window.requestAnimationFrame( flushPending );
	}
};

const handleResize = ( entries ) => {
	entries.forEach( ( entry ) => {
		const preview = previewsByElement.get( entry.target );
		if ( ! preview ) {
			return;
		}

		const { width, height } = getBorderBoxSize( entry );
		if ( entry.target === preview.frame ) {
			preview.frameWidth = width;
		} else {
			preview.containerHeight = height;
		}

		pendingPreviews.add( preview );
	} );

	if ( pendingPreviews.size ) {
		scheduleFlush();
	}
};

const startObservers = () => {
	if ( ! resizeObserver ) {
		resizeObserver = new window.ResizeObserver( handleResize );
	}

	const modal = document.getElementById( MODAL_ID );
	if ( ! modalObserver && modal ) {
		// Only the modal's own class list: it gains `open` when the library opens.
		modalObserver = new window.MutationObserver( () => {
			if ( pendingPreviews.size && isLibraryOpen() ) {
				scheduleFlush();
			}
		} );
		modalObserver.observe( modal, {
			attributes: true,
			attributeFilter: [ 'class' ],
		} );
	}
};

const stopObservers = () => {
	resizeObserver?.disconnect();
	modalObserver?.disconnect();
	resizeObserver = null;
	modalObserver = null;

	if ( frameRequest ) {
		window.cancelAnimationFrame( frameRequest );
		frameRequest = 0;
	}
};

/**
 * Start scaling a preview card.
 *
 * @param {HTMLElement} thumbnail            Element that receives the scale transform.
 * @param {HTMLElement} container            The 1200px wide preview content.
 * @param {Object}      options              Options.
 * @param {boolean}     options.setMinHeight Also set the card's min-height to the scaled height.
 * @return {{update: Function, disconnect: Function}|null} Controls for the preview.
 */
export const observePreviewScale = (
	thumbnail,
	container,
	{ setMinHeight = false } = {}
) => {
	const frame = thumbnail?.parentNode;
	if ( ! thumbnail || ! container || ! frame ) {
		return null;
	}

	if ( typeof window.ResizeObserver === 'undefined' ) {
		return null;
	}

	const preview = {
		thumbnail,
		container,
		frame,
		setMinHeight,
		frameWidth: 0,
		containerHeight: null,
		scale: null,
		scaledHeight: null,
	};

	startObservers();
	previewsByElement.set( frame, preview );
	previewsByElement.set( container, preview );
	resizeObserver.observe( frame );
	resizeObserver.observe( container );

	return {
		/**
		 * Scale right away, e.g. after new content is rendered, to avoid one
		 * unscaled frame. Measures once; skipped while the library is closed.
		 */
		update() {
			if ( ! isLibraryOpen() ) {
				return;
			}
			preview.frameWidth = frame.offsetWidth;
			preview.containerHeight = container.offsetHeight;
			applyScale( preview );
		},
		disconnect() {
			resizeObserver?.unobserve( frame );
			resizeObserver?.unobserve( container );
			previewsByElement.delete( frame );
			previewsByElement.delete( container );
			pendingPreviews.delete( preview );

			if ( ! previewsByElement.size ) {
				stopObservers();
			}
		},
	};
};
