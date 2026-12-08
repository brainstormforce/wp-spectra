/**
 * BLOCK: Buttons
 */

import UAGB_Block_Icons from '@Controls/block-icons';
import attributes from './attributes';
import Edit from './edit';
import deprecated from './deprecated';
import save from './save';
import './style.scss';
import { __ } from '@wordpress/i18n';
import { registerBlockType } from '@wordpress/blocks';
import PreviewImage from '@Controls/previewImage';
import { applyFilters } from '@wordpress/hooks';
import addCommonDataToSpectraBlocks from '@Controls/addCommonDataToSpectraBlocks';
import transforms from './transforms';
import { withBlockTypeTemplate } from '@Controls/inner-block-template';
let buttonsCommonData = {};
buttonsCommonData = applyFilters( 'uagb/buttons', addCommonDataToSpectraBlocks( buttonsCommonData ) );

// Declare the inner block template in the block type settings so WP 7.2+ resolves
// it without the deprecated InnerBlocks `template` prop (render still passes it on
// WP < 7.2). Mirrors the default-attribute output of `getButtonTemplate`.
const DEFAULT_TEMPLATE = Array.from(
	{ length: attributes.btn_count.default },
	( _dummy, i ) => [ 'uagb/buttons-child', attributes.buttons.default[ i ] || {} ]
);

registerBlockType( 'uagb/buttons', withBlockTypeTemplate( {
	...buttonsCommonData,
	apiVersion: 3,
	title: __( 'Buttons', 'ultimate-addons-for-gutenberg' ),
	description: __( 'Add multiple buttons to redirect user to different webpages.', 'ultimate-addons-for-gutenberg' ),
	icon: UAGB_Block_Icons.buttons,
	keywords: [ __( 'buttons', 'ultimate-addons-for-gutenberg' ), __( 'uag', 'ultimate-addons-for-gutenberg' ) ],
	supports: {
		anchor: true,
		html: false,
	},
	attributes,
	category: uagb_blocks_info.category,
	edit: ( props ) => ( props.attributes.isPreview ? <PreviewImage image="buttons" /> : <Edit { ...props } /> ),
	save,
	deprecated,
	transforms,


}, DEFAULT_TEMPLATE ) );
