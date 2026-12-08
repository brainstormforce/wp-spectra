/**
 * BLOCK: Slider
 */

import UAGB_Block_Icons from '@Controls/block-icons';
import attributes from './attributes';
import Edit from './edit';
import save from './save';
import './style.scss';
import { __ } from '@wordpress/i18n';
import { registerBlockType } from '@wordpress/blocks';
import PreviewImage from '@Controls/previewImage';
import { applyFilters } from '@wordpress/hooks';
import addCommonDataToSpectraBlocks from '@Controls/addCommonDataToSpectraBlocks';
import { withBlockTypeTemplate } from '@Controls/inner-block-template';
let sliderCommonData = {};
sliderCommonData = applyFilters( 'uagb/slider', addCommonDataToSpectraBlocks( sliderCommonData ) );

// Declare the inner block template in the block type settings so WP 7.2+ resolves
// it without the deprecated InnerBlocks `template` prop (render still passes it on
// WP < 7.2). Mirrors the static output of `getSliderTemplate` ( 3 default slides ).
const slide = ( title ) => [
	'uagb/slider-child',
	{},
	[
		[
			'uagb/container',
			{ variationSelected: true },
			[
				[
					'uagb/info-box',
					{
						showIcon: false,
						ctaType: 'button',
						infoBoxTitle: title,
						showCtaIcon: false,
						paddingBtnTop: 12,
						paddingBtnRight: 24,
						paddingBtnBottom: 12,
						paddingBtnLeft: 24,
					},
				],
			],
		],
	],
];
const DEFAULT_TEMPLATE = [
	slide( __( 'Slide 1', 'ultimate-addons-for-gutenberg' ) ),
	slide( __( 'Slide 2', 'ultimate-addons-for-gutenberg' ) ),
	slide( __( 'Slide 3', 'ultimate-addons-for-gutenberg' ) ),
];

registerBlockType( 'uagb/slider', withBlockTypeTemplate( {
	...sliderCommonData,
	apiVersion: 3,
	title: __( 'Slider', 'ultimate-addons-for-gutenberg' ),
	description: __( 'Create beautiful sliders with slider block.', 'ultimate-addons-for-gutenberg' ),
	icon: UAGB_Block_Icons.slider,
	keywords: [
		__( 'slider', 'ultimate-addons-for-gutenberg' ),
		__( 'uag', 'ultimate-addons-for-gutenberg' ),
		__( 'flex', 'ultimate-addons-for-gutenberg' ),
	],
	supports: {
		anchor: true,
		html: false,
	},
	attributes,
	category: uagb_blocks_info.category,
	edit: ( props ) => ( props.attributes.isPreview ? <PreviewImage image="slider" /> : <Edit { ...props } /> ),
	save,
}, DEFAULT_TEMPLATE ) );
