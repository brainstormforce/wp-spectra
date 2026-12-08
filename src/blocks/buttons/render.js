import classnames from 'classnames';
import { useInnerBlocksProps, useBlockProps } from '@wordpress/block-editor';
import { useLayoutEffect, useMemo, memo } from '@wordpress/element';
import { innerBlockTemplateProps } from '@Controls/inner-block-template';

import styles from './editor.lazy.scss';

const AllowedBlocks = [ 'uagb/buttons-child' ];

const Render = ( props ) => {
	// Add and remove the CSS on the drop and remove of the component.
	useLayoutEffect( () => {
		styles.use();
		return () => {
			styles.unuse();
		};
	}, [] );

	const { attributes, deviceType } = props;
	const {
		className,
		align,
		btn_count,
		buttons,
		stack,
		buttonSize,
		buttonSizeTablet,
		buttonSizeMobile,
		block_id,
		inheritGap,
	} = attributes;

	const blockProps = useBlockProps( {
		'className': classnames(
			className,
			'uagb-buttons__outer-wrap',
			`uagb-btn__${ buttonSize }-btn`,
			`uagb-btn-tablet__${ buttonSizeTablet }-btn`,
			`uagb-btn-mobile__${ buttonSizeMobile }-btn`,
			`uagb-editor-preview-mode-${ deviceType.toLowerCase() }`,
			`uagb-block-${ block_id }`
		),
		'data-btn-width': align,
	} );

	const getButtonTemplate = useMemo( () => {
		const childButtons = [];

		for ( let i = 0; i < btn_count; i++ ) {
			childButtons.push( [ 'uagb/buttons-child', buttons[ i ] ] );
		}

		return childButtons;
	}, [ btn_count, buttons ] );

	const moverDirection = 'desktop' === stack ? 'vertical' : 'horizontal';
	const innerBlockOptions = {
		...innerBlockTemplateProps( getButtonTemplate ),
		templateLock: false,
		allowedBlocks: AllowedBlocks,
		__experimentalMoverDirection: moverDirection,
	};

	const innerBlocksProps = useInnerBlocksProps(
		{
			className: inheritGap ? 'is-layout-flex' : '',
		},
		innerBlockOptions
	);

	return (
		<div
			{ ...blockProps }
		>
			<div className={ classnames( 'uagb-buttons__wrap', `uagb-buttons-stack-${ stack }` ) }>
				<div className='block-editor-inner-blocks'>
					<div {...innerBlocksProps}/>
				</div>
			</div>
		</div>
	);
};

export default memo( Render );