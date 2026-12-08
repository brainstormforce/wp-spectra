/**
 * BLOCK: Columns - Editor Render.
 */

import classnames from 'classnames';
import shapes from './shapes';
import { memo, useMemo } from '@wordpress/element';

const ALLOWED_BLOCKS = [ 'uagb/column' ];
import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';
import { dynamicInnerBlockTemplateProps } from '@Controls/inner-block-template';

const Render = ( props ) => {

	const { attributes, isSelected, className, deviceType } = props;

	const {
		stack,
		align,
		vAlign,
		tag,
		columnGap,
		backgroundType,
		backgroundVideo,
		columns,
		bottomType,
		topType,
		bottomFlip,
		topFlip,
		reverseTablet,
		reverseMobile,
		topContentAboveShape,
		bottomContentAboveShape,
		contentWidth,
		block_id,
	} = attributes;

	// Build the inner block template from the per-instance `columns` count. This is dynamic (each
	// block can have a different number of columns), so it is passed on every WP version via
	// dynamicInnerBlockTemplateProps - a static WP 7.2 block-type template would force every Columns
	// block to a fixed count and, with templateLock="all", trim away the extra saved columns.
	const getColumnsTemplate = useMemo( () => {
		const childColumns = [];

		for ( let i = 0; i < columns; i++ ) {
			childColumns.push( [ 'uagb/column', { id: i + 1 } ] );
		}

		return childColumns;
	}, [ columns ] );

	const topDividerHtml = topType !== 'none' && (
		<div
			className={ classnames(
				'uagb-columns__shape',
				'uagb-columns__shape-top',
				{ 'uagb-columns__shape-flip': topFlip === true },
				{
					'uagb-columns__shape-above-content': topContentAboveShape === true,
				}
			) }
		>
			{ shapes[ topType ] }
		</div>
	);

	const bottomDividerHtml = bottomType !== 'none' && (
		<div
			className={ classnames(
				'uagb-columns__shape',
				'uagb-columns__shape-bottom',
				{ 'uagb-columns__shape-flip': bottomFlip === true },
				{
					'uagb-columns__shape-above-content': bottomContentAboveShape === true,
				}
			) }
			data-negative="false"
		>
			{ shapes[ bottomType ] }
		</div>
	);

	const reverseTabletClass = reverseTablet ? 'uagb-columns__reverse-tablet' : '';

	const reverseMobileClass = reverseMobile ? 'uagb-columns__reverse-mobile' : '';

	const CustomTag = `${ tag }`;

	const active = isSelected ? 'active' : 'not-active';

	const bgType = undefined !== backgroundType ? `uagb-columns__background-${ backgroundType }` : '';

	const verticalAlign = undefined !== vAlign ? `uagb-columns__valign-${ vAlign }` : '';

	const alignType = undefined !== align ? `align${ align }` : '';

	const blockProps = useBlockProps( {
		'className': classnames(
			className,
			'uagb-columns__wrap',
			`${ bgType }`,
			`uagb-columns__edit-${ active }`,
			`uagb-editor-preview-mode-${ deviceType.toLowerCase() }`,
			`uagb-columns__stack-${ stack }`,
			`${ verticalAlign }`,
			`uagb-columns__gap-${ columnGap }`,
			`${ alignType }`,
			reverseTabletClass,
			reverseMobileClass,
			`uagb-block-${ block_id }`,
			`uagb-columns__max_width-${ contentWidth }`
		),
		'data-align': align,
		'data-valign': vAlign,
	} );

	return (
		<CustomTag
			{ ...blockProps }
		>
			<div className="uagb-columns__overlay"></div>
			{ topDividerHtml }
			{ 'video' === backgroundType && (
				<div className="uagb-columns__video-wrap">
					{ backgroundVideo && (
						<video autoPlay loop muted playsinline>
							<source src={ backgroundVideo.url } type="video/mp4" />
						</video>
					) }
				</div>
			) }
			<div className={ classnames( 'uagb-columns__inner-wrap', `uagb-columns__columns-${ columns }` ) }>
				<InnerBlocks { ...dynamicInnerBlockTemplateProps( getColumnsTemplate ) } templateLock="all" allowedBlocks={ ALLOWED_BLOCKS } />
			</div>
			{ bottomDividerHtml }
		</CustomTag>
	);
};

export default memo( Render );
