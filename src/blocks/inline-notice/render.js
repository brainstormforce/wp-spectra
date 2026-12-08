// Import block dependencies and components
import classnames from 'classnames';
import renderSVG from '@Controls/renderIcon';
import { RichText, useInnerBlocksProps, useBlockProps } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import { useLayoutEffect, memo } from '@wordpress/element';
import { innerBlockTemplateProps } from '@Controls/inner-block-template';
import styles from './editor.lazy.scss';

export const INLINE_NOTICE_TEMPLATE = [
	[
		'core/paragraph',
		{
			content: '',
		},
	],
];

const Render = ( props ) => {
	// Add and remove the CSS on the drop and remove of the component.
	useLayoutEffect( () => {
		styles.use();
		return () => {
			styles.unuse();
		};
	}, [] );

	// Setup the attributes
	const {
		attributes: { block_id, icon, noticeTitle, noticeDismiss, noticeAlignment, headingTag },
		setAttributes,
		className,
		deviceType
	} = props;

	let imageIconHtml = '';

	if ( noticeDismiss ) {
		imageIconHtml = renderSVG( icon, setAttributes );
	}

	const innerBlockOptions = {
		allowedBlocks: ['core/paragraph'],
		...innerBlockTemplateProps( INLINE_NOTICE_TEMPLATE ),
		templateLock: false,
		renderAppender: false
	};

	const innerBlocksProps = useInnerBlocksProps(
		{
			className: 'uagb-notice-text',
		},
		innerBlockOptions
	);

	const blockProps = useBlockProps( {
		className: classnames(
			className,
			`${ noticeDismiss }`,
			`uagb-inline_notice__align-${ noticeAlignment }`,
			`uagb-block-${ block_id }`,
			`uagb-editor-preview-mode-${ deviceType.toLowerCase() }`
		),
	} );

	return (
		<div
			{ ...blockProps }
		>
			<button className="uagb-notice-close-button" type="button" aria-label="Close">
				{imageIconHtml}
			</button>
			<RichText
				tagName={ headingTag }
				placeholder={ __( 'Notice Title', 'ultimate-addons-for-gutenberg' ) }
				keepPlaceholderOnFocus
				value={ noticeTitle }
				className="uagb-notice-title"
				onChange={ ( value ) => setAttributes( { noticeTitle: value } ) }
			/>
			<div {...innerBlocksProps} />
		</div>
	);
};
export default memo( Render );
