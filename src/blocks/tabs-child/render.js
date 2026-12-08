import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';
import { memo } from '@wordpress/element';
import { innerBlockTemplateProps } from '@Controls/inner-block-template';

export const TABS_CHILD_TEMPLATE = [
	[
		'core/paragraph',
		{
			content:
				'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut elit tellus, luctus nec ullamcorper mattis, pulvinar dapibus leo.',
		},
	],
];

const Render = ( props ) => {

	const { attributes } = props;
	const { tabActive, id } = attributes;

	const blockProps = useBlockProps( {
		className: `uagb-tabs__body-container uagb-inner-tab-${ id }`,
	} );

	return (
		<div
			{ ...blockProps }
			style={ { display: id === tabActive ? 'block' : 'none' } }
			aria-labelledby={ `uagb-tabs__tab${ id }` }
		>
			<InnerBlocks
				{ ...innerBlockTemplateProps( TABS_CHILD_TEMPLATE ) }
				templateLock={ false }
			/>
		</div>
	);
};
export default memo( Render );
