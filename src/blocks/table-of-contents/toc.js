import { __ } from '@wordpress/i18n';
import { escapeHTML } from '@wordpress/escape-html';

function TableOfContents( props ) {
	const { mappingHeaders, headers } = props;

	const filterArray = () => {
		const arrays = [];
		headers.forEach( ( heading ) => {
			if ( mappingHeaders[ heading.tag - 1 ] ) {
				arrays.push( heading );
			}
		} );
		return arrays;
	};

	const renderList = ( header ) => {
		let lastLevel = '';
		let parentLevel = '';
		let firstLevel = '';
		let toc = '';
		const str = '</li></ul>';
		let currentDepth = 0;
		const depthArray = {
			1: 0,
			2: 0,
			3: 0,
			4: 0,
			5: 0,
			6: 0,
		};
		header.forEach( ( item, index ) => {
			const level = item.tag;

			if ( 0 === index ) {
				firstLevel = level;
			}

			if ( level < firstLevel ) {
				return;
			}

			if ( '' === parentLevel || level < parentLevel ) {
				parentLevel = level;
			}

			if ( '' !== lastLevel ) {
				if ( level > lastLevel ) {
					toc += '<ul class="uagb-toc__list">';
					currentDepth++;
					depthArray[ level ] = currentDepth;
				} else if ( level === lastLevel && level !== parentLevel ) {
					toc += '<li class="uagb-toc__list">';
					depthArray[ level ] = currentDepth;
				} else if ( level < lastLevel ) {
					const closing = Math.abs( currentDepth - depthArray[ level ] );

					if ( level > parentLevel ) {
						toc += str.repeat( closing );
						currentDepth = Math.abs( currentDepth - closing );
					} else if ( level === parentLevel ) {
						toc += str.repeat( closing );
						toc += '</li>';
					}
				}
			}

			// Escape the heading text before concatenating it into the HTML string that is rendered
			// with dangerouslySetInnerHTML below. The collected content is the heading's decoded
			// textContent, so a Contributor's entity-encoded markup (e.g. <img onerror=…>) would
			// otherwise become a live element in the editor session of whoever opens the post.
			const title = escapeHTML( item.content );

			// Replace # with JavaScript:void(0) to avoid page refresh in FSE on click.
			// If running inside the editor iframe (WP 7.0+), window.self !== window.top.
			// If running in the parent frame, look for the canvas iframe element instead.
			const isInsideIframe = window.self !== window.top;
			const iframeEl = ! isInsideIframe && document.querySelector( `iframe[name='editor-canvas']` );
			if ( isInsideIframe || iframeEl ) {
				toc += '<li class="uagb-toc__list"><a href="JavaScript:void(0);">' + title + '</a>';
			} else {
				toc += '<li class="uagb-toc__list"><a href="#">' + title + '</a>';
			}

			lastLevel = level;
		} );

		toc += str.repeat( lastLevel );

		return <ol className="uagb-toc__list" dangerouslySetInnerHTML={ { __html: toc } }></ol>;
	};

	if (
		mappingHeaders !== 'undefined' &&
		headers &&
		headers.length > 0 &&
		headers.filter( ( header ) => mappingHeaders[ header.tag - 1 ] ).length > 0
	) {
		return <div className="uagb-toc__list-wrap">{ renderList( filterArray( headers ) ) }</div>;
	}
	return (
		<p className="uagb_table-of-contents-placeholder">
			{ __( 'Add a header to begin generating the table of contents', 'ultimate-addons-for-gutenberg' ) }
		</p>
	);
}

export default TableOfContents;
