import { useLayoutEffect, useEffect, useState, memo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import classnames from 'classnames';
import { Player } from '@lottiefiles/react-lottie-player';
import styles from './editor.lazy.scss';
import { getFallbackNumber } from '@Controls/getAttributeFallback';
import { MediaPlaceholder, BlockIcon, useBlockProps } from '@wordpress/block-editor';
import UAGB_Block_Icons from '@Controls/block-icons';
import { isSafeLottieUrl, stripLottieExpressions } from './lottie-security';

const Render = ( props ) => {
	// Add and remove the CSS on the drop and remove of the component.
	useLayoutEffect( () => {
		styles.use();
		return () => {
			styles.unuse();
		};
	}, [] );

	const { attributes, setAttributes, deviceType, lottieplayer, name } = props;

	const blockName = name.replace( 'uagb/', '' );

	const { loop, speed, reverse, lottieURl, playOn, align, jsonLottie } = attributes;

	const reversedir = reverse && loop ? -1 : 1;

	// Fetch the animation and strip expression sinks before handing it to the player,
	// so no After-Effects expression can execute in the editor regardless of the
	// bundled lottie-web build. Only http(s) sources are fetched.
	const [ animationData, setAnimationData ] = useState( null );

	useEffect( () => {
		let active = true;

		if ( ! isSafeLottieUrl( lottieURl ) ) {
			setAnimationData( null );
			return undefined;
		}

		fetch( lottieURl )
			.then( ( response ) => ( response.ok ? response.json() : Promise.reject() ) )
			.then( ( data ) => {
				if ( active ) {
					setAnimationData( stripLottieExpressions( data ) );
				}
			} )
			.catch( () => {
				if ( active ) {
					setAnimationData( null );
				}
			} );

		return () => {
			active = false;
		};
	}, [ lottieURl ] );

	//Check if given url is valid or not for json extension. Only http(s) URLs are accepted.
	const validJsonPath =
		lottieURl && lottieURl.endsWith( '.json' ) && isSafeLottieUrl( lottieURl ) ? 'valid' : 'invalid';

	const handleLottieMouseEnter = () => {
		lottieplayer.current.setPlayerDirection( reversedir );
		lottieplayer.current.play();
	};

	const handleLottieMouseLeave = () => {
		lottieplayer.current.setPlayerDirection( reversedir );
		lottieplayer.current.stop();
	};

	const toStopPlayAnimation = () => {
		lottieplayer.current.stop();
	};

	const onSelectLottieJSON = ( media ) => {
		if ( ! media || ! media.url ) {
			setAttributes( { jsonLottie: null } );
			return;
		}

		setAttributes( { jsonLottie: media, lottieURl: media.url, lottieSource: 'library' } );
	};

	const onSelectLottieURL = ( mediaURL ) => {
		if ( ! isSafeLottieUrl( mediaURL ) ) {
			return;
		}
		setAttributes( { lottieURl: mediaURL, lottieSource: 'url' } );
	};

	const blockProps = useBlockProps( {
		className: classnames(
			`uagb-block-${ attributes.block_id }`,
			'uagb-lottie__outer-wrap',
			`uagb-lottie__${ align }`,
			`uagb-editor-preview-mode-${ deviceType.toLowerCase() }`
		),
		onMouseEnter: 'hover' === playOn ? handleLottieMouseEnter : toStopPlayAnimation,
		onMouseLeave: 'hover' === playOn ? handleLottieMouseLeave : toStopPlayAnimation,
		onClick: 'click' === playOn ? handleLottieMouseEnter : toStopPlayAnimation,
	} );

	if ( validJsonPath === 'invalid' ) {
		return (
			<div className="uagb-lottie_upload_wrap">
				<MediaPlaceholder
					icon={<BlockIcon icon={UAGB_Block_Icons.lottie} />}
					labels={{
						title: __( 'Lottie', 'ultimate-addons-for-gutenberg' ),
						instructions: __(
							'Allows you to add fancy animation i.e Lottie to your website.',
							'ultimate-addons-for-gutenberg'
						),
					}}
					accept={['application/json']}
					allowedTypes={['application/json']}
					value={jsonLottie}
					onSelect={onSelectLottieJSON}
					onSelectURL={( value ) => onSelectLottieURL( value )}
				/>
			</div>
		);
	}

	return (
		<div // eslint-disable-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
			{ ...blockProps }
		>
			<Player
				autoplay={ true }
				ref={ lottieplayer }
				src={ animationData || lottieURl }
				loop={ loop }
				speed={ getFallbackNumber( speed, 'speed', blockName ) }
			></Player>
		</div>
	);
};

export default memo( Render );
