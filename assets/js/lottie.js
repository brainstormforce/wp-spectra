UAGBLottie = {
	getElement : ( id ) => {
		// Check if the script has run once already on the given element (required for homepage sidebar usage case).
		const getJsELement = document.querySelector( `.${id}:not(.uagb-activated-script)` );
		if( ! getJsELement ) return null;

		// Ensures that the script only runs once on the given element (required for homepage sidebar usage case).
		getJsELement.classList.add( 'uagb-activated-script' );
		return getJsELement;
	},
	// Recursively remove After-Effects expression sinks (string `x` and `xf`) from the
	// animation data so no expression can execute, independent of the bundled lottie-web
	// build. Easing data (array-valued `x` in bezier i/o objects) is left untouched.
	stripExpressions : ( data ) => {
		if ( Array.isArray( data ) ) {
			data.forEach( UAGBLottie.stripExpressions );
		} else if ( data && typeof data === 'object' ) {
			if ( typeof data.x === 'string' ) {
				delete data.x;
			}
			if ( Object.prototype.hasOwnProperty.call( data, 'xf' ) ) {
				delete data.xf;
			}
			Object.keys( data ).forEach( ( key ) => UAGBLottie.stripExpressions( data[ key ] ) );
		}
		return data;
	},
	bindEvents( animation, attr, getLottieElement ) {
		animation.setSpeed( attr.speed );

		const reversedir = attr.reverse && attr.loop ? -1 : 1;

		animation.setDirection( reversedir );

		if ( 'hover' === attr.playOn ) {
			getLottieElement.addEventListener( 'mouseenter', function () {
				animation.play();
			} );
			getLottieElement.addEventListener( 'mouseleave', function () {
				animation.stop();
			} );
		} else if ( 'click' === attr.playOn ) {
			getLottieElement.addEventListener( 'click', function () {
				animation.stop();
				animation.play();
			} );
		} else if ( 'scroll' === attr.playOn ) {
			window.addEventListener( 'scroll', function () {
				animation.stop();
				animation.play();
			} );
		}
	},
	_run( attr, id ) {
		const getLottieElement = UAGBLottie.getElement( id );
		if( ! getLottieElement ){
			return;
		}

		// A missing or non-string source has no animation to load; bail before
		// resolving so an empty value can't resolve to (and fetch) the current page.
		if ( typeof attr.lottieURl !== 'string' || '' === attr.lottieURl.trim() ) {
			return;
		}

		// Resolve the source against the current page so absolute, protocol-relative
		// ( //host/file ) and root/relative ( /path/file, path/file ) URLs all work,
		// then reject any non-http(s) scheme ( data:, blob:, javascript:, file: … )
		// before touching the player.
		let jsonUrl;
		try {
			jsonUrl = new URL( attr.lottieURl, window.location.href );
		} catch ( e ) {
			return;
		}
		if ( ! /^https?:$/i.test( jsonUrl.protocol ) ) {
			return;
		}

		// Fetch the animation ourselves, strip expression sinks, and pass the sanitized
		// animationData to the player instead of a raw path. bodymovin resolves an
		// animationData asset folder ( "u": "images/" ) against the page, not the JSON,
		// so animations that keep images in separate files 404; rewrite each external
		// asset folder to an absolute URL based on the JSON URL so they load again.
		fetch( jsonUrl.href )
			.then( ( response ) => ( response.ok ? response.json() : Promise.reject() ) )
			.then( ( data ) => {
				( data.assets || [] ).forEach( ( asset ) => {
					// Only external image assets ( have a file name, not embedded base64 ).
					if ( asset && asset.p && 1 !== asset.e ) {
						try {
							asset.u = new URL( asset.u || '', jsonUrl ).href;
						} catch ( e ) {} // eslint-disable-line no-empty
					}
				} );

				const animation = bodymovin.loadAnimation( {
					container: getLottieElement,
					renderer: 'svg',
					loop: attr.loop,
					autoplay: 'none' === attr.playOn ? true : false,
					animationData: UAGBLottie.stripExpressions( data ),
					rendererSettings: {
						preserveAspectRatio: 'xMidYMid',
						className: 'uagb-lottie-inner-wrap',
					},
				} );

				UAGBLottie.bindEvents( animation, attr, getLottieElement );
			} )
			.catch( () => {} );
	},
};
