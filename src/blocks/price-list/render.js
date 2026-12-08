import classnames from 'classnames';
import { useLayoutEffect, memo } from '@wordpress/element';
import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';
import { innerBlockTemplateProps } from '@Controls/inner-block-template';
import styles from './editor.lazy.scss';
const ALLOWED_BLOCKS = [ 'uagb/restaurant-menu-child' ];

export const PRICE_LIST_TEMPLATE = [
	[ 'uagb/restaurant-menu-child', { id: 1 } ],
	[ 'uagb/restaurant-menu-child', { id: 2 } ],
	[ 'uagb/restaurant-menu-child', { id: 3 } ],
	[ 'uagb/restaurant-menu-child', { id: 4 } ],
];

const Render = ( props ) => {
	// Add and remove the CSS on the drop and remove of the component.
	useLayoutEffect( () => {
		styles.use();
		return () => {
			styles.unuse();
		};
	}, [] );

	const { className, attributes, deviceType } = props;

	// Setup the attributes.
	const { columns, tcolumns, mcolumns, block_id } = attributes;

	const blockProps = useBlockProps( {
		className: classnames(
			className,
			`uagb-editor-preview-mode-${ deviceType.toLowerCase() }`,
			`uagb-block-${ block_id }`,
			`uagb-rm__desk-column-${ columns }`,
			`uagb-rm__tablet-column-${ tcolumns }`,
			`uagb-rm__mobile-column-${ mcolumns }`
		),
	} );

	return (
		<div { ...blockProps }>
			<InnerBlocks
				{ ...innerBlockTemplateProps( PRICE_LIST_TEMPLATE ) }
				templateLock={ false }
				allowedBlocks={ ALLOWED_BLOCKS }
				__experimentalMoverDirection={ 'horizontal' }
			/>
		</div>
	);
};
export default memo( Render );
