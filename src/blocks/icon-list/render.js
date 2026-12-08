// Import classes
import classnames from 'classnames';
import { InnerBlocks } from '@wordpress/block-editor';
import { useLayoutEffect, memo } from '@wordpress/element';
import { innerBlockTemplateProps } from '@Controls/inner-block-template';
import styles from './editor.lazy.scss';

const ALLOWED_BLOCKS = [ 'uagb/icon-list-child' ];

export const ICON_LIST_TEMPLATE = [
	[ 'uagb/icon-list-child', { id: 1 } ],
	[ 'uagb/icon-list-child', { id: 2 } ],
	[ 'uagb/icon-list-child', { id: 3 } ],
];

const Render = ( props ) => {
	// Add and remove the CSS on the drop and remove of the component.
	useLayoutEffect( () => {
		styles.use();
		return () => {
			styles.unuse();
		};
	}, [] );

	const { attributes, deviceType } = props;

	const { className, block_id } = attributes;

	return (
		<div
			className={ classnames(
				className,
				`uagb-editor-preview-mode-${ deviceType.toLowerCase() }`,
				`uagb-block-${ block_id }`
			) }
		>
			<div className="uagb-icon-list__wrap">
				<InnerBlocks { ...innerBlockTemplateProps( ICON_LIST_TEMPLATE ) } templateLock={ false } allowedBlocks={ ALLOWED_BLOCKS } />
			</div>
		</div>
	);
};
export default memo( Render );