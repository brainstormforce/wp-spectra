import classnames from 'classnames';
import ContentTmClasses from '.././classes';
import { useLayoutEffect, memo } from '@wordpress/element';
import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import { innerBlockTemplateProps } from '@Controls/inner-block-template';
import styles from './editor.lazy.scss';

const ALLOWED_BLOCKS = [ 'uagb/content-timeline-child' ];

export const TIMELINE_TEMPLATE = [ 1, 2, 3, 4, 5 ].map( ( i ) => [
	'uagb/content-timeline-child',
	{
		time_heading: __( 'Timeline Heading ', 'ultimate-addons-for-gutenberg' ) + i,
		time_desc: __(
			'This is timeline description. Please click here to change this description.',
			'ultimate-addons-for-gutenberg'
		),
	},
] );

const Render = ( props ) => {
	// Add and remove the CSS on the drop and remove of the component.
	useLayoutEffect( () => {
		styles.use();
		return () => {
			styles.unuse();
		};
	}, [] );

	// Setup the attributes.
	const {
		className,
		attributes: { block_id },
		attributes,
		deviceType,
	} = props;

	const blockProps = useBlockProps( {
		className: classnames(
			className,
			'uagb-timeline__outer-wrap',
			`uagb-editor-preview-mode-${ deviceType.toLowerCase() }`,
			`uagb-block-${ block_id }`,
			'uagb-timeline__content-wrap',
			...ContentTmClasses( attributes, deviceType )
		),
	} );

	return (
		<div
			{ ...blockProps }
		>
			<InnerBlocks
				{ ...innerBlockTemplateProps( TIMELINE_TEMPLATE ) }
				templateLock={ false }
				allowedBlocks={ ALLOWED_BLOCKS }
			/>
			<div className="uagb-timeline__line">
				<div className="uagb-timeline__line__inner"></div>
			</div>
		</div>
	);
};

export default memo( Render );
