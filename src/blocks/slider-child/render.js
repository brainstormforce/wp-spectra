import { useInnerBlocksProps, useBlockProps } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import { memo } from '@wordpress/element';
import { innerBlockTemplateProps } from '@Controls/inner-block-template';

// Inner blocks template applied on insert. The slide title is indexed, so it is
// built from the slide position; `slideIndex` defaults to 0 for the block type
// settings declaration (first slide), matching what render passes for slide 1.
export const getSliderChildTemplate = ( slideIndex = 0 ) => [
	[
		'uagb/container',
		{ variationSelected: true },
		[
			[
				'uagb/info-box',
				{
					showIcon: false,
					ctaType: 'button',
					infoBoxTitle: __( 'Slide ', 'ultimate-addons-for-gutenberg' ) + parseInt( slideIndex + 1 ),
					showCtaIcon: false,
					paddingBtnTop: 12,
					paddingBtnRight: 24,
					paddingBtnBottom: 12,
					paddingBtnLeft: 24,
				},
			],
		],
	],
];

const Render = ( props ) => {

	const { slideIndex } = props;

	// Only parent blocks.
	const parentBlocks = wp.blocks.getBlockTypes().filter( function ( item ) {
		return ! item.parent;
	} );

	const TEMPLATE = getSliderChildTemplate( slideIndex );

	// Hide slider block.
	const ALLOWED_BLOCKS = parentBlocks
		.map( ( block ) => block.name )
		.filter(
			( blockName ) => [ 'uagb/slider', 'uagb/post-carousel', 'uagb/testimonial' ].indexOf( blockName ) === -1
		);

	const innerBlockOptions = {
		allowedBlocks: ALLOWED_BLOCKS,
		...innerBlockTemplateProps( TEMPLATE ),
	};

	const blockProps = useBlockProps( {
		className: 'uagb-slider-child-wrap swiper-slide',
	} );

	const innerBlocksProps = useInnerBlocksProps(
		{
			className: `swiper-content`,
			slot: 'container-start',
		},
		innerBlockOptions
	);

	return (
		<div { ...blockProps }>
			<div { ...innerBlocksProps } />
		</div>
	);
};

export default memo( Render );
