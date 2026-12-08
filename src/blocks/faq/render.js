/**
 * BLOCK: FAQ
 */

import classnames from 'classnames';
import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';
import { useLayoutEffect, memo } from '@wordpress/element';
import { innerBlockTemplateProps } from '@Controls/inner-block-template';

import styles from './editor.lazy.scss';
const ALLOWED_BLOCKS = [ 'uagb/faq-child' ];

export const FAQ_TEMPLATE = [ [ 'uagb/faq-child' ], [ 'uagb/faq-child' ] ];

const Render = ( props ) => {
	// Add and remove the CSS on the drop and remove of the component.
	useLayoutEffect( () => {
		styles.use();
		return () => {
			styles.unuse();
		};
	}, [] );

	const { attributes, deviceType } = props;
	const { equalHeight, block_id } = attributes;

	const equalHeightClass = equalHeight ? 'uagb-faq-equal-height' : '';

	const blockProps = useBlockProps( {
		className: classnames(
			'uagb-faq__outer-wrap',
			`uagb-editor-preview-mode-${ deviceType.toLowerCase() }`,
			`uagb-block-${ block_id }`,
			`uagb-faq-icon-${ attributes.iconAlign }`,
			`uagb-faq-layout-${ attributes.layout }`,
			`uagb-faq-expand-first-${ attributes.expandFirstItem }`,
			`uagb-faq-inactive-other-${ attributes.inactiveOtherItems }`,
			equalHeightClass
		),
	} );

	return (
		<div
			{ ...blockProps }
			data-faqtoggle={ attributes.enableToggle }
			role="tablist"
		>
			<InnerBlocks
				{ ...innerBlockTemplateProps( FAQ_TEMPLATE ) }
				templateLock={ false }
				allowedBlocks={ ALLOWED_BLOCKS }
				__experimentalMoverDirection={ 'vertical' }
			/>
		</div>
	);
};

export default memo( Render );
